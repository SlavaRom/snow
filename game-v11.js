'use strict';
const categories = [
  {name:'Новогодние традиции',icon:'🎄',questions:[
    {value:100,q:'Как зовут внучку и помощницу Деда Мороза?',a:'Снегурочка'},
    {value:200,q:'В каком российском городе находится известная резиденция Деда Мороза?',a:'Великий Устюг'},
    {value:300,q:'Какой российский правитель распорядился встречать Новый год 1 января, начиная с 1700 года?',a:'Пётр I'}
  ]},
  {name:'Зимнее кино',icon:'🎬',questions:[
    {value:100,q:'В какой город случайно прилетает Женя Лукашин в фильме «Ирония судьбы, или С лёгким паром!»?',a:'Ленинград'},
    {value:200,q:'Как зовут мальчика, которого семья оставила дома в фильме «Один дома»?',a:'Кевин Маккалистер'},
    {value:300,q:'Как зовут главную героиню советского фильма-сказки «Морозко» 1964 года?',a:'Настенька'}
  ]},
  {name:'Новый год в мире',icon:'🌍',questions:[
    {value:100,q:'В какой стране встречают Новый год, съедая 12 виноградин под удары часов?',a:'Испания'},
    {value:200,q:'Как называется шотландский праздник встречи Нового года?',a:'Хогманай (Hogmanay)'},
    {value:300,q:'Сколько раз традиционно звонят колокола буддийских храмов Японии в новогоднюю ночь?',a:'108 раз'}
  ]},
  {name:'Мультики',icon:'🧸',questions:[
    {value:200,q:'Угадайте мультфильм',emoji:['👴🏻','❄️','⛱️'],emojiLabel:'Дедушка, снежинка, летний зонт',a:'Дед Мороз и лето',clip:'clips/ded-moroz-i-leto.mp4'},
    {value:400,q:'Угадайте мультфильм',emoji:['🥕','🪣','📬'],emojiLabel:'Морковь, ведро, почтовый ящик',a:'Снеговик-почтовик',clip:'clips/snegovik-pochtovik.mp4'},
    {value:300,q:'Угадайте мультфильм',emoji:['👧🏼','🌷','🎁'],emojiLabel:'Девочка, тюльпан, подарок',a:'Двенадцать месяцев',clip:'clips/dvenadtsat-mesyatsev.mp4'},
    {value:100,q:'Угадайте мультфильм',emoji:['🐈',{src:'sticker.webp'},'🐄'],emojiLabel:'Кот, собака, корова',a:'Простоквашино',clip:'clips/prostokvashino.mp4'},
    {value:500,q:'Угадайте мультфильм',emoji:['🧤',{src:'sticker.webp'}],emojiLabel:'Варежка, собака',a:'Варежка',clip:'clips/varezhka.mp4'}
  ]},
  {name:'Фильмы',icon:'🎞️',questions:[
    {value:100,q:'Угадайте фильм по кадру',a:'Ирония судьбы',photo:'films/ironiya-sudby.png'},
    {value:200,q:'Угадайте фильм по кадру',a:'Морозко',photo:'films/morozko.jpg?v=2'},
    {value:300,q:'Угадайте фильм по кадру',a:'Чародеи',photo:'films/charodei.jpg'},
    {value:400,q:'Угадайте фильм по кадру',a:'Карнавальная ночь',photo:'films/karnavalnaya-noch.jpg'},
    {value:500,q:'Угадайте фильм по кадру',a:'Старый Новый год',photo:'films/staryy-novyy-god.jpg?v=2'}
  ]},
  {name:'Мировые традиции',icon:'🌐',questions:[
    {value:100,q:'В этой стране фламенко и корриды принято съедать 12 виноградин — по одной на каждый удар часов, чтобы привлечь удачу на весь следующий год. Назовите страну.',a:'Испания'},
    {value:200,q:'В стране, подарившей миру порох, бумагу и компас, перед Новым годом принято устраивать генеральную уборку, чтобы вымести из дома все прошлогодние неудачи. Назовите страну.',a:'Китай'},
    {value:300,q:'В этой стране улыбок, тропических пляжей и буддийских храмов традиционный Новый год отмечают в апреле, обливая друг друга водой в знак очищения и пожелания счастья. Назовите страну.',a:'Таиланд'},
    {value:400,q:'На родине сказочника Ганса Христиана Андерсена существует необычная новогодняя традиция — разбивать старую посуду у порогов друзей и родственников, желая им удачи. Назовите страну.',a:'Дания'},
    {value:500,q:'В этой южноамериканской стране, знаменитой своим кофе, в новогоднюю ночь под кровать кладут три картофелины: очищенную, наполовину очищенную и неочищенную. В полночь наугад вытаскивают одну из них, чтобы узнать, каким будет финансовое благополучие в наступающем году. Назовите страну.',a:'Колумбия'}
  ]}
];
const totalQuestions=categories.reduce((total,cat)=>total+cat.questions.length,0);
const $=id=>document.getElementById(id);
const colors=['#8de6ca','#ffd58a','#a7c7ff','#f3aad0'];
const blank=()=>({used:[],teams:[{name:'Команда 1',score:0},{name:'Команда 2',score:0}]});
let state=blank();
try {
  const saved=JSON.parse(localStorage.getItem('moroznyi-raund-v1'));
  if(saved&&Array.isArray(saved.used)&&Array.isArray(saved.teams)&&saved.teams.length>=1&&saved.teams.length<=4&&saved.teams.every(t=>typeof t.name==='string'&&Number.isFinite(t.score)))state=saved;
}catch{}
let current=null,revealed=false,awarded=new Set();
function save(){try{localStorage.setItem('moroznyi-raund-v1',JSON.stringify(state))}catch{}}
function button(text,cls,fn){const b=document.createElement('button');b.textContent=text;b.className=cls;b.onclick=fn;return b}
function renderBoard(){
  $('board').replaceChildren();
  categories.forEach((cat,ci)=>{
    const col=document.createElement('div');col.className='category-card';
    const head=document.createElement('div');head.className='category-head';
    const icon=document.createElement('span');icon.className='category-icon';icon.textContent=cat.icon;icon.setAttribute('aria-hidden','true');
    const title=document.createElement('h3');title.textContent=cat.name;head.append(icon,title);col.append(head);
    cat.questions.map((q,qi)=>({q,qi})).sort((a,b)=>a.q.value-b.q.value).forEach(({q,qi})=>{
      const key=ci+'-'+qi;
      const used=state.used.includes(key);
      const tile=button('','tile',()=>openQuestion(ci,qi));
      tile.disabled=used;tile.setAttribute('aria-label',cat.name+', '+q.value+' очков'+(used?', сыграно':''));
      const strong=document.createElement('strong');strong.textContent=used?'✓':q.value;tile.append(strong);
      if(used){const label=document.createElement('span');label.textContent='Сыграно';tile.append(label)}
      col.append(tile);
    });
    $('board').append(col);
  });
  const n=state.used.length;$('progressText').textContent=n+' из '+totalQuestions;$('progressBar').style.width=(n/totalQuestions*100)+'%';
  if(n===totalQuestions){
    const high=Math.max(...state.teams.map(t=>t.score));
    const winners=state.teams.filter(t=>t.score===high).map(t=>t.name||'Команда');
    $('result').hidden=false;$('result').textContent='🏆 '+(winners.length>1?'Ничья: '+winners.join(', '):'Победитель — '+winners[0])+'! '+high+' очков';
  } else $('result').hidden=true;
}
function renderTeams(){
  $('teams').replaceChildren();
  state.teams.forEach((t,i)=>{
    const el=document.createElement('div');el.className='team';el.style.setProperty('--team-color',colors[i]);
    const name=document.createElement('div');name.className='team-name';
    const dot=document.createElement('span');dot.className='team-dot';
    const input=document.createElement('input');input.value=t.name;input.maxLength=35;input.setAttribute('aria-label','Название команды '+(i+1));
    input.addEventListener('change',()=>{t.name=input.value.trim()||'Команда '+(i+1);input.value=t.name;save();renderBoard()});
    name.append(dot,input);
    const score=document.createElement('div');score.className='team-score';score.textContent=t.score;score.setAttribute('aria-label','Очки: '+t.score);
    el.append(name,score);
    if(state.teams.length>1&&state.used.length===0){const rm=button('×','remove-team',()=>{state.teams.splice(i,1);save();renderTeams()});rm.setAttribute('aria-label','Удалить команду '+(i+1));el.append(rm)}
    $('teams').append(el);
  });
  $('addTeam').hidden=state.teams.length>=4||state.used.length>0;
}
let activeVideo=null;
function clearClip(){
  if(activeVideo){
    activeVideo.pause();activeVideo.removeAttribute('src');activeVideo.load();activeVideo=null;
  }
  $('clipPanel').replaceChildren();$('clipPanel').hidden=true;
  $('question').hidden=false;
}
function showClip(){
  if(!current||!current.clip)return;
  const question=current;
  const video=document.createElement('video');activeVideo=video;
  video.controls=true;video.playsInline=true;video.preload='metadata';video.setAttribute('aria-label','Отрывок: '+question.a);
  video.addEventListener('loadedmetadata',()=>{
    if(activeVideo!==video||current!==question||!revealed)return;
    $('clipPanel').hidden=false;$('question').hidden=true;$('emojiClues').hidden=true;
  });
  video.addEventListener('error',()=>{
    if(activeVideo!==video)return;
    const notice=document.createElement('p');notice.textContent='Не удалось воспроизвести отрывок в этом браузере.';
    notice.style.padding='12px';
    const link=document.createElement('a');link.textContent='Открыть видео';link.href=question.clip;link.target='_blank';link.rel='noopener';link.style.color='inherit';
    notice.append(document.createElement('br'),link);
    $('clipPanel').replaceChildren(notice);$('clipPanel').hidden=false;$('question').hidden=false;$('emojiClues').hidden=!question.emoji;
  });
  $('clipPanel').append(video);
  video.src=question.clip;
  const playback=video.play();if(playback)playback.catch(()=>{});
}
function renderPhotoClue(){
  const panel=$('photoClue');
  panel.replaceChildren();
  panel.hidden=!current.photo;
  $('reveal').disabled=false;
  if(!current.photo)return;
  const question=current;
  const status=document.createElement('p');
  status.className='photo-status';status.textContent='Загрузка кадра…';
  const img=document.createElement('img');img.alt='Кадр из фильма';img.hidden=true;
  $('reveal').disabled=true;
  img.addEventListener('load',()=>{
    if(current!==question)return;
    status.hidden=true;img.hidden=false;$('reveal').disabled=false;
  });
  img.addEventListener('error',()=>{
    if(current!==question)return;
    status.textContent='Кадр пока недоступен.';img.hidden=true;
  });
  panel.append(status,img);
  img.src=question.photo;
}
function openQuestion(ci,qi){
  if(state.used.includes(ci+'-'+qi))return;
  clearClip();current={ci,qi,...categories[ci].questions[qi]};revealed=false;awarded=new Set();
  $('finish').textContent='Без начисления';
  $('category').textContent=categories[ci].icon+'  '+categories[ci].name;
  $('value').textContent=current.value+' очков';$('question').textContent=current.q;$('question').classList.toggle('long-question',current.q.length>150);$('answer').textContent=current.a;
  const clues=$('emojiClues');clues.replaceChildren();clues.hidden=!current.emoji;
  if(current.emoji){
    clues.setAttribute('role','img');clues.setAttribute('aria-label',current.emojiLabel);
    current.emoji.forEach(emoji=>{
      if(typeof emoji==='string'){
        const span=document.createElement('span');span.textContent=emoji;span.setAttribute('aria-hidden','true');clues.append(span);
      }else{
        const img=document.createElement('img');img.className='clue-sticker';img.src=emoji.src;img.alt='';img.setAttribute('aria-hidden','true');clues.append(img);
      }
    });
  }
  renderPhotoClue();
  $('answerPanel').hidden=true;$('scoreArea').hidden=true;$('revealArea').hidden=false;
  $('questionDialog').showModal();$('reveal').focus();
}
function renderScoreButtons(){
  $('scoreButtons').replaceChildren();
  state.teams.forEach((t,i)=>{
    const el=document.createElement('div');el.className='score-team';
    const name=document.createElement('b');name.textContent=t.name;name.style.color=colors[i];
    const group=document.createElement('div');
    const btn=button('+'+current.value,'score-btn plus',()=>{
      if(awarded.has(i))return;
      t.score+=current.value;awarded.add(i);save();renderTeams();renderScoreButtons();
      $('finish').textContent='К игровому полю';
    });
    btn.classList.toggle('selected',awarded.has(i));btn.disabled=awarded.has(i);
    btn.setAttribute('aria-label','Начислить '+current.value+' — '+t.name);
    if(awarded.has(i))btn.textContent='✓ '+btn.textContent;
    group.append(btn);
    el.append(name,group);$('scoreButtons').append(el);
  });
}
function leaveQuestion(){
  if(!current)return;
  clearClip();$('photoClue').replaceChildren();$('photoClue').hidden=true;$('questionDialog').close();current=null;revealed=false;save();renderBoard();renderTeams();
}
$('reveal').onclick=()=>{
  if(!current||revealed||$('reveal').disabled)return;
  revealed=true;state.used.push(current.ci+'-'+current.qi);save();
  $('answerPanel').hidden=false;$('revealArea').hidden=true;$('scoreArea').hidden=false;renderScoreButtons();showClip();$('finish').focus();
};
$('finish').onclick=leaveQuestion;$('close').onclick=leaveQuestion;
$('questionDialog').addEventListener('cancel',e=>{e.preventDefault();leaveQuestion()});
$('addTeam').onclick=()=>{if(state.teams.length<4&&state.used.length===0){let n=1;while(state.teams.some(t=>t.name==='Команда '+n))n++;state.teams.push({name:'Команда '+n,score:0});save();renderTeams()}};
$('reset').onclick=()=>$('resetDialog').showModal();$('cancelReset').onclick=()=>$('resetDialog').close();
$('confirmReset').onclick=()=>{state=blank();save();renderTeams();renderBoard();$('resetDialog').close()};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};
if(!document.documentElement.requestFullscreen)$('full').hidden=true;
renderTeams();renderBoard();
