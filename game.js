const NAMES=['Волков','Смирнова','Кравцов','Громов','Лебедева','Орлов','Соколов','Морозова','Ковалёв','Зайцев','Новикова','Белов'];
const JOBS=[
 {id:'eng',n:'Инженер',d:'+30% к ремонту и энергии'},
 {id:'med',n:'Врач',d:'Лечит больных в бункере'},
 {id:'sct',n:'Сталкер',d:'+40% добычи в вылазках'},
 {id:'agr',n:'Агроном',d:'+35% урожая гидропоники'}
];
const ROOMS=[
 {id:'hydro',n:'Гидропонная ферма',p:15,d:'Даёт +6 еды и +3 воды каждый день',lvl:0,max:3},
 {id:'gen',n:'Геотермальный контур',p:20,d:'Даёт +12% энергии каждый день',lvl:0,max:3},
 {id:'quarters',n:'Жилой блок',p:18,d:'+4 спальных места в бункере',lvl:0,max:3},
 {id:'medbay',n:'Медпункт',p:22,d:'Позволяет лечить лучевую болезнь за 1 💊',lvl:0,max:1}
];
const EVENTS=[
 {t:'Стук в гермодверь',d:'Снаружи мужчина в рваном ОЗК просит впустить. Говорит, его группу накрыл кислотный дождь под Якутском.',c:[
  {txt:'Впустить в бункер (+1 житель, -5 💧 на дезинфекцию)',fn:s=>{if(s.crew.length>=s.maxPop)return'Нет свободных коек!';if(s.water<5)return'Мало воды для дезинфекции!';s.water-=5;addCrew(Math.random()<0.35);return'Выживший принят в сектор.';}},
  {txt:'Дать консервы через шлюз (-4 🥫, +8 Мораль)',fn:s=>{if(s.food<4)return'Не хватает еды!';s.food-=4;s.morale=Math.min(100,s.morale+8);return'Путник поблагодарил и ушёл в пустошь.';}},
  {txt:'Прогнать прочь (-6 Мораль)',fn:s=>{s.morale=Math.max(0,s.morale-6);return'За дверью долго слышались удары, потом стихло.';}}
 ]},
 {t:'Караван техно-мародёров',d:'К внешнему шлюзу подошёл бронированный вездеход. Предлагают обмен.',c:[
  {txt:'Обменять 15 🔩 на 18 🥫 и 15 💧',fn:s=>{if(s.scrap<15)return'Не хватает хлама!';s.scrap-=15;s.food+=18;s.water+=15;return'Сделка закрыта. Склад пополнен.';}},
  {txt:'Купить 3 💊 медикамента за 12 🥫',fn:s=>{if(s.food<12)return'Не хватает еды!';s.food-=12;s.meds+=3;return'Аптечка пополнена.';}},
  {txt:'Отказаться от торговли',fn:s=>'Вездеход развернулся и скрылся в пыльной буре.'}
 ]},
 {t:'Прорыв старого трубопровода',d:'В техническом тоннеле лопнула труба охлаждения. Вода заливает отсек.',c:[
  {txt:'Заварить самим (-8 🔩, риск облучения)',fn:s=>{if(s.scrap<8)return'Не хватает хлама!';s.scrap-=8;if(Math.random()<0.3&&s.crew.length)s.crew[0].sick=1;return'Труба заварена, давление в норме.';}},
  {txt:'Перекрыть ветку (-15 💧, -10% ⚡)',fn:s=>{s.water=Math.max(0,s.water-15);s.power=Math.max(0,s.power-10);return'Потеряна часть запасов воды и давления.';}}
 ]},
 {t:'Сигнал SOS на частоте 2047-К',d:'Радиостанция поймала автоматический маяк старого военного склада в 4 км.',c:[
  {txt:'Отправить сталкера на разведку (-10% ⚡ на связь)',fn:s=>{if(s.power<10)return'Мало энергии!';s.power-=10;s.scrap+=14;s.meds+=2;return'Найдены ящики с деталями (+14 🔩, +2 💊)!';}},
  {txt:'Игнорировать сигнал (безопасно)',fn:s=>'Эфир снова заполнился белым шумом.'}
 ]}
];

let st={day:1,food:45,water:50,power:65,scrap:20,meds:5,filter:100,morale:75,rad:4.2,ration:1,maxPop:8,expOut:null,evDone:0,curEv:0,crew:[],rooms:JSON.parse(JSON.stringify(ROOMS)),logs:[]};
const $=id=>document.getElementById(id),mk=(t,c,x)=>{let e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;};
const save=()=>localStorage.setItem('bunker2047',JSON.stringify(st));
const load=()=>{try{let s=JSON.parse(localStorage.getItem('bunker2047'));if(s)Object.assign(st,s);}catch(e){}};
const resetGame=()=>{localStorage.removeItem('bunker2047');location.reload();};
const addLog=t=>{st.logs.unshift('День '+st.day+': '+t);if(st.logs.length>30)st.logs.pop();};

