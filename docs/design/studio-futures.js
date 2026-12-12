import {dailyCalendar,createCalendarPlans} from './weekly-calendar.js?v=20260915-retained';
import {hudIcon} from './hud-icons.js';
import {createStaffRoster} from './staff-roster.js?v=20260914-contract-offers';
import {departmentIcon} from './department-icons.js';
import {decorateProjectAttachments} from './project-attachments.js';
import {projectProgress, remainingDays} from './project-progress.js';
import {createStudioTimeline} from './studio-timeline.js?v=20260915-calendar-date';
import {createResearchDepartment} from './research-department.js?v=20260914-roster-hiring';
import {createWritingFloor} from './writing-floor.js?v=20260914-roster-hiring';
import {people} from './studio-futures-data.js?v=20260914-admin-projects';
const $=s=>document.querySelector(s), money=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2});
const roleNames={manager:'Manager',screenwriter:'Screenwriter',producer:'Producer',director:'Director',operator:'Cinematographer',actor:'Actor',editor:'Editor',composer:'Composer',sound:'Sound specialist',engineer:'Research engineer',distributor:'Distribution specialist'};
const stats={manager:['Organization','Resource management','Leadership','Mentoring'],screenwriter:['Dramaturgy','Characterization','Invention','Writing discipline'],producer:['Planning','Budgeting','Negotiation','Audience judgment'],director:['Interpretation','Actor direction','Visual storytelling','Set coordination'],operator:['Composition','Lighting','Camera craft','Setup efficiency'],actor:['Expressiveness','Range','Screen presence','Consistency'],editor:['Narrative assembly','Rhythm','Continuity craft','Editing efficiency'],composer:['Thematic invention','Dramatic sensitivity','Arrangement','Scoring efficiency'],sound:['Recording craft','Sound design','Mixing','Workflow efficiency'],distributor:['Negotiation','Release planning','Audience insight','Promotion'],engineer:['Scientific insight','Experiment design','Prototyping','Process engineering']};
const statDescriptions={
 manager:['Coordinates department work and reduces time lost between tasks.','Limits avoidable operating waste; it does not reduce agreed employee wages.','Helps the team cope with pressure and coordination problems.','Helps assigned colleagues learn from completed work.'],
 screenwriter:['Builds a coherent act structure and handles a more complex story.','Develops convincing motives, relationships and emotional payoffs.','Brings fresh ideas and expressive approaches to a story.','Controls writing pace and the efficiency of revisions.'],
 producer:['Coordinates the people, locations and resources needed for one film.','Helps contain project overruns and avoid unnecessary spending.','Improves terms on future eligible rentals and services.','Judges audience fit and helps position a film commercially.'],
 director:['Turns the screenplay’s dramatic intent into performances and scenes.','Helps actors find the performance a particular role needs.','Communicates the story through staging and visual choices.','Reduces shooting time lost to organizing people and takes.'],
 operator:['Frames the image to communicate action, meaning and atmosphere.','Creates suitable lighting for the scene and shooting conditions.','Executes technically demanding camera work reliably.','Reduces time needed to prepare and reset camera setups.'],
 actor:['Conveys emotion and makes the performance convincing.','Adapts to different characters and role demands.','Engages the audience through performance; this is separate from fame.','Delivers repeatable performances and reduces avoidable retakes.'],
 editor:['Selects and arranges footage into a coherent narrative.','Shapes pacing, tension and the timing of emotional beats.','Maintains visual continuity and repairs problems when the footage allows.','Controls the speed of assembly and editing revisions.'],
 composer:['Creates distinctive musical themes for the film.','Matches musical choices to the emotion and meaning of a scene.','Realizes a score with the musicians and instruments available.','Controls composition pace and the efficiency of score revisions.'],
 sound:['Captures clear, usable source recordings.','Uses sonic details and effects to create meaning and atmosphere.','Balances dialogue, music and effects for clarity.','Reduces time needed for sound preparation, editing and revisions.'],
 distributor:['Negotiates screening and distribution terms for a film.','Coordinates release dates and the sequence of markets.','Matches a film with audiences and suitable markets.','Plans publicity and improves campaign execution.'],
 engineer:['Develops the theoretical understanding needed by a technology.','Designs informative tests and reduces repeated experiments.','Turns ideas into working technical prototypes.','Makes a technology practical and reliable for studio use.']
};
const escapeHtml=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function statHelp(p,i){return `<button class="attribute-help" data-help="${escapeHtml(stats[p.role][i]+': '+statDescriptions[p.role][i])}" aria-label="About ${stats[p.role][i]}" aria-describedby="attribute-tooltip"><b>${values(p)[i]}</b></button>`}
const impacts={manager:'Organization reduces coordination delays; resource management limits operational waste. Leadership supports the team, while mentoring helps staff learn.',screenwriter:'Dramaturgy handles structure and complexity. Characterization supports emotional credibility; invention supports originality. Discipline controls writing time.',producer:'Planning coordinates one film. Budgeting contains overruns; negotiation improves future service offers. Audience judgment helps position the film.',director:'Interpretation realizes the script. Actor direction supports performances; visual storytelling shapes scenes. Coordination reduces lost shooting time.',operator:'Composition and lighting shape the image. Camera craft handles technical demands. Setup efficiency affects preparation time.',actor:'Expressiveness and range serve the role. Presence engages audiences without granting fame. Consistency reduces repeated takes.',editor:'Assembly and rhythm shape the story. Continuity craft repairs usable footage; efficiency reduces editing time.',composer:'Invention creates themes, sensitivity follows the drama, arrangement uses available musicians, and efficiency controls scoring time.',sound:'Recording captures usable sound; design and mixing shape its meaning and clarity. Efficiency controls the work rate.',distributor:'Negotiation shapes booking terms. Release planning coordinates the rollout; audience insight guides market selection and promotion supports publicity.',engineer:'Topic demands select relevant abilities. Color processes emphasize scientific insight and experiment design; camera mechanisms emphasize prototyping.'};
const traits={
 mentor:{summary:'Shares some experience with a less-experienced colleague after a project.',name:'Open notebook',kind:'positive',icon:'✎',type:'Starting trait',plus:'After a completed project, share a small XP award with one less-experienced colleague.',minus:'Only colleagues assigned to the same project or department qualify.',care:'This grants a teaching interaction; it does not raise the four base attributes.'},
 network:{summary:'May introduce a new professional contact after a film.',name:'An old friend',kind:'positive',icon:'♧',type:'Starting trait',plus:'Occasionally introduces a new professional contact after a completed film.',minus:'A contact still requires a separate hiring agreement.',care:'Discovery is an event opportunity, not a guaranteed legendary card.'},
 perfectionist:{summary:'Offers another revision, at the cost of extra time and pay.',name:'One more take',kind:'mixed',icon:'↻',type:'Starting or acquired',plus:'Offers an optional final revision before a project is signed off.',minus:'Accepting the revision adds time and payroll; its outcome is not guaranteed.',care:'The player chooses whether to use the extra pass.'},
 nightowl:{summary:'Can offer a night session, followed by recovery time.',name:'After midnight',kind:'mixed',icon:'☾',type:'Starting trait',plus:'Can volunteer for an occasional night work session.',minus:'Requires recovery time afterward; repeated use risks exhaustion.',care:'A scheduling choice rather than a permanent speed bonus.'},
 burnout:{summary:'Exhaustion limits overtime and may interrupt work. Support is available.',name:'Running on empty',kind:'negative',icon:'⌛︎',type:'Acquired condition',plus:'A period of sustained overload has left this employee exhausted.',minus:'Optional overtime is unavailable. Work may be interrupted by rest needs.',care:'Administration can arrange paid leave and support. The review after leave does not guarantee recovery.'},
 dependency:{summary:'May cause work interruptions and a need for voluntary support.',name:'Alcohol dependence',kind:'negative',icon:'◌',type:'Acquired condition',plus:'A personal condition that may create work interruptions and a need for support.',minus:'Availability can become unpredictable; do not infer it from profession or rarity.',care:'Offer voluntary professional support and time away. Recovery is individual and is never a guaranteed timed removal. Fictional gameplay example, not a medical model.'}
};
const departments=[
 {id:'writing',name:'Writing',full:'Writing department',image:'writing',role:'screenwriter',summary:'Stories worth bringing to the screen.',manager:0,buildings:[['Writing office','Space for a small team of screenwriters.',0,true],['Story library','A wider selection of narrative research topics.',45000,false],['Writers’ room','Shared meeting space and resources for collaborative revisions.',65000,false]],topic:'Narrative structure',unlock:'Collaborative story review',cost:9000},
 {id:'preproduction',name:'Pre-production',full:'Pre-production',image:'preproduction',role:'producer',summary:'Bring the people, places and plans together.',manager:1,buildings:[['Planning office','Coordinate casting and preparation.',0,true],['Location bureau','Discover better outdoor locations.',60000,false],['Props workshop','Prepare bespoke props for demanding scenes.',85000,false]],topic:'Location scouting',unlock:'Higher-quality outdoor options',cost:12000},
 {id:'production',name:'Production',full:'Production',image:'production',role:'director',summary:'From a plan to a moving picture.',manager:2,buildings:[['Production office','Manage on-location filming.',0,true],['Sound stage complex','Unlock indoor stages in film preparation.',150000,false],['Camera workshop','Maintain equipment and support camera research.',95000,false]],topic:'Camera stabilization',unlock:'Stable moving-camera setups',cost:18000},
 {id:'postproduction',name:'Post-production',full:'Post-production',image:'postproduction',role:'editor',summary:'Find the film inside the footage.',manager:3,buildings:[['Editing room','Included with Post-production. Develop footage and assemble the final film.',0,true],['Scoring hall','Compose and record original music with your own team.',80000,true],['Recording studio','Record voices and effects, then prepare the sound mix.',110000,false]],topic:'Color-film process',unlock:'Color format for future film plans',cost:25000},
 {id:'distribution',name:'Distribution',full:'Distribution',image:'distribution',role:'distributor',summary:'Find an audience for every picture.',manager:4,buildings:[['Booking office','Arrange screenings and releases.',0,true],['Publicity bureau','Begin film campaigns before release.',50000,true],['Print exchange','Coordinate delivery of release prints.',70000,false]],topic:'Audience research',unlock:'Regional campaign targeting',cost:12000},
 {id:'administration',name:'Administration',full:'Studio administration',image:'wellbeing',role:'manager',summary:'Take care of the studio and the people behind it.',manager:5,buildings:[['Studio office','Finance, contracts and studio coordination.',0,true],['Legal office','Support future licensing and contract events.',65000,false],['Staff support center','Employee services, rest and future hospitality amenities.',90000,true],['Facilities maintenance','Maintain buildings and coordinate construction contractors.',75000,true]],topic:'Preventive maintenance',unlock:'5% less eligible building upkeep',cost:15000},
 {id:'research',name:'R&D',full:'Research and development',image:'lab',role:'engineer',manager:8,buildings:[['Research office','Engineer-led teams develop technologies for the whole studio.',0,true]]}
];
const films=[{name:'Night on Harbor Street',genre:'Noir',stage:'writing',progress:38,days:18,spent:18400,art:'genre-noir.png',status:'Writing'}, {name:'Paper Lantern',genre:'Drama',stage:'preproduction',progress:60,days:8,spent:32900,art:'genre-drama.png',status:'Choosing locations'},{name:'Rustline Oath',genre:'Western',stage:'production',progress:44,days:15,spent:87600,art:'genre-western.png',status:'On location'},{name:'The Last Light',genre:'Drama',stage:'postproduction',progress:70,days:9,spent:114800,art:'genre-drama.png',status:'Final edit'},{"name": "A Letter from June", "genre": "Drama", "stage": "distribution", "progress": 40, "days": 12, "spent": 92000, "art": "genre-drama.png", "status": "In cinemas", "release": {"slot": 0, "admissions": 18600, "gross": 23250, "screens": 12, "booking": "MP-0241"}},{"name": "The Orchard Gate", "genre": "Comedy", "stage": "distribution", "progress": 65, "days": 7, "spent": 76000, "art": "genre-drama.png", "status": "In cinemas", "release": {"slot": 1, "admissions": 34200, "gross": 42750, "screens": 18, "booking": "MP-0242"}}];
let state={dept:'preproduction',level:1,role:'screenwriter',rarity:'all',query:'',view:'people',cash:1240000,day:12,elapsed:0,research:{},marketing:false,leave:{personId:'w_03',days:10,total:14},acquired:new Set(['w_03']),modal:null};
const buildingLevels={'writing:0':2};
const buildingRequirements={'production:2':{technology:'production'}};
let noticeTimer,returnFocus;
// Employment is distinct from assignment in this disposable study.
const employed=new Set(people.map(p=>p.id));
const grade=p=>`--grade:var(--${p.rarity})`, factor=()=>1+.04*(state.level-1);
const values=p=>p.base.map(x=>Math.round(x*factor()*10)/10);
const speed=p=>Math.max(.8,Math.min(1.4,.75+.005*values(p)[3]));
const employmentContracts=new Map();
const baseSalary=p=>Math.round((25+5*state.level**2)*(1+Math.min(.25,Math.max(0,(p.base.reduce((a,b)=>a+b)/4-40)*.005)))/5)*5;
const salary=p=>employmentContracts.get(p.id)?.dailyRate??baseSalary(p);
const person=id=>people.find(p=>p.id===id), current=()=>departments.find(d=>d.id===state.dept);
const traitsFor=p=>[...new Set([...p.traits,...(state.acquired.has(p.id)?['burnout']:[])])];
function traitIcons(p){return `<span class="trait-icons" role="group" aria-label="Employee traits">${traitsFor(p).map(id=>`<button class="trait-icon" data-action="trait" data-id="${id}" data-help="${escapeHtml(traits[id].name+': '+traits[id].summary)}" aria-label="${traits[id].name}" aria-describedby="attribute-tooltip"><img src="assets/trait-${id}.png" alt=""></button>`).join('')}</span>`}
const capName=s=>s[0].toUpperCase()+s.slice(1);
function notify(s){clearTimeout(noticeTimer);$('#notice').textContent=s;noticeTimer=setTimeout(()=>$('#notice').textContent='',4500)}
function footer(){return `<footer class="study-footer"><span>Interactive study · Fictional cast · Changes reset on reload</span><a href="studio-departments.html">Studio layout</a><a href="personnel-attributes.html">Employee cards</a><a href="studio-futures.md">Design notes</a><a href="README.md">All studies</a><button data-action="fullscreen" aria-label="Toggle fullscreen">⛶ Fullscreen</button></footer>`}
function hud(){return `<header class="hud"><a class="wordmark" href="studio-departments.html">Meridian Pictures</a><button data-action="budget" aria-label="Studio budget ${money(state.cash)}" title="Studio budget">${hudIcon('wallet')}<span>${money(state.cash)}</span></button><button data-action="reputation" aria-label="Reputation 41" title="Reputation">${hudIcon('star')}<span>41</span></button><button data-action="team" aria-label="${employed.size} employees" title="Employees">${hudIcon('users')}<span>${employed.size}</span></button><button data-action="calendar" aria-label="Studio calendar · ${films.length} films and studio projects" title="Studio calendar">${hudIcon('clapperboard')}<span>${films.length}</span></button><button data-action="hud-collection" aria-label="Open collection" title="Card collection">${hudIcon('layers')}</button><button data-action="hud-encyclopedia" aria-label="Open encyclopedia" title="Encyclopedia — buildings and technologies">${hudIcon('book-open')}</button></header>${studioTimeline.render()}`}
function attributes(p){return `<div class="attributes">${stats[p.role].map((s,i)=>`<div class="attribute"><span>${s}</span><span>${statHelp(p,i)}${state.level>1?`<em>+${Math.round((values(p)[i]-p.base[i])*10)/10}</em>`:''}</span></div>`).join('')}</div>`}
function face(p,inspect=false){return `<div class="card-face"><img class="portrait" src="assets/${p.art}" alt=""><button class="card-turn-target" data-action="${inspect?'inspectflip':'flip'}" data-id="${p.id}" aria-label="Turn ${p.name} card"></button><div class="card-copy"><strong class="card-name">${p.name}</strong><div class="card-role"><span>${roleNames[p.role]}</span><span class="grade-label">${capName(p.rarity)}</span></div><div class="card-metrics"><span>Level <b>${state.level.toFixed(1)}</b></span><span><b>${money(salary(p))}</b> / day</span></div>${attributes(p)}${traitIcons(p)}</div></div>`}
function card(p,inspect=false){return `<article class="person-card" style="${grade(p)}" data-person="${p.id}">${face(p,inspect)}</article>`}
function reverse(p,inspect=false){return `<div class="card-back" data-action="${inspect?'inspectfront':'front'}" data-id="${p.id}" tabindex="0" role="group" aria-label="${p.name} card reverse. Click or press Enter to turn to portrait."><h3>${p.name}</h3><small>${roleNames[p.role]} · ${capName(p.rarity)} · Level ${state.level.toFixed(1)}</small>${inspect?`<p>${impacts[p.role]}</p><div>${stats[p.role].map((s,i)=>`<div class="budget-line"><small>${s}</small><span>${p.base[i]} + ${(values(p)[i]-p.base[i]).toFixed(1)} = ${statHelp(p,i)}</span></div>`).join('')}</div>`:`<div class="back-info"><p>${impacts[p.role]}</p><small>Illustrative 30-unit task: <b>${Math.ceil(30/speed(p))} days</b> at ×${speed(p).toFixed(2)} work rate.</small><small>${state.level===10?"Maximum level":"Experience to next step · 0 / "+Math.round(state.level*10+1)*10+" XP"}</small><div class="xp-track"><span style="width:0"></span></div><small>Sample offer · 1 year<br>Daily rate fixed until renewal</small></div><div class="back-actions"><button class="primary" data-action="inspect" data-id="${p.id}">View details</button></div>`}</div>`}
function traitCard(id,interactive=true){const t=traits[id];return `<${interactive?'button':'article'} class="trait-card ${t.kind}" ${interactive?`data-action="trait" data-id="${id}"`:''}><span class="trait-polarity">${capName(t.kind)} · ${t.type}</span><span class="trait-art" aria-hidden="true"><img src="assets/trait-${id}.png" alt=""></span><h3>${t.name}</h3><p>${t.plus}</p><small>${t.kind==='mixed'?'A benefit with a tradeoff':t.kind==='negative'?'A condition, not an identity':'A new opportunity'}</small></${interactive?'button':'article'}>`}
function renderGallery(){const filtered=people.filter(p=>employed.has(p.id)&&(state.role==='all'||p.role===state.role)&&(state.rarity==='all'||p.rarity===state.rarity)&&p.name.toLowerCase().includes(state.query.toLowerCase()));$('#gallery').className=state.view==='people'?'card-grid':'trait-grid';$('#gallery').innerHTML=state.view==='people'?(filtered.map(p=>card(p)).join('')||'<p class="empty">No matching employees. Try another name or rarity.</p>'):Object.keys(traits).map(id=>traitCard(id)).join('');$('#count').textContent=state.view==='people'?`${filtered.length} of ${employed.size} cards`:'6 trait examples';}
function renderCollection(){ $('#app').innerHTML=`<div class="shell">${hud()}<main class="collection"><div class="collection-title"><div><h1>People behind the pictures</h1><p>Authored abilities. A career shaped by your studio.</p></div><div class="switcher"><button data-action="people" aria-pressed="${state.view==='people'}">Employees</button><button data-action="traits" aria-pressed="${state.view==='traits'}">Trait cards</button></div></div><div class="collection-controls"><label>Profession <select id="role"><option value="all">All professions</option>${Object.entries(roleNames).map(([id,label])=>`<option value="${id}" ${id===state.role?'selected':''}>${label}</option>`).join('')}</select></label><label>Rarity <select id="rarity"><option value="all">All rarities</option>${['common','rare','epic','legendary'].map(x=>`<option ${state.rarity===x?'selected':''} value="${x}">${capName(x)}</option>`).join('')}</select></label><label><input id="search" type="search" placeholder="Find a person" aria-label="Find a person" value="${state.query.replaceAll('"','&quot;')}"></label><label>Preview level <input id="level" type="range" min="1" max="10" step="0.1" value="${state.level}" aria-label="Preview level"><output id="level-value">${state.level.toFixed(1)}</output></label><small id="count"></small><button data-action="growth">How growth works</button></div><section id="gallery" aria-label="Card collection"></section></main>${footer()}</div>`;if(state.view==='traits'){document.querySelectorAll('.collection-controls label').forEach(el=>el.hidden=true);document.querySelector('[data-action="growth"]').hidden=true;}renderGallery();}
function mini(p){return `<button class="compact" style="${grade(p)}" data-action="inspect" data-id="${p.id}" aria-label="Inspect ${p.name}"><img src="assets/${p.art}" alt=""><span class="mini-copy"><strong>${p.name}</strong><small>${roleNames[p.role]}<br>Level ${state.level.toFixed(1)} · ${money(salary(p))}/day</small></span></button>`}
function recoveryProgress(){return Math.max(0,Math.min(100,Math.floor(100*(1-state.leave.days/state.leave.total))));}
function departmentActivity(d){
  if(d.id==='research')return researchDepartment.activity();
  if(d.id==='writing')return writingFloor.projects().filter(p=>p.task).map(p=>({name:p.task.name,status:p.task.kind,progress:p.task.progress,days:p.paused?null:p.task.days}));
  const activity=films.filter(f=>f.stage===d.id).map((f,i)=>{
   const staff=departmentStaff.find(s=>s.id===d.id);
   const paused=['preproduction','production'].includes(d.id)&&(!staff?.manager||!staff?.crew[i]);
   const postWaiting=d.id==='postproduction'&&(!managerSlot(d.id).get()||f.postTasks.some(t=>!t.personId&&!t.external));
   return {name:f.name,status:f.status,progress:f.progress,days:paused||postWaiting?null:d.id==='postproduction'?postDaysRemaining(f):f.days};
  });
  if(d.id==='distribution'&&state.marketing)activity.push({name:'The Last Light',status:'Publicity running'});
  if(d.id==='administration'){
   activity.push({name:constructionJob.name,status:'Under construction',progress:constructionJob.progress,days:constructionJob.days});
   if(state.leave&&employed.has(state.leave.personId))activity.push({name:recoveryPerson().name,status:'Recovery leave · Follow-up review',progress:recoveryProgress(),days:state.leave.days});
  }
  return activity;
}
function departmentTab(d,selected){
  const activity=departmentActivity(d),visible=activity.slice(0,2);
  return `<button class="dept-tab" aria-current="${selected}" data-action="department" data-id="${d.id}"><img src="assets/building-${d.image}.png" alt=""><strong><span class="dept-symbol event-${d.id}" aria-hidden="true">${departmentIcon(d.id)}</span>${d.name}</strong><span class="dept-projects">${visible.map(p=>`<span class="dept-project" title="${escapeHtml(p.name+' · '+p.status)}"><span class="dept-project-line"><span class="dept-project-name">${p.name}</span>${p.progress!==undefined?`<span class="dept-project-value">${remainingDays(p.days)}</span>`:''}</span>${p.progress!==undefined?`<span class="dept-project-track" aria-hidden="true"><span style="width:${p.progress}%"></span></span>`:`<span class="dept-project-status">${p.status}</span>`}</span>`).join('')||`<span class="dept-empty">${d.id==='research'?'No active research':d.id==='administration'?'No active studio tasks':d.id==='distribution'?'No active campaigns':'No projects at this stage'}</span>`}</span>${activity.length>2?`<span class="dept-more">+${activity.length-2} more · Open department</span>`:''}</button>`;
}
// Facility selection changes personnel only; film tasks belong to the shared table.
const postRooms=[
 {id:'editing',name:'Editing room',art:'postproduction',building:0,crew:['ed_01','ed_02'],specialists:'Editors'},
 {id:'sound',name:'Recording studio',art:'recording',building:2,crew:['study-florence-bell','study-edwin-moss'],specialists:'Sound specialists'},
 {id:'music',name:'Scoring hall',art:'music',building:1,crew:['cp_01','cp_02'],specialists:'Composers'}
];
// Administration buildings share one department manager.
const adminRooms=[
 {id:'office',name:'Studio office',art:'wellbeing',building:0},
 {id:'support',name:'Staff support center',art:'staff-support-center',building:2},
 {id:'maintenance',name:'Facilities maintenance',art:'facilities-maintenance',building:3},
 {id:'legal',name:'Legal office',art:'lab',building:1}
];
const constructionJob={name:'Location bureau',department:'preproduction',building:1,description:'Scout outdoor locations and expand the studio’s choice of filming sites.',progress:40,days:12,contractor:'Hawthorne & Sons',cost:60000,phase:'Framing and interior works'};
function recoveryPerson(){return person(state.leave?.personId||'w_01');}
// Illustrative parallel deliverables, independent of the personnel filter and facility purchases.
films.find(f=>f.stage==='postproduction').postTasks=[
 {name:'Editing',progress:70,daysRemaining:9,personId:'ed_01',slotId:'post-editing-crew-0'},
 {name:'Sound',progress:30,daysRemaining:4,external:'Recording studio',art:'recording'},
 {name:'Music',progress:45,daysRemaining:6,personId:'cp_01',slotId:'post-music-crew-0'}
];
function taskPortrait(t){
 const employee=person(t.personId),role=roleNames[staffSlots().find(s=>s.id===t.slotId)?.role]||'Employee';
 if(!employee&&!t.external)return `<button class="micro-person micro-vacancy" data-action="staff-picker" data-id="${t.slotId}" aria-label="Assign ${role} to ${t.name}" title="Assign ${role}"><span aria-hidden="true">+</span><small>Assign<br>${role}</small></button>`;
 return employee?`<button class="micro-person" style="${grade(employee)}" data-action="inspect" data-id="${employee.id}" aria-label="Inspect ${employee.name}" title="${employee.name} · ${t.name}"><img src="assets/${employee.art}" alt=""></button>`:`<span class="micro-person micro-service" tabindex="0" role="img" aria-label="External ${t.external}" data-help="External ${t.external}: this work is being delivered by a contractor." aria-describedby="attribute-tooltip"><img src="assets/building-${t.art}.png" alt=""></span>`;
}
// Concurrent task estimates run from now; the longest remaining task determines readiness.
function postDaysRemaining(f){return Math.max(0,...(f.postTasks||[]).map(t=>t.daysRemaining))}
function postFilmCard(f){const days=postDaysRemaining(f),waiting=!managerSlot('postproduction').get()||f.postTasks.some(t=>!t.personId&&!t.external);return `<article class="film post-project"><h3>${f.name}</h3><span class="film-tags">${f.genre} · Feature film</span><div class="post-eta" title="Estimated finish of the longest parallel task">${waiting?'Post-production waiting for staff':days?`Post-production ready in <b>${days} days</b>`:'Post-production complete'}</div><div class="parallel-tasks">${(f.postTasks||[]).map(t=>`<div class="parallel-task">${taskPortrait(t)}<div class="task-details">${projectProgress({label:t.name,detail:person(t.personId)?.name||(t.external?'External studio':'Waiting for staff'),progress:t.progress,days:!managerSlot('postproduction').get()||(!t.personId&&!t.external)?null:t.daysRemaining,name:`${f.name}: ${t.name}`})}</div></div>`).join('')}</div><div class="film-foot"><span>${money(f.spent)}<br><small>Spent so far</small></span><button data-action="film" data-id="${f.name}">Open film</button></div></article>`}
function attachedEmployee(slotId,personId,label){
 const p=person(personId);
 return p?`<button class="rd-attached-engineer project-attachment" style="${grade(p)}" data-action="inspect" data-id="${p.id}" aria-label="Inspect ${p.name}" title="${p.name}"><img src="assets/${p.art}" alt=""></button>`:slotId?`<button class="rd-attached-engineer rd-attached-vacancy project-attachment" data-action="staff-picker" data-id="${slotId}" aria-label="Assign ${label}" title="Assign ${label}"><span aria-hidden="true">+</span><small>Assign<br>${capName(label)}</small></button>`:'';
}
function paperProject(f,{slotId,personId,paused=false,action='film',id=f.name,employeeRole='producer'}={}){
 return `<article class="film paper-project ${f.stage==='preproduction'?'preparation-folder':f.stage==='production'?'production-slate':''}" aria-label="${f.name} ${f.status}">${f.stage==='preproduction'?'<span class="preparation-folder-tab">Pre-production</span>':''}${attachedEmployee(slotId,personId,action==='desk-task'?'screenwriter':employeeRole)}<div class="paper-project-heading"><span class="film-kicker">${f.status}</span><h3>${f.name}</h3><span class="film-tags">${f.genre} · Feature film</span></div><div class="paper-project-progress">${projectProgress({label:f.status,detail:person(personId)?.name||'Waiting for staff',progress:f.progress,days:paused?null:f.days,name:f.name})}</div><div class="film-foot"><span>${f.spent!==undefined?`${money(f.spent)}<br><small>Spent so far</small>`:''}</span><button data-action="${action}" data-id="${id}">${action==='desk-task'?'Open screenplay':'Open film'}</button></div></article>`;
}
function buildingKey(d,i){return `${d.id}:${i}`;}
function buildingLevel(d,i){return buildingLevels[buildingKey(d,i)]||1;}
function pendingBuilding(d,i){return d.id===constructionJob.department&&i===constructionJob.building;}
function buildingLock(d,i){
 const r=buildingRequirements[buildingKey(d,i)]||{};
 const year=new Date(Date.UTC(1924,8,12+state.elapsed)).getUTCFullYear();
 if(year<(r.year||1924))return `Available in ${r.year}`;
 if(r.technology&&state.research[r.technology]?.progress!==100)return `Requires ${departments.find(x=>x.id===r.technology).topic}`;
 return '';
}
function availableBuildings(d){return d.buildings.filter((b,i)=>!b[3]&&!pendingBuilding(d,i)&&!buildingLock(d,i)).length;}
function managerSlot(id){return staffSlots().find(s=>s.department===id&&s.role==='manager');}
function buildingCrew(d,i){return staffSlots().filter(s=>s.department===d.id&&s.role!=='manager'&&s.building===i&&s.active!==false);}
function buildingCapacity(d,i,level=buildingLevel(d,i)){
 if(d.id==='writing'&&i===0)return [0,2,5,10][level];
 if(d.id==='research')return [0,2,5,8][level];
 const base=d.id==='distribution'&&i===1?1:2;
 return base+level-1;
}
function departmentActions(d){
 if(d.id==='writing')return `${writingFloor.newScreenplayButton()}<button data-action="market">Screenplay market</button>`;
 if(d.id==='distribution')return d.buildings[1]?.[3]?'<button data-action="publicity">Early publicity</button>':'';
 if(d.id==='research')return researchDepartment.actions();
 return '';
}
function departmentHeader(d){
 const actions=departmentActions(d);
 return `<div class="department-building-header" aria-label="${d.name} actions">${actions?`<div class="department-primary-actions">${actions}</div>`:''}</div>`;
}
function departmentBuildings(d){
 const available=availableBuildings(d);
 const card=(b,i)=>{const pending=pendingBuilding(d,i);return `<button class="department-building-card ${pending?'building-under-construction':''}" data-action="facility-info" data-id="${d.id}:${i}" aria-label="Inspect ${b[0]} · ${pending?'Under construction':'Level '+buildingLevel(d,i)}"><img src="assets/building-${buildingArt(d,i)}.png" alt=""><span>${b[0]}</span><small>${pending?'Under construction · '+constructionJob.progress+'%':'Level '+buildingLevel(d,i)}</small></button>`;};
 return `<aside class="department-building-rail" aria-label="${d.name} buildings">${d.buildings.map((b,i)=>b[3]?card(b,i):'').join('')}${d.buildings.map((b,i)=>!b[3]&&pendingBuilding(d,i)?card(b,i):'').join('')}<button class="department-building-card department-build-add" data-action="buildings" aria-label="Build a facility · ${available} available"><span aria-hidden="true">+</span><small>${available} available</small></button></aside>`;
}
function resolveBuilding(id){const [department,index]=String(id).includes(':')?String(id).split(':'):[state.dept,id];const d=departments.find(x=>x.id===department);return {d,i:Number(index),b:d?.buildings[Number(index)]};}
function inspectBuilding(id){
 const {d,i,b}=resolveBuilding(id);if(!b||(!b[3]&&!pendingBuilding(d,i)))return;
 const pending=pendingBuilding(d,i),key=buildingKey(d,i),level=buildingLevel(d,i);
 openDialog(b[0],`<article class="building-art-card inspected-building-card"><img src="assets/building-${buildingArt(d,i)}.png" alt=""><div class="building-card-copy"><small>${d.name}</small><strong>${b[0]}</strong><p class="building-card-description">${b[1]}</p><span class="building-card-status">${pending?'Under construction · '+constructionJob.progress+'% · '+constructionJob.days+' days left':'Level '+level}</span></div></article><div class="employee-actions"><button data-action="building-reference" data-id="${key}" aria-label="${b[0]} in encyclopedia" title="Encyclopedia">${hudIcon('book-open')}</button>${!pending&&level<3?`<button data-action="upgrade-building" data-id="${key}" aria-label="Upgrade ${b[0]} to level ${level+1}" title="Upgrade to level ${level+1}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m6 11 6-6 6 6M12 5v14M5 20h14"/></svg></button>`:''}</div>`);
 $('#inspector').classList.add('building-inspection-dialog');
}
function departmentPersonnel(d){
 const roles=[...new Set(staffSlots().filter(s=>s.department===d.id&&s.role!=='manager').map(s=>s.role))];
 const crew=roles.flatMap(role=>roster.members(role));
 const hiring=roles.filter(role=>roster.vacancies(role)>0).map(role=>`<button class="compact staff-vacancy" data-action="hire-picker" data-id="${role}" aria-label="Hire ${roleNames[role]}" title="${roster.vacancies(role)} positions available"><span aria-hidden="true">+</span><small>Hire<br>${roleNames[role]}</small></button>`).join('');
 return `<section class="unified-staff-strip department-staff-strip" aria-label="${d.name} personnel"><div class="department-manager" aria-label="${d.name} manager">${staffSlot(managerSlot(d.id))}</div><div class="building-specialists" aria-label="${d.name} specialists">${crew.map(p=>mini(p)).join('')}${hiring}${!roles.length?'<p class="building-no-staff">No dedicated staff<br><small>Managed by the department</small></p>':''}</div></section>`;
}
function projectBoard(d){
 if(d.id==='research')return researchDepartment.board();
 if(d.id==='postproduction')return `<section class="post-film-table" aria-label="Post-production films">${films.filter(f=>f.stage===d.id).map(postFilmCard).join('')}</section>`;
 const writing=d.id==='writing',slots=staffSlots().filter(s=>s.department===d.id);
 const cards=d.id==='administration'?adminCards():d.id==='distribution'?distributionCards():writing?writingFloor.projects().filter(p=>p.task).map(p=>paperProject({...films.find(f=>f.name===p.task.name),...p.task,status:p.task.kind},{slotId:`desk-${p.index}`,personId:p.personId,paused:p.paused,action:'desk-task',id:p.index})).join(''):films.filter(f=>f.stage===d.id).map((f,i)=>{const slot=slots.find(s=>s.id===`department-${d.id}-crew-${i}`);return paperProject(f,{slotId:slot?.id,personId:slot?.get(),employeeRole:roleNames[d.role].toLowerCase(),paused:!managerSlot(d.id).get()||!slot?.get()});}).join('');
 return `<section class="unified-project-board" aria-label="${d.name} projects">${cards}</section>`;
}
function renderStudio(){calendarEntries();const d=current();$('#app').innerHTML=`<div class="shell">${hud()}<div class="studio-layout"><nav class="departments" aria-label="Studio departments">${departments.map(x=>departmentTab(x,d.id===x.id)).join('')}</nav><main aria-label="${d.full}" class="workspace unified-workspace ${d.id==='research'?'rd-workspace':d.id==='postproduction'?'post-workspace':d.id==='administration'?'admin-workspace':''}">${departmentHeader(d)}${departmentPersonnel(d)}${projectBoard(d)}${departmentBuildings(d)}</main></div>${footer()}</div>`;decorateProjectAttachments(document.querySelector('.workspace'));}
function upgradeBuilding(id,confirm=false){
 const {d,i,b}=resolveBuilding(id);if(!b)return;const level=buildingLevel(d,i);if(!b?.[3]||level>=3||pendingBuilding(d,i))return;
 const cost=Math.round(Math.max(25000,b[2]*.35)*level/1000)*1000;
 const crew=buildingCrew(d,i),benefit=crew.length?`${buildingCapacity(d,i)} → ${buildingCapacity(d,i,level+1)} specialist positions`:'Raises the facility level; no additional staff positions or bonuses in this preview.';
 if(!confirm){
  openDialog(`Upgrade ${b[0]}`,`<div class="building-upgrade-preview"><article class="building-art-card upgrade-building-card" aria-label="${b[0]} upgrade"><img src="assets/building-${buildingArt(d,i)}.png" alt="" draggable="false"><div class="building-card-copy"><span>${d.name}</span><h3>${b[0]}</h3><p class="building-upgrade-level">Level ${level} → ${level+1}</p><p class="building-card-description">${b[1]}</p><p class="building-upgrade-benefit">${crew.length?benefit:'Facility level '+(level+1)}</p></div></article><button class="building-upgrade-confirm" data-action="confirm-upgrade" data-id="${buildingKey(d,i)}" ${state.cash<cost?'disabled':''}>Upgrade to Level ${level+1} · ${money(cost)}</button>${state.cash<cost?'<p class="building-upgrade-note">Not enough funds</p>':''}</div>`);
  $('#inspector').classList.add('building-upgrade-dialog');
  return;
 }
 if(state.cash<cost)return notify('Not enough funds for this upgrade.');
 state.cash-=cost;buildingLevels[buildingKey(d,i)]=level+1;
 if(d.id==='writing'&&i===0)writingFloor.setLevel(level+1);
 if(d.id==='research')researchDepartment.setLevel(level+1);
 $('#inspector').close();renderStudio();notify(`${b[0]} upgraded to level ${level+1}.`);
}
function filmCard(f){return `<article class="film"><span class="film-kicker">${f.status}</span><h3>${f.name}</h3><span class="film-tags">${f.genre} · Feature film</span>${projectProgress({label:f.status,detail:f.genre,progress:f.progress,days:f.days,name:f.name})}<div class="film-foot"><span>${money(f.spent)}<br><small class="muted">Spent so far</small></span><button data-action="film" data-id="${f.name}">Open film</button></div></article>`}
function distributionCards(){return films.filter(f=>f.stage==='distribution').map(f=>{
 const r=f.release,slot=staffSlots().find(s=>s.id===`department-distribution-crew-${r.slot}`),p=person(slot?.get());
 return `<article class="film release-ticket" aria-label="${f.name} cinema release"><span class="ticket-kicker">Meridian Pictures <span>${r.booking}</span></span>${attachedEmployee(slot?.id,p?.id,'distribution specialist')}<div class="ticket-heading"><small>Now showing</small><h3>${f.name}</h3><span class="film-tags">${f.genre} · ${r.screens} cinemas</span></div><div class="ticket-receipts"><span><small>Admissions</small><strong>${r.admissions.toLocaleString('en-US')}</strong></span><span><small>Box office</small><strong>${money(r.gross)}</strong></span></div><div class="ticket-run">${projectProgress({label:'Cinema run',detail:`${r.screens} cinemas`,progress:f.progress,days:f.days,name:f.name})}</div><div class="film-foot ticket-stub"><span><small>Distribution specialist</small><strong>${p?.name||'Needs assignment'}</strong></span><button data-action="film" data-id="${f.name}">Open film</button></div></article>`;
 }).join('');}
