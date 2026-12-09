import {ROUTES} from './data.js';
import {$,esc,uid,state,save,toast,storageStatus,today,isDate,formatDate,clock,formatTime,tripStatus,tripLength,departureTarget,returnTimestamp,updateFlightFromPlan,range,sorted,progress,status,empty,heading,sectionHead,icon,symbol,btn,ib,go,external,gmap,field,renderField,money,aedEquivalent,budgetSummary,allowanceCard,listProgress} from './ui.js';
import {specialEvents,eventCountdown,eventAction,reminderStatus} from './personal.js';
import {monthCalendar,printItinerary,exportCalendar} from './plans-v2.js';
import {weatherCard,loadWeather,selectWeather} from './weather.js';
import {unmountMap,mountTripMap,fitMap,destinationByName,placeQuery} from './map.js';
import {makeTools,MENU} from './tools.js';
import {snapshot,undoDelete} from './v3.js';

const nav = [['home','home','Home'],['plans','calendar','Plans'],['map','map','Map'],['budget','wallet','Budget'],['more','more','More']];
const planStatuses = ['Planned','Completed','Cancelled'];
const titleCase = text => text.charAt(0).toUpperCase()+text.slice(1);
const firstDay = () => today() >= state.trip.start && today() <= state.trip.end ? today() : state.trip.start;
let calendarDate='', planView='timeline';
const systemTheme=matchMedia('(prefers-color-scheme: dark)');
function applyTheme(){
 const dark=state.theme==='dark'||state.theme==='system'&&systemTheme.matches;
 document.documentElement.dataset.theme=dark?'dark':'light';
 $('meta[name="theme-color"]').content=dark?'#101815':'#173D32';
}
systemTheme.addEventListener('change',applyTheme);
const main = $('#content'), sheet = $('#sheet'), editor = $('#editor');
let lastDelete=null;
let current = 'home', planFilter = 'all', selectedPhase = 'all', showRoutes = true, showSights = false, mapFocus = '', activeEditor, previousFocus;
const tools = makeTools({edit,changed,navigate,render});
const routes = {home,plans,map:mapPage,...tools.pages};
const pageLabels=Object.fromEntries([...nav,...MENU].map(([key,,label])=>[key,label]));
const routeExists=page=>Object.hasOwn(routes,page);
const mainPage=page=>nav.some(([key])=>key===page);
const pageFromHash=()=>routeExists(location.hash.slice(1))?location.hash.slice(1):'home';
const navState=()=>history.state?.homeboundNavigation;
const navEntry=(page,previous=null)=>({homeboundNavigation:{page,previous}});
const scrollPositions=new Map();
// The predecessor is only populated for entries pushed by this app, never external history.
if(navState()?.page!==pageFromHash()) history.replaceState(navEntry(pageFromHash()),'');
history.scrollRestoration='manual';
function backPage(){
 const entry=navState(), previous=entry?.page===current&&entry.previous;
 return previous&&previous!==current&&routeExists(previous)?previous:'more';
}
function backControl(){return mainPage(current)?'':`<div class="subpage-nav">${btn(`Back to ${pageLabels[backPage()]||'More'}`,'app-back',{glyph:'back',cls:'btn subpage-back'})}</div>`;}
function goBack(){
 const entry=navState();
 if(entry?.page===current&&entry.previous&&entry.previous!==current&&routeExists(entry.previous)){history.back();return;}
 history.replaceState(navEntry('more'),'','#more');handleHash();
}

