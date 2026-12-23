/* Routing, pages, practice and saved progress. */
const KEY='israel-rail-study-v1', APP='Israel rail study';
const store=(()=>{const d={units:'metric',read:{},cards:{},best:{},answered:0,correct:0};try{return Object.assign(d,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch{return d;}})();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(store));}catch{/* private mode: progress lasts for this visit */}};
const us=()=>store.units==='us', n0=x=>Math.round(x).toLocaleString('en'), he=t=>`<bdi lang="he" dir="rtl">${t}</bdi>`;
const NA='Not confirmed', or=(x,f)=>x==null?NA:f(x);
const fmt={len:m=>us()?(m/.3048).toFixed(1)+' ft':m.toFixed(2).replace(/0$/,'')+' m',mass:t=>us()?n0(t*2204.62)+' lb':(+t.toFixed(1)).toLocaleString('en')+' t',power:k=>us()?n0(k*1.34102)+' hp':n0(k)+' kW',force:k=>us()?n0(k*224.809)+' lbf':n0(k)+' kN',speed:v=>us()?n0(v*.621371)+' mph':v+' km/h',vol:l=>us()?n0(l/3.78541)+' US gal':n0(l)+' L'};
const main=$('main'), byId=id=>TRAINS.find(t=>t.id===id);
const METRICS=[['Length',t=>t.len,fmt.len],['Width',t=>t.w,fmt.len],['Height',t=>t.h,fmt.len],['Empty weight',t=>t.m,fmt.mass],['Power',t=>t.kw,fmt.power],['Power for each tonne',t=>t.kw&&t.m?t.kw/t.m:null,v=>us()?(v*1.34102).toFixed(1)+' hp':v.toFixed(1)+' kW'],['Starting pull',t=>t.te,fmt.force],['Top speed',t=>t.v,fmt.speed],['Seats',t=>t.seats,v=>n0(v)],['Fuel tank',t=>t.fuel,fmt.vol]];
const PIC={desiro:105.77,dd:99.82,viaggio:99.75,ic3:58.7,traxx:18.95,euro4000:23.07,euro3200:21.05,jt42bw:20.51,jt42cw:21.15,g12:14.05}; // metres covered by each picture, for drawing to scale
const pic=(t,extra='')=>`<img src="images/${t.id}.webp" alt="${extra}" style="--m:${PIC[t.id]}" loading="lazy">`;
const GROUPS=['Trains and coaches','Locomotives'];

function home(){
  const done=LESSONS.filter(l=>store.read[l.id]).length, due=deck().filter(isDue).length;
  main.innerHTML=`<section class="hero"><svg class="hills" viewBox="0 0 1600 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="1290" cy="120" r="54" class="sun"/>
    <path class="h1" d="M0 330C120 270 230 300 340 262C470 214 560 280 690 246C830 208 930 262 1050 226C1190 184 1300 250 1420 220C1500 200 1560 226 1600 214V620H0Z"/><path class="h2" d="M0 420C150 330 270 392 420 346C600 292 720 384 900 336C1060 294 1180 372 1330 332C1440 304 1530 340 1600 322V620H0Z"/>
    <path class="h3" d="M0 500C170 424 330 486 520 440C700 398 860 474 1040 436C1230 396 1400 470 1600 420V620H0Z"/>${[[120,478],[205,466],[300,468],[610,434],[700,428],[1080,434],[1180,426],[1430,452],[1520,440]].map(([x,y])=>`<path class="cy" d="M${x} ${y}c-9-10-9-34 0-52c9 18 9 42 0 52z"/>`).join('')}</svg>
    <div class="wrap"><h1>Know every train on Israel’s railway</h1><p>Ten trains and locomotives in 3D, painted as they run in Israel, with lessons on how they work.</p><div class="acts"><a class="btn" href="#/model/desiro">Explore the Desiro HC in 3D</a><a class="btn alt" href="#/science/steer">Start the first lesson</a></div></div>
    <div class="bridge" aria-hidden="true"><img src="images/desiro.webp" alt=""><i></i></div></section>
  <section class="wrap"><div class="prog"><a href="#/science"><b>${done} of ${LESSONS.length}</b> lessons finished</a><a href="#/practice"><b>${due}</b> flashcards due</a><a href="#/practice"><b>${store.answered?Math.round(store.correct/store.answered*100)+'%':'No'}</b> ${store.answered?'of quiz answers right':'quizzes taken yet'}</a></div>
  ${GROUPS.map(g=>`<h2>${g} ${he(g==='Locomotives'?'קטרים':'רכבות וקרונות')}</h2><p>${g==='Locomotives'?'All drawn to one scale, about three times larger than the trains above.':'All drawn to one scale.'}</p><div class="lineup ${g==='Locomotives'?'loc':''}">${TRAINS.filter(t=>t.group===g).map(t=>`<a href="#/train/${t.id}"><span class="tn"><b>${t.name}</b>${he(t.he)}</span><span class="rail">${pic(t)}</span><span class="tr">${t.role}. ${t.status}.</span></a>`).join('')}</div>`).join('')}</section>`;
}