function publicity(){openDialog('Early publicity',`<article class="film"><span class="film-kicker">Film in post-production</span><h3>The Last Light</h3><p class="muted">Its publicity campaign can begin while editing continues.</p><div class="film-foot"><button class="primary" data-action="marketing" ${state.marketing?'disabled':''}>${state.marketing?'Campaign active':'Start publicity · $5,000'}</button></div></article>`);}

function adminCards(){
 const j=constructionJob,p=recoveryPerson(),d=departments.find(d=>d.id===j.department);
 return `<article class="film construction-project" data-admin-project="construction" tabindex="-1" aria-label="${j.name} construction"><div class="construction-header"><span>WORK ORDER</span><span>BLD · 024</span></div><button class="rd-attached-engineer construction-building-attachment" data-action="facility-info" data-id="${d.id}:${j.building}" aria-label="About ${j.name}" title="${j.name} · Building details"><img src="assets/building-${buildingArt(d,j.building)}.png" alt=""></button><div class="admin-project-heading"><small>Pre-production · Under construction</small><h3>${j.name}</h3><p>${j.description}</p></div><div class="construction-plan" aria-hidden="true"><svg viewBox="0 0 300 70"><path d="M20 58V24L150 5 280 24V58M20 24H280M40 58V35H76V58M100 58V35H136V58M160 58V35H196V58M220 58V35H256V58M10 62H290M20 68H280"/></svg></div><div class="admin-job-progress">${projectProgress({label:'Construction',detail:j.phase,progress:j.progress,days:j.days,name:j.name})}</div><div class="film-foot"><span><small>Contractor</small><strong>${j.contractor}</strong></span></div></article>${state.leave&&employed.has(p.id)?`<article class="film recovery-project" data-admin-project="recovery" tabindex="-1" aria-label="${p.name} recovery file"><span class="case-file-tab">PERSONNEL · 014</span>${attachedEmployee(null,p.id,'employee')}<div class="admin-project-heading"><small>Recovery leave · Employee case file</small><h3>${p.name}</h3><p>Recovery from sustained exhaustion</p></div><dl class="recovery-facts"><div><dt>Arrangement</dt><dd>Paid leave · External care provider</dd></div><div><dt>Status</dt><dd>${state.leave.days>0?'Away from assignments':'Follow-up review due'}</dd></div></dl><div class="admin-job-progress">${projectProgress({label:'Recovery leave',detail:state.leave.days>0?'Until follow-up review':'Follow-up review due',progress:recoveryProgress(),days:state.leave.days,name:`${p.name} leave period`})}</div><div class="film-foot"><span>Employment and salary retained</span></div></article>`:''}`;
}
const writingFloor=createWritingFloor({people,availableWriters:()=>roster.members('screenwriter').filter(p=>roster.canAssign(p.id,'screenwriter')&&!employeeAssignments(p.id).length),canAssign:id=>roster.canAssign(id,'screenwriter')&&!employeeAssignments(id).length,openDialog,refresh:renderStudio,closeDialog:()=>$('#inspector').close()});
const researchDepartment=createResearchDepartment({people,availableEngineers:()=>roster.members('engineer').filter(p=>roster.canAssign(p.id,'engineer')&&!employeeAssignments(p.id).length),canWork:id=>roster.canAssign(id,'engineer'),topics:departments.filter(d=>d.id!=='research'),state,mini,money,openDialog,refresh:renderStudio,closeDialog:()=>$('#inspector').close(),notify});
const departmentStaff=departments.filter(d=>!['research','writing'].includes(d.id)).map(d=>({id:d.id,manager:d.id==='postproduction'?'m_post_1':d.id==='administration'?'m_facilities_1':people.filter(p=>p.role==='manager')[d.manager].id,crew:Array.from({length:7},(_,i)=>i<(d.id==='distribution'?3:2)&&!['postproduction','administration'].includes(d.id)?people.filter(p=>p.role===d.role)[i]?.id||null:null),role:d.role}));
const extraFacilityStaff=[{department:'preproduction',building:1,role:'producer'},{department:'production',building:1,role:'actor'},{department:'production',building:2,role:'operator'}].map(f=>({...f,crew:Array(4).fill(null)}));
for(const r of postRooms)r.crew=Array.from({length:4},(_,i)=>r.building===2?null:r.crew[i]||null);
function staffSlots(){return [
 ...researchDepartment.slots().map(s=>({...s,department:'research',building:s.role==='manager'?null:0})),
 ...writingFloor.slots().map(s=>({...s,department:'writing',building:s.role==='manager'?null:0})),
 ...departmentStaff.flatMap(d=>{
  const dept=departments.find(x=>x.id===d.id);
  return [{id:`department-${d.id}-manager`,department:d.id,building:null,label:`${dept.name} manager`,role:'manager',get:()=>d.manager,set:id=>{d.manager=id;}},...(['administration','postproduction'].includes(d.id)?[]:d.crew.map((_,i)=>{const mapping=[0,0,1,0,0,1,1],building=d.id==='distribution'?mapping[i]:0,position=d.id==='distribution'?mapping.slice(0,i).filter(x=>x===building).length:i;return {id:`department-${d.id}-crew-${i}`,department:d.id,building,active:dept.buildings[building][3]&&position<buildingCapacity(dept,building),label:`${dept.buildings[building][0]} ${roleNames[d.role]}`,role:d.role,get:()=>d.crew[i],set:id=>{d.crew[i]=id;}}; }))];
 }),
 ...postRooms.flatMap(r=>r.crew.map((_,i)=>({id:`post-${r.id}-crew-${i}`,department:'postproduction',building:r.building,active:departments.find(d=>d.id==='postproduction').buildings[r.building][3]&&i<buildingCapacity(departments.find(d=>d.id==='postproduction'),r.building),label:r.name,role:r.id==='editing'?'editor':r.id==='sound'?'sound':'composer',get:()=>r.crew[i],set:id=>{r.crew[i]=id;}}))),
 ...extraFacilityStaff.flatMap(f=>f.crew.map((_,i)=>{const d=departments.find(d=>d.id===f.department);return {id:`facility-${f.department}-${f.building}-${i}`,department:f.department,building:f.building,active:d.buildings[f.building][3]&&i<buildingCapacity(d,f.building),label:`${d.buildings[f.building][0]} ${roleNames[f.role]}`,role:f.role,get:()=>f.crew[i],set:id=>{f.crew[i]=id;}};}))
 ];}
