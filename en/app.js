// Общий код всех страниц “Фабрики погоды”: меню разделов и авиационная справка.
(()=>{
const PAGES=[
 ['index.html','Home','<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'],
 ['local.html','Local','<circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M2.5 8H1M3.5 3.5l1 1M12.5 3.5l-1 1"/><path d="M7 20h10a4 4 0 0 0 0-8 5 5 0 0 0-9.6 1.4A3.3 3.3 0 0 0 7 20z"/>'],
 ['level2.html','Continent','<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>'],
 ['phenomena.html','Workshop','<path d="M9 3h6M10 3v6l-5.5 9.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M7.5 15h9"/>'],
 ['aviation.html','Pilot','<path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0v5l-8 5v2l8-2.5v5.5l-2.5 2V22l4-1 4 1v-1.5l-2.5-2V13z"/>']];
const here=(location.pathname.split('/').pop()||'index.html');
const PILOT=[['decision.html','Go or no-go'],['route.html','Route flight'],['metar.html','METAR and TAF'],['sounding.html','Vertical profile'],['aviation.html','Reference']];
const KONT=[['level2.html','Synoptic chart'],['continents.html','World weather'],['compare.html','Compare continents']];
// Язык: английские страницы лежат в en/ и собираются скриптом tools/build-en.mjs. Выбор хранится в wf-lang
const EN=document.documentElement.lang==='en';
const langUrl=l=>(l==='en')===EN?here:(EN?'../':'en/')+here;
if(!EN&&here==='index.html'){let l=null;try{l=localStorage.getItem('wf-lang')}catch(e){}if(l==='en')location.replace('en/index.html'+location.search+location.hash)}
const cur=PILOT.some(p=>p[0]===here)?'aviation.html':KONT.some(p=>p[0]===here)?'level2.html':here;
const nav=document.createElement('nav');nav.className='tabbar';nav.setAttribute('aria-label','Sections');
nav.innerHTML=PAGES.map(([h,n,ic])=>`<a href="${h}"${h===cur?' aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><span>${n}</span></a>`).join('');
// Сброс прогресса отдельного раздела (общий сброс – на главной)
const RST={
 'local.html':['Level 1',['wf-v1'],'the phenomena found in Level 1'],
 'level2.html':['Level 2',['wf2-v1'],'the phenomena found in Level 2'],
 'phenomena.html':['Workshop',['wf3-v1'],'all phenomena found in the Workshop'],
 'continents.html':['Continents',['wf-kont'],'the continent tasks and quiz'],
 'compare.html':['Continents',['wf-kont'],'the continent tasks and quiz'],
 'route.html':['route flight',['wf-route'],'your route flight results'],
 'decision.html':['Go or no-go',['wf-dec'],'your results in the Go or no-go section'],
 'metar.html':['METAR and TAF',['wf-metar','wf-quiz'],'your METAR and TAF results'],
 'sounding.html':['vertical profile',['wf-snd'],'your vertical profile results']};
const secReset=()=>{const r=RST[here];if(!r)return null;const d=document.createElement('div');d.className='srst';
 const idle=()=>{d.innerHTML=`<button type="button" class="srb">Reset progress: ${r[0]}</button>`;d.querySelector('button').onclick=ask};
 const ask=()=>{d.innerHTML=`<span>Erase ${r[2]} on this device? Other sections will not change.</span><button type="button" class="srb warn">Yes, reset</button><button type="button" class="srb">Cancel</button>`;
  const [y,n]=d.querySelectorAll('button');y.onclick=()=>{try{r[1].forEach(k=>localStorage.removeItem(k))}catch(e){}location.reload()};n.onclick=()=>{idle();d.querySelector('button').focus()};n.focus()};
 idle();return d};
// Переключатель языка: только на страницах, у которых есть обе версии
const langBar=()=>{if(![...PAGES,...PILOT,...KONT].some(p=>p[0]===here))return;const d=document.createElement('div');d.className='lang';d.setAttribute('role','group');d.setAttribute('aria-label','Language');
 d.innerHTML=[['ru','RU','Русский'],['en','EN','English']].map(([l,t,n])=>`<a href="${langUrl(l)}" hreflang="${l}" lang="${l}" aria-label="${n}"${(l==='en')===EN?' aria-current="true"':''}>${t}</a>`).join('');
 d.querySelectorAll('a').forEach(a=>a.onclick=e=>{try{localStorage.setItem('wf-lang',a.lang)}catch(x){}if(a.hasAttribute('aria-current'))e.preventDefault();else a.href=langUrl(a.lang)+location.search+location.hash});
 nav.after(d)};
const put=()=>{const s=document.querySelector('[data-tabbar]');if(s)s.replaceWith(nav);else document.body.prepend(nav);
 langBar();
 const sn=document.querySelector('[data-subnav]');if(sn){const k=sn.dataset.subnav==='kont',d=document.createElement('nav');d.className='subnav'+(k?' kn':'');d.setAttribute('aria-label',k?'Continent sections':'Pilot sections');d.innerHTML=(k?KONT:PILOT).map(([h,n])=>`<a href="${h}"${h===here?' aria-current="page"':''}>${n}</a>`).join('');sn.replaceWith(d)}
 if(!document.querySelector('.credit')){const c=document.createElement('div');c.className='credit';c.innerHTML='<p>This material is for learning and training only. Do not use it to prepare for or carry out real flights: official weather reports and forecasts exist for that.</p><p>Made by one aerodynamic pilot</p>';const sr=secReset();if(sr)c.prepend(sr);document.body.append(c)}};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',put):put();
// Обратная связь с медалями – отдельным файлом
{const f=document.createElement('script');f.src='fb.js';f.defer=true;document.head.append(f)}
// Счётчик посещаемости. Был ли игрок раньше, проверяем сразу, пока страница ничего не сохранила
{let k='0';try{if(Object.keys(localStorage).some(x=>/^wf/.test(x)&&!/^wf-(no)?stat/.test(x)))k='1'}catch(e){}
 const f=document.createElement('script');f.src='../stat.js';f.dataset.known=k;document.head.append(f)}

// Уровни опасности для полётов
const LV=['Safe','Caution','Dangerous','Very dangerous'];
// Разделы: ключ → [название, ссылка]
const SEC={l1:['Local weather','local.html'],l2:['Continent weather','level2.html'],gory:['Mountains and turbulence','phenomena.html#gory'],tuman:['Fog','phenomena.html#tuman'],oblaka:['Clouds','phenomena.html#oblaka'],osadki:['Precipitation and icing','phenomena.html#osadki'],groza:['Thunderstorm, squall and tornado','phenomena.html#groza'],kont:['Continents','continents.html']};
// [ключ, название, уровень, чем влияет на полёты, что делают пилоты]
const D=[
 ['l1:storm','Thunderstorm',3,'Severe turbulence, hail, lightning, icing in cloud, and near the ground wind shear and microbursts that push an aircraft down on take-off and landing.','They use weather radar to keep at least 20 nautical miles (37 km) away from the cell, never fly under the anvil, and delay take-off and landing until the storm has passed.'],
 ['l1:hail','Hail',3,'Shatters cockpit windows, dents the nose cone and wing leading edges, damages engines. It can fall even in clear air under a thunderstorm anvil.','They avoid storms on radar by a wide margin, especially on the downwind side where hail falls.'],
 ['l1:blizzard','Blizzard',2,'Visibility drops to a few hundred metres, the runway is covered by drifting snow, crosswinds are strong. Aircraft get covered in snow before departure.','They wait for the runway to be cleared, de-ice the aircraft and land on instruments. The airport is often closed.'],
 ['l1:dust','Dust storm',2,'Visibility is a few hundred metres, dust erodes engine blades and clogs airspeed sensors.','They delay departure or divert to an alternate, and inspect the engines after the storm.'],
 ['l1:wind','Strong wind',2,'Crosswind on landing, gusts and bumps near the ground. Every aircraft has its own crosswind limit, usually 15–20 m/s.','They crab into the wind and add speed for the gusts. If the wind is above the limit, they divert to the alternate.'],
 ['l1:ice','Freezing rain',3,'Supercooled drops freeze on the wing and tail within seconds: weight grows, lift falls, and control can be lost. The runway is covered with ice.','They do not take off while it is falling. In flight they leave the area at once and look for a warm layer above or below.'],
 ['l1:snow','Snowfall',2,'Poor visibility, snow on the runway makes braking worse, and snow builds up on the wing.','They de-ice and anti-ice the aircraft before departure and take off while the fluid still protects it. They account for the runway friction coefficient.'],
 ['l1:rain','Rain',1,'Reduced visibility, a wet runway makes the landing roll longer, and in heavy rain the wheels can slide on water (aquaplaning).','They allow for a wet runway in the landing calculation and add extra distance in heavy rain.'],
 ['l1:drizzle','Drizzle',1,'Falls from low clouds: a cloud base of 100–300 m and poor visibility. Below freezing it causes severe icing.','They prepare for an instrument approach and switch on ice protection in freezing temperatures.'],
 ['l1:fog','Fog',2,'The main cause of delays. With visibility below 1 km you can only land using ILS, and in the thickest fog only aircraft and crews with CAT III approval can land.','They hold until it improves or divert to the alternate.'],
 ['l1:rime','Hoarfrost',1,'Even a thin layer of frost on the wing disturbs the airflow and reduces lift on take-off.','Frost must always be removed with de-icing fluid before departure.'],
 ['l1:heat','Heat',2,'Hot air is thin: engines give less thrust and the wing gives less lift. A longer take-off run is needed, and thermal turbulence is strong by day.','They reduce take-off weight (less fuel or cargo) and depart in the morning or evening.'],
 ['l1:frost','Bitter frost',1,'Oil and hydraulic fluid thicken and engines need preheating. The barometric altimeter reads too high, so the aircraft is actually lower.','They preheat the engines before starting and apply a temperature correction to approach altitudes.'],
 ['l1:overcast','Overcast',1,'The height of the cloud base matters: if it is below the aerodrome minimum, landing is not allowed.','They fly on instruments and check the cloud base against the aerodrome minimum.'],
 ['l1:clear','Clear sky',0,'Perfect weather for visual flying. By day there can be light bumps over warm ground.','They fly under visual flight rules and watch for bumps near the ground.'],
 ['l1:partly','Partly cloudy',0,'Normal conditions, light bumps in cumulus clouds.','They go around large cumulus clouds and advise passengers to keep their seat belts fastened.'],
 ['l2:cyclone','Cyclone',2,'A huge area of cloud, precipitation, icing and strong wind. A strong headwind increases fuel burn.','They route around the centre, carry more fuel and choose alternates outside the cyclone.'],
 ['l2:anticyclone','Anticyclone',0,'Usually good weather. In winter fog, mist and low cloud can form under an inversion, and in summer there is thermal turbulence by day.','In winter they prepare for morning fog, otherwise conditions are simple.'],
 ['l2:cold','Cold front',3,'A line of thunderstorms and squalls, severe turbulence, wind shear, heavy showers and hail, and a sharp wind shift at the aerodrome.','They cross the front only through gaps seen on weather radar and do not land while the front is passing.'],
 ['l2:warm','Warm front',2,'A wide band of layered cloud hundreds of kilometres across, steady precipitation and icing. Freezing rain can fall ahead of the front, with low cloud and fog near the ground.','They choose a level outside the icing zone and prepare for an instrument approach and a diversion.'],
 ['l2:occl','Occluded front',2,'The hazards of both fronts at once: thunderstorms can be hidden inside layered cloud, plus icing.','They use weather radar and avoid the echoes.'],
 ['l2:stat','Stationary front',2,'Bad weather stays in place: low cloud and prolonged precipitation can keep an aerodrome closed for days.','They plan alternates well away from the front.'],
 ['l2:saddle','Col',1,'Light winds and unsettled weather: fog at night and local thunderstorms by day that are hard to predict.','They watch forecast updates closely.'],
 ['l2:trough','Trough',2,'Winds converge and air rises: bands of cloud, showers, thunderstorms and squalls lie along the trough axis.','They avoid radar echoes and allow for a sharp wind shift.'],
 ['l2:ridge','Ridge',0,'Usually good weather and light wind.','Simple conditions. Radiation fog is possible in winter.'],
 ['l2:storm','Gale',2,'Strong surface wind, turbulence on take-off and landing, crosswind on the runway. A headwind en route makes the flight longer.','They check the crosswind against the aircraft limit and pick a flight level with a favourable wind.'],
 ['l2:genesis','Birth of a cyclone',2,'The weather gets worse quickly and is hard to predict exactly: unexpected precipitation, low cloud, strengthening wind.','They carry extra fuel and follow the latest forecasts.'],
 ['gory:block','Flow blocking',1,'Windward slopes are in cloud and precipitation, low cloud “sits” on the mountains, and there is icing.','They cross the ridge at least 600 m above the peaks.'],
 ['gory:lee','Lee waves',2,'Powerful updraughts and downdraughts of 10 m/s and more: an aircraft can sink by hundreds of metres. Moderate turbulence.','They fly higher and away from the lee slope. Glider pilots, on the contrary, use the wave to climb to 10 km.'],
 ['gory:lent','Lenticular clouds',2,'The clouds themselves are not dangerous, but they are a sign of mountain waves, rotors and turbulence nearby.','They stay out of the clouds and expect turbulence, especially below them.'],
 ['gory:rotor','Rotor',3,'Severe and extreme turbulence near the ground and reversed wind that can flip a light aircraft or helicopter.','They do not fly at low level on the lee side of mountains in strong wind.'],
 ['gory:storm','Downslope windstorm',3,'Hurricane-force wind rushing down the slope, extreme turbulence and wind shear. Aerodromes below the slope close.','They wait for the storm to end. In Novorossiysk and Gelendzhik, for example, flights stop during a bora.'],
 ['gory:foehn','Foehn',1,'Gusty wind and turbulence near the lee slopes, with sharp wind changes at the aerodrome.','They allow for gusts on landing and expect turbulence when descending into the valley.'],
 ['gory:cap','Cap cloud',2,'The summit is hidden in cloud: in visual flight you can hit the slope. Icing inside.','They cross mountains only above the safe altitude or on instruments.'],
 ['gory:vert','Clear-air turbulence (CAT)',2,'Sudden turbulence at cruise level in a clear sky, invisible to the eye and to radar. It injures passengers who are not wearing seat belts.','They use forecasts and reports from other crews, change flight level and keep passengers strapped in.'],
 ['tuman:rad','Radiation fog',2,'Closes aerodromes in the morning, with visibility of a few hundred metres.','Usually they wait: the fog clears 1–3 hours after sunrise.'],
 ['tuman:valley','Valley fog',2,'Aerodromes in valleys are closed, and from above you see only “milk” and mountain tops. Dangerous for helicopters.','They do not descend below fog in the mountains; they wait or divert.'],
 ['tuman:adv','Advection fog',3,'Lasts for days, day and night, over a huge area: it can close several aerodromes at once, including the alternates.','They choose alternates far from the sea and carry more fuel.'],
 ['tuman:steam','Steam fog',1,'Thin and patchy, but it reduces visibility over water. In freezing weather it causes ice accretion.','They allow for it at aerodromes near unfrozen rivers and open water.'],
 ['tuman:front','Frontal fog',2,'Comes together with low cloud and precipitation and is often supercooled: poor visibility and possible icing.','They prepare for an instrument approach and a diversion.'],
 ['tuman:upslope','Upslope fog',2,'Hides slopes and passes: flying near mountains, you may not see the terrain.','They do not fly visually along slopes and keep a safe altitude.'],
 ['tuman:ice','Ice fog',2,'Exhaust from aircraft and vehicles themselves makes visibility worse: after a few departures the aerodrome may close.','They space out departures and wait for the fog to clear.'],
 ['tuman:smog','Smog',1,'Visibility 1–3 km and below, and by day the sun dazzles through the haze.','They fly on instruments and allow for poor visibility on a visual approach.'],
 ['tuman:mist','Mist',1,'Visibility 1–10 km: visual flying is harder, and landmarks and other aircraft are difficult to see.','They check that visibility is above the minimum for visual flight.'],
 ['oblaka:cu','Cumulus',1,'Turbulence below and inside the clouds. In towering cumulus, severe turbulence and icing.','They go around towering cumulus and fly past flat ones without trouble.'],
 ['oblaka:cb','Cumulonimbus',3,'The most dangerous cloud: severe turbulence, hail, lightning, icing, wind shear and microbursts.','They never go inside and avoid it on radar by at least 37 km.'],
 ['oblaka:sc','Stratocumulus',1,'Light turbulence, and icing below freezing.','They fly above or below it and switch on ice protection below freezing.'],
 ['oblaka:st','Stratus',2,'A very low cloud base, 50–300 m: you may not see the runway until the very minimum. Drizzle.','They make an instrument approach and divert if the base is below the minimum.'],
 ['oblaka:ns','Nimbostratus',2,'A thick layer with icing, poor visibility in precipitation, and sometimes thunderstorms hidden inside.','They choose a level outside the icing zone and watch the radar.'],
 ['oblaka:as','Altostratus',1,'Light icing, instrument flight only.','They switch on ice protection below freezing.'],
 ['oblaka:ac','Altocumulus',1,'Usually safe. Altocumulus castellanus in the morning warns of thunderstorms, and lenticularis warns of mountain waves.','They treat it as a warning of thunderstorms in the afternoon.'],
 ['oblaka:cc','Cirrocumulus',0,'Safe, sometimes a sign of instability and turbulence aloft.','No special action is needed.'],
 ['oblaka:cs','Cirrostratus',0,'Safe. A sign of an approaching warm front: the weather will get worse in 12–24 hours.','They take it into account when planning the next flights.'],
 ['oblaka:ci','Cirrus',0,'Safe. Bands of cirrus along a jet stream reveal clear-air turbulence (CAT) nearby.','They watch more closely for turbulence at cruise level near the jet stream.'],
 ['oblaka:fib','Fibrous',0,'Safe in themselves: thin ice far above the levels used by light aircraft.','No special action is needed; light turbulence is possible inside at cruise level.'],
 ['oblaka:unc','Hooked',1,'The “claws” show strong wind and wind shear aloft: clear-air turbulence (CAT) may be nearby. A warm front is expected within a day.','They allow for strong wind at cruise level and worse weather tomorrow.'],
 ['oblaka:spi','Dense',1,'Often the remains of an anvil: thunderstorms may be nearby. Light turbulence and poor visibility inside.','They check the radar for active thunderstorms nearby.'],
 ['oblaka:cas','Turreted',2,'Instability aloft. Altocumulus castellanus in the morning warns of afternoon thunderstorms, and there is turbulence inside the turrets.','They plan an earlier departure and get ready to avoid thunderstorms by midday.'],
 ['oblaka:flo','Tufted',1,'Instability aloft, with downdraughts and virga below the tufts: light to moderate turbulence.','They warn passengers about turbulence and go around clusters of tufts.'],
 ['oblaka:str','Layered',1,'A continuous layer: instrument flight, and icing below freezing.','They choose a level above or below the layer and switch on ice protection.'],
 ['oblaka:neb','Veil-like',1,'A uniform veil: when low (stratus) the cloud base is very low, when high (cirrostratus) it is safe.','For low cloud they check the base against the aerodrome minimum.'],
 ['oblaka:len','Lens-shaped',2,'A sign of mountain waves: powerful updraughts and downdraughts, rotors and turbulence near lee slopes.','They stay out of the clouds, cross mountains with a large height margin and expect turbulence below the clouds.'],
 ['oblaka:fra','Ragged',2,'Low ragged shreds in rain quickly hide the ground and the runway: visibility changes within minutes.','They make an instrument approach and are ready to go around.'],
 ['oblaka:hum','Flat',0,'Good weather, with light thermal turbulence below the clouds.','No special action is needed; you can avoid the light bumps by flying above the clouds.'],
 ['oblaka:med','Medium',1,'Moderate turbulence below and inside the clouds; in summer icing is possible in the freezing upper part.','They go around the clouds or fly above their tops.'],
 ['oblaka:con','Towering',2,'Severe turbulence and icing inside, heavy showers. Can grow into a thunderstorm in 20–30 minutes.','They stay out, avoid it on radar and watch the tops grow.'],
 ['oblaka:cal','Bald',3,'This is already a thunderstorm: heavy rain, wind shear, turbulence, possible hail. The cloud is still growing.','They never go inside and stay at least 37 km away.'],
 ['oblaka:cap','Hairy',3,'A mature thunderstorm with every hazard: hail, lightning, squalls, microbursts and extreme turbulence.','They never go inside, pass on the upwind side and never fly under the anvil.'],
 ['oblaka:vol','Roll',2,'The roll often marks the gust front of a thunderstorm or a sea breeze: sudden wind shift, shear and turbulence near the ground.','They do not land while the roll is passing and wait a few minutes.'],
 ['oblaka:int','Tangled',0,'Safe, but it reveals uneven wind aloft.','No special action is needed.'],
 ['oblaka:ver','Fishbone',0,'Safe. Often stretches along a jet stream, so CAT is possible nearby.','They watch more closely for turbulence at cruise level.'],
 ['oblaka:und','Wavy',1,'The waves reveal wind shear in the layer: light turbulence is possible at this height.','They change flight level if the turbulence is a nuisance.'],
 ['oblaka:rad','Radiating',0,'Bands stretched along the wind. Under cumulus “cloud streets” there is turbulence below the clouds.','They fly along the streets above the clouds, where it is smoother.'],
 ['oblaka:lac','Honeycomb',1,'A thin layer with downdraughts in the holes: light turbulence.','No special action is needed.'],
 ['oblaka:dup','Double-layered',1,'Several layers: the aircraft may spend a long time in cloud on instruments, with icing in the layers.','They choose a level between the layers, outside the icing zone.'],
 ['oblaka:tra','Translucent',0,'A thin layer, usually with light icing or none.','No special action is needed.'],
 ['oblaka:per','With gaps',0,'The ground is visible through the gaps; light turbulence inside the elements.','You can fly visually between the clouds if you follow the rules.'],
 ['oblaka:opa','Opaque',1,'A dense layer: instrument flight, and icing below freezing.','They switch on ice protection and choose a level outside the layer.'],
 ['oblaka:inc','Anvil',3,'Under and near the anvil there can be hail falling from air that looks clear, and severe turbulence.','They do not fly under the anvil and pass the storm on the upwind side.'],
 ['oblaka:mam','Mamma',2,'Downdraughts under the anvil: moderate to severe turbulence, with an active thunderstorm nearby.','They avoid the area, especially at low level and on approach.'],
 ['oblaka:vir','Virga',2,'Evaporating rain cools the air, which plunges down: dangerous dry microbursts and wind shear near the ground.','They do not take off or land under virga from high clouds and wait 10–15 minutes.'],
 ['oblaka:pra','Precipitation to the ground',2,'Visibility drops in precipitation, the runway is wet or snowy, and there is icing below freezing.','They allow for the runway condition in the landing calculation and wait out heavy precipitation.'],
 ['oblaka:arc','Shelf cloud',3,'A squall rushes ahead of the shelf cloud: the wind shifts by 180° within minutes, with strong wind shear and turbulence near the ground.','They do not take off or land while the squall passes, and divert to the alternate.'],
 ['oblaka:tub','Funnel cloud',3,'Extremely strong rotation: it can become a tornado that destroys aircraft on the ground and in the air.','They turn away at once and stay far clear; parked aircraft are tied down or put in hangars.'],
 ['oblaka:asp','Stormy waves',1,'Waves in the cloud layer: moderate turbulence below it, often after thunderstorms.','They keep passengers strapped in and check for thunderstorms nearby.'],
 ['oblaka:flu','Breaking waves',2,'A sign of strong wind shear: this layer is turbulent even if the clouds are about to vanish.','They change flight level and report the turbulence to air traffic control.'],
 ['oblaka:cav','Fallstreak hole',1,'The hole means the layer is made of supercooled drops: severe icing when flying through it.','They do not stay in such a layer for long and switch on ice protection.'],
 ['oblaka:mur','Wall cloud',3,'A rotating wall cloud can produce a tornado. Extreme wind shear and hail are close by.','They stay far away from the supercell; an aerodrome beneath it closes.'],
 ['oblaka:cau','Tail cloud',3,'A sign of powerful inflow into a supercell, with a wall cloud and a possible tornado nearby.','They stay far away from the storm.'],
 ['oblaka:pil','Cap',1,'A cap above a tower means the cloud is growing very fast and will soon be a thunderstorm.','They do not fly over a growing tower and go around it early.'],
 ['oblaka:vel','Veil',1,'A moist layer aloft with growing towers inside: turbulence and icing.','They go around the towers that punch through the layer.'],
 ['oblaka:pan','Scud',2,'Very low ragged clouds in rain: a base of 100–300 m and below, with the runway hidden until the last moment.','They make an instrument approach and divert if the cloud base is below the minimum.'],
 ['oblaka:flm','Beaver’s tail',3,'A sign of a supercell: a powerful storm with hail and a possible tornado lies ahead.','They stay far away from the storm and do not land at an aerodrome in its path.'],
 ['oblaka:pyro','Pyrocumulus',3,'Severe turbulence, smoke and ash above a wildfire, with visibility close to zero. The cloud can become a thunderstorm.','Only firefighting aircraft fly over fires; everyone else goes around as air traffic control directs.'],
 ['oblaka:cont','Contrail',0,'The trail itself is safe, but behind a heavy aircraft there is wake turbulence that shakes the aircraft following it.','They keep their distance behind heavy aircraft, especially on take-off and landing.'],
 ['oblaka:nacr','Nacreous',0,'They lie far above any airliner, at 20–30 km. They appear in extreme cold and strong wind in the stratosphere, sometimes together with mountain waves.','No special action is needed, but near mountains allow for waves.'],
 ['oblaka:noct','Noctilucent',0,'The highest clouds, at about 82 km: they do not affect flights.','No special action is needed; you can enjoy them from the cockpit on a summer night.'],
 ['osadki:snow','Snow',2,'Reduced visibility, snow on the runway and the aircraft, worse braking.','De-icing before departure and a landing calculation for a contaminated runway.'],
 ['osadki:wet','Wet snow',2,'Sticks to the aircraft and the runway and quickly “eats up” the protection of anti-icing fluid.','They shorten the time between treatment and take-off.'],
 ['osadki:rain','Rain',1,'A wet runway, reduced visibility, and aquaplaning in heavy rain.','They allow for a wet runway in the landing calculation.'],
 ['osadki:pellets','Ice pellets',2,'Pellets reduce runway friction and knock protective fluid off the wing.','Special, short holdover times apply after treatment, and sometimes departure is prohibited.'],
 ['osadki:fzra','Freezing rain',3,'The most dangerous icing: clear ice builds up on the wing in seconds and spreads beyond the protected area. The runway is iced over.','Departure is prohibited. In flight they leave the area at once, usually by climbing into the warm layer.'],
 ['osadki:dz','Drizzle',1,'Low cloud and poor visibility.','Instrument approach.'],
 ['groza:single','Single-cell thunderstorm',3,'A short storm (30–60 minutes), but with strong updraughts and downdraughts, lightning, heavy rain and icing inside. Gusts of up to 15–20 m/s near the ground.','They avoid it on radar by at least 37 km and delay take-off or landing by an hour until the cell decays.'],
 ['groza:multi','Multicell thunderstorm',3,'New cells form one after another and the storm lives for hours. Cells grow faster than radar shows: a gap between them can close.','They do not try to slip between cells and go around the whole cluster.'],
 ['groza:squall','Squall line',3,'A solid wall of thunderstorms hundreds of kilometres long, led by a squall and a shelf cloud. It is often impossible to go around.','They look for a gap on radar or wait on the ground until the line passes. They never fly under the shelf cloud.'],
 ['groza:super','Supercell',3,'A giant rotating thunderstorm: updraughts up to 50 m/s, tops above 15 km, large hail, tornadoes and extreme turbulence around the cloud.','They keep a huge distance, especially on the downwind side under the anvil where hail falls.'],
 ['groza:tornado','Tornado',3,'A vortex with winds of 100 m/s and more. It destroys parked aircraft and aerodrome equipment.','Aircraft do not fly near a supercell, and at the aerodrome people take shelter on a storm warning.'],
 ['groza:hail','Large hail',3,'Hailstones the size of an egg and larger smash cockpit windows, dent the radome and wing leading edges and damage engines.','They stay at least 37 km from the storm, especially on the anvil side.'],
 ['groza:downburst','Microburst',3,'A powerful downdraught hits the ground and spreads out: first a headwind, then sinking air and a tailwind. On landing the aircraft loses speed and height. It has caused disasters, for example in Dallas in 1985.','On a wind shear warning they go around at once with take-off thrust, and they do not land near a heavy shower.'],
 ['groza:dry','Dry thunderstorm',2,'Lightning and strong gusts with almost no rain: the drops evaporate before landing. The dangers are dust, gusts and wildfires.','They watch for gusts on landing and allow for smoke from fires.'],
 ['osadki:fzdz','Freezing drizzle',3,'Large supercooled drops freeze behind the protected leading edge of the wing. Ice like this caused the crash of an ATR 72 in the USA in 1994.','They leave the area at once and inform air traffic control and other crews.'],
 ['kont:tc','Tropical cyclone',3,'Hundreds of kilometres of thunderstorms, a wall of cloud around the eye, and surface winds above 33 m/s, up to 80–95 m/s in the strongest. Torrential rain, severe turbulence and wind shear. Airports in its path close for a day or more.','They fly around the cyclone, and aircraft are moved out of airports in its path in advance. Only reconnaissance aircraft, the “hurricane hunters”, fly into the eye.'],
 ['kont:westerly','Westerlies and the jet stream',1,'At 9–12 km the jet stream blows east at up to 300–400 km/h. Flights from America to Europe are about an hour shorter with it, and longer on the way back. Clear-air turbulence (CAT) occurs nearby.','They choose a track from the wind forecast (North Atlantic tracks change twice a day) and avoid turbulent areas.'],
 ['kont:monsoon','Monsoon',2,'Summer monsoon: months of heavy rain, thunderstorms, low cloud, and wet and flooded runways. The winter monsoon is dry but brings haze and smog.','They carry extra fuel and alternates, avoid thunderstorms on radar and calculate for a wet runway.'],
 ['kont:itcz','Intertropical convergence zone',2,'The belt where the trade winds meet: clusters of powerful thunderstorms up to 15–18 km and ice crystals at high altitude. Air France flight 447 crashed here in 2009 after its airspeed sensors iced over in cloud.','They cross the belt using weather radar, go around the tallest cells and choose the gaps in advance.'],
 ['kont:arctic','Arctic front',2,'Blizzards, low cloud and icing on the northern coast, and a sharp drop in temperature behind the front.','They allow for closed northern aerodromes and choose alternates south of the front.'],
 ['kont:polarlow','Polar low',2,'A small vortex (200–500 km) that grows within hours: snow squalls, near-zero visibility, wind up to 25–30 m/s and icing. It is hard to predict.','They follow satellite images and delay helicopter departures and flights to northern aerodromes.'],
 ['kont:smoke','Wildfire smoke',2,'Visibility of a few hundred metres over a huge area, and smoke that lasts for weeks. Ash harms engines, and above the fire there is severe turbulence and the fire’s own storm clouds.','They fly on instruments and choose alternates outside the smoke; only firefighting aircraft fly over large fires.'],
 ['kont:highalt','High terrain',2,'Thin air: engines give less thrust, and take-off and landing runs are longer. Over high mountains there is nowhere to descend quickly to a safe 3 km if cabin pressure is lost.','They limit take-off weight and depart in cooler hours; over Tibet and the Andes they know the emergency descent routes in advance and carry more oxygen.'],
 ['kont:haze','Dust haze',2,'Fine dust hangs in the air for weeks: visibility of 1–5 km and worse, the ground is hard to see from above, and dust erodes engines.','They make instrument approaches and inspect engines and filters more often after flights.'],
 ['kont:ash','Volcanic ash',3,'Ash melts in the hot section of the engines and can stop them, scratches the windshield and clogs the airspeed sensors. It does not show on weather radar, nor can you see it at night or in cloud.','They watch SIGMETs and ash reports and pass the cloud on the upwind side. If they enter ash, they reduce thrust and turn back.'],
 ['kont:katabatic','Katabatic wind',3,'Hurricane-force wind suddenly rushes off the ice sheet and lifts snow: visibility drops to zero, with severe turbulence near the slopes.','They do not take off or land in a katabatic wind and wait for it to ease.'],
 ['kont:whiteout','Whiteout',3,'The horizon and terrain disappear: the pilot cannot see where the ground is and may hit a snowy slope in a perfectly working aircraft. This is how a DC-10 crashed near Mount Erebus in 1979.','They do not fly visually in a whiteout; they land on instruments or wait.']];
const BY={};for(const[k,n,l,t,d]of D)BY[k]={k,n,l,t,d,sec:k.split(':')[0]};
const PLANE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0v5l-8 5v2l8-2.5v5.5l-2.5 2V22l4-1 4 1v-1.5l-2.5-2V13z"/></svg>';
function block(key,short){const a=BY[key];if(!a)return'';
 return `<div class="av av${a.l}"><span class="bdg">${PLANE}For flights: ${LV[a.l].toLowerCase()}</span><p>${a.t}</p>${short?'':`<p><b>Pilots:</b> ${a.d}</p>`}</div>`}

// Карточка-описание явления: открывается по нажатию на явление на картинке или карте
let sh=null,back=null,lastF=null;
function close(){if(!sh)return;sh.remove();back.remove();sh=back=null;removeEventListener('keydown',esc);if(lastF&&lastF.focus)try{lastF.focus({preventScroll:true})}catch(e){}}
function esc(e){if(e.key==='Escape')close()}
function sheet(o){close();lastF=document.activeElement;
 back=document.createElement('div');back.className='shb';back.onclick=close;
 sh=document.createElement('div');sh.className='sheet';sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.setAttribute('aria-label',o.title);
 sh.innerHTML=`<div class="sh-hd"><div><h3>${o.title}</h3>${o.sub?`<div class="sh-sub">${o.sub}</div>`:''}</div><button class="sh-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="sh-bd">${o.text?`<p>${o.text}</p>`:''}${o.html||''}${o.key?block(o.key):''}</div>`;
 sh.querySelector('.sh-x').onclick=close;document.body.append(back,sh);addEventListener('keydown',esc);sh.querySelector('.sh-x').focus({preventScroll:true})}
// Попадание точки в список “горячих зон” картинки: {x,y,w,h} или {cx,cy,rx,ry}; последняя нарисованная сверху
function hit(list,x,y){for(let i=list.length-1;i>=0;i--){const h=list[i];if(h.rx!==undefined){const dx=(x-h.cx)/h.rx,dy=(y-h.cy)/h.ry;if(dx*dx+dy*dy<=1)return h}else if(x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h)return h}return null}
window.AVIA={LV,SEC,D,BY,block,PLANE,sheet,closeSheet:close,hit};
})();