function dateBadge(date) {
 return `<time class="date-chip" datetime="${esc(date)}"><small>${esc(formatDate(date,{month:'short'}).toUpperCase())}</small><b>${esc(date.slice(8))}</b></time>`;
}
function home() {
 const day=today(), plans=sorted(state.itinerary), todayPlans=plans.filter(p=>p.date===day&&p.status!=='Cancelled'), next=plans.filter(p=>p.date>day&&p.status==='Planned').slice(0,3);
 const upcoming=sorted(state.docs.filter(d=>d.date>=day&&!d.done)).slice(0,3);
 const packed=listProgress(state.lists.outbound), sums=budgetSummary(state), visited=state.destinations.filter(d=>d.visited).length;
 const stat=(glyph,label,amount,detail,href,pct=null,gold=false)=>`<a class="stat" href="#${href}">${symbol(glyph,gold)}<span class="stat-content"><small>${label}</small><b>${esc(amount)}</b><small>${esc(detail)}</small>${pct===null?'':progress(pct,label)}</span></a>`;
 const reminders=sorted(state.reminders.filter(r=>!r.done)), overdue=reminders.filter(r=>reminderStatus(r)==='Overdue'), scheduled=reminders.filter(r=>reminderStatus(r)!=='Overdue');
 const event=specialEvents().find(e=>e.date>=day), {trip,flights:[outbound]}=state;
 const remindersHome=(title,items)=>items.length?`<div class="stack"><h3>${title} <span class="muted small">· ${items.length}</span></h3>${items.slice(0,2).map(r=>`<div class="row wrap"><span class="grow">${esc(r.title)} <small class="muted">· ${esc(formatDate(r.date))}</small></span>${ib('edit',`Edit ${r.title}`,`reminder:${r.id}`)}</div>`).join('')}</div>`:'';
 const dates=`${formatDate(trip.start)} – ${formatDate(trip.end,{day:'numeric',month:'short',year:'numeric'})}`;
 return `<section class="hero" aria-labelledby="welcome"><div class="hero-top"><span class="trip-pill">${icon('calendar')} ${esc(dates)} ${ib('edit','Edit trip settings','trip-settings')}</span><span class="photo-label">${icon('pin')} Nine Arch Bridge, Ella</span></div>
 <div class="hero-body"><p class="eyebrow">${esc(trip.title)}</p><h1 id="welcome">Ayubowan, ${esc(trip.traveler)}!</h1><p class="hero-sub">Home base: ${esc(trip.homeBase)}</p><div class="count-area" id="live-trip"></div>${btn('Edit countdown target','countdown',{glyph:'edit',cls:'hero-edit'})}</div>
 <div class="hero-foot"><div class="flight-path" aria-label="Planned outbound flight"><span>${esc(outbound.from||'UAE')}</span><span class="dash" aria-hidden="true"></span>${icon('plane')}<span class="dash" aria-hidden="true"></span><span>${esc(outbound.to||'Sri Lanka')}</span></div><span>${tripLength()} Days. Endless Memories.</span></div></section>
 <div class="actions map-stack">${btn('Quick currency converter','converter-open',{glyph:'wallet'})}</div>
 ${tools.home()}
 <section class="stats" aria-label="Trip at a glance"><a class="stat" href="#plans">${symbol('calendar')}<span class="stat-content"><small>Vacation progress</small><b id="vacation-progress">0%</b><small id="vacation-remaining">${tripLength()} days remaining</small>${progress(0,'Vacation progress')}</span></a>
 ${stat('pin','Destinations',state.destinations.length,`${visited} visited · by car`,'map')}${stat('bag','Packing progress',`${packed.percent}%`,`${packed.done} of ${packed.total} packed`,'packing',packed.percent,true)}<a class="stat" href="#budget">${symbol('wallet')}<span class="stat-content"><small>Trip budget${state.budget?' · remaining':''}</small><b>${money(state.budget?sums.left:sums.spent,'LKR')}</b><small>${aedEquivalent(state.budget?sums.left:sums.spent,state.rate)}</small>${state.budget?`<small>${money(sums.spent,'LKR')} spent</small><small>${aedEquivalent(sums.spent,state.rate)}</small>`:'<small>Spent · no budget set</small>'}</span></a></section>
 <div class="dashboard-grid"><section>${sectionHead('Coming up',go('plans','View all plans'))}<div class="card clipped"><div class="today-card">${symbol('clock')}<div><h3>Today’s plan</h3>${todayPlans.length ? todayPlans.map(p=>`<div class="row"><p class="grow">${esc(p.title)}${p.destination?` · ${esc(p.destination)}`:''}</p>${ib('edit',`Edit ${p.title}`,`plan:${p.id}`)}</div>`).join('') : '<p class="muted small">No activity planned for today.</p>'}</div></div>
 ${next.length?next.map(p=>`<button class="activity-row" type="button" data-action="plan:${esc(p.id)}">${dateBadge(p.date)}<span class="grow"><b>${esc(p.title)}</b><span class="place">${icon('pin')} ${esc(p.destination||'Destination to be confirmed')}</span></span><span class="end-icon">${icon('chevron')}</span></button>`).join(''):empty('No upcoming activities.')}</div></section>
 <section>${sectionHead('Island route',go('map','Open map'))}<div class="card clipped"><div id="mini-map" class="map" aria-label="Interactive map of Sri Lankan destinations"></div><div class="map-card-foot">${icon('route')} Planned connections · not driving roads</div></div></section>
 <section>${sectionHead('Documents & VFS',go('docs','View tasks'))}<div class="card doc-home">${upcoming.length?upcoming.map(d=>`<div class="row"><strong class="grow">${esc(d.title)}</strong><time datetime="${esc(d.date)}" class="small muted">${esc(formatDate(d.date))}</time>${ib('edit',`Edit ${d.title}`,`doc:${d.id}`)}</div>`).join(''):empty('No upcoming documentation tasks.')}</div></section>
 <section>${sectionHead('A little exploring',go('sights','View bucket list'))}<a class="card bucket-banner menu-item" href="#sights">${symbol('compass',true)}<div class="grow"><h3>Sightseeing Bucket List</h3><p class="muted small">${state.sights.length} optional stops around the island.</p></div>${icon('chevron')}</a></section></div>
 <div class="split trip-brief map-stack">${event?`<section class="card pad stack"><div class="row wrap"><h2 class="grow section-label">Next special event</h2>${go('occasions','All events')}</div><div class="row">${dateBadge(event.date)}<div class="grow"><h3>${esc(event.title)}</h3><p class="muted small">${eventCountdown(event)}</p></div>${ib('edit',`Edit ${event.title}`,eventAction(event))}</div></section>`:''}
 ${allowanceCard(sums,true)}<section class="card pad stack"><div class="row wrap"><h2 class="grow section-label">Reminders</h2>${go('occasions','View reminders')}</div>${reminders.length?remindersHome('Overdue',overdue)+remindersHome('Upcoming',scheduled):'<p class="muted small">No active reminders.</p>'}</section>${weatherCard()}</div>`;
}