// Start with assigned specialists plus the recovery case; reserve portraits populate the market.
if(document.body.dataset.page!=='personnel'){
 const initial=new Set([...staffSlots().map(s=>s.get()).filter(Boolean),state.leave.personId,...people.filter(p=>p.role==='manager').map(p=>p.id)]);
 for(const id of employed)if(!initial.has(id))employed.delete(id);
}
function roleCapacity(role){
 return departments.reduce((total,d)=>total+d.buildings.reduce((n,b,i)=>n+(b[3]&&buildingCrew(d,i).some(s=>s.role===role)?buildingCapacity(d,i):0),0),0);
}
const roster=createStaffRoster({people,employed,capacity:roleCapacity,salary:baseSalary,contracts:employmentContracts,today:()=>new Date(Date.UTC(1924,8,12+state.elapsed)).toISOString().slice(0,10),unavailable:id=>state.leave?.personId===id});
function projectSlotActive(s){
 if(s.role==='manager')return true;
 if(s.department==='writing')return writingFloor.projects().some(p=>`desk-${p.index}`===s.id&&p.task);
 if(s.department==='research')return s.hasProject;
 if(s.department==='postproduction')return films.some(f=>f.postTasks?.some(t=>t.slotId===s.id));
 const d=departments.find(d=>d.id===s.department);
 return films.filter(f=>f.stage===d.id).some((f,i)=>s.id===`department-${d.id}-crew-${f.release?.slot??i}`);
}
function employeeAssignments(id){return staffSlots().filter(s=>s.get()===id&&projectSlotActive(s));}
function hiringPicker(role){
 if(!roleNames[role]||role==='manager')return;
 openDialog(`Hire ${roleNames[role].toLowerCase()}`,`<div class="desk-picker hiring-grid">${roster.candidates(role).map(p=>`<div class="hiring-option">${card(p,true)}<button class="building-upgrade-confirm" data-action="contract-offer" data-id="${role}:${p.id}" aria-label="Hire ${p.name}" ${!roster.vacancies(role)?'disabled':''}>Hire</button></div>`).join('')||'<p>No candidates currently available for this role.</p>'}</div>`,'Explore each candidate’s attributes and traits. Turn a card for details; Hire opens contract terms.');
}
function contractOffer(role,id,years=1){
 const p=person(id),quote=roster.quote(id,years);
 if(!p||p.role!==role||employed.has(id)||!quote)return;
 const date=value=>new Date(value+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
 openDialog(`Contract offer · ${p.name}`,`<section class="contract-offer"><aside class="contract-candidate"><img src="assets/${p.art}" alt="${p.name}"><h3>${p.name}</h3><p>${roleNames[p.role]} · ${capName(p.rarity)}</p><small>Standard rate · ${money(baseSalary(p))}/day</small></aside><div class="contract-terms"><h3>Choose a contract term</h3><div class="contract-term-options" role="group" aria-label="Contract duration">${[1,2,3].map(n=>`<button data-action="contract-term" data-id="${role}:${id}:${n}" aria-pressed="${n===years}"><strong>${n} ${n===1?'year':'years'}</strong><small>${n===1?'Standard rate':(n-1)*5+'% lower daily rate'}</small></button>`).join('')}</div><dl class="contract-summary" aria-live="polite"><div><dt>Daily salary</dt><dd>${money(quote.dailyRate)}<small>${quote.discount?Math.round(quote.discount*100)+'% term discount':'Standard rate'}</small></dd></div><div><dt>Contract period</dt><dd>${date(quote.startDate)} — ${date(quote.endDate)}</dd></div><div><dt>Salary over the full term</dt><dd>${money(quote.totalWages)}</dd></div><div><dt>Due on signing</dt><dd>$0</dd></div></dl><p class="contract-pay-note">Salary is paid daily. The agreed rate stays fixed for this contract.</p>${!roster.vacancies(role)?'<p class="contract-error">No free staff capacity. Upgrade a suitable building before hiring.</p>':''}</div></section><footer class="contract-footer"><button data-action="hire-picker" data-id="${role}">Back to candidates</button><button class="primary" data-action="confirm-hire" data-id="${role}:${id}:${years}" ${!roster.vacancies(role)?'disabled':''}>Confirm hire · ${years} ${years===1?'year':'years'}</button></footer>`,'Review the term and salary before confirming the hire.');
 $('#inspector').classList.add('contract-dialog');
}

function staffSlot(slot){const p=person(slot.get());return p?mini(p):`<button class="compact staff-vacancy" data-action="staff-picker" data-id="${slot.id}" aria-label="Assign ${slot.label}" title="Assign ${slot.label}"><span aria-hidden="true">+</span><small>Assign<br>${roleNames[slot.role]}</small></button>`;}
const actionIcon=kind=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${{replace:'<path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/>',unassign:'<rect x="3" y="5" width="12" height="14" rx="2"/><path d="M10 12h11m-3-3 3 3-3 3"/>',dismiss:'<circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3m2-13 5 5m0-5-5 5"/>'}[kind]}</svg>`;
function inspectEmployee(p){if(!p)return;const assigned=employeeAssignments(p.id).length>0;const actions=employed.has(p.id)?`<nav class="employee-actions" aria-label="Employee actions">${assigned?`<button data-action="staff-replace" data-id="${p.id}" aria-label="Change ${p.name}" title="Change — keep this employee on staff">${actionIcon('replace')}</button><button data-action="staff-unassign" data-id="${p.id}" aria-label="Unassign ${p.name}" title="Unassign — keep this employee on staff">${actionIcon('unassign')}</button>`:''}<button class="dismiss-action" data-action="staff-dismiss" data-id="${p.id}" aria-label="Dismiss ${p.name}" title="Dismiss — remove from the studio and all assignments">${actionIcon('dismiss')}</button></nav>`:'';openDialog(p.name,card(p,true)+actions+'<p class="inspect-hint">Click the card to turn it · Escape to close</p>','',true);}
function staffPicker(id){const slot=staffSlots().find(s=>s.id===id);if(!slot)return;const candidates=people.filter(p=>employed.has(p.id)&&p.role===slot.role);openDialog(`Choose ${roleNames[slot.role].toLowerCase()}`,`<div class="desk-picker">${candidates.map(p=>{const assigned=employeeAssignments(p.id).find(s=>s.id!==slot.id),current=slot.get()===p.id;return `<button class="compact" style="${grade(p)}" data-action="staff-select" data-id="${slot.id}:${p.id}" ${current||state.leave?.personId===p.id||(slot.role!=='manager'&&assigned)?'disabled':''} aria-label="Assign ${p.name}"><img src="assets/${p.art}" alt=""><span class="mini-copy"><strong>${p.name}</strong><small>${state.leave?.personId===p.id?'On recovery leave':current?'Assigned here':assigned?`${slot.role==='manager'?'Move from':'Busy ·'} ${assigned.label}`:'Available'}</small></span></button>`;}).join('')||'<p>No employees available for this role.</p>'}</div>`,'Choose a hired employee for this assignment. Busy specialists and employees on recovery leave are unavailable; managers can move between departments.');}
function clearEmployeeAssignments(id){for(const s of staffSlots().filter(s=>s.get()===id))s.set(null);for(const f of films)for(const t of f.postTasks||[])if(t.personId===id)t.personId=null;}
function assignEmployee(slotId,id){const slot=staffSlots().find(s=>s.id===slotId),p=person(id);if(!slot||slot.active===false||!p||!employed.has(id)||p.role!==slot.role||state.leave?.personId===id||(slot.role!=='manager'&&employeeAssignments(id).some(s=>s.id!==slotId)))return;const previous=slot.get();if(previous===id)return;clearEmployeeAssignments(id);slot.set(id);if(slotId.startsWith('post-'))for(const f of films)for(const t of f.postTasks||[])if(t.slotId===slotId)t.personId=id;$('#inspector').close();render();notify(`${p.name} assigned. ${previous?person(previous).name+' remains on staff.':''}`);}
function releaseEmployee(id,dismiss){if(!employed.has(id))return;clearEmployeeAssignments(id);if(dismiss){employed.delete(id);employmentContracts.delete(id);}$('#inspector').close();render();notify(`${person(id).name} ${dismiss?'dismissed from the studio.':'unassigned and still on staff.'}`);}
function timelineEvents(){
 const writing=writingFloor.projects().filter(p=>p.task&&!p.paused&&p.task.progress<100).map(p=>({key:`writing-${p.index}`,kind:'writing',dept:'writing',name:p.task.name,milestone:p.task.kind==='Revision'?'Screenplay revised':'Screenplay finished',days:p.task.days,action:'desk-task',id:String(p.index)}));
 const other=films.filter(f=>f.stage!=='writing').flatMap(f=>{
  const stage=f.stage,slots=staffSlots().filter(s=>s.id.startsWith(`department-${stage}-`));
  if(stage==='postproduction'&&(!managerSlot(stage).get()||f.postTasks.some(t=>!t.personId&&!t.external)))return [];
  if(['preproduction','production'].includes(stage)){const index=films.filter(x=>x.stage===stage).indexOf(f);if(!managerSlot(stage).get()||!slots.find(s=>s.id===`department-${stage}-crew-${index}`)?.get())return [];}
  return [{key:`film-${f.name}`,kind:stage,dept:stage,name:f.name,milestone:stage==='preproduction'?'Preparation complete':stage==='production'?'Shooting complete':stage==='distribution'?'Cinema run ends':'Post-production complete',days:stage==='postproduction'?postDaysRemaining(f):f.days,action:'film',id:f.name}];
 });
 const administration=[];
 if(constructionJob.progress<100)administration.push({key:'administration-construction',kind:'administration',dept:'administration',name:constructionJob.name,milestone:'Construction complete',days:constructionJob.days,action:'admin-project',id:'construction'});
 if(state.leave&&employed.has(state.leave.personId))administration.push({key:`administration-recovery-${state.leave.personId}`,kind:'administration',dept:'administration',name:recoveryPerson().name,milestone:'Recovery leave follow-up review',days:state.leave.days,action:'admin-project',id:'recovery'});
 return [...writing,...other,...researchDepartment.forecasts(),...administration];
}
function revealAdminProject(id){
 state.dept='administration';$('#inspector').close();render();
 const project=document.querySelector(`[data-admin-project="${id}"]`);
 project?.classList.add('is-timeline-target');project?.scrollIntoView({block:'nearest',inline:'nearest'});project?.focus({preventScroll:true});
}
const studioTimeline=createStudioTimeline({events:timelineEvents,elapsed:()=>state.elapsed,onDateChange:paintCalendarDate,onOpen:e=>{state.dept=e.dept;$('#inspector').close();if(e.action==='rd-details'){researchDepartment.reveal(e.id);return;}render();if(e.action==='admin-project'){revealAdminProject(e.id);return;}if(e.action==='desk-task')writingFloor.handle(e.action,e.id);else openFilm(e.id);}});
function render(){document.body.dataset.page==='personnel'?renderCollection():renderStudio()}
function openDialog(title,body,description='',inspect=false){const modal=$('#inspector');if(!modal.open)returnFocus=document.activeElement;modal.className=inspect?'inspection-dialog':'';modal.innerHTML=`<header class="dialog-header"><div><h2 id="dialog-title">${title}</h2>${description?`<p>${description}</p>`:''}</div><button data-action="close" aria-label="Close dialog">×</button></header>${body}`;if(modal.querySelector('.desk-picker'))modal.classList.add('staff-picker-dialog');if(!modal.open)modal.showModal();modal.querySelector('button')?.focus({preventScroll:true});}
function buildingArt(d,i){return d.id==='administration'?adminRooms.find(r=>r.building===i).art:d.id==='postproduction'?postRooms.find(r=>r.building===i).art:i===0?d.image:i===1?'lab':'workshop';}
function referenceBuilding(d,b,i){
 const status=pendingBuilding(d,i)?`Under construction · ${constructionJob.days} days left`:b[3]?`Built · Level ${buildingLevel(d,i)}`:buildingLock(d,i)||'Available to build';
 return `<article class="reference-building" data-reference-building="${buildingKey(d,i)}" tabindex="-1"><img src="assets/building-${buildingArt(d,i)}.png" alt=""><div><small>${d.name}</small><h3>${b[0]}</h3><p>${b[1]}</p><strong>${status}</strong></div></article>`;
}
function openHudCollection(category){
 const tabs=[['people','People'],['buildings','Buildings'],['traits','Traits']];
 const body=category==='people'?`<div class="card-grid">${people.map(p=>card(p,true)).join('')}</div>`:category==='buildings'?`<div class="reference-buildings">${departments.flatMap(d=>d.buildings.map((b,i)=>referenceBuilding(d,b,i))).join('')}</div>`:`<div class="trait-grid">${Object.keys(traits).map(id=>traitCard(id)).join('')}</div>`;
 openDialog('Card collection',`<nav class="reference-tabs" aria-label="Collection categories">${tabs.map(([key,label])=>`<button data-action="hud-collection" data-id="${key}" aria-pressed="${category===key}">${label}</button>`).join('')}<a href="story-card-study.html" target="_blank" rel="noopener">Story cards ↗</a></nav><section class="reference-content" tabindex="0" aria-label="${category} collection">${body}</section>`,'Explore the study’s card catalog. Employment and building ownership are separate from collection browsing.');
 $('#inspector').classList.add('reference-dialog');
}
function openHudEncyclopedia(section,buildingId){
 const body=section==='buildings'?`<div class="reference-buildings">${departments.flatMap(d=>d.buildings.map((b,i)=>referenceBuilding(d,b,i))).join('')}</div>`:`<div class="reference-buildings">${departments.filter(d=>d.topic).map(d=>`<article class="reference-topic"><small>R&D · ${d.name}</small><h3>${d.topic}</h3><p>${d.unlock}</p><strong>${state.research[d.id]?.progress===100?'Completed':'Research topic'}</strong></article>`).join('')}</div>`;
 openDialog('Studio encyclopedia',`<nav class="reference-tabs" aria-label="Encyclopedia sections">${[['buildings','Buildings'],['technologies','Technologies']].map(([key,label])=>`<button data-action="hud-encyclopedia" data-id="${key}" aria-pressed="${section===key}">${label}</button>`).join('')}</nav><section class="reference-content" tabindex="0" aria-label="${section} reference">${body}</section>`,'Buildings, capabilities and research topics in this study.');
 $('#inspector').classList.add('reference-dialog');
 if(buildingId){const entry=document.querySelector(`[data-reference-building="${buildingId}"]`);entry?.classList.add('is-reference-target');entry?.scrollIntoView({block:'center'});entry?.focus({preventScroll:true});}
}
function buildings(){
 const d=current();state.modal='buildings';
 const choices=d.buildings.map((b,i)=>({b,i})).filter(({b,i})=>!b[3]&&!pendingBuilding(d,i)&&!buildingLock(d,i));
 openDialog(`${d.name} buildings`,choices.length?`<div class="building-card-grid">${choices.map(({b,i})=>`<div class="building-purchase-option"><article class="building-art-card" aria-label="${b[0]}"><img src="assets/building-${buildingArt(d,i)}.png" alt="" draggable="false"><div class="building-card-copy"><strong>${b[0]}</strong><p class="building-card-description">${b[1]}</p></div></article><button type="button" class="building-upgrade-confirm" data-action="build" data-id="${i}" aria-label="Build ${b[0]} for ${money(b[2])}" ${state.cash<b[2]?'disabled':''}>Build · ${money(b[2])}</button>${state.cash<b[2]?'<p class="building-upgrade-note">Not enough funds</p>':''}</div>`).join('')}</div>`:'<p class="building-catalog-empty">No buildings available to build.</p>');
 $('#inspector').classList.add('building-catalog-dialog',`catalog-count-${Math.min(3,Math.max(1,choices.length))}`);
}
function research(){state.dept='research';renderStudio();}
function openFilm(id){const f=films.find(x=>x.name===id);openDialog(f.name,`<p class="panel-note">${f.genre} · ${f.status} · ${f.progress}% complete<br>${f.days} forecast days remaining · ${money(f.spent)} spent${f.location?`<br>Location: ${f.location}`:""}${f.release?`<br>${f.release.admissions.toLocaleString('en-US')} admissions · ${money(f.release.gross)} box office<br>${f.release.screens} cinemas · ${person(staffSlots().find(s=>s.id===`department-distribution-crew-${f.release.slot}`)?.get())?.name||'Distribution specialist needed'}`:''}</p>${f.stage==='preproduction'?`<label>Film format <select data-film="${f.name}" id="film-format"><option ${f.format!=='color'?'selected':''} value="mono">Black and white</option><option ${f.format==='color'?'selected':''} value="color" ${state.research.postproduction?.progress===100?'':'disabled'}>Color ${state.research.postproduction?.progress===100?'':'(research required)'}</option></select></label>`:""}<div class="actions"><button data-action="open-film-dept" data-id="${f.stage}">Open ${departments.find(d=>d.id===f.stage).name}</button><button data-action="calendar">View calendar</button>${f.stage==='postproduction'?'<button data-action="open-film-dept" data-id="distribution">Plan publicity</button>':''}</div>`);}
const calendarPlans=createCalendarPlans();
const initialCalendarStarts={'Night on Harbor Street':'1924-09-01','Paper Lantern':'1924-09-01','Rustline Oath':'1924-08-31','The Last Light':'1924-08-22','A Letter from June':'1924-09-04','The Orchard Gate':'1924-08-30','Color-film process':'1924-08-29','Camera stabilization':'1924-08-22','Location bureau':'1924-09-04','Marta Ilyin':'1924-09-08'};
const publicitySchedule={};
let seedCalendarHistory=true;
function calendarEntries(){
 const today=new Date(Date.UTC(1924,8,12+state.elapsed));
 const active=timelineEvents().filter(e=>e.action==='film'||e.action==='desk-task');
 const future={preproduction:[['production',24],['postproduction',18]],production:[['postproduction',16]]};
 const tasks=[...writingFloor.projects().filter(p=>p.task).map(p=>({source:p.task,name:p.task.name,stage:'writing',days:p.task.days,id:`desk-task:${p.index}`,completed:p.task.progress>=100,paused:p.paused})),...films.filter(f=>f.stage!=='writing').map(f=>({source:f,name:f.name,stage:f.stage,days:f.stage==='postproduction'?postDaysRemaining(f):f.days,id:`film:${f.name}`,completed:f.stage==='postproduction'?f.postTasks.every(t=>t.progress>=100):f.progress>=100,paused:!active.some(e=>e.name===f.name)}))];
 const researchActivity=researchDepartment.activity();
 for(const [key,source] of Object.entries(state.research)){
  const topic=departments.find(d=>d.id===key),activity=researchActivity.find(a=>a.name===topic?.topic);
  if(topic)tasks.push({source,name:topic.topic,stage:'research',days:activity?.days,id:`rd-details:${key}`,completed:source.progress>=100,paused:activity?.days==null});
 }
 tasks.push({source:constructionJob,name:constructionJob.name,stage:'administration',label:'Construction',days:constructionJob.days,id:'admin-project:construction',completed:constructionJob.progress>=100});
 if(state.leave&&employed.has(state.leave.personId))tasks.push({source:state.leave,name:recoveryPerson().name,stage:'administration',label:'Recovery leave',days:state.leave.days,id:'admin-project:recovery',completed:state.leave.days===0});
 const entries=tasks.flatMap(t=>calendarPlans(t.source,{stage:t.stage,start:seedCalendarHistory&&initialCalendarStarts[t.name]?new Date(`${initialCalendarStarts[t.name]}T00:00:00Z`):today,today,remaining:t.days,future:future[t.stage]||[],completed:t.completed}).map(e=>({...e,name:t.name,id:t.id,label:(e.stage===t.stage&&t.label)||departments.find(d=>d.id===e.stage).name})));
 if(state.marketing)entries.push(...calendarPlans(publicitySchedule,{stage:'distribution',today,remaining:14}).map(e=>({...e,name:'The Last Light',label:'Publicity',id:'film:The Last Light'})));
 seedCalendarHistory=false;
 return {entries,unscheduled:tasks.filter(t=>t.paused&&!t.completed).map(t=>t.name)};
}
function paintCalendarDate(today){
 const board=$('.weekly-board');if(!board)return;
 const first=new Date(board.dataset.start),count=Number(board.dataset.days),day=(today-first)/86400000;
 board.querySelector('.calendar-today-line').style.left=`${Math.max(0,Math.min(count-.5,day+.5))*24}px`;
 board.querySelectorAll('.calendar-days time').forEach(el=>el.classList.toggle('is-current',el.dateTime===today.toISOString().slice(0,10)));
}
function calendar(){
 const {entries,unscheduled}=calendarEntries();
 openDialog('Studio calendar',dailyCalendar(entries,studioTimeline.currentDate(),unscheduled),'Studio projects and planned work');
 $('#inspector').classList.add('weekly-calendar-dialog');
}

$('#app').addEventListener('input',e=>{if(e.target.id==='level'){state.level=Number(e.target.value);$('#level-value').value=state.level.toFixed(1);renderGallery()}if(e.target.id==='search'){state.query=e.target.value;renderGallery()}});
$('#inspector').addEventListener('change',e=>{if(e.target.id==='film-format'){films.find(f=>f.name===e.target.dataset.film).format=e.target.value;notify('Film format selected for this plan.')}});
$('#app').addEventListener('change',e=>{if(e.target.id==='role'||e.target.id==='rarity'){state[e.target.id]=e.target.value;renderGallery()}});
document.addEventListener('click',async e=>{if(e.target.closest('[data-help]')&&!e.target.closest('[data-action]'))return;const b=e.target.closest('[data-action]');if(!b||b.disabled)return;hideAttributeHelp();const a=b.dataset.action,id=b.dataset.id,p=person(id);if(a.startsWith('rd-')){researchDepartment.handle(a,id);return;}if(a.startsWith('desk-')){writingFloor.handle(a,id);return;}switch(a){
case 'close':b.closest('dialog').close();break;
case 'department':state.dept=id;renderStudio();break;
case 'upgrade-building':upgradeBuilding(id);break;
case 'confirm-upgrade':upgradeBuilding(id,true);break;
case 'facility-info':inspectBuilding(id);break;
case 'building-reference':openHudEncyclopedia('buildings',id);break;
case 'flip':b.closest('.person-card').innerHTML=reverse(p);document.querySelector(`[data-person="${id}"] .primary`)?.focus({preventScroll:true});break;
case 'front':b.closest('.person-card').innerHTML=face(p);document.querySelector(`[data-person="${id}"] button`)?.focus({preventScroll:true});break;
case 'inspect':inspectEmployee(p);break;
case 'staff-picker':staffPicker(id);break;
case 'staff-replace':{const slot=employeeAssignments(id)[0];if(slot)staffPicker(slot.id);break;}
case 'hire-picker':hiringPicker(id);break;
case 'contract-offer':{const [role,personId]=id.split(':');contractOffer(role,personId);break;}
case 'contract-term':{const [role,personId,years]=id.split(':');contractOffer(role,personId,Number(years));$('#inspector').querySelector(`[data-action="contract-term"][aria-pressed="true"]`)?.focus({preventScroll:true});break;}
case 'confirm-hire':{const [role,personId,years]=id.split(':');if(roster.hire(personId,role,Number(years))){$('#inspector').close();render();notify(`${person(personId).name} hired for ${years} ${Number(years)===1?'year':'years'} at ${money(salary(person(personId)))}/day.`);}else notify('Hiring unavailable: check capacity and contract terms.');break;}
case 'staff-select':{const [slotId,personId]=id.split(':');assignEmployee(slotId,personId);break;}
case 'staff-unassign':releaseEmployee(id,false);break;
case 'staff-dismiss':releaseEmployee(id,true);break;
case 'inspectflip':{const target=b.closest('.person-card');target.innerHTML=reverse(p,true);target.querySelector('.card-back').focus({preventScroll:true});break;}
case 'inspectfront':{const target=b.closest('.person-card');target.innerHTML=face(p,true);target.querySelector('.card-turn-target').focus({preventScroll:true});break;}
case 'people':case 'traits':state.view=a;renderCollection();break;
case 'trait':openTrait(id);break;
case 'acquire':traitDialog.close();state.acquired.add(people.find(p=>p.name==='Grace Holloway').id);$('#inspector').close();state.view='people';state.role='screenwriter';state.rarity='all';state.query='';renderCollection();notify('Grace has acquired Running on empty in this example.');break;
case 'growth':openDialog('Base, development and traits',`<div class="budget-lines"><div class="budget-line"><span>Authored rarity</span><b>Chosen by the card creator</b></div><div class="budget-line"><span>Authored base attributes</span><b>Fixed for this card</b></div><div class="budget-line"><span>Level 1 → 10</span><b>Base → base × 1.36</b></div><div class="budget-line"><span>Current level preview</span><b>${state.level.toFixed(1)} · +${((factor()-1)*100).toFixed(1)}%</b></div></div><p class="panel-note">Example rate: 0.75 + 0.005 × the fourth developed attribute, bounded to 0.8–1.4. A base of 40 gives rate 0.95 at level 1 and 1.022 at level 10. These ratings are not direct quality percentages.</p><p class="panel-note">Salary is an illustrative new-contract quote: the current level curve, a modest base-ability premium, rounded to $5. Existing contracts would not change on level-up. None of these values change the live game.</p>`);break;
case 'buildings':buildings();break;
case 'build':{if(current().id===constructionJob.department&&Number(id)===constructionJob.building)return;const item=current().buildings[Number(id)];if(!item||buildingLock(current(),Number(id)))return;if(state.cash<item[2])return notify('Not enough funds for this building.');if(item[3])return;state.cash-=item[2];item[3]=true;renderStudio();buildings();notify(`${item[0]} is ready. Its capability is now available.`);break;}
case 'research':research();break;
case 'hud-collection':openHudCollection(id||'people');break;
case 'hud-encyclopedia':openHudEncyclopedia(id||'buildings');break;
case 'budget':openDialog('Studio budget',`<div class="budget-lines"><div class="budget-line"><h3>Available funds</h3><h3>${money(state.cash)}</h3></div>${[['Daily payroll',2400],['Daily building upkeep',state.research.administration?.progress===100?1596:1680],['Daily studio outflow',state.research.administration?.progress===100?3996:4080],['Estimated next 7 days',state.research.administration?.progress===100?27972:28560]].map(([label,value])=>`<div class="budget-line"><span>${label}</span><b>${money(value)}</b></div>`).join('')}</div><p class="panel-note">Illustrative operating budget. Construction and research purchases above deduct from the study balance. Film revenue and daily payroll simulation are outside this layout study.</p>`);break;
case 'reputation':openDialog('The studio’s reputation','<div class="budget-line"><h3>Industry reputation</h3><h3>41 / 100</h3></div><p class="panel-note">Reliable delivery and well-received films build recognition. Employee rarity stays authored; an actor’s earned fame is a separate campaign story.</p>');break;
case 'team':openDialog('Your studio team',`<div class="card-grid team-gallery">${people.filter(p=>employed.has(p.id)).map(p=>card(p)).join('')}</div>`,'Studio employees, including unassigned colleagues. Click a card for its reverse.');$('#inspector').classList.add('team-dialog');break;
case 'timeline-play':case 'timeline-reset':case 'timeline-event':studioTimeline.handle(a,id);break;
case 'calendar':calendar();break;
case 'calendar-project':{const split=id.indexOf(':'),kind=id.slice(0,split),target=id.slice(split+1);if(kind==='desk-task')writingFloor.handle('desk-task',target);else if(kind==='rd-details')researchDepartment.handle('rd-details',target);else if(kind==='admin-project')revealAdminProject(target);else openFilm(target);break;}
case 'film':openFilm(id);break;
case 'open-film-dept':state.dept=id;$('#inspector').close();if(document.body.dataset.page==='personnel')location.href=`studio-departments.html?department=${id}`;else renderStudio();break;
case 'publicity':publicity();break;
case 'marketing':if(state.cash<5000)return notify('Not enough funds for publicity.');state.cash-=5000;state.marketing=true;$('#inspector').close();renderStudio();notify('Publicity has begun while The Last Light remains in editing.');break;
case 'market':openDialog('Screenplays without a writing department','<article class="film"><span class="film-kicker">Finished screenplay · Drama</span><h3>A Place by the River</h3><p>Purchasing a screenplay can lead directly to preparation. Writing remains an optional department.</p><div class="film-foot"><button data-action="buy-script">Buy · $18,000</button></div></article>');break;
case 'buy-script':if(state.cash<18000)return notify('Not enough funds.');state.cash-=18000;films.push({name:'A Place by the River',genre:'Drama',stage:'preproduction',progress:0,days:20,spent:18000,status:'Ready to plan'});state.dept='preproduction';$('#inspector').close();renderStudio();notify('Screenplay purchased. Ready for preparation.');break;
case 'fullscreen':try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Use your browser’s fullscreen command to expand this study.')}break;
}});
$('#inspector').addEventListener('close',()=>{if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});state.modal=null});
$('#inspector').addEventListener('click',e=>{if(e.target===$('#inspector')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!attributeTooltip.hidden){e.preventDefault();e.stopPropagation();hideAttributeHelp();return;}if((e.key==='Enter'||e.key===' ')&&e.target.matches('.card-back')){e.preventDefault();e.target.click();return;}if(e.key.toLowerCase()==='f'&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)&&!$('#inspector').open){document.querySelector('[data-action="fullscreen"]').click()}if(e.key==='Escape'&&!document.querySelector('dialog[open]')){document.querySelectorAll('.person-card').forEach(el=>{const p=person(el.dataset.person);if(p)el.innerHTML=face(p)})}},true);
const attributeTooltip=document.createElement('div');
attributeTooltip.id='attribute-tooltip';attributeTooltip.className='attribute-tooltip';attributeTooltip.role='tooltip';attributeTooltip.hidden=true;document.body.append(attributeTooltip);
let helpTarget,helpTimer;
function hideAttributeHelp(){clearTimeout(helpTimer);attributeTooltip.hidden=true;helpTarget=null;}
function showAttributeHelp(target){clearTimeout(helpTimer);helpTarget=target;(target.closest('dialog')||document.body).append(attributeTooltip);attributeTooltip.textContent=target.dataset.help;attributeTooltip.hidden=false;const r=target.getBoundingClientRect(),t=attributeTooltip.getBoundingClientRect();attributeTooltip.style.left=Math.max(10,Math.min(innerWidth-t.width-10,r.left))+'px';attributeTooltip.style.top=(r.bottom+t.height+14<innerHeight?r.bottom+8:Math.max(10,r.top-t.height-8))+'px';}
document.addEventListener('pointerover',e=>{const target=e.target.closest('[data-help]');if(target)showAttributeHelp(target);else if(attributeTooltip.contains(e.target))clearTimeout(helpTimer);});
document.addEventListener('pointerout',e=>{if(e.target.closest('[data-help]')||attributeTooltip.contains(e.target)){if(e.relatedTarget?.closest?.('[data-help]')||attributeTooltip.contains(e.relatedTarget))return;helpTimer=setTimeout(hideAttributeHelp,120);}});
document.addEventListener('focusin',e=>{const target=e.target.closest('[data-help]');if(target)showAttributeHelp(target);});
document.addEventListener('focusout',e=>{if(e.target.closest('[data-help]'))hideAttributeHelp();});
document.addEventListener('click',e=>{const target=e.target.closest('[data-help]');if(target&&!target.hasAttribute('data-action'))showAttributeHelp(target);else hideAttributeHelp();});
document.addEventListener('scroll',hideAttributeHelp,true);window.addEventListener('resize',hideAttributeHelp);
$('#inspector').addEventListener('close',hideAttributeHelp);
const traitDialog=document.createElement('dialog');
traitDialog.id='trait-inspector';traitDialog.setAttribute('aria-labelledby','trait-dialog-title');document.body.append(traitDialog);
let traitReturnFocus;
function openTrait(id){const t=traits[id];traitReturnFocus=document.activeElement;hideAttributeHelp();traitDialog.innerHTML=`<header class="dialog-header"><div><h2 id="trait-dialog-title">${t.name}</h2><p>${capName(t.kind)} · ${t.type}</p></div><button data-action="close" aria-label="Close trait details">×</button></header><div class="trait-detail-layout">${traitCard(id,false)}<div><p class="panel-note">${t.minus}</p><p class="panel-note">${t.care}</p>${id==='burnout'?'<button data-action="acquire">Preview acquired condition on Grace</button>':''}</div></div>`;traitDialog.showModal();traitDialog.querySelector('button').focus({preventScroll:true});}
traitDialog.addEventListener('close',()=>{hideAttributeHelp();if(traitReturnFocus?.isConnected)traitReturnFocus.focus({preventScroll:true});});
traitDialog.addEventListener('click',e=>{if(e.target===traitDialog){const r=traitDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)traitDialog.close();}});
calendarEntries();
const requested=new URLSearchParams(location.search).get('department');if(departments.some(d=>d.id===requested))state.dept=requested;
render();
