const NOTIFICATION_RECIPIENT = 'FollowGCSummit@gmail.com';

const FORM_ROUTES = {
  updates: {
    tab: 'Official Updates',
    sections: [['Subscriber', 0, 4], ['Consent', 4, 5]],
    fields: [
      ['fullName', 'Full name', 254, true],
      ['email', 'Email address', 254, true],
      ['country', 'Country', 254, true],
      ['role', 'Category', 254, true],
      ['consent', 'Agreed to official updates', 0, true],
    ],
  },
  participant: {
    tab: 'Founding Participants',
    sections: [
      ['Personal profile', 0, 8],
      ['Creator and professional profile', 8, 19],
      ['Application responses', 19, 21],
      ['Declarations', 21, 23],
    ],
    fields: [
      ['fullname', 'Full name', 254, true],
      ['country', 'Country of residence', 254, true],
      ['city', 'City', 254, true],
      ['email', 'Email address', 254, true],
      ['whatsapp', 'WhatsApp number', 64, true],
      ['birthDay', 'Birthday day', 2],
      ['birthMonth', 'Birthday month', 20],
      ['greetings', 'Opted into birthday greetings', 0],
      ['education', 'Educational qualification', 254, true],
      ['study', 'Field of study', 254],
      ['institution', 'Awarding institution', 254],
      ['occupation', 'Occupation', 254, true],
      ['experience', 'Years in content creation', 254, true],
      ['creatorIdentity', 'Creator identity', 254, true],
      ['category', 'Creative discipline', 254, true],
      ['language', 'Content languages', 254, true],
      ['platform', 'Primary platform', 254, true],
      ['profile', 'Primary public profile URL', 2048, true],
      ['additional', 'Additional public profile URL', 2048],
      ['intro', 'Introduction', 1000, true],
      ['motivation', 'Motivation', 1000, true],
      ['accuracy', 'Confirmed accuracy and profile review', 0, true],
      ['ack', 'Acknowledged participation terms', 0, true],
    ],
  },
  contact: {
    tab: 'Contact Enquiries',
    sections: [['Enquiry details', 0, 2], ['Message', 2, 3]],
    fields: [
      ['category', 'Enquiry category', 254, true],
      ['email', 'Reply email address', 254, true],
      ['message', 'Message', 3000, true],
    ],
  },
};

function doPost(e) {
  const raw = e?.postData?.contents;
  if (!raw || raw.length > 22000) return respond('invalid_request');

  let request;
  try {
    request = JSON.parse(raw);
  } catch {
    return respond('invalid_request');
  }
  if (!request || !Object.prototype.hasOwnProperty.call(FORM_ROUTES, request.form)) {
    return respond('invalid_request');
  }

  const properties = PropertiesService.getScriptProperties();
  const relaySecret = properties.getProperty('GCS_FORMS_RELAY_SECRET')?.trim();
  if (!relaySecret || request.relaySecret !== relaySecret) return respond('unauthorized');

  const route = FORM_ROUTES[request.form];
  const values = readFields(route, request.fields);
  if (!values) return respond('invalid_request');

  const spreadsheetId = properties.getProperty('SPREADSHEET_ID');
  const receivedAt = new Date();

  try {
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(5000)) return respond('busy');
    let notificationCell;
    try {
      const cache = CacheService.getScriptCache();
      const bucket = 'submissions-' + Math.floor(Date.now() / 60000);
      const count = Number(cache.get(bucket) || 0);
      if (count >= 30) return respond('rate_limited');
      cache.put(bucket, String(count + 1), 120);

      const book = SpreadsheetApp.openById(spreadsheetId);
      const sheet = book.getSheetByName(route.tab) || book.insertSheet(route.tab);
      const headings = ['Received at', ...route.fields.map(([, label]) => label), 'Email status'];
      if (sheet.getLastRow() === 0) {
        sheet.appendRow(headings);
        formatTab(sheet, route);
      }
      sheet.appendRow([receivedAt, ...values.map(sheetText), 'Pending']);
      const row = sheet.getLastRow();
      formatRows(sheet, row, 1, headings.length);
      notificationCell = sheet.getRange(row, headings.length);
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }

    try {
      sendNotification(route, receivedAt, request.fields.email.trim(), values);
    } catch {
      notificationCell.setValue('Failed');
      console.error('GCS form saved, but the email notification failed: ' + route.tab);
      return respond('saved_email_failed');
    }
    notificationCell.setValue('Sent');
    return respond('success');
  } catch {
    console.error('GCS form processing failed: ' + route.tab);
    return respond('processing_error');
  }
}

