/* The 3D page: component views, part explanations and controls. */
const DBL=['desiro','dd'], TRAILER=['dd','viaggio'];
const VIEWS={
 whole:{name:t=>isLoco(t.id)?'Whole locomotive':'Whole train',yaw:-38,pitch:11,cut:0,move:['spin','doors','panto','turn'],intro:t=>({desiro:'A four-car set in its Israeli colours: single-deck powered cars at the ends and double-deck cars between them.',dd:'A short push-pull train: a driving car with a diesel generator, two double-deck coaches, and a TRAXX electric locomotive pushing at the back. Real trains are longer.',viaggio:'A short push-pull train: the driving car, two coaches and a Euro 3200 diesel locomotive at the back. Real trains are longer.',ic3:'The full three-car set. The black rubber ring around the cab seals against the next set when two are coupled.'}[t.id]||`${t.name}, no. ${NO[t.id]}, in Israel Railways colours.`)+' Tap any part to see what it is. Use “Open the body” to look inside.'},
 cab:{name:()=>'Driver’s cab',yaw:-48,pitch:15,cut:.62,move:[],intro:t=>`The front end, opened on one side. Israeli trains keep to the left-hand track on double lines.${t.id==='g12'?' On the G12 the cab sits behind the long hood, so the driver looks along the side of the engine.':''}`},
 inside:{name:()=>'Passenger space',yaw:-62,pitch:16,cut:.62,move:['doors'],intro:t=>({desiro:'A middle car, opened on one side. The lower deck is 730 mm above the rail and the upper deck is above it. Each end has a mid-level area over the bogie.',dd:'A double-deck coach, opened on one side. Doors are over the bogies, at the height of Israel’s high platforms, and stairs lead up and down to the two decks.',viaggio:'A Viaggio Light coach, opened on one side. The floor is 1,030 mm high between the bogies and 1,250 mm over them.',ic3:'The middle car, opened on one side. It shares its bogies with the cars on each side.'}[t.id]||'')},
 power:{name:t=>TRAILER.includes(t.id)?'Generator':isLoco(t.id)?'Machine room':'Power equipment',yaw:-52,pitch:20,cut:1,move:['spin'],intro:t=>t.id==='ic3'?'The IC3’s engines hang below the floor and drive the axles through automatic gearboxes, much like a bus.':TRAILER.includes(t.id)?'These coaches cannot move by themselves. A diesel generator in the driving car makes electricity for air conditioning, lights and doors. Newer coaches for electric trains have no generator and take power from the locomotive.':t.power==='electric'?'Electricity at 25,000 volts passes through the transformer, then the converters, which feed the motors in the bogies.':'A diesel engine turns an alternator. The electricity feeds motors in the bogies, so there is no gearbox between engine and wheels.'},
 bogie:{name:()=>'Bogie',yaw:-48,pitch:18,cut:0,move:['turn','spin'],intro:t=>`The first bogie, with ${SPEC[t.id].ax?.length===3?'three':'two'} axles. It turns under the body in curves, carries the weight through springs, and holds the brakes${t.id==='dd'||t.id==='viaggio'?'':' and the traction equipment'}.`},
 panto:{name:()=>'Pantograph and roof',yaw:-55,pitch:16,cut:0,move:['panto'],intro:()=>'The pantograph presses a carbon strip against the contact wire. From there 25,000 volts pass through the main circuit breaker to the transformer.'}
};
const HASVIEW=(t,v)=>v==='inside'?!isLoco(t.id):v==='panto'?['desiro','traxx'].includes(t.id):true;
const motors=t=>({desiro:'eight',traxx:'four',euro4000:'six',jt42cw:'six'}[t.id]||'four');
// Hebrew name, English name, explanation
// In a train of coaches the diesel engine belongs to the locomotive at the back
const engined=t=>t.engineText?t:TRAINS.find(x=>x.id===((CONSIST[t.id]||[]).find(c=>c[1]==='loco')||[])[0])||t;
const INFO={
 skin:['גוף הקרון','Body shell',t=>`${t.parts.body} The colours are painted on this shell.`],
 front:['חזית','Front end',t=>t.parts.front],
 windscreen:['שמשה קדמית','Windscreen','Thick laminated glass, heated against mist and strong enough to stop a stone at full speed.'],
 windows:['חלונות','Windows','Sealed units, because the train is air-conditioned. In an emergency, marked windows can be broken with a hammer.'],
 doors:['דלתות','Doors',t=>({desiro:'Red sliding plug doors. They move out, then along the side. The entrance is level with the low floor, 730 to 800 mm above the rail.',dd:'Doors at the car ends, over the bogies. Entering here is level with a high platform, and stairs lead to both decks.',viaggio:'One narrow door area near each end was a weak point in service, because boarding took longer. A sliding step closes the gap to the platform.',ic3:'One door at the end of each car. With few doors, stops at busy stations took longer.'}[t.id]||'Side doors for the crew.')+' The train cannot take power until all doors report closed.'],
 endwall:['דופן קצה','End wall','It closes the body and holds the gangway to the next car.'],
 gangway:['מעבר בין קרונות','Gangway','Folding rubber walls and a moving floor let people walk between cars while the train bends through curves.'],
 cabin:['תא נהג','Cab structure','A single cab for both directions. The windows look along the narrow hoods.'],
 handrail:['מעקה','Handrail and walkway','Crew can walk along the outside to reach the engine doors in the hood.'],
 diaphragm:['אטם גומי','Rubber diaphragm','A thick rubber ring around the flat cab. When two sets couple, the rings press together into a weatherproof seal. The driver’s desk is mounted on a door that swings away, so passengers can walk through.'],
 underframe:['שלדה תחתית','Underframe','The strong base that takes pulling and pushing forces from one end of the vehicle to the other.'],
 plough:['מגן מסילה','Track guard','It pushes stones and debris off the rail before they reach the wheels.'],
 buffers:['פגושים','Buffers','Spring-loaded plates that take up pushes between vehicles.'],
 coupler:['מצמד','Coupler',t=>['desiro','ic3'].includes(t.id)?'An automatic coupler. Two sets join by gently touching, and the same movement joins their air and control lines.':'A hook and screw link. A person stands between the vehicles to join it, then tightens the screw and connects the air hoses.'],
 desk:['שולחן נהיגה','Driver’s desk','Screens show speed, brake pressure and faults. One lever sets power and electric braking, another sets the air brake. Red parts here are the control levers. Layout simplified.'],
 cabseat:['מושב הנהג','Driver’s seat','A pedal or button here must be pressed regularly. If the driver stops responding, the train brakes by itself.'],
 bulkhead:['מחיצה','Cab wall','It separates the driver from machinery noise and heat, or from passengers.'],
 floor:['רצפה','Floor',t=>DBL.includes(t.id)?'The lower deck hangs between the bogies, close to the rail. Over the bogies the floor must rise.':'The passenger floor. It rises slightly where it passes over the bogies on low-floor cars.'],
 upperdeck:['קומה עליונה','Upper deck','A second floor adds seats without a longer platform. Both decks have just enough height to stand.'],
 stairs:['מדרגות','Stairs','They join the entrance level with the two decks. Moving people through them is why double-deck trains can take longer at stops.'],
 seats:['מושבים','Seats',t=>({desiro:'405 seats in four cars or 655 in six. Most face each other in pairs, with a power socket under each double seat.',dd:'Two seats on each side of the aisle, on both decks. An eight-coach train has more than 1,000 seats.',viaggio:'82 seats in a standard car, 75 in the accessible car and 27 in the driving car.',ic3:'Two seats on each side of the aisle.'}[t.id]||'')+' Drawn in a simplified pattern, not the exact number.'],
 aircon:['מיזוג אוויר','Air conditioning',t=>t.id==='desiro'?'Large units sized for Israeli heat. The train is specified for −25° to +45°C.':isLoco(t.id)?'It cools the driver’s cab.':'Roof units cool the passenger space. This is the largest use of electricity on a train apart from moving it.'],
 panto:['פנטוגרף','Pantograph','A folding arm held up by air pressure. It follows changes in wire height and folds down when the driver lowers it or if it is damaged.'],
 head:['ראש הפנטוגרף','Contact strips','Two carbon strips slide along the wire. The wire is hung in a zigzag, so it wears the whole strip evenly instead of cutting a groove.'],
 wire:['קו מגע','Contact wire','Copper wire at 25,000 volts, 50 hertz, held level by the wire above it. The current returns through the rails. Never go near it: electricity can jump through the air.'],
 insulators:['מבודדים','Insulators','They hold the live parts away from the roof. The ribbed shape makes a longer path, so rain and dust do not let current leak across.'],
 roofline:['קו מתח גבוה','High-voltage line','It carries 25,000 volts along the roof from the pantograph to the circuit breaker.'],
 breaker:['מפסק ראשי','Main circuit breaker','It connects the train to the wire and cuts the current in a fraction of a second if something fails.'],
 transformer:['שנאי','Main transformer',t=>`It lowers 25,000 volts to a level the converters can use. It is ${t.id==='traxx'?'the heaviest single part of the locomotive, hung low between the bogies':'cooled by liquid and placed below the floor or on the roof, to leave space for passengers'}. Position simplified.`],
 converter:['ממיר','Traction converter','Power electronics. They turn the transformer’s current into three-phase current with the exact frequency the motors need. In braking they work in reverse.'],
 blowers:['מפוחים','Cooling blowers','They push air through the traction motors and the coolers.'],
 cabinets:['ארונות חשמל','Electrical cabinets','Control computers, protection relays and power for lights, compressors and fans.'],
 compressor:['מדחס אוויר','Air compressor','It fills the tanks that work the brakes, the doors and the horn.'],
 resistor:['נגדי בלימה','Braking resistors',t=>t.id==='traxx'?'A feature of the Israeli version. If the line cannot accept all the braking electricity, these turn it into heat on the roof.':t.power==='electric'?'If the line cannot take back braking electricity, it is turned into heat here.':'In electric braking the motors work as generators, and these grids turn the current into heat. It saves wear on the brakes.'],
 engine:['מנוע דיזל','Diesel engine',t=>engined(t).engineText],
 cylinders:['צילינדרים','Cylinder heads',t=>`${engined(t).cyl} cylinders in a V, in two rows. This is a two-stroke engine: every downstroke is a power stroke, and air blown in through ports sweeps out the burned gas.`],
 exhaust:['סעפת פליטה','Exhaust manifold','Hot gas from all cylinders gathers here and drives the turbocharger.'],
 turbo:['מגדש טורבו','Turbocharger','A turbine in the exhaust drives a compressor that pushes more air into the engine. At low speed, EMD engines also turn it through gears.'],
 alternator:['אלטרנטור','Alternator',t=>TRAILER.includes(t.id)?'It turns the generator engine’s rotation into electricity for the whole train.':'Turned directly by the engine, it makes the electricity for the traction motors.'],
 radiator:['רדיאטור','Radiators','Engine cooling water passes through these panels. In an Israeli summer the cooling system needs a wide margin.'],
 fans:['מאווררים','Cooling fans','They pull air through the radiators and out through the roof.'],
 silencer:['אגזוז','Exhaust outlet','It quietens the engine and sends the gas upwards, clear of people on the platform.'],
 fueltank:['מכל דלק','Fuel tank',t=>t.fuel?`It holds ${t.fuel.toLocaleString('en')} litres of diesel. Hung between the bogies, its weight stays low and presses down on the driven wheels.`:'Diesel fuel, hung low between the bogies.'],
 genset:['גנרטור דיזל','Generator engine','It has nothing to do with moving the train. It powers air conditioning, lights and doors, which is why these cars can work behind any locomotive.'],
 gearshift:['תיבת הילוכים','Automatic gearbox','The IC3 is mechanically driven: engine, automatic gearbox, shaft, axle.'],
 cardan:['גל הינע','Drive shaft','It turns the axle and has joints at both ends, so the bogie can still move on its springs.'],
 wheels:['סט גלגלים','Wheelset',t=>`Two steel wheels pressed onto one axle, so they always turn together. The tread is slightly cone-shaped and steers the train. ${Math.round(SPEC[t.id].r*2000)} mm across when new${['desiro','viaggio'].includes(t.id)?'':' in this model'}.`],
 brakes:['דיסקי בלימה','Brake discs',t=>t.id==='viaggio'?'Three discs on every axle.':['dd'].includes(t.id)?'Discs on the axle between the wheels.':'Drawn on the wheel face, which leaves the axle free for the motor and gearbox. Position simplified.'],
 caliper:['קליפר','Brake calipers','Air pressure closes them onto the discs. In a parked train, strong springs hold the brake on.'],
 magbrake:['בלם מגנטי','Magnetic track brake','Used in an emergency. The magnet drops and grips the rail directly, so it still works when the wheels would slide.'],
 bframe:['שלדת הבוגי','Bogie frame','A welded steel frame that holds the wheelsets parallel and passes the pulling force to the body.'],
 axlebox:['בית מסב','Axle bearings','Sealed roller bearings at the ends of each axle. Detectors beside the track watch for one that overheats.'],
 primary:['קפיצים ראשוניים','Primary springs','Stiff springs between the axle and the bogie frame. They take the first hit from joints and points.'],
 secondary:['מתלה משני','Secondary suspension',t=>isLoco(t.id)?'Tall steel springs between the bogie and the body. They let the bogie swing in curves.':'Air springs between the bogie and the body. They give a soft ride and keep the floor at the same height when the car fills up.'],
 dampers:['בולמי זעזועים','Yaw dampers','They stop the bogie from swinging quickly from side to side at speed, a motion called hunting.'],
 motor:['מנוע הנעה','Traction motor',t=>t.id==='ic3'?'Shown as a simple block. On the real IC3 the axles are turned by shafts from the diesel engines.':`One of ${motors(t)} on the ${isLoco(t.id)?'locomotive':'train'}. ${['jt42bw','jt42cw','g12','euro4000'].includes(t.id)?'An electric motor hung beside the axle.':'A three-phase motor with no brushes to wear out.'} It also brakes the train by working as a generator.`],
 gearbox:['ממסרת','Gear drive',t=>t.id==='ic3'?'It turns the drive shaft’s motion through a right angle to the axle.':'A small gear on the motor drives a large gear on the axle. This single fixed ratio is all the gearing there is.'],
 track:['מסילה','Track','Rails 1,435 mm apart, the standard gauge, on concrete sleepers.']
};
const MOVES={doors:['Doors','Closed','Open'],panto:['Pantograph','Down','Up'],turn:['Go through a curve','Left','Right',-1],spin:['Run the train']};
const partHe=k=>`<bdi lang="he" dir="rtl">${INFO[k][0]}</bdi>`;

