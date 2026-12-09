import {state,hasCoords,today,daysBetween,formatDate,renderField,field,esc,external,save} from './ui.js';

let selected='', forecastDate='', pending, failedAt=0;
const validPlaces=()=>state.destinations.filter(hasCoords);
const place=()=>{const places=validPlaces();return places.find(d=>d.id===selected)||places.find(d=>d.name===state.trip.homeBase)||places[0];};
const condition=code=>{
 if(code===0) return 'Clear';
 if(code===1) return 'Mainly clear';
 if(code===2) return 'Partly cloudy';
 if(code===3) return 'Overcast';
 if(code===45||code===48) return 'Fog';
 if(code>=51&&code<=57) return 'Drizzle';
 if(code>=61&&code<=67) return 'Rain';
 if(code>=71&&code<=77||code===85||code===86) return 'Snow';
 if(code>=80&&code<=82) return 'Rain showers';
 if(code>=95&&code<=99) return 'Thunderstorms';
 return 'Condition unavailable';
};
const displayNumber=(n,unit)=>Number.isFinite(n)?`${n}${unit}`:'—';
const coordinate=d=>`${Number(d.lat).toFixed(4)},${Number(d.lng).toFixed(4)}`;
const fetchForecast=async d=>{
 const args=new URLSearchParams({latitude:Number(d.lat).toFixed(4),longitude:Number(d.lng).toFixed(4),timezone:'Asia/Colombo',forecast_days:'16',current:'temperature_2m,weather_code,wind_speed_10m',daily:'temperature_2m_min,temperature_2m_max,weather_code,precipitation_probability_max,wind_speed_10m_max'});
 const response=await fetch(`https://api.open-meteo.com/v1/forecast?${args}`,{signal:AbortSignal.timeout(8000),credentials:'omit',referrerPolicy:'no-referrer'});
 if(!response.ok) throw new Error('Weather service unavailable');
 const {current,daily}=await response.json();
 const {temperature_2m:temp,wind_speed_10m:wind,weather_code:code,time}=current;
 if(![temp,wind,code].every(Number.isFinite)||!daily.time.length) throw new Error('Incomplete weather');
 const value=(key,i)=>Number.isFinite(daily[key]?.[i])?daily[key][i]:null;
 return {lat:Number(d.lat),lng:Number(d.lng),updated:Date.now(),current:{temp,wind,code,date:time.slice(0,10)},days:daily.time.map((date,i)=>({date,min:value('temperature_2m_min',i),max:value('temperature_2m_max',i),wind:value('wind_speed_10m_max',i),code:value('weather_code',i),rain:value('precipitation_probability_max',i)}))};
};
export function weatherCard(){
 const d=place();
 if(!d) return '';
 return `<section class="card pad stack" id="destination-weather"><h2 class="section-label">Destination weather</h2><div class="row wrap">${renderField(field('weather-destination','Destination','select',{options:validPlaces().map(d=>[d.id,d.name])}),d.id)}${renderField(field('weather-date','Forecast date','date',{min:today()}),forecastDate||today())}</div><div id="weather-result" role="status"><p class="muted">Loading destination weather…</p></div><p class="muted small">${external('https://open-meteo.com/','Weather data by Open-Meteo')}</p></section>`;
}
export function selectWeather(name,value){
 if(name==='weather-destination') selected=value;
 if(name==='weather-date'){if(!value){document.querySelector('[name="weather-date"]').value=today();}forecastDate=value;}
 void loadWeather();
}
export async function loadWeather(){
 const result=document.querySelector('#weather-result'), d=place(), now=today(), date=forecastDate||now;
 if(!result||!d) return;
 const dateLabel=esc(formatDate(date,{day:'numeric',month:'short',year:'numeric'}));
 const label=`${esc(d.name)} · ${dateLabel}`;
 const ahead=daysBetween(now,date);
 if(ahead<0||ahead>15){result.innerHTML=`<p><strong>${label}</strong></p><p class="muted">${ahead<0?'Past forecasts are not available.':'Forecast Not Yet Available'}</p>`;return;}
 const matches=cache=>cache&&coordinate(cache)===coordinate(d);
 const show=(cached,offline)=>{
  const day=cached.days.find(record=>record.date===date);
  if(!day){result.innerHTML=`<p><strong>${label}</strong></p><p class="muted">Forecast Not Yet Available</p>`;return;}
  const current=date===now&&cached.current.date===now?cached.current:null;
  const updated=new Date(cached.updated).toLocaleString('en-GB',{timeZone:'Asia/Colombo',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  result.innerHTML=`<p><strong>${label}</strong></p><p>${current?`${displayNumber(current.temp,'°C')} · `:''}${condition(current?.code??day.code)}</p><p class="muted small">Low ${displayNumber(day.min,'°C')} · High ${displayNumber(day.max,'°C')} · ${current?'Wind':'Max wind'} ${displayNumber(current?.wind??day.wind,' km/h')}${day.rain!==null?` · Rain ${day.rain}%`:''}</p><p class="muted small">${offline?'Cached forecast · ':''}Updated ${esc(updated)} Sri Lanka time</p>`;
 };
 const cache=matches(state.weather)?state.weather:null;
 if(cache&&(navigator.onLine===false||Date.now()-cache.updated<30*60e3)){show(cache,navigator.onLine===false);return;}
 const unavailable=()=>{if(cache) show(cache,true);else result.innerHTML=`<p><strong>${label}</strong></p><p class="muted">Weather unavailable. Try again when connected.</p>`;};
 if(!navigator.onLine){unavailable();return;}
 if(Date.now()-failedAt<60e3){unavailable();return;}
 result.innerHTML=`<p><strong>${label}</strong></p><p class="muted">Loading weather…</p>`;
 try{
  const key=coordinate(d);
  if(pending?.key!==key){const request={key,promise:fetchForecast(d)};pending=request;void request.promise.finally(()=>{if(pending===request)pending=null;}).catch(()=>{});}
  const forecast=await pending.promise;
  if(place()?.id!==d.id||coordinate(place())!==key||(forecastDate||today())!==date) return;
  if(state.weather!==forecast){state.weather=forecast;save();}
  show(forecast,false);
 }catch{failedAt=Date.now();if(place()?.id===d.id&&(forecastDate||today())===date) unavailable();}
}
