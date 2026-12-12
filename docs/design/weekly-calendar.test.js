import {describe,it,expect} from 'vitest';
import {calendarDays,calendarSpan,calendarLanes,createCalendarPlans,calendarRange} from './weekly-calendar.js';
const date=value=>new Date(`${value}T00:00:00Z`);
describe('daily calendar dates and lanes',()=>{
 it('groups days by month across year and leap-day boundaries',()=>{
  const {days,months}=calendarDays(date('1924-12-29'),10);
  expect(days[0].toISOString().slice(0,10)).toBe('1924-12-29');
  expect(months.map(({column,span,label})=>({column,span,label}))).toEqual([{column:1,span:3,label:'December 1924'},{column:4,span:7,label:'January 1925'}]);
  expect(calendarDays(date('1924-02-29'),7).months.map(m=>m.span)).toEqual([1,6]);
 });
 it('positions stages by day, including midweek handoffs',()=>{
  const first=date('1924-09-08');
  expect(calendarSpan(date('1924-09-12'),date('1924-09-20'),first)).toEqual({column:5,span:8});
  expect(calendarSpan(date('1924-09-20'),date('1924-09-21'),first)).toEqual({column:13,span:1});
 });
 it('clips intervals and omits empty or out-of-window work',()=>{
  const first=date('1924-09-08');
  expect(calendarSpan(date('1924-09-01'),date('1924-09-10'),first,14)).toEqual({column:1,span:2});
  expect(calendarSpan(date('1924-09-15'),date('1924-10-15'),first,14)).toEqual({column:8,span:7});
  expect(calendarSpan(date('1924-09-01'),date('1924-09-08'),first,14)).toBeNull();
  expect(calendarSpan(date('1924-09-22'),date('1924-09-23'),first,14)).toBeNull();
  expect(calendarSpan(first,first,first)).toBeNull();
 });
 it('keeps sequential stages on one lane and separates genuine overlapping work',()=>{
  const task=(id,start,end)=>({id,start:date(start),end:date(end)});
  const tasks=[task('post','1924-10-14','1924-11-01'),task('prep','1924-09-12','1924-09-20'),task('prod','1924-09-20','1924-10-14'),task('publicity','1924-10-01','1924-10-20')];
  const lanes=calendarLanes(tasks,date('1924-09-08'));
  expect(Object.fromEntries(lanes.map(e=>[e.id,e.lane]))).toEqual({prep:1,prod:1,publicity:2,post:1});
  expect(lanes.find(e=>e.id==='prep').position.column+lanes.find(e=>e.id==='prep').position.span).toBe(lanes.find(e=>e.id==='prod').position.column);
 });
});

describe('retained calendar stage dates',()=>{
 it('preserves full dates as time advances and the remaining duration shrinks',()=>{
  const plans=createCalendarPlans(),source={};
  const first=plans(source,{stage:'writing',start:date('1924-09-01'),today:date('1924-09-12'),remaining:18});
  const lastDay=plans(source,{stage:'writing',today:date('1924-09-29'),remaining:1});
  expect(lastDay).toEqual(first);
  expect(calendarRange(lastDay,date('1924-09-29')).count).toBe(29);
  expect(calendarRange(lastDay,date('1924-10-10')).entries).toHaveLength(1);
 });
 it('advances the start only on official completion, retaining future stages',()=>{
  const plans=createCalendarPlans(),source={},future=[['production',24],['postproduction',18]];
  const first=plans(source,{stage:'preproduction',start:date('1924-09-01'),today:date('1924-09-12'),remaining:8,future});
  const completed=plans(source,{stage:'preproduction',today:date('1924-09-20'),remaining:0,future,completed:true});
  expect(completed).toHaveLength(2);
  expect(calendarRange(completed,date('1924-09-20')).start).toEqual(first[1].start);
  const production=plans(source,{stage:'production',today:date('1924-09-22'),remaining:22,future:[['postproduction',18]]});
  expect(production[0].start).toEqual(first[1].start);
  expect(production[0].planned).toBe(false);
 });
 it('includes long research and recovery periods, with no fixed horizon cutoff',()=>{
  const entries=[{stage:'research',start:date('1924-06-01'),end:date('1925-06-01')},{stage:'administration',start:date('1924-05-01'),end:date('1924-06-01'),completed:true}];
  const range=calendarRange(entries,date('1924-09-12'));
  expect(range.start).toEqual(date('1924-06-01'));expect(range.count).toBe(365);
  expect(calendarDays(range.start,range.count).days.at(-1)).toEqual(date('1925-05-31'));
  const empty=calendarRange([],date('1924-09-12'));expect(empty.count).toBe(1);
 });
});