const REL={desiro:['stops','decks','climb'],dd:['decks','stops','spot'],viaggio:['brakes','decks','spot'],ic3:['diesel','brakes','steer'],traxx:['volts','climb','pull'],euro4000:['grip','diesel','pull'],euro3200:['pull','diesel','stops'],jt42bw:['diesel','pull','spot'],jt42cw:['grip','diesel','pull'],g12:['diesel','grip','signals']};
function train(id){
  const t=byId(id); if(!t) return missing(); const loco=isLoco(id), key=[['Top speed',or(t.v,fmt.speed)],t.kw?['Power',fmt.power(t.kw)]:['Motors','None'],['Length'+(t.lenNote?', '+t.lenNote:''),t.len?fmt.len(t.len):NA],t.seats?['Seats',t.seats]:t.m?['Weight',fmt.mass(t.m)]:['Axles',t.axle.split(' ')[0]]];
  main.innerHTML=`<section class="top"><div class="wrap"><h1>${t.name}</h1><p class="heb">${he(t.he)}, ${he(t.roleHe)}</p></div><div class="show ${loco?'one':''}"><div class="rail">${pic(t,`${t.name} seen from the side in its Israeli colours`)}</div></div>
   <div class="wrap two"><div><p class="lead">${t.intro}</p><div class="acts"><a class="btn" href="#/model/${id}">Open the 3D model</a><a class="btn alt" href="#/quiz/${id}">Quiz me</a></div></div><dl class="keys">${key.map(([k,v])=>`<div><dd>${v}</dd><dt>${k}</dt></div>`).join('')}</dl></div></section>
  <section class="wrap"><h2>Its Israeli design</h2><div class="cases"><article><h3>Front</h3><p>${t.parts.front}</p></article><article><h3>Sides</h3><p>${t.parts.body}</p></article></div>
  <div class="cols"><div><h2>How it works</h2><dl class="sys">${t.systems.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
  <div><h2>Specifications</h2><table><tbody>${[['Type',t.role],['Status',t.status],['Years',t.years],['Built by',t.maker],['Number built',t.built],['Axles',t.axle]].map(([k,v])=>`<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}${METRICS.filter(([k,f])=>f(t)!=null||(['Length','Empty weight'].includes(k))||(k==='Power'&&t.power==='none')).map(([k,f,g])=>`<tr><th scope="row">${k}${k==='Length'&&t.lenNote?', '+t.lenNote:''}</th><td>${k==='Power'&&t.kw==null?'None: needs a locomotive':or(f(t),g)}</td></tr>`).join('')}</tbody></table>
  <h2>In Israel</h2><table><tbody>${t.fleet.map(r=>`<tr><th scope="row">${r[0]}</th><td>${r[1]}. ${r[2]}</td></tr>`).join('')}</tbody></table></div></div>
  <h2>Worth knowing</h2><div class="cases">${t.notes.map(([k,v])=>`<article><h3>${k}</h3><p>${v}</p></article>`).join('')}</div>
  <h2>Keep going</h2><div class="acts"><a class="btn alt" href="#/compare/${id}/${id==='traxx'?'jt42bw':'traxx'}">Compare it</a>${REL[id].map(r=>`<a class="btn alt" href="#/science/${r}">${LESSONS.find(l=>l.id===r).title}</a>`).join('')}</div></section>`;
}

function science(){
  const groups=[...new Set(LESSONS.map(l=>l.group))],labs=LESSONS.filter(l=>l.lab).length;
  main.innerHTML=`<section class="band"><div class="wrap"><h1>How trains work</h1><p>${LESSONS.length} short lessons. ${labs} have an experiment you can change and test.</p></div></section><section class="wrap">${groups.map(g=>`<h2>${g}</h2><ul class="less">${LESSONS.filter(l=>l.group===g).map(l=>`<li><a href="#/science/${l.id}"><b>${l.title}</b><span>${l.key}</span><em>${store.read[l.id]?'Finished':l.lab?'Interactive':'Reading'}</em></a></li>`).join('')}</ul>`).join('')}</section>`;
}
function lesson(id){
  const i=LESSONS.findIndex(l=>l.id===id), l=LESSONS[i]; if(!l) return missing(); const nx=LESSONS[i+1], lab=l.lab&&LABS[l.lab];
  main.innerHTML=`<section class="band"><div class="wrap"><p><a href="#/science">Lessons</a> / ${l.group}</p><h1>${l.title}</h1><p class="heb">${he(l.he)}</p><p>${l.key}</p></div></section><div class="wrap">${lab?lab.html():''}<article class="prose">${l.body}</article>
  <h2>Check yourself</h2><div id="chk"></div><div class="acts"><button type="button" class="btn" id="fin"></button>${nx?`<a class="btn alt" href="#/science/${nx.id}">Next: ${nx.title}</a>`:'<a class="btn alt" href="#/practice">Go to practice</a>'}</div></div>`;
  const b=$('fin'), t=()=>{b.textContent=store.read[id]?'Finished. Mark as unread':'Mark as finished';}; t(); b.onclick=()=>{store.read[id]?delete store.read[id]:store.read[id]=1;save();t();};
  if(lab){lab.run();const s=main.querySelector('.lab');s.addEventListener('input',lab.run);s.addEventListener('change',lab.run);}
  l.q.forEach(q=>$('chk').append(question(toQ(q))));
}

const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const toQ=q=>({q:q[0],a:q[1],o:shuffle(q.slice(1,5)),why:q[5]});
const factQs=l=>l.flatMap(t=>t.facts.map(f=>({q:f[0],a:f[1],o:shuffle(f.slice(1,5)),why:`From the ${t.short} page.`})));
const picQs=l=>l.map(t=>({q:'Which train is this?',img:t,a:t.name,o:shuffle([t.name,...shuffle(TRAINS.filter(x=>x!==t&&x.group===t.group)).slice(0,3).map(x=>x.name)]),why:t.parts.front}));
const wordQs=()=>shuffle(GLOSSARY).map(([e,h])=>({q:`What is ${he(h)} in English?`,a:e,o:shuffle([e,...shuffle(GLOSSARY.filter(g=>g[0]!==e)).slice(0,3).map(g=>g[0])]),why:`${h} means ${e.toLowerCase()}.`}));
function specQs(list){ // questions generated from the specification data
  const out=[];
  for(const t of list) for(const m of ['Top speed','Power','Empty weight','Length','Starting pull']){const [k,f,g]=METRICS.find(x=>x[0]===m);if(f(t)==null||k==='Length'&&t.lenNote)continue;const ans=String(g(f(t)));
    const near=new Set(TRAINS.filter(b=>f(b)!=null&&!(k==='Length'&&b.lenNote)).map(b=>[Math.abs(f(b)-f(t))/f(t),String(g(f(b)))]).filter(([d,s])=>d>.03&&s!==ans).sort((x,y)=>x[0]-y[0]).map(x=>x[1]));
    if(near.size>=3) out.push({q:`${t.name}: what is its ${k.toLowerCase()}?`,a:ans,o:shuffle([ans,...[...near].slice(0,3)]),why:`The ${t.short}: ${ans}.`});}
  return out;
}
function question(x,done){
  const d=document.createElement('fieldset'); d.className='q';
  d.innerHTML=`<legend>${x.q}</legend>${x.img?`<div class="qpic ${isLoco(x.img.id)?'one':''}"><div class="rail">${pic(x.img,'A train to recognise')}</div></div>`:''}${x.o.map(o=>`<button type="button">${o}</button>`).join('')}<p class="why" role="status"></p>`;
  const bs=[...d.querySelectorAll('button')];
  bs.forEach((b,i)=>b.onclick=()=>{const ok=x.o[i]===x.a;bs.forEach((c,j)=>{c.disabled=true;if(x.o[j]===x.a)c.className='right';});if(!ok)b.className='wrong';
    d.querySelector('.why').textContent=(ok?'Correct. ':'Not quite. The answer is: '+x.a+'. ')+(x.why||'');store.answered++;if(ok)store.correct++;save();done&&done(ok);});
  return d;
}
const QUIZ={all:'Mixed',science:'How trains work',spot:'Spot the train',words:'Hebrew railway words'};
function quiz(id){
  const t=byId(id); if(!t&&!QUIZ[id]) return missing();
  const L=LESSONS.flatMap(l=>l.q.map(toQ)), qs=shuffle(t?[...factQs([t]),...picQs([t]),...shuffle(specQs([t])).slice(0,4)]:id==='science'?shuffle(L).slice(0,10):id==='spot'?picQs(TRAINS):id==='words'?wordQs().slice(0,10):[...shuffle(L).slice(0,3),...shuffle(specQs(TRAINS)).slice(0,2),...shuffle(factQs(TRAINS)).slice(0,3),...shuffle(picQs(TRAINS)).slice(0,2)]);
  const name=t?t.short:QUIZ[id]; let i=0, right=0;
  const show=()=>{
    if(i===qs.length){const pc=Math.round(right/qs.length*100);store.best[id]=Math.max(store.best[id]||0,pc);save();
      main.innerHTML=`<section class="wrap quiz"><h1>${right} of ${qs.length} right</h1><p>${pc===100?'Perfect.':pc>=70?'Solid. Read back over the ones you missed.':'Review the material, then try again.'} Your best score here is ${store.best[id]}%.</p><div class="acts"><button type="button" class="btn" id="again">Try again</button><a class="btn alt" href="${t?'#/train/'+id:id==='words'?'#/search':id==='spot'?'#/science/spot':'#/science'}">Review</a><a class="btn alt" href="#/practice">All practice</a></div></section>`;$('again').onclick=()=>quiz(id);return;}
    main.innerHTML=`<section class="wrap quiz"><h1>${name} quiz</h1><p>Question ${i+1} of ${qs.length}</p><progress max="${qs.length}" value="${i}" aria-label="Quiz progress"></progress><div id="qq"></div><div class="acts"><button type="button" class="btn" id="nx" hidden>${i===qs.length-1?'See result':'Next question'}</button></div></section>`;
    $('qq').append(question(qs[i],ok=>{if(ok)right++;$('nx').hidden=false;$('nx').focus();})); $('nx').onclick=()=>{i++;show();};
  }; show();
}

/* Flashcards use five boxes. A correct card moves up a box and comes back later; a missed one returns to box 0. */
const GAP=[0,1,3,7,16,35], DAY=864e5;
const deck=()=>[...TRAINS.flatMap(t=>t.facts.map(([q,x])=>({id:'f:'+t.id+':'+q,q,a:x,set:t.short}))),...GLOSSARY.map(([t,h,d])=>({id:'g:'+t,q:he(h),a:`<b>${t}.</b> ${d}`,set:'Hebrew word'})),...LESSONS.map(l=>({id:'l:'+l.id,q:l.title+': what is the main idea?',a:l.key,set:'Lesson'}))];
const isDue=c=>{const s=store.cards[c.id];return !s||s.due<=Date.now();};
function cards(){
  let q=shuffle(deck().filter(isDue)).sort((a,b)=>(store.cards[b.id]?1:0)-(store.cards[a.id]?1:0)).slice(0,15); const total=q.length; let known=0;
  const show=()=>{ if(!q.length){main.innerHTML=`<section class="wrap quiz"><h1>${total?'Session finished':'Nothing due right now'}</h1><p>${total?`You went through ${total} cards. Cards you knew will come back after a longer gap.`:'Cards return on a schedule. Come back tomorrow, or take a quiz.'}</p><div class="acts">${deck().some(isDue)?'<button type="button" class="btn" id="more">15 more cards</button>':''}<a class="btn alt" href="#/practice">All practice</a></div></section>`;if($('more'))$('more').onclick=cards;return;}
    const c=q[0]; main.innerHTML=`<section class="wrap quiz"><h1>Flashcards</h1><p>${known} of ${total} known</p><progress max="${total}" value="${known}" aria-label="Session progress"></progress><div class="card"><span>${c.set}</span><h2>${c.q}</h2><p id="ans" hidden>${c.a}</p></div><div class="acts" id="ca"><button type="button" class="btn" id="flip">Show answer</button></div></section>`;
    $('flip').onclick=()=>{$('ans').hidden=false;$('ca').innerHTML='<button type="button" class="btn alt" id="no">Didn’t know it</button><button type="button" class="btn" id="ok">Knew it</button>';
      $('ok').onclick=()=>{const b=Math.min(5,((store.cards[c.id]||{}).box||0)+1);store.cards[c.id]={box:b,due:Date.now()+GAP[b]*DAY};save();known++;q.shift();show();};
      $('no').onclick=()=>{store.cards[c.id]={box:0,due:Date.now()};save();q.push(q.shift());show();};$('ok').focus();};};
  show();
}
function practice(){
  const best=id=>store.best[id]!=null?`Best ${store.best[id]}%`:'Not tried yet', d=deck(), known=d.filter(c=>(store.cards[c.id]||{}).box>=3).length;
  main.innerHTML=`<section class="band"><div class="wrap"><h1>Practice</h1><p>Testing yourself fixes facts in memory better than rereading. Progress is saved on this device only.</p></div></section><section class="wrap"><div class="cols"><div><h2>Flashcards</h2><p>${d.filter(isDue).length} of ${d.length} cards are due, and ${known} are well learned. Cards you know come back after 1, 3, 7, 16 and then 35 days.</p><div class="acts"><a class="btn" href="#/cards">Study 15 cards</a></div></div>
  <div><h2>General quizzes</h2><ul class="less">${[['spot','Recognise all ten from their colours'],['words','Ten railway words in Hebrew'],['science','Ten questions from the lessons'],['all','Ten questions from everything']].map(([k,s])=>`<li><a href="#/quiz/${k}"><b>${QUIZ[k]}</b><span>${s}</span><em>${best(k)}</em></a></li>`).join('')}</ul></div></div>
  <h2>Quizzes on one train</h2><ul class="less">${TRAINS.map(t=>`<li><a href="#/quiz/${t.id}"><b>${t.name}</b><span>${t.role}</span><em>${best(t.id)}</em></a></li>`).join('')}</ul><div class="acts"><button type="button" class="btn alt" id="reset">Clear my progress</button></div></section>`;
  $('reset').onclick=()=>{if(confirm('Clear all finished lessons, quiz scores and flashcard progress on this device?')){store.read={};store.cards={};store.best={};store.answered=store.correct=0;save();practice();}};
}

function compare(x,y){
  const a=byId(x)||byId('traxx'), b=byId(y)||byId('jt42bw'), opt=v=>TRAINS.map(c=>`<option value="${c.id}"${c===v?' selected':''}>${c.name}</option>`).join(''), mx=Math.max(PIC[a.id],PIC[b.id]);
  main.innerHTML=`<section class="top"><div class="wrap"><h1>Compare two trains</h1><p>Drawn to the same scale.</p><div class="pick"><label class="sl" for="ca1"><span>First, in red below</span><select id="ca1">${opt(a)}</select></label><label class="sl" for="cb1"><span>Second, in blue below</span><select id="cb1">${opt(b)}</select></label></div></div><div class="show cmp" style="--mx:${mx}"><div class="rail">${pic(a,a.name)}</div><div class="rail">${pic(b,b.name)}</div></div></section>
  <section class="wrap"><h2>${a.short} and ${b.short} by the numbers</h2><div class="cmp-t">${METRICS.map(([k,f,g])=>{const A=f(a),B=f(b);if(A==null&&B==null)return '';const m=Math.max(A||0,B||0);return `<div><h3>${k}${k==='Length'&&(a.lenNote||b.lenNote)?' (coaches: one car)':''}</h3>${[a,b].map((c,i)=>{const v=f(c);return `<div class="bar ${i?'two':''}"><span>${c.short}</span><i><em style="width:${(v||0)/m*100}%"></em></i><b>${v==null?(['Power','Starting pull','Power for each tonne'].includes(k)&&c.power==='none'?'None':'–'):g(v)}</b></div>`;}).join('')}</div>`;}).join('')}</div><p class="note">A dash means no confirmed figure was found, or it does not apply. Diesel power is measured at the engine and electric power at the wheels.</p></section>`;
  const go=()=>{location.hash=`#/compare/${$('ca1').value}/${$('cb1').value}`;}; $('ca1').onchange=$('cb1').onchange=go;
}