function formatSubmissionSheets() {
  const spreadsheetId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  const book = SpreadsheetApp.openById(spreadsheetId);
  for (const route of Object.values(FORM_ROUTES)) {
    const sheet = book.getSheetByName(route.tab);
    if (!sheet || sheet.getLastRow() === 0) continue;
    formatTab(sheet, route);
    const entries = sheet.getLastRow() - 1;
    if (entries > 0) formatRows(sheet, 2, entries, route.fields.length + 2);
  }
}

function formatTab(sheet, route) {
  const columns = route.fields.length + 2;
  sheet.getRange(1, 1, 1, columns)
    .setBackground('#0b1b3d').setFontColor('#ffffff').setFontWeight('bold')
    .setFontSize(11).setWrap(true).setVerticalAlignment('middle');

  const sectionColors = ['#1d4262', '#23565d', '#433d66', '#344766'];
  route.sections.forEach(([, start, end], index) => {
    sheet.getRange(1, start + 2, 1, end - start).setBackground(sectionColors[index]);
  });

  sheet.setRowHeight(1, 52);
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(2);
  sheet.setColumnWidth(1, 155);
  route.fields.forEach(([key, , limit], index) => {
    const width = key === 'email' ? 255 : limit >= 1000 ? 390 : limit === 0 ? 185 : 165;
    sheet.setColumnWidth(index + 2, width);
  });
  sheet.setColumnWidth(columns, 125);
}

function formatRows(sheet, start, count, columns) {
  const backgrounds = Array.from({ length: count }, (_, index) =>
    Array(columns).fill((start + index) % 2 === 0 ? '#f1f5fa' : '#ffffff')
  );
  sheet.getRange(start, 1, count, columns).setBackgrounds(backgrounds)
    .setFontColor('#172b44').setFontSize(11).setWrap(true).setVerticalAlignment('top');
  sheet.getRange(start, 1, count, 1).setNumberFormat('dd mmm yyyy hh:mm');
  sheet.getRange(start, columns, count, 1).setFontWeight('bold').setHorizontalAlignment('center');
}

function sendNotification(route, receivedAt, replyTo, values) {
  const title = 'GCS website submission — ' + route.tab;
  const timestamp = receivedAt.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
  const sections = route.sections.map(([heading, start, end]) => ({
    heading,
    fields: route.fields.slice(start, end)
      .map(([, label], index) => [label, values[start + index] || 'Not provided']),
  }));

  const htmlSections = sections.map(({ heading, fields }) =>
    '<h3 style="margin:24px 0 0;padding:10px 14px;background:#0b1b3d;color:#ffffff;font-size:16px">' +
    escapeHtml(heading) + '</h3>' +
    fields.map(([label, value], index) =>
      '<div style="padding:10px 14px;background:' + (index % 2 === 0 ? '#f1f5fa' : '#ffffff') +
      ';border-bottom:1px solid #dce3ed"><div style="font-size:13px;font-weight:bold;color:#38516d">' +
      escapeHtml(label) + '</div><div style="margin-top:3px;overflow-wrap:anywhere">' +
      escapeHtml(value).replace(/\r\n?|\n/g, '<br>') + '</div></div>'
    ).join('')
  ).join('');

  const textSections = sections.map(({ heading, fields }) =>
    heading.toUpperCase() + '\n' + fields.map(([label, value]) => label + ':\n' + value).join('\n\n')
  ).join('\n\n');

  MailApp.sendEmail({
    to: NOTIFICATION_RECIPIENT,
    replyTo,
    subject: title,
    body: title + '\nReceived ' + timestamp + '\n\n' + textSections,
    htmlBody: '<div style="font:15px/1.5 Arial,sans-serif;color:#0b1b3d;max-width:680px">' +
      '<h2 style="margin:0">' + escapeHtml(route.tab) + '</h2>' +
      '<p style="margin:4px 0;color:#38516d">Received ' + escapeHtml(timestamp) + '</p>' +
      htmlSections + '</div>',
  });
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function readFields(route, fields) {
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) return null;
  const values = [];
  for (const [key, , limit, required] of route.fields) {
    const input = fields[key];
    if (limit === 0) {
      if ((required && input !== true) || (input !== undefined && typeof input !== 'boolean')) return null;
      values.push(input === true ? 'Yes' : 'No');
      continue;
    }

    const value = typeof input === 'string' ? input.trim() : '';
    if ((input !== undefined && typeof input !== 'string') || (required && !value) || value.length > limit) return null;
    if (key === 'email' && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(value)) return null;
    if ((key === 'profile' || key === 'additional') && value && !/^https?:\/\/\S+$/i.test(value)) return null;
    values.push(value);
  }
  return values;
}

function sheetText(value) {
  return value ? "'" + value : '';
}

function respond(status) {
  return ContentService.createTextOutput(JSON.stringify({ status }))
    .setMimeType(ContentService.MimeType.JSON);
}
