import { CalendarDays, Clapperboard, ClipboardList, Feather, Film, Hammer, Ticket } from 'lucide-react';
import type { ScheduleBlock } from './studioSchedule';
import { dayDistance } from './studioSchedule';
import { addCalendarDays } from '@/domain/productionTiming';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ControlTooltip } from '@/components/ui/control-tooltip';

export const scheduleIcons = {script:Feather,preprod:ClipboardList,prod:Clapperboard,post:Film,release:Ticket,building:Hammer};
export const displayDate = (date:string) => new Date(date+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const description = (b:ScheduleBlock) => `${b.title} · ${b.note} · ${displayDate(b.start)} – ${displayDate(addCalendarDays(b.end,-1))}`;
export function StudioEventRibbon({blocks,today,onOpen}:{blocks:ScheduleBlock[];today:string;onOpen:(route:string)=>void}) {
  const events=blocks.filter(b=>!b.planned && b.end>=today && dayDistance(today,b.end)<=92).sort((a,b)=>a.end.localeCompare(b.end));
  return <div className="studio-event-ribbon" aria-label="Upcoming studio events"><div className="studio-event-track">
    {events.map((block,index)=>{const Icon=scheduleIcons[block.stage];const days=dayDistance(today,block.end);return <ControlTooltip key={block.id} text={`${block.title} · ${block.note} · ${displayDate(block.end)} · ${days} days`}><button style={{marginLeft:index?Math.min(38,Math.max(0,dayDistance(events[index-1].end,block.end)*3)):0}} aria-label={`${block.title} · ${block.note} · ${days} days`} onClick={()=>onOpen(block.route)}><Icon size={18}/></button></ControlTooltip>;})}
    {!events.length&&<span className="studio-no-events">No scheduled milestones</span>}
  </div></div>;
}
export function StudioCalendar({open,onOpenChange,blocks,today,onOpen}:{open:boolean;onOpenChange:(open:boolean)=>void;blocks:ScheduleBlock[];today:string;onOpen:(route:string)=>void}) {
  const start=blocks.length?blocks.reduce((s,b)=>b.start<s?b.start:s,blocks[0].start):today;
  const end=blocks.reduce((s,b)=>b.end>s?b.end:s,addCalendarDays(start,1));
  const count=Math.max(1,dayDistance(start,end));
  const days=Array.from({length:count},(_,i)=>addCalendarDays(start,i));
  const months: {key:string;start:number;count:number}[]=[];
  days.forEach((d,i)=>{const key=d.slice(0,7);const previous=months[months.length-1];if(previous?.key===key)previous.count++;else months.push({key,start:i,count:1});});
  const rows=[...new Set(blocks.map(b=>b.row))];
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="studio-calendar-dialog"><DialogHeader><DialogTitle>Studio calendar</DialogTitle><DialogDescription className="sr-only">Film stages and construction. Planned dates are estimates; select an activity to see its details.</DialogDescription></DialogHeader>
    {blocks.length?<div className="studio-calendar-scroll" tabIndex={0} role="region" aria-label="Daily studio schedule"><div className="studio-calendar-board" style={{width:count*26}}>
      <div className="studio-calendar-months">{months.map(m=><div key={m.key} style={{width:m.count*26}}>{new Date(m.key+'-01T00:00:00Z').toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'})}</div>)}</div>
      <div className="studio-calendar-days">{days.map(d=><time dateTime={d} key={d} title={displayDate(d)} className={d===today?'is-today':''}>{Number(d.slice(-2))}</time>)}</div>
      <div className="studio-calendar-rows">
        {today>=start&&today<end&&<div className="studio-today-line" style={{left:dayDistance(start,today)*26+13}} aria-label={`Current date: ${displayDate(today)}`}/>}
        {rows.map(row=><div className="studio-calendar-row" key={row}>{blocks.filter(b=>b.row===row).map(block=>{const Icon=scheduleIcons[block.stage];return <ControlTooltip key={block.id} text={description(block)}><button className={`studio-calendar-bar${block.planned?' is-planned':''}`} aria-label={description(block)} style={{left:dayDistance(start,block.start)*26,width:Math.max(24,dayDistance(block.start,block.end)*26-2)}} onClick={()=>{onOpenChange(false);onOpen(block.route);}}><Icon size={16}/><strong>{block.title}</strong></button></ControlTooltip>;})}</div>)}
      </div>
    </div></div>:<div className="studio-calendar-empty"><CalendarDays size={36}/><p>No activities scheduled yet.</p></div>}
  </DialogContent></Dialog>;
}