function addCrew(sick=false){
 let used=st.crew.map(x=>x.n),pool=NAMES.filter(x=>!used.includes(x));
 let name=pool.length?pool[Math.floor(Math.random()*pool.length)]:'Житель #'+(st.crew.length+1);
 let job=JOBS[Math.floor(Math.random()*JOBS.length)];
 st.crew.push({id:Date.now()+Math.random(),n:name,j:job.id,jn:job.n,hp:100,sick:sick?1:0});
}
function sendExpedition(){
 if(st.expOut)return;
 let healthy=st.crew.filter(c=>!c.sick);
 if(!healthy.length){alert('Нет здоровых жителей для вылазки!');return;}
 let sct=healthy.find(c=>c.j==='sct')||healthy[0];
 st.expOut={id:sct.id,n:sct.n,j:sct.j};
 addLog('🧭 '+sct.n+' ('+sct.jn+') ушёл в вылазку в руины.');
 save();render();
}

function repairSystems(){
 if(st.scrap<5){alert('Нужно 5 🔩 хлама для ремонта фильтров!');return;}
 st.scrap-=5;
 let hasEng=st.crew.some(c=>!c.sick&&c.j==='eng'&&(!st.expOut||st.expOut.id!==c.id));
 st.filter=Math.min(100,st.filter+(hasEng?35:22));
 addLog('🔧 Фильтры очистки восстановлены до '+st.filter+'%.');
 save();render();
}

function rationToggle(){
 st.ration=st.ration===1?0.6:(st.ration===0.6?1.4:1);
 save();render();
}

function buildRoom(id){
 let r=st.rooms.find(x=>x.id===id);
 if(!r||r.lvl>=r.max)return;
 let cost=r.p*(r.lvl+1);
 if(st.scrap<cost)return;
 st.scrap-=cost;r.lvl++;
 if(id==='quarters')st.maxPop+=4;
 addLog('🏗️ Построено: '+r.n+' (Ур. '+r.lvl+')');
 save();render();
}

function healCrew(id){
 let c=st.crew.find(x=>x.id===id);
 if(!c||!c.sick||st.meds<1)return;
 st.meds--;c.sick=0;c.hp=Math.min(100,c.hp+25);
 addLog('💊 '+c.n+' вылечен от лучевой болезни.');
 save();render();
}

function nextDay(){
 if(!st.evDone){alert('Сначала прими решение по текущему событию у гермодвери!');return;}
 st.day++;
 st.rad=+(3.2+Math.random()*3.8).toFixed(1);

 // Итоги вылазки
 if(st.expOut){
  let c=st.crew.find(x=>x.id===st.expOut.id);
  if(c){
   let mult=c.j==='sct'?1.4:1.0;
   let f=Math.floor((4+Math.random()*9)*mult),w=Math.floor((3+Math.random()*7)*mult),sc=Math.floor((6+Math.random()*11)*mult);
   let md=Math.random()<(c.j==='sct'?0.45:0.25)?1:0;
   st.food+=f;st.water+=w;st.scrap+=sc;st.meds+=md;
   if(Math.random()<(st.rad>5.5?0.45:0.22)){c.sick=1;addLog('☢️ '+c.n+' вернулся с добычей (+'+f+'🥫 +'+w+'💧 +'+sc+'🔩), но облучился!');}
   else addLog('🎒 '+c.n+' вернулся живым! Добыча: +'+f+' 🥫, +'+w+' 💧, +'+sc+' 🔩'+(md?', +1 💊':''));
  }
  st.expOut=null;
 }

 // Производство отсеков
 let hydro=st.rooms.find(x=>x.id==='hydro').lvl;
 let gen=st.rooms.find(x=>x.id==='gen').lvl;
 let hasAgr=st.crew.some(c=>!c.sick&&c.j==='agr');
 let hasEng=st.crew.some(c=>!c.sick&&c.j==='eng');
 st.food+=Math.round(hydro*6*(hasAgr?1.35:1));
 st.water+=hydro*3;
 st.power=Math.min(100,st.power+Math.round(gen*12*(hasEng?1.3:1))-6);

 // Потребление жителями
 let pop=st.crew.length;
 let needF=Math.ceil(pop*1.5*st.ration),needW=Math.ceil(pop*1.8*st.ration);
 st.food-=needF;st.water-=needW;
 if(st.food<0){st.food=0;st.morale-=12;addLog('⚠️ Голод в бункере! Мораль падает.');}
 if(st.water<0){st.water=0;st.morale-=15;addLog('⚠️ Обезвоживание! Запасы воды на нуле.');}

 if(st.ration===0.6)st.morale=Math.max(0,st.morale-4);
 else if(st.ration===1.4)st.morale=Math.min(100,st.morale+5);

 // Износ фильтров и болезни
 st.filter=Math.max(0,st.filter-(st.rad>5?14:9));
 if(st.filter<30){
  let healthy=st.crew.filter(c=>!c.sick);
  if(healthy.length&&Math.random()<0.4){healthy[0].sick=1;addLog('☣️ Фильтры забиты! '+healthy[0].n+' подхватил лучевую болезнь.');}
 }

 // Врач лечит 1 больного на 15% HP в сутки
 let hasDoc=st.crew.some(c=>!c.sick&&c.j==='med');
 st.crew.forEach(c=>{
  if(c.sick){c.hp-=(hasDoc?8:18);}
  else if(st.food>0&&st.water>0)c.hp=Math.min(100,c.hp+5);
 });
 let dead=st.crew.filter(c=>c.hp<=0);
 dead.forEach(d=>{addLog('💀 '+d.n+' скончался от последствий радиации и истощения.');st.morale=Math.max(0,st.morale-15);});
 st.crew=st.crew.filter(c=>c.hp>0);

 if(!st.crew.length){alert('Бункер-14 опустел на День '+st.day+'. Хроника окончена.');resetGame();return;}

 st.evDone=0;
 st.curEv=Math.floor(Math.random()*EVENTS.length);
 save();render();
}

