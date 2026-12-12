import { facilities, buildable, createLot, upkeep, estimate, commission, researchBlock, beginResearch, advanceDays } from './studio-lot-model.js';
const $ = s => document.querySelector(s);
const canvas = $('#lot-map'), ctx = canvas.getContext('2d');
let state = createLot(), selected = 4, choice = 'workshop', contractor = 'regular', hovered = null;
let noticeTimer;
const money = n => '$' + n.toLocaleString('en-US');
const icons = { stage: '▱', workshop: '⚒', lab: '⌁', screening: '▷', marketing: '▤', recording: '◉', orchestra: '♫', casting: '♧', services: '⚙' };
const centre = id => ({ x: 1.65 + id % 3 * 3.1, y: 1.65 + Math.floor(id / 3) * 3.1 });
const project = (x, y, z = 0) => ({ x: 600 + (x - y) * 53, y: 112 + (x + y) * 29 - z });
function polygon(points, fill, stroke, width = 1) {
  ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}
function plane(x, y, w, d, z, fill, stroke, width) { polygon([project(x,y,z), project(x+w,y,z), project(x+w,y+d,z), project(x,y+d,z)], fill, stroke, width); }
function line(a, b, color, width = 1) { ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(); }
function box(x,y,w,d,h,colors,z=0) {
  polygon([project(x,y+d,z),project(x+w,y+d,z),project(x+w,y+d,z+h),project(x,y+d,z+h)],colors[0],'#354e4933');
  polygon([project(x+w,y,z),project(x+w,y+d,z),project(x+w,y+d,z+h),project(x+w,y,z+h)],colors[1],'#354e4933');
  plane(x,y,w,d,z+h,colors[2],'#334e4433');
}
function ellipse(x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
function text(str,x,y,size,color='#466454',font='Avenir Next',align='center'){ctx.fillStyle=color;ctx.font=`${size}px "${font}", sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(str,x,y);}
function windowFront(x,y,z,w=.15,h=12){polygon([project(x,y,z),project(x+w,y,z),project(x+w,y,z+h),project(x,y,z+h)],'#3f6268','#e3dbba',1.3);line(project(x+w/2,y,z),project(x+w/2,y,z+h),'#b6c7b8',.8);}
function tree(x,y,size=1){const p=project(x,y);ellipse(p.x+13,p.y+5,19*size,9*size,'#44624420');line(p,project(x,y,27*size),'#827b5a',5*size);ellipse(p.x,p.y-34*size,17*size,22*size,'#688a61');ellipse(p.x-7*size,p.y-38*size,11*size,17*size,'#8ba477');ellipse(p.x+7*size,p.y-31*size,10*size,16*size,'#537a58');ellipse(p.x-3*size,p.y-48*size,9*size,11*size,'#a4b78a');}
function gable(x,y,w,d,h,color){const ridgeA=project(x,y+d/2,h+21),ridgeB=project(x+w,y+d/2,h+21);polygon([project(x,y+d,h),project(x+w,y+d,h),ridgeB,ridgeA],color,'#3a545850');polygon([project(x,y,h),project(x+w,y,h),ridgeB,ridgeA],'#789092','#3a545850');polygon([project(x+w,y,h),project(x+w,y+d,h),ridgeB],'#b9bda8');for(let n=.17;n<w;n+=.24)line(project(x+n,y+d,h),project(x+n,y+d/2,h+21),'#bdcec045',1);}
function building(type,cx,cy,level=1){
  let w=2.05,d=1.62,h=48,colors=['#d4ccb3','#b6b69f','#66838a'];
  if(type==='stage'||type==='orchestra'){w=2.3;d=1.95;h=type==='stage'?73:64;colors=['#aaa990','#909985','#587582'];}
  if(type==='writing'){w=1.8;d=1.35;h=34;colors=['#e0d5b7','#c2bca4','#a47b63'];}
  if(type==='workshop'||type==='services'){w=2.2;d=1.75;h=39;colors=['#bf9376','#a97d67','#627e80'];}
  if(type==='lab'){h=57;colors=['#d8ddd0','#b4c4b8','#658789'];}
  if(type==='recording'){h=52;colors=['#8caaa7','#6e9296','#486776'];}
  if(type==='marketing'){h=48;colors=['#d5bea0','#b49d86','#738c82'];}
  if(type==='casting'){h=36;colors=['#dacbaf','#bab49a','#658174'];}
  if(level===2)h+=12;
  const x=cx-w/2,y=cy-d/2;
  plane(x+.28,y+.22,w+.15,d+.08,0,'#3b594329');
  box(x-.08,y-.08,w+.16,d+.16,5,['#bfc3ad','#aeb59f','#dddcc5']);
  box(x,y,w,d,h,colors,5);
  if(['stage','orchestra','writing','casting'].includes(type))gable(x-.04,y-.04,w+.08,d+.08,h+5,colors[2]);
  else if(type==='workshop'){
    for(let k=0;k<3;k++){const by=y+k*d/3;polygon([project(x,by,h+5),project(x+w,by,h+5),project(x+w,by+d/3,h+17),project(x,by+d/3,h+17)],'#587983','#32576250');polygon([project(x,by+d/3,h+5),project(x+w,by+d/3,h+5),project(x+w,by+d/3,h+17),project(x,by+d/3,h+17)],'#adc4bd','#688b8550');}
  } else {box(x-.035,y-.035,w+.07,d+.07,4,['#748d88','#627d78','#a2b4a8'],h+5);box(x+.32,y+.22,.55,.42,12,['#afbaa9','#899f94','#cad2b7'],h+9);}
  if(['stage','workshop','services','orchestra'].includes(type)){
    polygon([project(x+.36,y+d,5),project(x+1.5,y+d,5),project(x+1.5,y+d,38),project(x+.36,y+d,38)],'#657973','#e0d7b9',2);
    for(let i=0;i<7;i++)line(project(x+.39+i*.16,y+d,6),project(x+.39+i*.16,y+d,37),'#92a498',1);
    for(let i=0;i<5;i++)windowFront(x+.16+i*.38,y+d,h-16,.20,8);
  }else{
    for(let i=0;i<4;i++)windowFront(x+.16+i*.43,y+d,18,.22,16);
    if(h>45)for(let i=0;i<4;i++)windowFront(x+.16+i*.43,y+d,h-14,.22,9);
    polygon([project(x+.77,y+d,5),project(x+1.09,y+d,5),project(x+1.09,y+d,28),project(x+.77,y+d,28)],'#506c67','#dcd9bd',1.3);
    plane(x+.65,y+d,.57,.35,29,'#899f8a');
    box(x+.62,y+d+.05,.65,.27,4,['#b9bca6','#a2af97','#dbd6bb']);
  }
  for(let i=0;i<3;i++){const yy=y+.20+i*.43;polygon([project(x+w,yy,24),project(x+w,yy+.21,24),project(x+w,yy+.21,37),project(x+w,yy,37)],'#426569','#d4d7bd',1.2);}
  if(type==='lab'){
    const p=project(x+w-.3,y+.3,h+26);line(project(x+w-.3,y+.3,h+8),p,'#708881',2);ellipse(p.x,p.y,15,5,'#d1d8c6');ellipse(p.x,p.y-2,9,3,'#859f93');
  }
  if(type==='marketing'){
    const a=project(x+.15,y+d,h+27),b=project(x+w-.15,y+d,h+27);line(project(x+.15,y+d,h+4),a,'#63786b',3);line(project(x+w-.15,y+d,h+4),b,'#63786b',3);ctx.fillStyle='#e9dab6';ctx.fillRect(a.x,a.y-11,b.x-a.x,18);text('PICTURES',a.x+(b.x-a.x)/2,a.y-2,8,'#6d7761');
  }
  if(type==='workshop'){box(x+w+.07,y+d-.42,.33,.3,10,['#9c7859','#815f46','#c0a67b']);box(x-.1,y+d+.1,.4,.22,7,['#b49363','#98784c','#d2bb8f']);}
  const p=project(cx,cy,h+10);
  if(type==='stage'||type==='orchestra'){const q=project(x+w/2,y+d,h-4);text(type==='stage'?'STAGE':'SCORING',q.x,q.y,9,'#f1e8ce');}
  if(level===2){ellipse(p.x,p.y-13,9,9,'#d5b16b');text('II',p.x,p.y-13,9,'#4d5c4b');}
}
function label(str,x,y,selectedLabel=false){ctx.font='11px "Avenir Next", sans-serif';const w=ctx.measureText(str).width+20;ctx.fillStyle=selectedLabel?'#f6efd9':'#eef2e7ed';ctx.beginPath();ctx.roundRect(x-w/2,y-11,w,23,4);ctx.fill();text(str,x,y+1,11,selectedLabel?'#856d3e':'#627866');}
function draw(){
  const labels = [];
  ctx.clearRect(0,0,1200,820);ctx.fillStyle='#dce5d4';ctx.fillRect(0,0,1200,820);
  // The illustrated campus is real scene geometry, not a non-interactive background.
  const grass=ctx.createRadialGradient(600,360,100,600,400,700);grass.addColorStop(0,'#e6ebd9');grass.addColorStop(1,'#c7d5bc');ctx.fillStyle=grass;ctx.fillRect(0,0,1200,820);
  polygon([project(-.55,-.5),project(10,-.5),project(10,10),project(-.55,10)],'#45684213');
  box(-.3,-.3,10,10,13,['#a3b595','#8fa788','#bfceb0'],-13);
  plane(0,0,9.4,9.4,0,'#c9d3b8');
  for(const offset of [3.02,6.12]){plane(offset,0,.72,9.4,1,'#e5dfc8');plane(0,offset,9.4,.72,1,'#e5dfc8');plane(offset+.14,0,.43,9.4,2,'#d3d0bc');plane(0,offset+.14,9.4,.43,2,'#d3d0bc');}
  // Edge lanes and a path to the main gate.
  plane(-.16,9.15,9.8,.4,1,'#b6c1a6');plane(4.3,9.4,.8,1.3,0,'#d0cdb8');
  for(let i=0;i<19;i++){const x=.05+i*.51;tree(x,-.48,.64+(i%3)*.07);if(i<16)tree(-.53,x,.68);}
  const order=[...state.plots].sort((a,b)=>{const x=centre(a.id),y=centre(b.id);return x.x+x.y-y.x-y.y;});
  for(const plot of order){
    const c=centre(plot.id),active=plot.id===selected,isHover=plot.id===hovered;
    plane(c.x-1.23,c.y-1.23,2.46,2.46,.5,plot.type?'#d6d7bf':'#becdac');
    if(!plot.type){ctx.setLineDash([5,5]);plane(c.x-1.15,c.y-1.15,2.3,2.3,1,null,'#839e77',1);ctx.setLineDash([]);for(let n=0;n<10;n++){const p=project(c.x-1+(n%4)*.52,c.y-.8+Math.floor(n/4)*.58);line(p,{x:p.x+4,y:p.y-2},'#a8bb92',1);}}
    if(active||isHover){plane(c.x-1.28,c.y-1.28,2.56,2.56,2,null,active?'#b18e4f':'#75928a',active?3:2);}
    if(plot.type)building(plot.type,c.x,c.y,plot.level);
    if(plot.job){
      if(!plot.type){plane(c.x-.98,c.y-.95,1.96,1.9,3,'#d9d0b4');for(const xx of [-.9,.9])for(const yy of [-.8,.8])line(project(c.x+xx,c.y+yy,4),project(c.x+xx,c.y+yy,55),'#9f8e64',4);for(const yy of [-.8,.8])line(project(c.x-.9,c.y+yy,55),project(c.x+.9,c.y+yy,55),'#b2a078',3);}
      const crane=project(c.x+.85,c.y-.8);line(crane,project(c.x+.85,c.y-.8,120),'#a68750',5);line(project(c.x-.9,c.y-.8,118),project(c.x+1.5,c.y-.8,118),'#b99757',4);line(project(c.x-.65,c.y-.8,118),project(c.x-.65,c.y-.8,48),'#728376',1.2);
    }else if(!plot.type && active){ctx.save();ctx.globalAlpha=.36;building(choice,c.x,c.y);ctx.restore();}
    const front=project(c.x+.8,c.y+1.05);labels.push([plot.job?`${plot.job.daysLeft} days remaining`:plot.type?facilities[plot.type].name:active?'Proposed site':`Plot ${plot.id+1}`,front.x,front.y+15,active]);
    const marker=project(c.x-1.1,c.y+.8);ellipse(marker.x,marker.y,9,7,active?'#b39358':'#eaf0df');text(String(plot.id+1),marker.x,marker.y,8,active?'#fff9e9':'#7d9274');
  }
  for(let i=0;i<12;i++){tree(9.7,.3+i*.75,.68);if(i<7)tree(.2+i*.58,9.68,.68);}
  // Studio gate, service vehicle and people make the empty space read as a workplace.
  for(const x of [4.24,5.28])box(x,9.7,.16,.18,37,['#c5c7ad','#a3b393','#e2dfc5']);
  const signA=project(4.24,9.75,42),signB=project(5.44,9.75,42);line(signA,signB,'#506e5f',8);
  box(3.12,5.1,.33,.63,12,['#536f6b','#3c5b58','#729189'],4);box(3.12,5.1,.33,.22,11,['#42666a','#325357','#809e91'],16);
  for(const [x,y] of [[3.42,2.2],[5.1,3.45],[6.44,7.2],[2.3,6.5]]){const p=project(x,y);ellipse(p.x+3,p.y+1,4,2,'#51644825');line(p,project(x,y,9),'#496779',3);ellipse(p.x,p.y-12,2.8,2.8,'#c5ae83');}
  for (const entry of labels) label(...entry);
  text('N',1090,65,10,'#758970');line({x:1090,y:100},{x:1090,y:76},'#758970',1);polygon([{x:1090,y:73},{x:1086,y:82},{x:1094,y:82}],'#758970');
}
function render(){
  $('#cash').textContent=money(state.cash);$('#upkeep').innerHTML=`${money(upkeep(state))}<em> / day</em>`;$('#day').textContent=`Day ${state.day}`;
  const jobs=state.plots.filter(p=>p.job).length;$('#activity').textContent=jobs?`${jobs} construction ${jobs===1?'order':'orders'}`:'The lot is open';
  const p=state.plots[selected],type=p.job?.type||p.type||choice,f=facilities[type],quote=estimate(type,contractor,Boolean(p.type));
  $('#map-caption').textContent=p.type?`Plot ${selected+1}: ${f.name}. Select another property or plan its next level.`:`Plot ${selected+1}: a home for your next ${facilities[choice].category.toLowerCase()} facility.`;
  let content=`<div class="property-address">Property ${selected+1} / Meridian<span>${p.job?'In progress':p.type?`Level ${p.level}`:'Available'}</span></div><h2>${p.type||p.job?f.name:'Room for an idea.'}</h2><p class="description">${p.job?'The crew is on site. Advance a week to move this order toward completion.':p.type?'A working part of the studio. Develop its capabilities as your productions grow.':'Select a facility to preview it on this plot. Every new building also needs an operating budget.'}</p>`;
  if(p.job)content+=`<div class="benefit"><b>${p.job.upgrade?'Extending':'Building'} ${facilities[p.job.type].name}</b>${facilities[p.job.type].benefit[p.job.upgrade?1:0]}</div><p class="progress-copy">${p.job.daysLeft} of ${p.job.totalDays} days remaining</p><progress max="${p.job.totalDays}" value="${p.job.totalDays-p.job.daysLeft}" aria-label="Construction progress"></progress><p class="fineprint">Advance one week to continue construction.${p.type?' The current facility remains operational during this preview upgrade.':''}</p>`;
  else {
    if(!p.type)content+=`<p class="catalog-hint">9 facility types · scroll to browse</p><div class="build-menu" aria-label="Facility catalog">${buildable.map(id=>`<button type="button" class="build-option" data-type="${id}" aria-pressed="${choice===id}"><span class="icon" aria-hidden="true">${icons[id]}</span><span><strong>${facilities[id].name}</strong><small>${facilities[id].category} · from ${money(facilities[id].cost)}</small></span></button>`).join('')}</div>`;
    content+=`<div class="benefit"><b>${p.type?'Current capability':'Opens a new capability'}</b>${f.benefit[p.type?p.level-1:0]}</div>`;
    if(p.type && p.level===1)content+=`<p class="description"><strong>Next level:</strong> ${f.benefit[1]}</p>`;
    if(p.level<2 || !p.type)content+=`<label for="contractor">Construction partner</label><select id="contractor"><option value="regular" ${contractor==='regular'?'selected':''}>Local builders · standard schedule</option><option value="express" ${contractor==='express'?'selected':''}>Specialist crew · faster, +25% cost</option></select><div class="quote"><div><small>${p.type?'Upgrade':'Construction'}</small><strong>${money(quote.cost)}</strong></div><div><small>Ready in</small><strong>${quote.days} days</strong></div></div><button class="primary" id="build" type="button" ${state.cash<quote.cost?'disabled':''}>${p.type?'Upgrade to level 2':'Begin construction'}<span aria-hidden="true">＋</span></button><p class="fineprint">${state.cash<quote.cost?'Insufficient planning budget. ':''}${money(f.upkeep*(p.type?2:1))} daily upkeep when ready, billed monthly. Capacity and production effects are illustrative.</p>`;
    else content+='<p class="fineprint">Maximum level in this study. Further upgrades and staff requirements remain open design questions.</p>';
  }
  content+=`<div class="log"><h3>From the studio office</h3>${state.log.slice(0,3).map(entry=>`<p>${entry}</p>`).join('')}</div>`;$('#inspector').innerHTML=content;
  $('#plot-list').innerHTML=state.plots.map(plot=>`<button type="button" data-plot="${plot.id}" aria-pressed="${plot.id===selected}"><b>${plot.id+1}</b><span>${plot.type?facilities[plot.type].name:plot.job?facilities[plot.job.type].name:'Available plot'}</span><small>${plot.job?'Building':plot.type?`Lv ${plot.level}`:'＋'}</small></button>`).join('');
  const unlocked=state.discoveries.includes('forced-perspective'),blocked=researchBlock(state);
  $('#research').innerHTML=`<div class="research-body"><div class="tech-card ${unlocked?'':'locked'}" aria-hidden="true"><strong>Forced<br>perspective</strong></div><div><h3>Forced perspective</h3><p>Combine optical experiments with miniature sets. A proposed production modifier, discovered through research.</p>${unlocked?'<p class="unlocked">Technique discovered in this preview</p>':state.research?`<p>${state.research.daysLeft} research days remaining</p><progress max="14" value="${14-state.research.daysLeft}" aria-label="Research progress"></progress>`:`<p>${blocked||'Lab + prop workshop ready. $8,000 · 14 days.'}</p><button id="research-start" type="button" ${blocked?'disabled':''}>Research this technique</button>`}</div></div>`;
  draw();
}
function notify(message){clearTimeout(noticeTimer);$('#notice').textContent=message;noticeTimer=setTimeout(()=>{$('#notice').textContent='';},3500);}
function select(id,focus=false){selected=id;render();if(focus)$(`[data-plot="${id}"]`).focus({preventScroll:true});}
document.addEventListener('click',event=>{
  const plot=event.target.closest('[data-plot]'),type=event.target.closest('[data-type]');
  if(plot)return select(Number(plot.dataset.plot),true);
  if(type){const scroll=$('.build-menu').scrollTop;choice=type.dataset.type;render();$('.build-menu').scrollTop=scroll;$(`[data-type="${choice}"]`).focus({preventScroll:true});return;}
  try{
    if(event.target.closest('#build')){state=commission(state,selected,state.plots[selected].type||choice,contractor);render();notify('Construction order placed. Advance a week to see the site develop.');$('#advance').focus({preventScroll:true});}
    if(event.target.closest('#research-start')){state=beginResearch(state);render();notify('The lab and workshop begin their optical experiments.');$('#advance').focus({preventScroll:true});}
  }catch(error){notify(error.message);}
});
document.addEventListener('change',event=>{if(event.target.id==='contractor'){contractor=event.target.value;render();$('#contractor').focus({preventScroll:true});}});
$('#advance').addEventListener('click',()=>{const count=state.discoveries.length;state=advanceDays(state,7);render();if(state.discoveries.length>count)notify('New technique discovered: Forced perspective.');});
$('#reset').addEventListener('click',()=>{state=createLot();selected=4;choice='workshop';contractor='regular';render();notify('The original campus and planning budget have been restored.');});
function contains(point, shape) {
  let inside=false;
  for(let i=0,j=shape.length-1;i<shape.length;j=i++){
    const a=shape[i],b=shape[j];
    if((a.y>point.y)!==(b.y>point.y) && point.x<(b.x-a.x)*(point.y-a.y)/(b.y-a.y)+a.x)inside=!inside;
  }
  return inside;
}
function hit(event){
  const rect=canvas.getBoundingClientRect(),point={x:(event.clientX-rect.left)*1200/rect.width,y:(event.clientY-rect.top)*820/rect.height};
  const ordered=[...state.plots].sort((a,b)=>{const ca=centre(a.id),cb=centre(b.id);return cb.x+cb.y-ca.x-ca.y;});
  return ordered.find(p=>{
    const c=centre(p.id),v=project(c.x,c.y);
    if(Math.abs(point.x-v.x)/132+Math.abs(point.y-v.y)/74<1)return true;
    if(!p.type&&!p.job)return false;
    const x=c.x-1.1,y=c.y-1,h=(p.type==='stage'?95:65)+(p.level-1)*12;
    return contains(point,[project(x,y,h),project(x+2.2,y,h),project(x+2.2,y),project(x+2.2,y+2),project(x,y+2),project(x,y+2,h)]);
  })?.id??null;
}
canvas.addEventListener('click',event=>{const id=hit(event);if(id!==null)select(id);});
canvas.addEventListener('mousemove',event=>{const id=hit(event);if(id!==hovered){hovered=id;draw();}});canvas.addEventListener('mouseleave',()=>{hovered=null;draw();});
document.addEventListener('keydown',event=>{if(event.key.toLowerCase()==='f'&&!/INPUT|SELECT|TEXTAREA/.test(event.target.tagName)&&!event.metaKey&&!event.ctrlKey){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen().catch(()=>{});}});
window.advanceTime=()=>{draw();}; // Calendar time advances only through the explicit week action.
window.render_game_to_text=()=>JSON.stringify({mode:'studio-lot',coordinates:'Canvas 1200×820, top-left origin. Isometric plot centres supplied below; click a plot or its HTML list button.',day:state.day,cash:state.cash,upkeepDaily:upkeep(state),upkeepAccrued:state.upkeepAccrued,selectedPlot:selected,proposedType:choice,contractor,plots:state.plots.map(p=>({...p,centre:project(centre(p.id).x,centre(p.id).y)})),research:state.research,discoveries:state.discoveries,notice:$('#notice').textContent});
render();
