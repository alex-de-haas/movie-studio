import {departmentIcon} from './department-icons.js';
// A forecast ribbon. Time preview never advances the studio simulation.
export function timelineHorizonEnd(start) {
 const year=start.getUTCFullYear(),month=start.getUTCMonth()+3;
 const lastDay=new Date(Date.UTC(year,month+1,0)).getUTCDate();
 return new Date(Date.UTC(year,month,Math.min(start.getUTCDate(),lastDay)));
}
// Reserve one slot per event, then use the remaining width for real time gaps.
export function timelineEventPositions(days,horizon,width,size=28) {
 const available=Math.max(0,width-size),step=days.length>1?Math.min(36,available/(days.length-1)):0;
 const timeSpace=Math.max(0,available-step*Math.max(0,days.length-1));
 return days.map((day,i)=>i*step+Math.max(0,Math.min(1,day/horizon))*timeSpace);
}
export function createStudioTimeline({events,elapsed,onOpen,onDateChange=()=>{}}) {
 let offset=0,timer=null;
 const date=day=>new Date(Date.UTC(1924,8,12+day));
 const label=day=>date(day).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
 const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const previewLimit=()=>Math.round((timelineHorizonEnd(date(elapsed()))-date(elapsed()))/86400000);
 function render(){
  const today=elapsed()+offset,end=timelineHorizonEnd(date(today));
  const markers=events().filter(e=>Number.isFinite(e.days)&&e.days>=0&&elapsed()+Math.ceil(e.days)>=today&&date(elapsed()+Math.ceil(e.days))<=end).sort((a,b)=>a.days-b.days);
  const width=document.querySelector('.timeline-track')?.clientWidth||Math.max(1,innerWidth-(innerWidth<=620?170:innerWidth<=1000?200:240)-48);
  const positions=timelineEventPositions(markers.map(e=>Math.ceil(e.days)-offset),(end-date(today))/86400000,width);
  return `<section class="studio-timeline" aria-label="Upcoming studio events · next three months"><div class="timeline-now"><button data-action="calendar" aria-label="Open calendar · ${label(today)}${offset?' · Time preview':''}"><time datetime="${date(today).toISOString().slice(0,10)}">${label(today)}</time></button><div class="timeline-preview-controls"><button data-action="timeline-play" aria-label="${timer?'Pause time preview':'Preview time passing'}" title="${timer?'Pause time preview':'Preview time passing'}">${timer?'Ⅱ':'▷'}</button>${offset||timer?'<button data-action="timeline-reset" aria-label="Return to today" title="Return to today">↺</button>':''}</div></div><div class="timeline-window"><div class="timeline-track"><div class="timeline-line" aria-hidden="true"></div>${markers.map((e,i)=>{
   const remaining=Math.ceil(e.days)-offset,description=`${e.name} · ${e.milestone}. ${label(elapsed()+Math.ceil(e.days))} · ${remaining?`in ${remaining} ${remaining===1?'day':'days'}`:'due today'}.`;
   return `<button class="timeline-event event-${e.kind}" style="left:${positions[i]}px" data-action="timeline-event" data-id="${escape(e.key)}" aria-label="${escape(description)}" data-help="${escape(description)}" aria-describedby="attribute-tooltip">${departmentIcon(e.kind)}</button>`;
  }).join('')||'<span class="timeline-empty">No events in the next three months</span>'}</div></div></section>`;
 }
 function paint(){
  onDateChange(date(elapsed()+offset));
  const el=document.querySelector('.studio-timeline');if(!el)return;
  const focused=el.contains(document.activeElement)?{action:document.activeElement.dataset.action,id:document.activeElement.dataset.id}:null;
  const positions=new Map([...el.querySelectorAll('.timeline-event')].map(button=>[button.dataset.id,button.getBoundingClientRect().left]));
  el.outerHTML=render();
  const replacement=document.querySelector('.studio-timeline');
  if(focused)[...replacement.querySelectorAll('[data-action]')].find(button=>button.dataset.action===focused.action&&button.dataset.id===focused.id)?.focus({preventScroll:true});
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)for(const button of replacement.querySelectorAll('.timeline-event')){
   const before=positions.get(button.dataset.id);if(before===undefined)continue;
   const distance=before-button.getBoundingClientRect().left;
   if(distance)button.animate([{transform:`translateX(${distance}px)`},{transform:'translateX(0)'}],{duration:600,easing:'ease-in-out'});
  }
 }
 function stop(){clearInterval(timer);timer=null;}
 function handle(action,id){
  if(action==='timeline-play'){
   if(timer)stop();else {if(offset>=previewLimit())offset=0;timer=setInterval(()=>{offset=Math.min(previewLimit(),offset+1);if(offset===previewLimit())stop();paint();},900);}paint();
  }
  if(action==='timeline-reset'){stop();offset=0;paint();}
  if(action==='timeline-event'){
   stop();const event=events().find(e=>e.key===id);if(event)onOpen(event);else paint();
  }
 }
 let resizeFrame;
 window.addEventListener('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(paint);});
 return {render,handle,currentDate:()=>date(elapsed()+offset)};
}