let lastQ='';
function search(){
  const strip=s=>s.replace(/<[^>]+>/g,' ');
  const idx=[...TRAINS.flatMap(t=>[[t.name,t.intro+' '+t.role,'#/train/'+t.id,t.role,t.he+' '+t.roleHe],...t.systems.map(([k,v])=>[t.short+': '+k,v,'#/train/'+t.id,'How it works','']),...t.notes.map(([k,v])=>[k,v,'#/train/'+t.id,'Worth knowing','']) ]),...Object.entries(INFO).map(([k,v])=>{const n=PART_VIEW[k];if(!n)return null;const t=byId(n.split('/')[0]);return [v[1],typeof v[2]==='function'?v[2](t):v[2],'#/model/'+n+'/'+k,'3D model, '+t.short,v[0]];}).filter(Boolean),...LESSONS.map(l=>[l.title,l.key+' '+strip(l.body),'#/science/'+l.id,'Lesson',l.he]),...GLOSSARY.map(([t,h,d])=>[t,d,'','Glossary',h])];
  main.innerHTML=`<section class="band"><div class="wrap"><h1>Search and glossary</h1><label class="find" for="sq"><span>Find a train, part or idea, in English or Hebrew</span><input id="sq" type="search" autocomplete="off" dir="auto" placeholder="Try pantograph, 25 kV or קטר"></label></div></section><section class="wrap"><p id="cnt" role="status"></p><div id="res" class="res"></div></section>`;
  const norm=s=>s.toLowerCase().replace(/[\u0591-\u05c7]/g,'').replace(/[־-]/g,' ');
  const run=()=>{lastQ=$('sq').value;const t=norm(lastQ).trim().split(/\s+/).filter(Boolean),in0=r=>t.every(w=>norm(r[0]+' '+r[4]).includes(w));
    const hit=(t.length?idx.filter(r=>t.every(w=>norm(r[0]+' '+r[1]+' '+r[4]).includes(w))).sort((a,b)=>in0(b)-in0(a)):idx.filter(r=>r[3]==='Glossary'));
    $('cnt').textContent=t.length?(hit.length?`${hit.length} result${hit.length>1?'s':''}`:'Nothing found. Try a shorter or different word.'):`${hit.length} railway words`;
    $('res').innerHTML=hit.map(r=>{const s=r[1].length>230?r[1].slice(0,r[1].lastIndexOf(' ',230))+'…':r[1];return `<div><h3>${r[2]?`<a href="${r[2]}">${r[0]}</a>`:r[0]} ${r[4]?he(r[4].split(' קרונ')[0]):''}</h3><p>${s}</p>${r[3]!=='Glossary'?`<span>${r[3]}</span>`:''}</div>`;}).join('');};
  $('sq').value=lastQ;$('sq').oninput=run;run();
}
function missing(){main.innerHTML='<section class="wrap quiz"><h1>Page not found</h1><p>That address doesn’t match a train or lesson.</p><div class="acts"><a class="btn" href="#/">See all trains</a></div></section>';}