let viewDay = today();
let heroMode = '';
function tick() {
 if(document.hidden) return;
 const now = new Date();
 $('#clock-uae').textContent=clock(now,'Asia/Dubai'); $('#clock-sl').textContent=clock(now,'Asia/Colombo');
 const live = $('#live-trip'); if(!live) return;
 const day=today(now);
 if(day!==viewDay && !sheet.open){render();return;}
 const f=departureTarget(), trip=tripStatus(now);
 if(heroMode!==trip.mode){
  heroMode=trip.mode;
  const uaeDate=esc(formatDate(f.date));
  if(trip.mode==='countdown') live.innerHTML=`<p class="count-caption">${icon('plane')} Departure countdown · ${uaeDate}, ${esc(formatTime(f.time))} UAE</p><div class="count-grid" role="timer" aria-label="Time until outbound flight" aria-live="off">${['Days','Hours','Minutes','Seconds'].map((u,i)=>`<span class="count-cell"><b data-count="${i}">—</b><small>${u}</small></span>`).join('')}</div>`;
  if(trip.mode==='vacation') live.innerHTML=`<p class="count-caption">${icon('calendar')} Your Sri Lanka vacation</p><p class="hero-state" id="trip-day"></p><p id="trip-left"></p><div class="return-timer" id="return-timer"></div>`;
  if(trip.mode==='complete') live.innerHTML=`<p class="hero-state">Vacation Complete</p><p>${tripLength()} days of memories.</p>`;
  if(trip.mode==='between') live.innerHTML=`<p class="hero-state">Departure countdown complete</p><p>Vacation day 1 begins on ${esc(formatDate(state.trip.start))} in Sri Lanka.</p>`;
  if(trip.mode==='pending') live.innerHTML=`<p class="hero-state">Departure time to be confirmed</p><p>${uaeDate} · UAE time</p>`;
 }
 if(trip.mode==='countdown') {
  const s=Math.max(0,Math.floor((trip.targetTime-now.getTime()+999)/1000));
  [Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].forEach((n,i)=>{const el=$(`[data-count="${i}"]`);const str=i?String(n).padStart(2,'0'):String(n);if(el.textContent!==str) el.textContent=str;});
 }
 if(trip.mode==='vacation') {
  $('#trip-day').textContent=`Day ${trip.day} of ${tripLength()}`; $('#trip-left').textContent=`${trip.remaining} calendar ${trip.remaining===1?'day':'days'} remaining, including today`;
  const target=returnTimestamp(state.flights[1]), flight=state.flights[1], el=$('#return-timer');
  const seconds=target===null?null:Math.max(0,Math.ceil((target-now.getTime())/1000));
  const mode=seconds===null?'date':seconds>0?'live':'passed';
  if(el.dataset.mode!==mode){el.dataset.mode=mode;
   if(mode==='live') el.innerHTML=`<p class="count-caption">${icon('plane')} Return flight · ${esc(formatDate(flight.date))}, ${esc(formatTime(flight.time))} Sri Lanka time</p><div class="count-grid" role="timer" aria-label="Time until return flight" aria-live="off">${['Days','Hours','Minutes','Seconds'].map((u,i)=>`<span class="count-cell"><b data-return-count="${i}">—</b><small>${u}</small></span>`).join('')}</div>`;
   else if(mode==='passed') el.innerHTML='<p>Scheduled return flight time reached.</p>';
   else el.innerHTML='<p id="return-date-label"></p>';
  }
  if(mode==='live') [Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].forEach((n,i)=>{const cell=$(`[data-return-count="${i}"]`);const str=i?String(n).padStart(2,'0'):String(n);if(cell.textContent!==str)cell.textContent=str;});
  if(mode==='date'){const remaining=Math.round((Date.parse(flight.date+'T00:00:00Z')-Date.parse(day+'T00:00:00Z'))/864e5);$('#return-date-label').textContent=remaining>0?`Return flight in ${remaining} calendar ${remaining===1?'day':'days'} · time to be confirmed`:remaining===0?'Return flight today · time to be confirmed':'Scheduled return date has passed · time not entered';}
 }
 $('#vacation-progress').textContent=`${trip.percent}%`;$('#vacation-remaining').textContent=`${trip.remaining} ${trip.remaining===1?'day':'days'} remaining`;
 $('.stats progress').value=trip.percent;
}
function plans() {
 const day=today();
 let list=sorted(state.itinerary);
 if(planFilter==='upcoming') list=list.filter(p=>p.date>=day&&p.status==='Planned');
 if(planFilter==='completed') list=list.filter(p=>p.status==='Completed');
 const head=heading(state.trip.title,'Trip Plans',`${state.itinerary.length} activities · ${state.phases.length} phases · ${range(state.trip.start,state.trip.end)}`,btn('Add plan','plan:new',{glyph:'plus',cls:'btn primary'}))+
 `<div class="toolbar end"><div class="actions" role="group" aria-label="Plan view">${['timeline','calendar'].map(view=>`<button type="button" class="chip-btn" data-action="plan-view:${view}" aria-pressed="${planView===view}">${titleCase(view)}</button>`).join('')}</div><div class="actions">${btn('Print / Save as PDF','print-plans',{glyph:'doc'})}${btn('Export to Calendar','export-calendar',{glyph:'calendar'})}</div></div>`+printItinerary();
 if(planView==='calendar') return head+monthCalendar(calendarDate||firstDay());
 return head+`<div class="toolbar end"><div class="row wrap" aria-label="Filter plans">${['all','upcoming','completed'].map(f=>`<button type="button" class="chip-btn" data-action="filter:${f}" aria-pressed="${f===planFilter}">${titleCase(f)}</button>`).join('')}</div><div class="actions">${btn('Edit phases','phases',{glyph:'edit'})}${btn('Today','today',{glyph:'calendar'})}</div></div>`+
 (list.length?state.phases.map((phase,i)=>{
  const items=list.filter(p=>p.phase===i); if(!items.length) return '';
  return `<section class="phase"><div class="phase-head"><span class="phase-num" aria-hidden="true">${i+1}</span><h2>${esc(phase)}</h2>${ib('edit',`Edit phase: ${phase}`,`phase:${i}`)}</div><div class="timeline">${items.map(p=>{
   const d=destinationByName(p.destination);
   return `<article class="card plan-card${p.date===day?' today':''}" data-day="${esc(p.date)}" tabindex="-1"><div class="grow"><p class="plan-date">${esc(formatDate(p.date,{weekday:'short',month:'short',day:'numeric'}))}${p.date===day?' · Today':''}${p.time?` · ${esc(formatTime(p.time))}${p.destination==='UAE'?' UAE':''}`:''}</p><h3>${esc(p.title)}</h3><p class="place">${icon('pin')} ${esc(p.destination||'Destination to be confirmed')}</p>${p.notes?`<p class="notes">${esc(p.notes)}</p>`:''}<div class="actions">${status(p.status)}${d?btn('View on Map',`view-map:${d.id}`,{cls:'text-btn'}):''}${p.status==='Planned'?btn('Mark completed',`complete:${p.id}`,{cls:'text-btn',glyph:'check'}):''}</div></div>${ib('edit',`Edit ${p.title}`,`plan:${p.id}`)}</article>`;
  }).join('')}</div></section>`;
 }).join(''):empty(`No ${planFilter==='all'?'saved':planFilter} activities.`));
}
function editPlan(id) {
 const item=state.itinerary.find(x=>x.id===id), defaults=item||{date:current==='plans'&&planView==='calendar'&&calendarDate||firstDay(),phase:0,status:'Planned'};
 edit(item?'Edit activity':'Add activity',[
  field('title','Activity title','text',{required:true,wide:true}),field('date','Date','date',{required:true}),field('time','Time (optional)','time'),field('destination','Destination','text',{list:'known-destinations',wide:true}),field('phase','Travel phase','select',{options:state.phases.map((p,i)=>[i,p])}),field('status','Status','select',{options:planStatuses}),field('notes','Notes','textarea'),
 ],defaults,v=>{
  if(item?.id==='plan0'&&state.flights[0].arrival&&v.date>state.flights[0].arrival) return 'Departure date cannot be after the recorded arrival date. Edit the flight to change both.';
  if(item?.id==='plan1'&&v.date<state.flights[0].date) return 'Arrival date cannot be before the outbound departure date.';
  if(item?.id==='plan30'&&state.flights[1].arrival&&v.date>state.flights[1].arrival) return 'Departure date cannot be after the recorded arrival date. Edit the flight to change both.';
  const updated={id:item?.id||uid(),...v,phase:Number(v.phase)};
  const index=state.itinerary.indexOf(item); if(index<0) state.itinerary.push(updated);else state.itinerary[index]=updated;
  if(item&&['plan0','plan1','plan30'].includes(item.id)&&(item.date!==updated.date||item.time!==updated.time)) updateFlightFromPlan(updated);
  if(!item||item.date!==updated.date) calendarDate=updated.date;
 },item?()=>{state.itinerary=state.itinerary.filter(x=>x.id!==item.id);}:null,{extra:`<datalist id="known-destinations">${state.destinations.map(d=>`<option value="${esc(d.name)}"></option>`).join('')}</datalist>`});
}
function mapPage() {
 const activeRoutes=state.islandRoutes.filter(r=>selectedPhase==='all'||r.phase===Number(selectedPhase));
 const usedIds=new Set(activeRoutes.flatMap(r=>r.stops));
 const filtered=state.destinations.filter(d=>selectedPhase==='all'||usedIds.has(d.id)||state.itinerary.some(p=>p.phase===Number(selectedPhase)&&destinationByName(p.destination)?.id===d.id));
 return heading('The island by car','Sri Lanka Map','The colored dashed lines connect planned destinations. They are not actual driving roads.',btn('Fit all destinations','fit-all',{glyph:'map'}))+
 `<div class="toolbar">${renderField(field('map-phase','Travel phase','select',{options:[['all','All phases'],...state.phases.map((n,i)=>[i,n])]}),selectedPhase)}<label class="row"><input type="checkbox" name="show-routes"${showRoutes?' checked':''}> Planned routes</label><label class="row"><input type="checkbox" name="show-sights"${showSights?' checked':''}> Sightseeing markers</label></div>
 <div class="card clipped"><div id="trip-map" class="map large" aria-label="Interactive Sri Lanka trip map"></div><div class="legend" aria-label="Map legend">${showRoutes?activeRoutes.map(r=>`<span><i style="--route-color:${r.color}"></i>${esc(r.name)}</span>`).join(''):''}<span><i class="dot" style="--route-color:var(--forest)"></i> Planned</span><span><i class="dot" style="--route-color:var(--gold)"></i> Visited</span>${showSights?'<span>• Sightseeing with coordinates</span>':''}</div></div>
 <p class="notice map-stack">Coordinates are approximate; you can correct them below. Without street tiles, the island outline, markers and route connections still work. Uncached tiles and Google Maps require internet.</p>
 <div class="map-stack">${weatherCard()}</div>
 <div class="split map-stack"><section class="card clipped"><div class="list-head"><div class="row wrap"><h2 class="grow">Destinations</h2>${btn('Add destination','coords:new',{glyph:'plus'})}</div></div>${filtered.length?`<ul class="simple-list">${filtered.map(d=>`<li class="simple-row">${btn(d.name,`view-map:${d.id}`,{cls:'text-btn',glyph:'pin'})}<div class="row wrap">${btn(d.visited?'Visited':'Planned',`visited:${d.id}`,{cls:'chip-btn',glyph:d.visited?'check':undefined})}${external(gmap(placeQuery(d.name)),'Directions')}${ib('edit',`Edit ${d.name}`,`coords:${d.id}`)}</div></li>`).join('')}</ul>`:empty('No mapped destinations this phase.')}</section>
 <section class="card clipped"><div class="list-head"><div class="row wrap"><h2 class="grow">Planned route sequences</h2>${btn('Add route','sequence:new',{glyph:'plus'})}</div></div>${state.islandRoutes.length?`<ul class="simple-list">${state.islandRoutes.map(r=>`<li class="simple-row"><div class="grow"><b>${esc(r.name)}</b><p class="muted small">${r.stops.map(id=>esc(state.destinations.find(d=>d.id===id)?.name)).join(' → ')}</p></div>${ib('edit',`Edit ${r.name} route`,`sequence:${r.id}`)}</li>`).join('')}</ul>`:empty('No planned route sequences.')}</section></div>`;
}
function phaseField(){return field('phase','Travel phase','select',{options:state.phases.map((p,i)=>[i,p]),required:true});}
function editSequence(id) {
 const route=state.islandRoutes.find(r=>r.id===id);
 edit(route?`Edit ${route.name}`:'Add planned route',[field('name','Route name','text',{required:true,wide:true}),phaseField(),field('sequence','One destination per line, in order','textarea',{required:true,length:3500})],{...route,phase:route?.phase??0,sequence:route?.stops.map(id=>state.destinations.find(d=>d.id===id)?.name).join('\n')},v=>{
  const names=v.sequence.split('\n').map(x=>x.trim()).filter(Boolean), places=names.map(destinationByName);
  if(names.length<2||names.length>25) return 'Enter between 2 and 25 stops.';
  if(places.some(d=>!d)) return 'One or more destinations were not found. Use the names listed below.';
  const values={name:v.name,phase:Number(v.phase),stops:places.map(d=>d.id)};
  if(route) Object.assign(route,values);else state.islandRoutes.push({id:uid(),color:ROUTES[state.islandRoutes.length%ROUTES.length].color,...values});
 },route?()=>{state.islandRoutes=state.islandRoutes.filter(r=>r!==route);}:null,{extra:`<p class="muted small">${esc(state.destinations.map(d=>d.name).join(' · '))}</p>`});
}
function editDestination(id){
 const destination=state.destinations.find(d=>d.id===id);
 const inUse=destination&&state.islandRoutes.some(r=>r.stops.includes(id));
 edit(destination?'Edit destination':'Add destination',[field('name','Destination name','text',{required:true,wide:true}),field('lat','Latitude','number',{required:true,min:-90,max:90}),field('lng','Longitude','number',{required:true,min:-180,max:180})],destination||{},v=>{
  const duplicate=destinationByName(v.name);
  if(duplicate&&duplicate!==destination) return 'A destination already uses this name.';
  const values={name:v.name,lat:Number(v.lat),lng:Number(v.lng)};
  if(!destination){state.destinations.push({id:uid(),visited:false,...values});return;}
  const linked=name=>destinationByName(name)===destination;
  if(linked(state.trip.homeBase)) state.trip.homeBase=v.name;
  for(const plan of state.itinerary) if(linked(plan.destination)) plan.destination=v.name;
  for(const route of Object.values(state.routes)){
   for(const key of ['start','end']) if(linked(route[key])) route[key]=v.name;
   for(const stop of route.stops) if(!stop.sight&&linked(stop.place||stop.name)){
    if(linked(stop.name)) stop.name=v.name;
    stop.place=v.name;stop.query='';
   }
  }
  Object.assign(destination,values);
 },destination&&!inUse?()=>{state.destinations=state.destinations.filter(d=>d!==destination);if(mapFocus===id) mapFocus='';}:null,inUse?{extra:'<p class="muted small">To delete this destination, first remove it from its planned route sequences.</p>'}:{});
}

