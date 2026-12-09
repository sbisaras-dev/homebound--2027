import {state,today,sorted,dateMs,formatDate,formatTime,range,field,renderField,btn,empty,esc,downloadFile} from './ui.js';
import {specialEvents,eventAction} from './personal.js';

const iso=d=>d.toISOString().slice(0,10);
const followingDay=date=>iso(new Date(dateMs(date)+864e5));
const cleanDate=date=>date.replaceAll('-','');
const longDate=date=>formatDate(date,{day:'numeric',month:'long',year:'numeric'});
export function monthCalendar(date){
 const [year,month]=date.split('-').map(Number), now=today();
 const first=new Date(dateMs(`${date.slice(0,7)}-01`)), offset=(first.getUTCDay()+6)%7;
 const monthLength=new Date(Date.UTC(year,month,0)).getUTCDate();
 const navigateMonth=delta=>iso(new Date(Date.UTC(year,month-1+delta,1)));
 const events=specialEvents(), standalone=events.filter(e=>!e.planId&&e.flight!==1);
 const entries=sorted([
  ...state.itinerary.filter(p=>!['plan0','plan30'].includes(p.id)).map(p=>({...p,action:`plan:${p.id}`})),
  ...standalone.map(e=>({...e,action:eventAction(e)})),
  ...state.reminders.filter(r=>!r.done).map(r=>({...r,action:`reminder:${r.id}`})),
  ...state.flights.map((f,i)=>({...f,title:state.itinerary.find(p=>p.id===(i?'plan30':'plan0'))?.title||(i?'Return flight':'Outbound flight'),action:`flight:${i}`})),
 ]);
 const cells=Array.from({length:offset+monthLength},(_,idx)=>{
  if(idx<offset) return '<span aria-hidden="true"></span>';
  const d=idx-offset+1, day=`${date.slice(0,7)}-${String(d).padStart(2,'0')}`;
  const planned=state.itinerary.some(p=>p.date===day&&p.status==='Planned'), completed=state.itinerary.some(p=>p.date===day&&p.status==='Completed');
  const special=events.some(e=>e.date===day), vacation=day>=state.trip.start&&day<=state.trip.end;
  const flags=[vacation&&'vacation',planned&&'planned activity',special&&'special event',completed&&'completed activity'].filter(Boolean);
  return `<button type="button" class="calendar-day${vacation?' vacation':''}" data-action="calendar:${day}" aria-label="${esc([longDate(day),...flags].join(', '))}" aria-pressed="${day===date}"${day===now?' aria-current="date"':''}><span>${d}</span><span class="day-marks" aria-hidden="true">${planned?'<i></i>':''}${special?'<i class="special"></i>':''}${completed?'<i class="done"></i>':''}</span></button>`;
 }).join('');
 const rows=entries.filter(e=>e.date===date);
 return `<section class="card pad stack" aria-labelledby="calendar-title"><div class="row wrap"><h2 class="grow" id="calendar-title">${esc(formatDate(date,{month:'long',year:'numeric'}))}</h2><div class="actions">${btn('Previous month',`calendar:${navigateMonth(-1)}`)}${btn('Next month',`calendar:${navigateMonth(1)}`)}</div></div><div class="calendar-grid">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(s=>`<span class="calendar-label" aria-hidden="true">${s}</span>`).join('')}${cells}</div><div class="row wrap calendar-key"><span><i></i> Activity</span><span><i class="special"></i> Special event</span><span><i class="done"></i> Completed</span><span class="vacation">Vacation date</span></div><div class="row wrap"><h3 class="grow">${esc(longDate(date))}</h3>${renderField(field('calendar-date','Jump to a date','date'),date)}${btn('Add activity','plan:new',{glyph:'plus'})}</div>${rows.length?`<ul class="simple-list">${rows.map(e=>`<li class="simple-row"><span class="grow"><b>${esc(e.title)}</b><span class="small muted">${esc([e.time&&formatTime(e.time),e.destination,e.status].filter(Boolean).join(' · '))}</span></span>${btn('Edit',e.action,{glyph:'edit'})}</li>`).join('')}</ul>`:empty('No activities, flights or reminders on this date.')}</section>`;
}

