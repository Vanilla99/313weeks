/* 国务院办公厅 2021、2027 年部分节假日安排通知。区间包含首尾。 */
const alm = (() => {
  const schedules = {
    2021: {holidays:[[101,103],[211,217],[403,405],[501,505],[612,614],[919,921],[1001,1007]], makeups:[207,220,425,508,918,926,1009]},
    2027: {holidays:[[101,103],[205,213],[403,405],[501,505],[609,609],[915,915],[1001,1007]], makeups:[131,214,508,926,1009]}
  }
  function status(year, id, dow) {
    const {holidays,makeups}=schedules[year]
    const holiday=holidays.some(([lo,hi])=>id>=lo && id<=hi)
    const makeup=makeups.includes(id)
    const off=holiday || (!makeup && (dow===0 || dow===6))
    return {off,mark:holiday?'休':makeup?'班':'',word:holiday?'放假':makeup?'补班':off?'周末休息':'正常上班'}
  }
  const days=Array.from({length:365}, (_,n)=>{
    const date=new Date(Date.UTC(2027,0,1+n))
    const month=date.getUTCMonth()+1, day=date.getUTCDate(), dow=date.getUTCDay()
    const id=month*100+day, old=status(2021,id,dow), now=status(2027,id,dow)
    return {month,day,dow,id,old,now,changed:old.off!==now.off,week:'日一二三四五六'[dow]}
  })
  return {days, flips:days.filter(a=>a.changed),find:id=>days.find(a=>a.id===id)}
})()
