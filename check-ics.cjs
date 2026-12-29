// A narrow RFC 5545 profile for one-day, transparent events. No calendar app needed.
const {readFileSync} = require('node:fs')

function requireValue(ok, message) {
  if (!ok) throw new Error(message)
}

function dateOnly(value) {
  const iso = value.replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3')
  const date = new Date(iso + 'T00:00:00Z')
  requireValue(/^\d{8}$/.test(value) && !isNaN(date) && date.toISOString().startsWith(iso), 'Invalid date: ' + value)
  return date
}

function checkAllDayEvents(ics, expected) {
  requireValue(expected.length, 'Supply the expected dates as YYYY-MM-DD')
  const need = new Set(expected)
  requireValue(need.size === expected.length, 'Expected dates must be unique')
  requireValue(ics.endsWith('\r\n') && !/\r(?!\n)|(?<!\r)\n/.test(ics), 'Use CRLF line endings')
  const lines = ics.slice(0,-2).replace(/\r\n[ \t]/g, '').split('\r\n')
  requireValue(lines.shift()?.toUpperCase() === 'BEGIN:VCALENDAR' &&
    lines.pop()?.toUpperCase() === 'END:VCALENDAR', 'Expected one complete VCALENDAR')
  const dates = new Set(), repeated = new Set(), uids = new Set(), header = new Map()
  let event
  for (const line of lines) {
    const colon = line.indexOf(':')
    requireValue(colon > 0, 'Invalid content line: ' + line)
    const key = line.slice(0,colon).toUpperCase()
    const name = key.split(';')[0]
    const value = line.slice(colon + 1)
    if (key === 'BEGIN' && value.toUpperCase() === 'VEVENT' && !event) {
      event = new Map()
      continue
    }
    if (key === 'END' && value.toUpperCase() === 'VEVENT' && event) {
      for (const field of ['UID','DTSTAMP','DTSTART','DTEND','SUMMARY','TRANSP']) {
        requireValue(event.get(field)?.trim(), 'Missing ' + field + ' in VEVENT')
      }
      const uid = event.get('UID')
      requireValue(!uids.has(uid), 'Duplicate UID: ' + uid)
      uids.add(uid)
      const stamp = event.get('DTSTAMP')
      requireValue(/^\d{8}T(?:[01]\d|2[0-3])[0-5]\d[0-5]\dZ$/i.test(stamp), 'Expected UTC DTSTAMP')
      dateOnly(stamp.slice(0,8))
      const start = dateOnly(event.get('DTSTART'))
      const iso = start.toISOString().slice(0,10)
      if (dates.has(iso)) repeated.add(iso)
      dates.add(iso)
      // DTEND is exclusive. UTC avoids local DST changes.
      requireValue(dateOnly(event.get('DTEND')) - start === 86400000, iso + ': DTEND must be the next day')
      requireValue(event.get('TRANSP').toUpperCase() === 'TRANSPARENT', iso + ': expected TRANSPARENT')
      event = undefined
      continue
    }
    requireValue(!['BEGIN','END','RRULE','RDATE','EXRULE','EXDATE','RECURRENCE-ID','DURATION'].includes(name),
      'Unexpected component or property: ' + line)
    requireValue(name !== 'STATUS' || value.toUpperCase() !== 'CANCELLED', 'CANCELLED event')
    if (!event) {
      requireValue(['VERSION','PRODID','CALSCALE'].includes(name) || name.startsWith('X-'),
        'Unexpected property outside VEVENT: ' + name)
    }
    if (name === 'DTSTART' || name === 'DTEND') {
      requireValue(key === name + ';VALUE=DATE', name + ' must have VALUE=DATE')
    }
    const fields = event || header
    requireValue(!fields.has(name), 'Duplicate ' + name)
    fields.set(name,value)
  }
  requireValue(!event, 'Unclosed VEVENT')
  requireValue(header.get('VERSION') === '2.0' && header.get('PRODID')?.trim(), 'Missing VERSION:2.0 or PRODID')
  const actual = [...dates].sort()
  const wanted = [...expected].sort()
  // Only report a complete date comparison once all events pass the format checks.
  if (repeated.size || actual.length !== wanted.length || actual.some((d,i) => d !== wanted[i])) {
    const duplicates = [...repeated]
    const error = new Error(duplicates.length ? 'Duplicate date: ' + duplicates[0]
      : 'Unexpected dates. Expected ' + wanted.join(', ') + '. Found ' + actual.join(', '))
    error.dateDiff = {
      repeated: duplicates,
      missing: wanted.filter(day => !dates.has(day)),
      extra: actual.filter(day => !need.has(day))
    }
    throw error
  }
  return actual
}

module.exports = {checkAllDayEvents}

if (require.main === module) {
  const [file,...expected] = process.argv.slice(2)
  try {
    requireValue(file && expected.length, 'Usage: node check-ics.cjs FILE.ics YYYY-MM-DD [YYYY-MM-DD ...]')
    console.log('OK:', checkAllDayEvents(readFileSync(file,'utf8'), expected).join(', '))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
