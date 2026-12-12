import {projectProgress} from './project-progress.js';
// Central R&D study: one staffed engineer position leads one concurrent team.
export function createResearchDepartment({people,availableEngineers,canWork,topics,state,mini,money,openDialog,refresh,closeDialog,notify}) {
 let highlightedTopic=null;
 const engineers=people.filter(p=>p.role==='engineer');
 const lab={level:1,manager:'m_market_3',teams:Array.from({length:8},(_,i)=>({engineer:i<2?engineers[i].id:null,topic:null}))};
 const capacity=()=>[0,2,5,8][lab.level];
 const visible=()=>lab.teams.slice(0,capacity());
 const person=id=>people.find(p=>p.id===id);
 const topic=id=>topics.find(d=>d.id===id);
 const duration=id=>({writing:21,preproduction:28,production:35,postproduction:42,distribution:21,administration:28})[id];
 const researchFor=t=>t.topic?state.research[t.topic]:null;
 const running=t=>t.engineer&&canWork(t.engineer)&&lab.manager&&researchFor(t)?.progress<100;
 const dailyRate=t=>{const p=person(t.engineer);return p?100/duration(t.topic)*(.75+.005*(p.base[0]+p.base[1])/2):0;};
 const daysLeft=t=>Math.ceil((100-researchFor(t).progress)/dailyRate(t));
 // Two previously commissioned examples make parallel progress visible on first opening.
 for(const [i,id,progress] of [[0,'postproduction',38],[1,'production',62]]){
  lab.teams[i].topic=id;state.research[id]={person:lab.teams[i].engineer,progress};
 }
 function staff(i) {
  const id=i==='manager'?lab.manager:lab.teams[i].engineer,p=person(id);
  return `<div class="desk-person">${p?mini(p):`<button class="desk-vacancy" data-action="staff-picker" data-id="rd-${i}" aria-label="Assign ${i==='manager'?'R&D manager':`engineer to position ${Number(i)+1}`}"><span aria-hidden="true">+</span><span>${i==='manager'?'Assign manager':'Assign engineer'}</span></button>`}</div>`;
 }
 function project(t,i) {
  const d=topic(t.topic),r=researchFor(t),p=person(t.engineer);
  if(!d)return '';
  const drawing='<svg class="rd-blueprint-drawing" viewBox="0 0 260 130" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="1"><circle cx="75" cy="65" r="40"/><circle cx="75" cy="65" r="27"/><circle cx="75" cy="65" r="8"/><path d="M23 65h104M75 13v104M116 38h102v54H116M140 38v54m54-54v54M128 21h90m-90-5v10m90-10v10M35 119h80m-80-5v10m80-10v10"/><path d="M75 25l65 13M75 105l65-13M154 48h27v34h-27z"/></g></svg>';
  return `<article class="rd-project ${highlightedTopic===d.id?'is-timeline-target':''}" data-research-id="${d.id}" tabindex="-1" aria-label="${d.topic} research"><div class="rd-project-heading"><small>${d.name}</small><button class="rd-topic-title" data-action="rd-details" data-id="${d.id}">${d.topic}</button></div>${p?`<button class="rd-attached-engineer" style="--grade:var(--${p.rarity})" data-action="inspect" data-id="${p.id}" aria-label="Inspect ${p.name}" title="${p.name} · ${d.topic}"><img src="assets/${p.art}" alt=""></button>`:`<button class="rd-attached-engineer rd-attached-vacancy" data-action="staff-picker" data-id="rd-${i}" aria-label="Assign engineer to ${d.topic}" title="Assign a research engineer"><span aria-hidden="true">+</span><small>Assign<br>Research engineer</small></button>`}<p>${d.unlock}</p>${drawing}<div class="rd-project-progress">${projectProgress({label:r.progress>=100?'Research complete':'Research',detail:p?.name||'Waiting for staff',progress:r.progress,days:r.progress>=100?0:running(t)?daysLeft(t):null,name:d.topic})}</div>${r.progress>=100?`<button class="rd-next-research" data-action="rd-catalog" data-id="${i}" ${!t.engineer||!lab.manager?'disabled':''}>Choose next technology</button>`:''}</article>`;
 }
 function actions(){return `<button data-action="rd-catalog" data-id="all">Technologies</button><button data-action="rd-advance" ${visible().some(running)?'':'disabled'}>Advance 7 days</button>`;}
 function board(){
  const teams=visible(),projects=teams.map(project).join(''),available=lab.manager&&teams.some((t,i)=>freeTeam(i));
  return `<section class="rd-project-board" aria-label="Research projects">${projects}${available?'<button class="rd-new-research" data-action="rd-catalog" data-id="all"><span aria-hidden="true">+</span><strong>New research</strong><small>Assign an available engineer</small></button>':''}${!projects&&!available?'<p class="empty">Assign a manager and an engineer to begin research.</p>':''}</section>`;
 }
 const freeTeam=i=>{const t=lab.teams[i];return i<capacity()&&t&&(!researchFor(t)||researchFor(t).progress>=100)&&availableEngineers().length>0;};
 function catalog(team='all') {
  const hasFree=lab.manager&&visible().some((t,i)=>freeTeam(i));
  openDialog(team==='all'?'Research technologies':`Technology for ${person(lab.teams[team].engineer)?.name||'an engineer'}`,`<div class="rd-catalog">${topics.map(d=>{
   const r=state.research[d.id],done=r?.progress>=100,assigned=lab.teams.findIndex(t=>t.topic===d.id&&r?.progress<100);
   const status=done?'Researched':assigned>=0?`${person(lab.teams[assigned].engineer)?.name||'Waiting for staff'} · ${Math.floor(r.progress)}%`:money(d.cost);
   return `<button class="rd-technology" data-action="rd-plan" data-id="${team}:${d.id}" ${r||!hasFree?'disabled':''}><img src="assets/building-${d.image}.png" alt=""><span><small>${d.name}</small><strong>${d.topic}</strong><span>${d.unlock}</span><b>${status}</b></span></button>`;
  }).join('')}</div>${!hasFree?`<p class="panel-note">${!lab.manager?'Assign an R&D manager to begin research.':'Every engineer is occupied. Assign another engineer or wait for a project to finish.'}</p>`:''}`,'Technologies developed here unlock capabilities across the studio.');
 }
 function plan(team,id) {
  if(state.research[id]||!topic(id))return;
  
  openDialog(`Choose an engineer · ${topic(id).topic}`,`<div class="desk-picker">${availableEngineers().map(p=>`<button class="compact" style="--grade:var(--${p.rarity})" data-action="rd-begin" data-id="${p.id}:${id}" aria-label="Assign ${p.name}"><img src="assets/${p.art}" alt=""><span class="mini-copy"><strong>${p.name}</strong><small>Research engineer<br>Begin · ${money(topic(id).cost)}</small></span></button>`).join('')}</div>`,'Choose an available hired engineer.');
 }
 function start(personId,id) {
  const d=topic(id),i=visible().findIndex((t,i)=>freeTeam(i));if(!d||!lab.manager||i<0||!availableEngineers().some(p=>p.id===personId)||state.research[id])return;
  if(state.cash<d.cost){notify('Not enough funds for this research.');return;}
  state.cash-=d.cost;lab.teams[i].engineer=personId;lab.teams[i].topic=id;state.research[id]={person:personId,progress:0};closeDialog();refresh();notify(`${d.topic} assigned to ${person(personId).name}.`);
 }

 function handle(action,id) {
  if(action==='rd-catalog')catalog(id);
  if(action==='rd-plan'){const [team,d]=id.split(':');plan(team,d);}
  if(action==='rd-begin'){const [i,d]=id.split(':');start(i,d);}
  if(action==='rd-advance'){
   if(!visible().some(running))return;
   for(const t of visible().filter(running)){const r=researchFor(t);r.progress=Math.min(100,r.progress+7*dailyRate(t));}
   state.elapsed+=7;refresh();notify('Seven days passed for all active research projects.');
  }
  if(action==='rd-details'){
   const d=topic(id),r=state.research[id];if(!d||!r)return;
   openDialog(d.topic,`<div class="desk-task-details"><p>${d.name} · ${d.unlock}</p><h3>${Math.floor(r.progress)}% complete</h3><progress max="100" value="${r.progress}" aria-label="Research progress"></progress><p>${person(r.person)?.name||'No engineer assigned'}</p><p>${r.progress>=100?'This technology is now available to the studio.':'The assigned engineer works in parallel with the other researchers.'}</p></div>`);
  }
 }
 function reveal(id){
  highlightedTopic=id;refresh();
  const project=document.querySelector(`[data-research-id="${CSS.escape(id)}"]`);
  if(project){project.focus({preventScroll:true});project.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});}
 }
 return {reveal,forecasts:()=>visible().filter(running).map(t=>({key:`research-${t.topic}`,kind:'research',dept:'research',name:topic(t.topic).topic,milestone:'Technology ready',days:daysLeft(t),action:'rd-details',id:t.topic})),slots:()=>[{id:'rd-manager',label:'R&D manager',role:'manager',get:()=>lab.manager,set:id=>{lab.manager=id;}},...lab.teams.map((t,i)=>({active:i<capacity(),hasProject:!!researchFor(t)&&researchFor(t).progress<100,id:`rd-${i}`,label:`R&D engineer ${i+1}`,role:'engineer',get:()=>t.engineer,set:id=>{t.engineer=id;const r=researchFor(t);if(r)r.person=id;}}))],board,actions,handle,activity:()=>lab.teams.filter(t=>researchFor(t)?.progress<100).map(t=>({name:topic(t.topic).topic,status:running(t)?'Researching':'Waiting for staff',progress:Math.floor(researchFor(t).progress),days:running(t)?daysLeft(t):null})),setLevel(value){const n=Number(value);if(![1,2,3].includes(n))return;if(n===1&&lab.teams.slice(2).some(t=>t.engineer||(researchFor(t)&&researchFor(t).progress<100))){notify('Unassign engineers from the extra positions and finish their research before previewing level 1.');return;}lab.level=n;refresh();}};
}