const flightEntry=(f,i)=>({...f,id:`flight-${i}`,title:i?'Return flight':'Outbound flight',destination:[f.from|| (i?'Sri Lanka':'UAE'),f.to|| (i?'UAE':'Sri Lanka')].join(' → '),zone:i?'Asia/Colombo':'Asia/Dubai'});
const sightsOn=date=>(state.routes[date]?.stops||[]).filter(s=>s.sight||s.type==='Attraction').map(s=>state.sights.find(x=>x.id===s.sight)?.name||s.name);
const normalized=text=>text?.normalize('NFKC').trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function itineraryICS(){
 const flights=state.flights.map(flightEntry), events=specialEvents();
 const plans=state.itinerary.filter(p=>p.status!=='Cancelled');
 const standalone=events.filter(e=>!e.planId&&e.flight!==1&&!plans.some(p=>p.date===e.date&&normalized(p.title)===normalized(e.title)));
 const entries=[...flights,...plans.filter(p=>!['plan0','plan30'].includes(p.id)).map(p=>({...p,id:`plan-${p.id}`,zone:p.id==='plan0'||p.destination==='UAE'?'Asia/Dubai':'Asia/Colombo'})),...standalone.map(e=>({...e,id:`event-${e.id}`,zone:'Asia/Colombo'}))];
 const safe=text=>String(text??'').replaceAll('\\','\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').replaceAll(';','\\;').replaceAll(',','\\,');
 const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
 const timed=(date,time)=>`${cleanDate(date)}T${time.replace(':','')}00`;
 const zone=(name,offset)=>['BEGIN:VTIMEZONE',`TZID:${name}`,'BEGIN:STANDARD','DTSTART:20070101T000000',`TZOFFSETFROM:${offset}`,`TZOFFSETTO:${offset}`,'END:STANDARD','END:VTIMEZONE'];
 const includePlans=(e,i)=>{const linked=plans.find(p=>p.id===(i===0?'plan0':'plan30'));return [linked?.title,linked?.notes].filter(Boolean);};
 const content=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//HOMEBOUND//Sri Lanka 2027//EN','CALSCALE:GREGORIAN',...zone('Asia/Dubai','+0400'),...zone('Asia/Colombo','+0530'),...sorted(entries).flatMap(e=>{
  const i=flights.indexOf(e), stops=sightsOn(e.date);
  const notes=[e.notes,...(i<0?[]:includePlans(e,i)),stops.length?`Sightseeing: ${stops.join(', ')}`:''].filter(Boolean).join('\n');
  return ['BEGIN:VEVENT',`UID:${e.id}@homebound-2027`, `DTSTAMP:${stamp}`, ...(e.time?[`DTSTART;TZID=${e.zone}:${timed(e.date,e.time)}`]:[`DTSTART;VALUE=DATE:${cleanDate(e.date)}`,`DTEND;VALUE=DATE:${cleanDate(followingDay(e.date))}`]),`SUMMARY:${safe(e.title)}`,...(e.destination?[`LOCATION:${safe(e.destination)}`]:[]),...(notes?[`DESCRIPTION:${safe(notes)}`]:[]),'END:VEVENT'];
 }), 'END:VCALENDAR'];
 const encoder=new TextEncoder();
 const fold=line=>{let text='',bytes=0;for(const c of line){const size=encoder.encode(c).length;if(bytes+size>75){text+='\r\n ';bytes=1;}text+=c;bytes+=size;}return text;};
 return `${content.map(fold).join('\r\n')}\r\n`;
}
export const exportCalendar=()=>downloadFile('homebound-sri-lanka-2027.ics',itineraryICS(),'text/calendar;charset=utf-8');
export function printItinerary(){
 const entries=sorted(state.itinerary), flightTimes=state.flights.map(flightEntry);
 const otherDates=Object.keys(state.routes).sort().filter(d=>!entries.some(e=>e.date===d)&&sightsOn(d).length);
 const showSights=d=>{const stops=sightsOn(d);return stops.length?`<p><strong>Scheduled sightseeing:</strong> ${esc(stops.join(' · '))}</p>`:'';};
 const phases=state.phases.map((phase,i)=>{
  const plans=entries.filter(p=>p.phase===i);if(!plans.length) return '';
  return `<section><h2>${esc(phase)}</h2>${plans.map(p=>`<article><h3>${esc(p.title)}</h3><p>${esc([formatDate(p.date),p.time&&formatTime(p.time),p.destination,p.status].filter(Boolean).join(' · '))}</p>${p.notes?`<p class="notes">${esc(p.notes)}</p>`:''}${entries.find(e=>e.date===p.date)===p?showSights(p.date):''}</article>`).join('')}</section>`;
 }).join('');
 return `<section class="print-itinerary"><header><h1>HOMEBOUND 2027</h1><p>${esc(state.trip.title)} · Vacation: ${esc(range(state.trip.start,state.trip.end))}</p></header><section><h2>Flights</h2>${flightTimes.map((f,i)=>`<article><h3>${f.title}</h3><p>${esc([longDate(f.date),f.time?`${formatTime(f.time)} ${i?'Sri Lanka':'UAE'} time`:'Time to be confirmed',f.destination,f.airline,f.number].filter(Boolean).join(' · '))}</p></article>`).join('')}</section>${phases}${otherDates.length?`<section><h2>Additional sightseeing dates</h2>${otherDates.map(date=>`<article><h3>${esc(longDate(date))}</h3>${showSights(date)}</article>`).join('')}</section>`:''}</section>`;
}
