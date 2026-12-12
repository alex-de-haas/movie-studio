import {departmentIcon} from './department-icons.js';

const DAY=86400000;
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const dateLabel=date=>date.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
export function calendarDays(today,count=1){
 const first=new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),today.getUTCDate()));
 const days=Array.from({length:count},(_,i)=>new Date(+first+i*DAY));
 const months=[];
 days.forEach((date,i)=>{
  const key=`${date.getUTCFullYear()}-${date.getUTCMonth()}`;
  if(months.at(-1)?.key===key)months.at(-1).span++;
  else months.push({key,column:i+1,span:1,label:date.toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'})});
 });
 return {days,months};
}
// Half-open dates keep adjacent stages touching without occupying the same day.
export function calendarSpan(start,end,firstDay,count=91){
 if(!Number.isFinite(+start)||!Number.isFinite(+end)||end<=start)return null;
 const first=Math.floor((start-firstDay)/DAY),last=Math.ceil((end-firstDay)/DAY)-1;
 if(last<0||first>=count)return null;
 return {column:Math.max(0,first)+1,span:Math.min(count-1,last)-Math.max(0,first)+1};
}
export function calendarLanes(entries,firstDay,count=91){
 const ends=[];
 return entries.map(e=>({...e,position:calendarSpan(e.start,e.end,firstDay,count)})).filter(e=>e.position).sort((a,b)=>a.start-b.start||b.end-a.end).map(e=>{
  let lane=ends.findIndex(end=>end<=e.position.column);
  if(lane<0)lane=ends.length;
  ends[lane]=e.position.column+e.position.span;
  return {...e,lane:lane+1};
 });
}
// Save stage dates once; elapsed time and remaining-work counters do not resize them.
export function createCalendarPlans(){
 const plans=new WeakMap();
 return (source,{stage,start,today,remaining,future=[],completed=false})=>{
  let stages=plans.get(source);if(!stages){stages=new Map();plans.set(source,stages);}
  if(!stages.has(stage)&&!Number.isFinite(remaining))return [];
  if(!stages.has(stage))stages.set(stage,{stage,start:new Date(start||today),end:new Date(+today+Math.max(1,Math.ceil(remaining))*DAY)});
  let previous=stages.get(stage);
  for(const [kind,days] of future){
   if(!stages.has(kind))stages.set(kind,{stage:kind,start:new Date(previous.end),end:new Date(+previous.end+days*DAY)});
   previous=stages.get(kind);
  }
  return [stage,...future.map(([kind])=>kind)].filter((kind,i)=>i>0||!completed).map((kind,i)=>({...stages.get(kind),planned:kind!==stage}));
 };
}
export function calendarRange(entries,today){
 const visible=entries.filter(e=>!e.completed&&Number.isFinite(+e.start)&&Number.isFinite(+e.end)&&e.end>e.start);
 const start=visible.length?new Date(Math.min(...visible.map(e=>+e.start))):new Date(today);
 const end=visible.length?new Date(Math.max(...visible.map(e=>+e.end))):new Date(+start+DAY);
 return {entries:visible,start,end,count:Math.max(1,Math.ceil((end-start)/DAY))};
}
export function dailyCalendar(entries,today,unscheduled=[]){
 const range=calendarRange(entries,today);entries=range.entries;
 const {days,months}=calendarDays(range.start,range.count),names=[...new Set(entries.map(e=>e.name))];
 const rows=names.map(name=>`<section class="weekly-project" aria-label="${escape(name)} schedule">${calendarLanes(entries.filter(e=>e.name===name),days[0],days.length).map(e=>{
  const {column,span}=e.position;
  const detail=`${e.name} · ${e.label} · ${dateLabel(e.start)} – ${dateLabel(new Date(+e.end-DAY))}${e.planned?' · Planned':''}`;
  return `<button class="weekly-bar ${e.planned?'is-planned':''}" style="grid-column:${column} / span ${span};grid-row:${e.lane}" data-action="calendar-project" data-id="${escape(e.id)}" data-help="${escape(detail)}" aria-label="${escape(detail)}" title="${escape(detail)}">${departmentIcon(e.stage)}<span><strong>${escape(e.name)}</strong></span></button>`;
 }).join('')}</section>`).join('');
 return `<div class="weekly-scroll" tabindex="0" aria-label="Daily project schedule"><div class="weekly-board" data-start="${days[0].toISOString()}" data-days="${days.length}" style="--calendar-days:${days.length};width:${days.length*24}px"><div class="weekly-header"><div class="calendar-months">${months.map(m=>`<strong style="grid-column:${m.column} / span ${m.span}">${m.label}</strong>`).join('')}</div><div class="calendar-days">${days.map(d=>`<time datetime="${d.toISOString().slice(0,10)}" title="${dateLabel(d)}" class="${d.getUTCDay()===0||d.getUTCDay()===6?'is-weekend ':''}${d.toISOString().slice(0,10)===today.toISOString().slice(0,10)?'is-current':''}">${d.getUTCDate()}</time>`).join('')}</div></div><div class="calendar-today-line" aria-hidden="true" style="left:${Math.max(0,Math.min(days.length-0.5,(today-days[0])/DAY+0.5))*24}px"></div><div class="weekly-projects">${rows||'<p>No scheduled projects.</p>'}</div></div></div>${unscheduled.length?`<p class="weekly-unscheduled">Waiting for staff · ${unscheduled.map(escape).join(', ')}</p>`:''}`;
}