function showTab(t,btn){
 document.querySelectorAll('.tabs button').forEach(b=>b.classList.remove('active'));
 btn.classList.add('active');
 document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
 $('tab-'+t).classList.add('active');
}

function render(){
 $('day').textContent='ДЕНЬ '+st.day+' (2047)';
 $('pop').textContent=st.crew.length;$('max-pop').textContent=st.maxPop;
 $('food').textContent=st.food;$('water').textContent=st.water;$('power').textContent=st.power;
 $('scrap').textContent=st.scrap;$('meds').textContent=st.meds;
 $('filter').textContent=st.filter;$('morale').textContent=st.morale;$('rad').textContent=st.rad;

 $('btn-ration').textContent='🍽️ Паёк: '+(st.ration===1?'Обычный':st.ration===0.6?'Урезанный':'Усиленный');
 $('btn-exp').disabled=!!st.expOut;
 $('btn-exp').textContent=st.expOut?'🧭 В пустоши: '+st.expOut.n:'🧭 Вылазка в пустошь (1 чел.)';

 // Событие
 let ev=EVENTS[st.curEv];
 $('ev-title').textContent=st.evDone?'[ПРОТОКОЛ ВЫПОЛНЕН]':'⚠️ '+ev.t;
 if(!st.evDone){
  $('ev-desc').textContent=ev.d;
  let box=$('ev-choices');box.innerHTML='';
  ev.c.forEach(ch=>{
   let b=mk('button','',ch.txt);
   b.onclick=()=>{let res=ch.fn(st);addLog(res);$('ev-desc').textContent='> '+res;st.evDone=1;save();render();};
   box.appendChild(b);
  });
 }else{$('ev-choices').innerHTML='';}

 // Жители
 let cr=$('tab-crew');cr.innerHTML='';
 st.crew.forEach(c=>{
  let r=mk('div','row'),inf=mk('div','row-info');
  let isOut=st.expOut&&st.expOut.id===c.id;
  let tag=isOut?' [В ВЫЛАЗКЕ]':(c.sick?' [ОБЛУЧЁН]':'');
  let h=mk('div','',c.n+' — '+c.jn+tag);
  if(c.sick)h.className='tag-sick';else if(isOut)h.className='tag-out';
  inf.append(h,mk('small','','Здоровье: '+c.hp+'%'));
  r.appendChild(inf);
  if(c.sick){
   let b=mk('button','','💊 Лечить (1 💊)');b.disabled=st.meds<1;b.onclick=()=>healCrew(c.id);r.appendChild(b);
  }
  cr.appendChild(r);
 });

 // Отсеки
 let bd=$('tab-build');bd.innerHTML='';
 st.rooms.forEach(rm=>{
  let r=mk('div','row'),inf=mk('div','row-info');
  inf.append(mk('div','',rm.n+' [Ур. '+rm.lvl+'/'+rm.max+']'),mk('small','',rm.d));
  let cost=rm.p*(rm.lvl+1),b=mk('button','',rm.lvl>=rm.max?'МАКС':'Построить ('+cost+' 🔩)');
  b.disabled=rm.lvl>=rm.max||st.scrap<cost;b.onclick=()=>buildRoom(rm.id);
  r.append(inf,b);bd.appendChild(r);
 });

 // Хроника
 let lg=$('tab-log');lg.innerHTML='';
 st.logs.forEach(x=>lg.appendChild(mk('div','log-entry',x)));
}

load();
if(!st.crew.length){for(let i=0;i<6;i++)addCrew(false);addLog('Гермодверь Бункера-14 задраена. Начинается отсчёт 2047 года.');}
render();
