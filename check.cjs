const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const calendar = new Function(readFileSync(__dirname+'/almanac.js','utf8')+'; return alm')()
assert.equal(calendar.days.length,365)
assert.equal(calendar.flips.length,18)
assert.deepEqual(calendar.flips.filter(d=>!d.now.off).map(d=>d.id),[131,214,215,216,217,614,920,921])
assert.deepEqual(calendar.flips.filter(d=>d.now.off).map(d=>d.id),[205,207,208,209,210,220,425,609,915,918])
assert.deepEqual(calendar.days.filter(d=>d.old.mark!==d.now.mark&&!d.changed).map(d=>d.id),[206,612,613,919])
for (const d of calendar.days) {
  const then=Date.UTC(2021,d.month-1,d.day)
  const now=Date.UTC(2027,d.month-1,d.day)
  assert.equal(new Date(then).getUTCDay(),d.dow)
  assert.equal((now-then)/86400000,2191)
}
console.log('365 days compared. 18 work/rest reversals, 4 annotation-only changes.')

const {checkAllDayEvents}=require('./check-ics.cjs')
const ics=readFileSync(__dirname+'/assets/work-weekends-2027.ics','utf8')
// Cabinet notice, sections 2, 4 and 7: https://chinajob.mohrss.gov.cn/c/2026-11-09/635850.shtml
const dates=checkAllDayEvents(ics,['2027-01-31','2027-02-14','2027-05-08','2027-09-26','2027-10-09'])
const workingWeekends=calendar.days.filter(d=>d.now.mark==='班')
assert.ok(workingWeekends.every(d=>[0,6].includes(d.dow) && !d.now.off))
assert.deepEqual(dates,workingWeekends.map(d=>new Date(Date.UTC(2027,d.month-1,d.day)).toISOString().slice(0,10)))
console.log('The 5 all-day events match the 2027 working weekends.')
