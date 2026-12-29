const {test} = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {checkAllDayEvents} = require('./check-ics.cjs')

const file = readFileSync(__dirname + '/assets/work-weekends-2027.ics', 'utf8')
const dates = ['2027-01-31','2027-02-14','2027-05-08','2027-09-26','2027-10-09']

test('the published calendar matches all five dates, regardless of list order', () => {
  assert.deepEqual(checkAllDayEvents(file, [...dates].reverse()), dates)
})

test('another calendar can span New Year and leap day, with folded lines', () => {
  const event = day => [
    'BEGIN:VEVENT', 'UID:event-' + day, 'DTSTAMP:20270101T000000Z',
    'DTSTART;VALUE=DATE:' + day, 'DTEND;VALUE=DATE:' + (day === '20271231' ? '20280101' : '20280301'),
    'SUMMARY:Year-end', ' or leap day', 'TRANSP:TRANSPARENT', 'END:VEVENT'
  ]
  const other = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Example//EN',
    ...event('20280229'), ...event('20271231'), 'END:VCALENDAR',''].join('\r\n')
  const expected = ['2027-12-31','2028-02-29']
  assert.deepEqual(checkAllDayEvents(other, expected), expected)
})

test('reject a repeated reference date before comparing against the file', () => {
  assert.throws(() => checkAllDayEvents(file, [...dates, dates[0]]),
    error => error.message === 'Expected dates must be unique' && !('dateDiff' in error))
})

test('report repeated, missing and extra dates together after checking every event', () => {
  const copy = file.replace('DATE:20270214','DATE:20270131').replace('DATE:20270215','DATE:20270201')
  const expected = dates.slice(0,-1)
  assert.throws(() => checkAllDayEvents(copy, expected), {
    message: 'Duplicate date: 2027-01-31',
    dateDiff: {repeated: ['2027-01-31'], missing: ['2027-02-14'], extra: ['2027-10-09']}
  })
  const invalid = copy.replace('DATE:20271009','DATE:20271345')
  assert.throws(() => checkAllDayEvents(invalid, expected), /Invalid date/)
})

for (const [why, from, to, error] of [
  ['duplicate UID','work-20270214@','work-20270131@',/UID/],
  ['duplicate date with mismatched end','DATE:20270214','DATE:20270131',/DTEND/],
  ['invalid day','DATE:20270131','DATE:20270231',/date/i],
  ['extra day','DATE:20270201','DATE:20270202',/DTEND/],
  ['timed event','DTSTART;VALUE=DATE:20270131','DTSTART:20270131T000000Z',/DTSTART/],
  ['alarm','END:VEVENT','BEGIN:VALARM\r\nEND:VALARM\r\nEND:VEVENT',/VALARM/],
  ['recurrence','END:VEVENT','RRULE:FREQ=YEARLY\r\nEND:VEVENT',/RRULE/],
  ['cancelled event','END:VEVENT','STATUS:CANCELLED\r\nEND:VEVENT',/CANCELLED/],
  ['duplicate field','UID:', 'UID:another\r\nUID:',/UID/],
  ['floating timestamp','T005600Z','T005600',/DTSTAMP/],
  ['orphan date','END:VCALENDAR','DTSTART;VALUE=DATE:20271106\r\nEND:VCALENDAR',/DTSTART/],
  ['truncated event','END:VEVENT\r\n','',/VEVENT/],
  ['missing calendar end','END:VCALENDAR\r\n','',/VCALENDAR/]
]) {
  test('reject ' + why, () => {
    const changed = file.replace(from, to)
    assert.notEqual(changed, file)
    assert.throws(() => checkAllDayEvents(changed, dates), error)
  })
}

test('the reference list is independent of the file', () => {
  assert.throws(() => checkAllDayEvents(file, dates.slice(1)), /dates/i)
})

test('the standalone page uses the same checker, public file and expected dates', () => {
  const html = readFileSync(__dirname + '/check-ics.html', 'utf8')
  const cli = readFileSync(__dirname + '/check-ics.cjs', 'utf8')
  const core = cli.slice(cli.indexOf('function requireValue('), cli.indexOf('module.exports')).trim()
  const embedded = html.match(/<script id="checker">([\s\S]*?)<\/script>/)[1].trim()
  assert.equal(embedded.replaceAll('\r\n', '\n'), core.replaceAll('\r\n', '\n'))
  const sample = html.match(/<script id="sample" type="application\/json">([\s\S]*?)<\/script>/)[1]
  assert.deepEqual(JSON.parse(sample), {dates, file})
})
