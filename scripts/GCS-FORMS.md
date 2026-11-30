# Set up GCS form submissions

All three forms send notifications to **FollowGCSummit@gmail.com**. A single Google Sheet receives the submissions in three tabs.

| Website form | Sheet tab |
| --- | --- |
| Official updates subscription | Official Updates |
| Founding Participant application | Founding Participants |
| Contact enquiry | Contact Enquiries |

## 1. Create the Google Sheet

1. Sign in to Google as `FollowGCSummit@gmail.com` and create a blank spreadsheet named **GCS Website Submissions**. Keep its sharing access restricted.
2. Copy the spreadsheet ID from the URL. It is the text between `/d/` and `/edit`.

## 2. Install and deploy the script

1. In the Sheet, open **Extensions → Apps Script**.
2. Replace the contents of `Code.gs` with the contents of [gcs-forms.gs](gcs-forms.gs), then save.
3. Open **Project Settings → Script properties → Add script property**. Enter `SPREADSHEET_ID` as the property name and paste the ID as its value. Save.
4. Select **Deploy → New deployment**, choose **Web app** as the type, set **Execute as** to **Me** and **Who has access** to **Anyone**. Deploy and approve the requested permissions under the GCS account.
5. Copy the **Web app URL** ending in `/exec`. The web app accepts requests authenticated by the Pages Function, while the Sheet remains private. [Google Apps Script deployment guide](https://developers.google.com/apps-script/guides/web)

If updating an existing deployment, open **Deploy → Manage deployments**, edit the existing web app, select **New version**, and deploy. This keeps its URL.

## 3. Connect the website

The tracked production configuration enables the forms with `VITE_GCS_FORMS_ENABLED=true`. In the Cloudflare Pages production environment, set `GCS_FORMS_WEBHOOK_URL` as a runtime secret using the Apps Script URL. Keep this URL in the Pages Function environment and use the ignored `.dev.vars` file for local Wrangler testing.

Deploy from the repository with Cloudflare Pages Git integration or Wrangler so the deployment includes `functions/api/forms.js`. For local end-to-end testing, build the site and serve `dist` with `wrangler pages dev dist` and the runtime variable set. Vite preview serves static assets only.


### Configure reCAPTCHA and relay authentication

Create a new website key with challenges and the checkbox enabled. Use the [reCAPTCHA v2 Checkbox key type](https://developers.google.com/recaptcha/docs/display) for the website’s hostnames. Set both new keys before deploying this change. Set `VITE_GCS_RECAPTCHA_SITE_KEY` as a Cloudflare Pages build variable and `GCS_RECAPTCHA_SECRET_KEY` as a Pages Functions runtime secret.

Generate a random relay secret, for example with `openssl rand -hex 32`. Set the same value as `GCS_FORMS_RELAY_SECRET` in Pages Functions secrets and in Apps Script properties. Update the Apps Script deployment and the Pages deployment together. Requests without a verified reCAPTCHA token or the relay secret are rejected. Retire any former public Apps Script deployments that remain on the unauthenticated version.

## 4. Verify all three forms

1. Submit one sample entry per form using an incognito window.
2. Confirm that each tab has a row with the expected fields and **Sent** in the **Email status** column. Tabs and styled headers are created on first submission. Timestamps use the spreadsheet’s time zone.
3. Check **FollowGCSummit@gmail.com** for three notifications. Each email labels every field, shows optional omissions as **Not provided**, preserves line breaks, and sets **Reply-To** to the submitted address. Email timestamps use UTC.
4. If an email is missing, check Spam and the Sheet’s **Email status** column. **Failed** means the row was saved and the notification encountered an error. Check Apps Script **Executions** for the failure and review the account’s mail authorization and quota. The site confirms receipt only after Apps Script reports a saved row. A saved row still counts as received when the notification email fails. [Apps Script quotas](https://developers.google.com/apps-script/guides/services/quotas)

## Update the formatting on an existing Sheet

1. Paste the latest `gcs-forms.gs` into `Code.gs` and save it.
2. In the Apps Script editor, choose `formatSubmissionSheets` from the function dropdown and click **Run**. This formats the existing form tabs and their rows without editing cell values or sending notifications.
3. Choose **Deploy → Manage deployments**, edit the current web app, select **New version**, and deploy. The existing `/exec` URL stays the same.
4. Submit a sample through each form and check the new email layout and the new rows.
