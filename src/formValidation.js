export function emailIssue(field) {
  if (!field.value.trim()) return 'Enter your email address.'
  if (field.validity.typeMismatch || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(field.value.trim())) {
    return 'Use an email address such as name@example.com.'
  }
  return ''
}

export function nameIssue(value) {
  if (typeof value !== 'string' || !value.trim()) return 'Enter your full name.'
  if (/\p{N}/u.test(value)) return 'Enter your name without numbers.'
  if (!/\p{L}/u.test(value)) return 'Enter a name that includes letters.'
  return ''
}