function edit(title,fields,values,onSave,onDelete,options={}) {
 previousFocus=document.activeElement;
 activeEditor={onSave,onDelete,...options};
 editor.innerHTML=`<div class="sheet-head"><h2 id="sheet-title">${esc(title)}</h2>${ib('close','Close editor','close-sheet')}</div><div class="sheet-fields">${fields.map(f=>renderField(f,values[f.name])).join('')}</div>${options.extra||''}<p class="error" role="alert" hidden></p><div class="sheet-confirm notice stack" hidden></div><div class="sheet-foot">${onDelete?btn('Delete','delete-record',{cls:'btn remove'}):''}${btn('Cancel','close-sheet')}<button type="submit" class="btn primary">${esc(options.label||'Save changes')}</button></div>`;
 activeEditor.original=new URLSearchParams(new FormData(editor)).toString();
 sheet.showModal();
}
function confirmEditor(message,action,label){
 const prompt=$('.sheet-confirm',editor);
 if(!activeEditor.confirmation) activeEditor.trigger=document.activeElement;
 activeEditor.confirmation=action;
 prompt.innerHTML=`<p role="alert">${esc(message)}</p><div class="actions">${btn('Keep editing','editor-keep')}${btn(label,'editor-confirm',{cls:'btn remove'})}</div>`;
 prompt.hidden=false;$('.sheet-foot',editor).hidden=true;$('[data-action="editor-keep"]',prompt).focus();
}
function keepEditing(){
 $('.sheet-confirm',editor).hidden=true;$('.sheet-foot',editor).hidden=false;
 activeEditor.confirmation=null;activeEditor.trigger?.focus();
}
function closeEditor(){
 if(activeEditor?.confirmation){keepEditing();return;}
 if(activeEditor&&activeEditor.original!==new URLSearchParams(new FormData(editor)).toString()){
  confirmEditor('Discard unsaved changes?',finishEditor,'Discard changes');return;
 }
 finishEditor();
}
sheet.addEventListener('cancel',e=>{e.preventDefault();closeEditor();});
function editorError(message) { const el=$('.error',editor);el.textContent=message;el.hidden=false; }
editor.addEventListener('submit',e=>{
 e.preventDefault(); if(!activeEditor||activeEditor.confirmation) return;
 const f=Object.fromEntries([...new FormData(editor)].map(([k,v])=>[k,v.trim()]));
 if([...editor.elements].some(el=>el.required && !f[el.name])) return editorError('Fill in the required fields.');
 const config=activeEditor, error=config.onSave(f);
 if(typeof error==='string') return editorError(error);
 finishEditor();
 if(config.persist!==false) changed('Changes saved',{keepFocus:true}); else if(!config.after) render({keepFocus:true});
 config.after?.();
});
function finishEditor() {sheet.close();activeEditor=null;previousFocus?.focus({preventScroll:true});}
function changed(message,opts) {const saved=save();render(opts);if(saved&&message) toast(message);}
function navigate(page) {
 if(!routeExists(page)) return;
 if(page===current&&location.hash===`#${page}`){handleHash();return;}
 if(page===current){history.replaceState(navEntry(page),'',`#${page}`);return;}
 history.pushState(navEntry(page,current),'',`#${page}`);handleHash();
}
function handleHash() {
 if(location.hash==='#content') return;
 const next=pageFromHash(), changedPage=next!==current;
 if(navState()?.page!==next) history.replaceState(navEntry(next),'');
 if(changedPage) scrollPositions.set(current,window.scrollY);
 current=next;render();
 if(changedPage){scrollTo({top:scrollPositions.get(next)||0,behavior:'instant'});main.focus({preventScroll:true});}
}
function render({keepFocus=false}={}) {
 const last = keepFocus ? document.activeElement : null;
 const focus = last?.getAttribute('data-action') ? `[data-action="${CSS.escape(last.dataset.action)}"]` : last?.dataset.check ? `[data-check="${CSS.escape(last.dataset.check)}"]` : last?.dataset.shopping ? `[data-shopping="${CSS.escape(last.dataset.shopping)}"]` : last?.name ? `[name="${CSS.escape(last.name)}"]` : '';
 const showEvents=$('#events-details')?.open;
 applyTheme();unmountMap(); viewDay=today(); heroMode='';
 document.title=`HOMEBOUND · ${state.trip.title}`;
 $('.brand small').textContent=state.trip.title;
 $('.avatar').textContent=Array.from(state.trip.traveler)[0]?.toLocaleUpperCase()||'H';
 $('#nav').innerHTML=nav.map(([key,glyph,label])=>`<a href="#${key}"${(current===key||key==='more'&&MENU.some(([p])=>p===current))?' aria-current="page"':''}>${icon(glyph)}${label}</a>`).join('');
 main.innerHTML=backControl()+routes[current]();
 if(current==='home') mountTripMap($('#mini-map'),{mini:true});
 if(current==='map') mountTripMap($('#trip-map'),{phase:selectedPhase,showRoutes,showSights,focus:mapFocus});
 if(showEvents&&$('#events-details')) $('#events-details').open=true;
 tools.mount(current);void loadWeather();tick();
 if(focus) $(focus)?.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(link&&!e.defaultPrevented&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&routeExists(link.hash.slice(1))){e.preventDefault();navigate(link.hash.slice(1));return;}
 const goButton=e.target.closest('[data-go]');if(goButton){navigate(goButton.dataset.go);return;}
 const button=e.target.closest('[data-action]');if(!button) return;
 const [action,id,detail]=button.dataset.action.split(':');
 switch(action){
  case 'app-back':goBack();break;
  case 'close-sheet': closeEditor();break;
  case 'editor-keep':keepEditing();break;
  case 'editor-confirm':activeEditor?.confirmation?.();break;
  case 'delete-record':if(activeEditor?.onDelete) confirmEditor(activeEditor.deleteMessage||'Delete this item? This cannot be undone.',()=>{const before=snapshot();activeEditor.onDelete();const after=snapshot();finishEditor();changed('',{keepFocus:true});lastDelete={before,after};toast('Item deleted',{undo:true});},'Confirm delete');break;
  case 'undo-delete':if(lastDelete){undoDelete(lastDelete);lastDelete=null;changed('Item restored',{keepFocus:true});}break;
  case 'plan': editPlan(id);break;
  case 'filter': planFilter=id;render({keepFocus:true});break;
  case 'today': {planFilter='all';render();const el=$(`[data-day="${today()}"]`);if(el){el.scrollIntoView({block:'center'});el.focus({preventScroll:true});}else toast('No itinerary activity for today in Sri Lanka.');break;}
  case 'complete': {const p=state.itinerary.find(x=>x.id===id);if(p){p.status='Completed';changed('Activity completed');}break;}
  case 'view-map': mapFocus=id;selectedPhase='all';navigate('map');if(current==='map') $('#trip-map')?.scrollIntoView({block:'nearest'});break;
  case 'visited': {const d=state.destinations.find(x=>x.id===id);if(d){d.visited=!d.visited;changed(`${d.name}: ${d.visited?'visited':'planned'}`,{keepFocus:true});}break;}
  case 'fit-all': selectedPhase='all';mapFocus='';render({keepFocus:true});fitMap();break;
  case 'coords':editDestination(id);break;
  case 'sequence':editSequence(id);break;
  case 'plan-view':planView=id;render({keepFocus:true});break;
  case 'calendar': {
   if(!isDate(id)) break;
   calendarDate=id;render();$(`[data-action="calendar:${id}"][aria-pressed]`)?.focus({preventScroll:true});break;
  }
  case 'print-plans':window.print();break;
  case 'export-calendar':exportCalendar();toast('Calendar file downloaded');break;
  case 'weather-place': {
   const control=$('[name="weather-destination"]');if(!control) break;
   control.value=id;selectWeather(control.name,id);control.focus({preventScroll:true});$('#destination-weather')?.scrollIntoView({block:'start'});break;
  }
  case 'phase':{const i=Number(id);if(state.phases[i]) edit('Edit travel phase',[field('name','Phase name','text',{required:true,wide:true})],{name:state.phases[i]},v=>{state.phases[i]=v.name;});break;}
  case 'phases':edit('Edit travel phases',state.phases.map((_,i)=>field(`phase${i}`,`Phase ${i+1}`,'text',{required:true,wide:true})),Object.fromEntries(state.phases.map((name,i)=>[`phase${i}`,name])),v=>{state.phases=state.phases.map((_,i)=>v[`phase${i}`]);});break;
  default: tools.onAction(action,id,detail);
 }
});
main.addEventListener('input',e=>tools.onInput(e.target));
main.addEventListener('change',e=>{
 const el=e.target;
 if(['weather-destination','weather-date'].includes(el.name)){selectWeather(el.name,el.value);return;}
 if(el.name==='calendar-date'&&isDate(el.value)){calendarDate=el.value;render({keepFocus:true});return;}
 if(['map-phase','show-routes','show-sights'].includes(el.name)){
  if(el.name==='map-phase') selectedPhase=el.value;
  if(el.name==='show-routes') showRoutes=el.checked;
  if(el.name==='show-sights') showSights=el.checked;
  mapFocus='';render({keepFocus:true});
 }else tools.onChange(el);
});
editor.addEventListener('input',e=>{if(e.target.name==='amount') activeEditor?.onInput?.(editor);});
editor.addEventListener('change',e=>{if(e.target.name==='currency') activeEditor?.onInput?.(editor);});
editor.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.isComposing||e.keyCode===229)&&e.target.matches('input')) e.preventDefault();});
addEventListener('hashchange',()=>{if(pageFromHash()!==current) handleHash();});
addEventListener('popstate',()=>{if(pageFromHash()!==current) handleHash();});
const onlineStatus=()=>{$('#offline').hidden=navigator.onLine;void loadWeather();};
addEventListener('online',onlineStatus);addEventListener('offline',onlineStatus);onlineStatus();storageStatus();
$('#clocks').innerHTML=`<div class="clock">${icon('clock')}<span><small>UAE</small><b id="clock-uae"></b></span></div><div class="clock">${icon('clock')}<span><small>Sri Lanka</small><b id="clock-sl"></b></span></div>`;
handleHash();setInterval(tick,1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden) tick();});
if('serviceWorker' in navigator){
 const hadController=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController) toast('App updated. Close and reopen HOMEBOUND to use the latest version.',{ms:8000});});
 navigator.serviceWorker.register('./sw.js').catch(()=>toast('Offline setup could not finish. Reopen the app online to retry.'));
}
