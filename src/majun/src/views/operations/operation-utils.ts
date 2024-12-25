import * as dayjs from 'dayjs'
import * as isoWeek from 'dayjs/plugin/isoWeek'
dayjs.extend(isoWeek)

type UnitType = 'month' | 'year'
interface TimeStructure {
  startTime: string
  endTime: string
  comparisonStart: string
  comparisonEnd: string
}
interface HMS {
  hours: number
  minute: number
  second: number
}

//计算天和对比天
function conputedDay(isPreDay: boolean): TimeStructure {
  let startTime: string
  let endTime: string
  let comparisonStart: string
  let comparisonEnd: string
  if (isPreDay) {
    //今天和对比天
    startTime = dayjs().format('YYYY-MM-DD')
    endTime = startTime
    comparisonStart = dayjs()
      .subtract(1, 'day')
      .format('YYYY-MM-DD')
    comparisonEnd = comparisonStart
  } else {
    //昨天和对比天
    startTime = dayjs()
      .subtract(1, 'day')
      .format('YYYY-MM-DD')
    endTime = startTime
    comparisonStart = dayjs()
      .subtract(2, 'day')
      .format('YYYY-MM-DD')
    comparisonEnd = comparisonStart
  }
  return {
    startTime,
    endTime,
    comparisonStart,
    comparisonEnd
  }
}
// 计算周和对比周
function conputedWeek(isPreWeek: boolean) {
  let startTime: string
  let endTime: string
  let comparisonStart: string
  let comparisonEnd: string
  if (isPreWeek) {
    //本周和对比周
    startTime = dayjs()
      .startOf('isoWeek')
      .format('YYYY-MM-DD')
    endTime = dayjs()
      .add(1, 'day')
      .format('YYYY-MM-DD')
    comparisonStart = dayjs()
      .startOf('isoWeek')
      .subtract(7, 'day')
      .format('YYYY-MM-DD')
    comparisonEnd = dayjs()
      .endOf('isoWeek')
      .subtract(6, 'day')
      .format('YYYY-MM-DD')
  } else {
    //上周和对比周
    startTime = dayjs()
      .startOf('isoWeek')
      .subtract(7, 'day')
      .format('YYYY-MM-DD')
    endTime = dayjs()
      .endOf('isoWeek')
      .subtract(6, 'day')
      .format('YYYY-MM-DD')
    comparisonStart = dayjs()
      .startOf('isoWeek')
      .subtract(14, 'day')
      .format('YYYY-MM-DD')
    comparisonEnd = dayjs()
      .endOf('isoWeek')
      .subtract(13, 'day')
      .format('YYYY-MM-DD')
  }
  return {
    startTime,
    endTime,
    comparisonStart,
    comparisonEnd
  }
}
//计算年月和对比年月
function conputedMonthOrYear(
  isPreMonth: boolean,
  type: UnitType,
  date?: string
): TimeStructure {
  let startTime: string
  let endTime: string
  let comparisonStart: string
  let comparisonEnd: string
  let time: any
  if (date) {
    time = dayjs(date)
  } else {
    time = dayjs()
  }
  if (isPreMonth) {
    startTime = time.startOf(type).format('YYYY-MM-DD')
    endTime = time.add(1, 'day').format('YYYY-MM-DD')
    comparisonStart = time
      .subtract(1, type)
      .startOf(type)
      .format('YYYY-MM-DD')
    comparisonEnd = time
      .subtract(1, type)
      .endOf(type)
      .add(1, 'day')
      .format('YYYY-MM-DD')
  } else {
    startTime = time
      .subtract(1, type)
      .startOf(type)
      .format('YYYY-MM-DD')
    endTime = time
      .subtract(1, type)
      .endOf(type)
      .add(1, 'day')
      .format('YYYY-MM-DD')
    comparisonStart = time
      .subtract(2, type)
      .startOf(type)
      .format('YYYY-MM-DD')
    comparisonEnd = time
      .subtract(2, type)
      .endOf(type)
      .add(1, 'day')
      .format('YYYY-MM-DD')
  }
  return {
    startTime,
    endTime,
    comparisonStart,
    comparisonEnd
  }
}
// 计算最近一个月
function conputedLastMonth(): TimeStructure {
  let startTime: string
  let endTime: string
  let comparisonStart: string
  let comparisonEnd: string
  endTime = dayjs().format('YYYY-MM-DD')
  startTime = dayjs()
    .subtract(29, 'day')
    .format('YYYY-MM-DD')
  comparisonEnd = dayjs()
    .subtract(30, 'day')
    .format('YYYY-MM-DD')
  comparisonStart = dayjs()
    .subtract(59, 'day')
    .format('YYYY-MM-DD')
  return {
    startTime,
    endTime,
    comparisonStart,
    comparisonEnd
  }
}
// 计算最近3个月
function conputedLastThreeMonth(): TimeStructure {
  let startTime: string
  let endTime: string
  let comparisonStart: string
  let comparisonEnd: string
  endTime = dayjs().format('YYYY-MM-DD')
  startTime = dayjs()
    .subtract(89, 'day')
    .format('YYYY-MM-DD')
  comparisonEnd = dayjs()
    .subtract(90, 'day')
    .format('YYYY-MM-DD')
  comparisonStart = dayjs()
    .subtract(179, 'day')
    .format('YYYY-MM-DD')
  return {
    startTime,
    endTime,
    comparisonStart,
    comparisonEnd
  }
}
// 计算最近半年
function conputedLastSixMonth(): TimeStructure {
  let startTime: string
  let endTime: string
  let comparisonStart: string
  let comparisonEnd: string
  endTime = dayjs().format('YYYY-MM-DD')
  startTime = dayjs()
    .subtract(179, 'day')
    .format('YYYY-MM-DD')
  comparisonEnd = dayjs()
    .subtract(180, 'day')
    .format('YYYY-MM-DD')
  comparisonStart = dayjs()
    .subtract(359, 'day')
    .format('YYYY-MM-DD')
  return {
    startTime,
    endTime,
    comparisonStart,
    comparisonEnd
  }
}

