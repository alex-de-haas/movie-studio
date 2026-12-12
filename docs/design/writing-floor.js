// Writing assignments for the card-based department study; no campaign data is changed.
export function createWritingFloor({people, availableWriters:rosterWriters, canAssign, openDialog, refresh, closeDialog}) {
 const capacities=[0,2,5,10];
 const writers=people.filter(p=>p.role==='screenwriter');
 const floor={level:2,manager:'m_script_1',seats:Array.from({length:10},(_,i)=>({person:i<2?writers[i].id:null,task:i===0?{name:'Night on Harbor Street',kind:'Writing',genre:'Noir',progress:38,days:18}:null}))};
 const person=id=>people.find(p=>p.id===id);
 const slot=i=>i==='manager'?{person:floor.manager}:floor.seats[Number(i)];
 const active=()=>floor.seats.slice(0,capacities[floor.level]);
 function availableWriters(){return floor.manager&&active().some(s=>!s.task)?rosterWriters():[];}
 function newScreenplayButton(){const enabled=availableWriters().length>0;return `<button data-action="desk-new-screenplay" ${enabled?'':'disabled'} title="${enabled?'Choose an available screenwriter':!floor.manager?'Assign an office manager first':'No available screenwriters'}">Write new screenplay</button>`;}
 function newScreenplay(){
  const available=availableWriters();if(!available.length)return;
  openDialog('Write new screenplay',`<div class="desk-picker">${available.map(p=>{return `<button class="compact" style="--grade:var(--${p.rarity})" data-action="desk-start" data-id="${p.id}:writing" aria-label="Write with ${p.name}"><img src="assets/${p.art}" alt=""><span class="mini-copy"><strong>${p.name}</strong><small>Available screenwriter</small></span></button>`;}).join('')}</div>`,'Choose a screenwriter for The Glass Orchard, a new sample screenplay.');
 }
 function handle(action,id) {
  if(action==='desk-new-screenplay')newScreenplay();
  if(action==='desk-start') {
   const [personId,kind]=id.split(':'),s=active().find(s=>!s.task);if(!s||!floor.manager||!canAssign(personId))return;
   for(const other of floor.seats)if(!other.task&&other.person===personId)other.person=null;
   s.person=personId;
   s.task=kind==='revision'?{name:'A Place by the River',kind:'Revision',genre:'Drama',progress:0,days:7}:{name:'The Glass Orchard',kind:'Writing',genre:'Drama',progress:0,days:24};
   closeDialog();refresh();
  }
  if(action==='desk-task') {
   const s=slot(id),t=s.task;if(!t)return;
   openDialog(t.name,`<div class="desk-task-details"><p>${t.kind} · ${t.genre}</p><h3>${t.progress}% complete</h3><progress max="100" value="${t.progress}" aria-label="Screenplay progress"></progress><p>${t.days} working days remaining</p><p>${person(s.person)?.name||'No writer assigned'}</p>${!floor.manager||!s.person?'<p>Waiting for staff. Progress is preserved.</p>':''}</div>`,'Current assignment');
  }
  
 }
 return {newScreenplayButton,projects:()=>active().map((s,i)=>({index:i,personId:s.person,task:s.task,paused:!floor.manager||!s.person})),slots:()=>[{id:'desk-manager',label:'Writing manager',role:'manager',get:()=>floor.manager,set:id=>{floor.manager=id;}},...floor.seats.map((s,i)=>({active:i<capacities[floor.level],id:`desk-${i}`,label:`Screenwriter position ${i+1}`,role:'screenwriter',get:()=>s.person,set:id=>{s.person=id;}}))],handle,setLevel(value){const n=Number(value);if(capacities[n]){floor.level=n;refresh();}}};
}