let first=true, prev='';
const unitsText=()=>{$('units').textContent=us()?'US units':'Metric';};
function route(keep){
  if(location.hash==='#main') return;
  let q;try{q=(location.hash||'#/').split('/').map(decodeURIComponent);}catch{q=['','?'];}const [,p='',x,y,z]=q;
  Model3D.close();
  const R={'':home,train:()=>train(x),model:()=>Model3D.page(x,y,z),science:()=>x?lesson(x):science(),compare:()=>compare(x,y),practice,cards,quiz:()=>quiz(x),search};(Object.hasOwn(R,p)?R[p]:missing)();
  unitsText(); const top={train:'',cards:'practice',quiz:'practice'}[p]??p;
  document.querySelectorAll('nav a').forEach(n=>n.getAttribute('href')==='#/'+top?n.setAttribute('aria-current','page'):n.removeAttribute('aria-current'));
  const h=main.querySelector('h1'); document.title=(p&&h?h.textContent+' | ':'')+APP;
  if(keep!==true&&!(p==='compare'&&prev==='compare')){scrollTo(0,0);$('page').scrollTop=0;if(!first)main.focus({preventScroll:true});} first=false; prev=p;
}
$('units').onclick=()=>{store.units=us()?'metric':'us';save();if(/^#\/(model|quiz|cards|science\/)/.test(location.hash))unitsText();else route(true);};
document.querySelector('.skip').onclick=e=>{e.preventDefault();main.focus();};
addEventListener('hashchange',route); route();

/* Offline support */
const off=t=>{$('off').textContent=t;};
if(location.protocol==='file:') off('Opened from a file, so it already works offline.');
else if('serviceWorker' in navigator){
  // When a new version takes over, show it at once unless the reader has already started
  const had=!!navigator.serviceWorker.controller;let used=false;for(const e of ['pointerdown','keydown'])addEventListener(e,()=>{used=true;},{once:true});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!used)location.reload();});
  navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>off('Saved on this device. It works without internet.')).catch(()=>off('Offline storage isn’t available in this browser.'));}
else off('Offline storage isn’t available in this browser.');