// 时间转换
function formatsTime(time: number, isTime: boolean): string | HMS {
  if (time < 0) return '--'
  let timeStr = ''
  let minute = 0
  let second = 0
  let hours = 0

    if (time < 60) {
      second=time
    } else if (time >= 60 && time < 3600) {
      minute = parseInt((time / 60).toString())
      second = parseInt((time % 60).toString())
      timeStr = `${minute}min` + (second ? `-${second}s` : '')
    } else {
      let t = parseInt((time % 3600).toString())
      hours = parseInt((time / 3600).toString())
      minute = parseInt((t / 60).toString())
      second = parseInt((t % 60).toString())
    }
    if(isTime){
        return {hours,minute,second }
     }else{
       timeStr =
       `${hours}h` +
       (minute ? `-${minute}min` : '') +
       (second ? `-${second}s` : '')
       return timeStr
     }
}

//自由对比时间计算
function computedTime(start:string,end:string){
    let startTime: string=start
    let endTime: string=dayjs(end).add(1,'day').format('YYYY-MM-DD')
    let comparisonStart: string
    let comparisonEnd: string
    let diffDay:number=dayjs(end).diff(dayjs(startTime),'day')
     comparisonStart=dayjs(startTime).subtract(diffDay, 'day').format('YYYY-MM-DD')
     comparisonEnd=dayjs(end).subtract((diffDay-1), 'day').format('YYYY-MM-DD')
    return {
        startTime,
        endTime,
        comparisonStart,
        comparisonEnd
    }
}

export {
    conputedMonthOrYear,
    conputedDay,
    conputedWeek,
    conputedLastMonth,
    conputedLastThreeMonth,
    conputedLastSixMonth,
    formatsTime,
    computedTime
}