const Model3D=(()=>{
  let V=null,M=null,view='whole',S=null,only=null,hidden=new Set();
  const val=x=>typeof x==='function'?x(M.t):x, inView=n=>view==='whole'?!n.noWhole:n.main&&((n.vs||(n.vs=n.views.split(' '))).includes(view)||(view==='cab'&&CABIDS.includes(n.id)));
  const CABIDS=['skin','windows','doors','floor','underframe'], GHOST=['power','panto'], ghost=n=>GHOST.includes(view)&&n.ghost&&!inView(n)&&!only&&!hidden.size;
  const show=n=>ghost(n)||inView(n)&&!hidden.has(n.id)&&(!only||n.id===only);
  const start=t=>({doors:0,panto:1,turn:0,spin:0,cut:0,pull:0,xray:0});
  const place=n=>{const e=S.pull,o=n.at,q=n.ex;let m=M4.mul(n.base,M4.move(o[0]+q[0]*e,o[1]+q[1]*e,o[2]+q[2]*e));return n.move?M4.mul(m,n.move(S)):m;};
  const look=n=>{const k={alpha:1};if(ghost(n)){k.alpha=.10;return k;}if(n.glass)k.alpha=S.cut>0||view==='inside'?.55:.82;
    if(view==='cab'&&CABIDS.includes(n.id)){const E=isLoco(M.t.id)?4.2:6.4;k.clip=[0,0,1,(M.t.id==='g12'?11.2:E)-(n.near?Math.min(1,S.cut/.6)*(E+8):0)];return k;}
    if(n.cut&&!only){const [x,y,z,a,b,f,t]=n.cut,q=clamp01((S.cut-f)/(t-f));if(q>0)k.clip=[x,y,z,a+(b-a)*q];}if(n.skin&&S.xray&&!only)k.alpha=n.glass?.1:.18;return k;};
  // Long trains open on the first car or two, so detail is visible at once
  const target=()=>{const a=V.nodes.filter(n=>show(n)&&!n.track&&!ghost(n)&&!(view==='cab'&&CABIDS.includes(n.id)));return view==='whole'&&!isLoco(M.t.id)?a.filter(n=>n.main&&n.base[14]===0):a;};
  const fit=now=>{const v=VIEWS[view];V.fit(target(),{yaw:v.yaw,pitch:v.pitch},view==='whole'?1.12:1.08,now);};
  function info(){
    const id=V.sel,I=id&&INFO[id],vn=VIEWS[view].name(M.t);$('m3t').textContent=I?I[1]:vn;$('m3s').value=id||'';
    $('m3i').innerHTML=I?`<h2>${I[1]} ${partHe(id)}</h2><p>${val(I[2])}</p>`:`<h2>${vn}</h2><p>${VIEWS[view].intro(M.t)}</p>`;
    $('m3a').hidden=!I;$('m3only').textContent=only?'Show the rest':'Show only this';$('m3all').hidden=!hidden.size;
  }
  function select(id,zoom){V.sel=id;if(only&&only!==id)only=null;info();if(zoom&&id){const a=V.nodes.filter(n=>n.id===id&&show(n)),z=Math.min(...a.map(n=>n.base[14]));V.fit(a.filter(n=>n.base[14]===z),{},1.5);}V.draw();}
  function parts(){const ids=[...new Set(M.nodes.filter(inView).map(n=>n.id))].map(i=>[i,INFO[i][1]+' · '+INFO[i][0]]).sort((a,b)=>a[1].localeCompare(b[1]));$('m3s').innerHTML='<option value="">Choose a part</option>'+ids.map(([i,t])=>`<option value="${i}">${t}</option>`).join('');}
  function moves(){const t=M.t,list=VIEWS[view].move.filter(k=>k==='doors'?!isLoco(t.id):k==='panto'?t.power==='electric':true);
    $('m3m').innerHTML=(list.length?'<h3>Make it move</h3>':'')+list.map(k=>{const m=MOVES[k];return m.length<3?'':`<label class="sl" for="mv-${k}"><span>${m[0]}</span><input type="range" id="mv-${k}" data-mv="${k}" min="${m[3]||0}" max="1" step=".01" value="${S[k]}"><small><span>${m[1]}</span><span>${m[2]}</span></small></label>`;}).join('')+(list.includes('spin')?`<div class="chips"><button type="button" data-tg="spin" aria-pressed="${V.spinning}">${view==='power'&&t.power!=='electric'?'Run the fans':'Turn the wheels'}</button></div>`:'');}
  function setView(v,now){view=v;only=null;hidden.clear();V.sel=null;S.cut=VIEWS[v].cut;S.pull=0;S.xray=0;V.ground=['whole','bogie'].includes(v);V.groundY=v==='bogie'?0:-.34;if(!VIEWS[v].move.includes('spin')||(v==='power'&&M.t.power==='electric'))V.spinning=false;S.turn=0;S.doors=0;S.panto=1;
    $('m3cut').value=S.cut;$('m3pull').value=0;$('m3x').setAttribute('aria-pressed',false);$('m3cutl').hidden=$('m3x').hidden=['bogie','panto','power'].includes(v);
    document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===v));parts();moves();info();fit(now);}
  function page(id,v,part){
    const t=byId(id||'desiro');if(!t)return missing();if(!VIEWS[v]||!HASVIEW(t,v))v='whole';
    main.innerHTML=`<section class="m3"><div class="stage"><canvas id="m3c" tabindex="0" role="application" aria-label="3D model of the ${t.name}. Drag to turn, pinch or scroll to zoom. Arrow keys turn, plus and minus zoom. Use the part list to choose parts."></canvas><p class="m3t" id="m3t"></p>
      <div class="m3v" role="group" aria-label="Camera"><button type="button" data-ang="-90,2">Side</button><button type="button" data-ang="0,3">Front</button><button type="button" data-ang="-90,88">Top</button>${isLoco(t.id)?'':'<button type="button" id="m3f">Full train</button>'}<button type="button" id="m3r">Reset</button><button type="button" id="m3p" aria-label="Zoom in">+</button><button type="button" id="m3n" aria-label="Zoom out">−</button></div></div>
     <div class="m3s"><h1>${t.name} in 3D</h1><label class="sl" for="m3air"><span>Train</span><select id="m3air">${TRAINS.map(x=>`<option value="${x.id}"${x===t?' selected':''}>${x.name}</option>`).join('')}</select></label>
      <div class="chips" role="group" aria-label="What to examine">${Object.entries(VIEWS).filter(([k])=>HASVIEW(t,k)).map(([k,x])=>`<button type="button" data-view="${k}">${x.name(t)}</button>`).join('')}</div>
      <div id="m3i" class="m3i" aria-live="polite"></div><div class="chips" id="m3a" hidden><button type="button" id="m3z">Zoom to it</button><button type="button" id="m3only"></button><button type="button" id="m3h">Hide it</button></div><div class="chips"><button type="button" id="m3all" hidden>Bring back hidden parts</button></div>
      <label class="sl" for="m3s"><span>Parts in this view</span><select id="m3s"></select></label>
      <h3>Look inside</h3><label class="sl" for="m3cut" id="m3cutl"><span>Open the body</span><input type="range" id="m3cut" min="0" max="1" step=".01"></label><label class="sl" for="m3pull"><span>Pull it apart</span><input type="range" id="m3pull" min="0" max="1" step=".01" value="0"></label><div class="chips"><button type="button" id="m3x" aria-pressed="false">See-through body</button></div>
      <div id="m3m"></div>
      <p class="note">Drag to turn, pinch to zoom, and use two fingers to slide. ${t.modelNote||'Main outside dimensions are real.'} Colours follow photographs of the train in Israel. Shapes and positions inside are simplified for study.</p><p><a href="#/train/${t.id}">Specifications and systems of the ${t.name}</a></p></div></section>`;
    S=start(t);only=null;hidden.clear();
    try{V=new GLV($('m3c'),{onPick:n=>select(n?n.id:null)});}catch(e){console.error(e);V=null;main.innerHTML=`<section class="wrap quiz"><h1>3D isn’t available here</h1><p>This browser can’t show 3D graphics (WebGL 2). Update it, or read about the train instead.</p><div class="acts"><a class="btn" href="#/train/${t.id}">See the ${t.name}</a></div></section>`;return;}
    M=buildModel(t);V.load(M.nodes,-.34);V.state=S;V.show=show;V.place=place;V.look=look;setView(v,true);if(part&&INFO[part]&&M.nodes.some(n=>n.id===part&&inView(n)))select(part,true);
    const on=(i,e,f)=>$(i)&&$(i).addEventListener(e,f),root=main.querySelector('.m3');
    on('m3air','change',e=>{location.hash=`#/model/${e.target.value}/${view}`;});
    on('m3s','change',e=>select(e.target.value||null,true));on('m3cut','input',e=>{S.cut=+e.target.value;V.draw();});on('m3pull','input',e=>{S.pull=+e.target.value;V.draw();});on('m3pull','change',()=>V.fit(target(),{},1.1));
    on('m3x','click',e=>{S.xray=S.xray?0:1;e.target.setAttribute('aria-pressed',!!S.xray);V.draw();});on('m3r','click',()=>setView(view));on('m3f','click',()=>V.fit(V.nodes.filter(n=>show(n)&&!n.track),{yaw:-20,pitch:14},1.08));on('m3p','click',()=>V.zoom(.8));on('m3n','click',()=>V.zoom(1.25));
    on('m3z','click',()=>select(V.sel,true));on('m3only','click',()=>{only=only?null:V.sel;info();if(only)select(V.sel,true);else fit();});on('m3h','click',()=>{hidden.add(V.sel);only=null;select(null);});on('m3all','click',()=>{hidden.clear();info();V.draw();});
    root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.view){history.replaceState(null,'',`#/model/${t.id}/${d.view}`);setView(d.view);}else if(d.ang){const [y,p]=d.ang.split(',').map(Number);V.fit(target(),{yaw:y,pitch:p},1.1);}
      else if(d.tg){V.spinning=!V.spinning;b.setAttribute('aria-pressed',V.spinning);V.draw();}});
    root.addEventListener('input',e=>{const k=e.target.dataset.mv;if(k){let x=+e.target.value;if(MOVES[k][3]&&Math.abs(x)<.06)x=0;S[k]=x;V.draw();}});
  }
  return {page,close(){if(V){V.destroy();V=null;}},refresh(){if(V)info();},get v(){return V;},get m(){return M;}};
})();
// Where each part is best seen, used by search: [train, view]
const PART_VIEW=Object.fromEntries(Object.entries({'desiro/cab':'front windscreen coupler plough desk cabseat bulkhead','desiro/inside':'skin windows doors endwall gangway floor upperdeck stairs seats aircon underframe','desiro/power':'transformer converter resistor','desiro/panto':'panto head wire insulators roofline breaker','desiro/bogie':'wheels brakes caliper magbrake bframe axlebox primary secondary dampers motor gearbox','traxx/power':'blowers cabinets compressor','traxx/cab':'buffers','jt42bw/power':'engine cylinders exhaust turbo alternator radiator fans silencer fueltank','dd/power':'genset','ic3/power':'gearshift cardan','ic3/cab':'diaphragm','g12/cab':'cabin'}).flatMap(([v,l])=>l.split(' ').map(p=>[p,v])));
