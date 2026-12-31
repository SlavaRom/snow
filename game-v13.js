'use strict';
// Старые браузеры Smart TV могут не поддерживать replaceChildren и <dialog>.
if(!Element.prototype.append)Element.prototype.append=function(){for(var i=0;i<arguments.length;i++)this.appendChild(typeof arguments[i]==='string'?document.createTextNode(arguments[i]):arguments[i])};
if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(){
  while(this.firstChild)this.removeChild(this.firstChild);
  for(var i=0;i<arguments.length;i++)this.appendChild(arguments[i]);
};
function openModal(dialog){
  if(typeof dialog.showModal==='function')dialog.showModal();
  else{dialog.setAttribute('open','');dialog.classList.add('fallback-modal');document.body.classList.add('modal-fallback-open')}
}
function closeModal(dialog){
  if(typeof dialog.close==='function')dialog.close();
  else{dialog.removeAttribute('open');dialog.classList.remove('fallback-modal');document.body.classList.remove('modal-fallback-open')}
}
function isOpen(dialog){return dialog.hasAttribute('open')}
function focusControl(el){if(el)try{el.focus({preventScroll:true})}catch(e){el.focus()}}
const categories = [
  {name:'Без слов',icon:'🧸',questions:[
    {value:200,q:'Угадайте мультфильм',emoji:['👴🏻','❄️','⛱️'],emojiLabel:'Дедушка, снежинка, летний зонт',a:'Дед Мороз и лето',clip:'clips/ded-moroz-i-leto.mp4'},
    {value:400,q:'Угадайте мультфильм',emoji:['🥕','🪣','📬'],emojiLabel:'Морковь, ведро, почтовый ящик',a:'Снеговик-почтовик',clip:'clips/snegovik-pochtovik.mp4'},
    {value:300,q:'Угадайте мультфильм',emoji:['👧🏼','🌷','🎁'],emojiLabel:'Девочка, тюльпан, подарок',a:'Двенадцать месяцев',clip:'clips/dvenadtsat-mesyatsev.mp4'},
    {value:100,q:'Угадайте мультфильм',emoji:['🐈',{src:'sticker.webp'},'🐄'],emojiLabel:'Кот, собака, корова',a:'Простоквашино',clip:'clips/prostokvashino.mp4'},
    {value:500,q:'Угадайте мультфильм',emoji:['🧤',{src:'sticker.webp'}],emojiLabel:'Варежка, собака',a:'Варежка',clip:'clips/varezhka.mp4'}
  ]},
  {name:'Где-то видел',icon:'🎞️',questions:[
    {value:100,q:'Угадайте фильм по кадру',a:'Ирония судьбы',photo:'films/ironiya-sudby.png'},
    {value:200,q:'Угадайте фильм по кадру',a:'Морозко',photo:'films/morozko.jpg?v=2'},
    {value:300,q:'Угадайте фильм по кадру',a:'Чародеи',photo:'films/charodei.jpg'},
    {value:400,q:'Угадайте фильм по кадру',a:'Карнавальная ночь',photo:'films/karnavalnaya-noch.jpg'},
    {value:500,q:'Угадайте фильм по кадру',a:'Старый Новый год',photo:'films/staryy-novyy-god.jpg?v=2'}
  ]},
  {name:'Вокруг света',icon:'🌐',questions:[
    {value:100,q:'В этой стране фламенко и корриды принято съедать 12 виноградин — по одной на каждый удар часов, чтобы привлечь удачу на весь следующий год. Назовите страну.',a:'Испания'},
    {value:200,q:'В стране, подарившей миру порох, бумагу и компас, перед Новым годом принято устраивать генеральную уборку, чтобы вымести из дома все прошлогодние неудачи. Назовите страну.',a:'Китай'},
    {value:300,q:'В этой стране улыбок, тропических пляжей и буддийских храмов традиционный Новый год отмечают в апреле, обливая друг друга водой в знак очищения и пожелания счастья. Назовите страну.',a:'Таиланд'},
    {value:400,q:'На родине сказочника Ганса Христиана Андерсена существует необычная новогодняя традиция — разбивать старую посуду у порогов друзей и родственников, желая им удачи. Назовите страну.',a:'Дания'},
    {value:500,q:'В этой южноамериканской стране, знаменитой своим кофе, в новогоднюю ночь под кровать кладут три картофелины: очищенную, наполовину очищенную и неочищенную. В полночь наугад вытаскивают одну из них, чтобы узнать, каким будет финансовое благополучие в наступающем году. Назовите страну.',a:'Колумбия'}
  ]},
  {name:'Кто там?',icon:'🎭',questions:[1,2,3,4,5].map((n,i)=>({
    value:n*100,q:'Кто там?',a:'',photo:'who/'+n+'_1.jpg',
    splitPhotos:[
      {src:'who/'+n+'.jpg',crop:[ [159,321],[158,322],[165,316],[146,314],[146,314] ][i],width:221},
      {src:'who/'+n+'_2.jpg',crop:n===5?[45,435]:null,width:221}
    ]
  }))},
  {name:'Задом-наперед',icon:'🎵',questions:[
    'Звенит январская вьюга','В лесу родилась ёлочка','Три белых коня','Кабы не было зимы','Пять минут'
  ].map((a,i)=>({value:(i+1)*100,q:'Угадайте песню задом наперёд',a,
    audio:'songs/'+((i+1)*100)+'-reverse.m4a',
    originalAudio:'songs/'+((i+1)*100)+'-original.m4a'
  }))}
];
const totalQuestions=categories.reduce((total,cat)=>total+cat.questions.length,0);
const $=id=>document.getElementById(id);
const colors=['#8de6ca','#ffd58a','#a7c7ff','#f3aad0'];
const blank=()=>({used:[],teams:[{name:'Снеговики',score:0},{name:'Снежинки',score:0}]});
let state=blank();
try {
  const saved=JSON.parse(localStorage.getItem('moroznyi-raund-v2'));
  if(saved&&Array.isArray(saved.used)&&Array.isArray(saved.teams)&&saved.teams.length>=1&&saved.teams.length<=4&&saved.teams.every(t=>typeof t.name==='string'&&Number.isFinite(t.score)))state=saved;
}catch{}
// Обновляем прежние стандартные имена, не сбрасывая очки и пользовательские названия.
if(state.teams[0]&&state.teams[0].name==='Команда 1')state.teams[0].name='Снеговики';
if(state.teams[1]&&state.teams[1].name==='Команда 2')state.teams[1].name='Снежинки';
let current=null,revealed=false,awarded=new Set();
function save(){try{localStorage.setItem('moroznyi-raund-v2',JSON.stringify(state))}catch{}}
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
      tile.dataset.category=ci;tile.dataset.value=q.value;tile.disabled=used;tile.setAttribute('aria-label',cat.name+', '+q.value+' очков'+(used?', сыграно':''));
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
let activeVideo=null,activeAudio=null;
function clearAudio(){
  if(activeAudio){
    const audio=activeAudio;activeAudio=null;
    audio.pause();audio.removeAttribute('src');audio.load();
  }
  $('audioPanel').replaceChildren();$('audioPanel').hidden=true;
}
function showAudio(original){
  clearAudio();
  if(!current||!current.audio)return;
  const panel=$('audioPanel');
  const audio=document.createElement('audio');activeAudio=audio;
  audio.preload='auto';
  const label=document.createElement('div');label.className='audio-label';label.textContent=original?'Оригинал песни':'Песня задом наперёд';
  const track=document.createElement('div');track.className='audio-track';
  const progress=document.createElement('div');track.append(progress);
  const controls=document.createElement('div');controls.className='audio-controls';
  const status=document.createElement('p');status.className='audio-status';status.setAttribute('aria-live','polite');status.textContent='Загрузка…';
  const play=button('▶ Воспроизвести','primary audio-play',()=>{if(audio.paused)start();else audio.pause()});
  const repeat=button('↻ Сначала','quiet audio-repeat',()=>{try{audio.currentTime=0}catch(e){}start()});
  function start(){
    if(activeAudio!==audio)return;
    try{const p=audio.play();if(p&&p.catch)p.catch(()=>{if(activeAudio===audio)status.textContent='Нажмите «Воспроизвести», чтобы продолжить.'})}
    catch(e){status.textContent='Нажмите «Воспроизвести», чтобы продолжить.'}
  }
  function time(t){t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+':'+('0'+t%60).slice(-2)}
  function update(){
    if(activeAudio!==audio)return;
    play.textContent=audio.paused?'▶ Воспроизвести':'❚❚ Пауза';
    if(Number.isFinite(audio.duration)&&audio.duration>0){
      progress.style.width=(100*audio.currentTime/audio.duration)+'%';
      status.textContent=time(audio.currentTime)+' / '+time(audio.duration);
    }
  }
  ['loadedmetadata','timeupdate','playing','pause','ended'].forEach(event=>audio.addEventListener(event,update));
  audio.addEventListener('error',()=>{if(activeAudio===audio)status.textContent='Не удалось загрузить звук. Попробуйте открыть вопрос заново.'});
  controls.append(play,repeat);panel.append(label,track,controls,status,audio);panel.hidden=false;
  audio.src=original?current.originalAudio:current.audio;
  start();
}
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
function renderSplitClue(){
  const panel=$('photoClue'),question=current;
  panel.classList.add('who-clue');panel.hidden=false;
  const stage=document.createElement('div');stage.className='who-stage';
  const status=document.createElement('p');status.className='photo-status who-status';status.textContent='Загрузка фотографий…';
  const center=document.createElement('div');center.className='who-center';
  const original=document.createElement('img');original.className='who-original';original.alt='Загадочное фото';
  center.append(original);stage.append(center);
  let remaining=3,failed=false;
  $('reveal').disabled=true;
  function loaded(){if(current!==question)return;if(--remaining===0&&!failed){status.hidden=true;$('reveal').disabled=false;if(isOpen($('questionDialog'))&&document.activeElement===$('close'))focusControl($('reveal'));}}
  function error(){if(current!==question)return;failed=true;status.hidden=false;status.textContent='Не удалось загрузить фотографии. Закройте вопрос и попробуйте снова.';}
  function load(img,src){img.addEventListener('load',loaded);img.addEventListener('error',error);img.src=src;}
  question.splitPhotos.forEach((photo,i)=>{
    const slot=document.createElement('div');slot.className='who-side '+(i===0?'who-left':'who-right');
    slot.setAttribute('aria-hidden','true');
    const img=document.createElement('img');img.alt=i===0?'Кадр из фильма':'Исходная фотография';
    if(photo.crop){
      const frame=document.createElement('div');frame.className='who-crop';
      const ratio=(photo.crop[1]-photo.crop[0])/photo.width;
      frame.style.setProperty('--crop-padding',(ratio*100)+'%');
      frame.style.setProperty('--crop-max','calc(var(--who-height) * '+(1/ratio)+')');
      img.style.transform='translateY(-'+(photo.crop[0]/480*100)+'%)';
      frame.append(img);slot.append(frame);
    }else slot.append(img);
    stage.append(slot);load(img,photo.src);
  });
  panel.append(stage,status);load(original,question.photo);
}
function renderPhotoClue(){
  const panel=$('photoClue');
  panel.replaceChildren();panel.classList.remove('who-clue');
  if(current.splitPhotos){renderSplitClue();return;}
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
    if(isOpen($('questionDialog'))&&document.activeElement===$('close'))focusControl($('reveal'));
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
  clearClip();clearAudio();current={ci,qi,...categories[ci].questions[qi]};revealed=false;awarded=new Set();
  $('questionDialog').classList.toggle('has-photo',!!current.photo);
  $('questionDialog').classList.toggle('has-split',!!current.splitPhotos);
  $('questionDialog').classList.toggle('has-audio',!!current.audio);
  $('questionDialog').classList.remove('is-revealed');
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
  openModal($('questionDialog'));if(current.audio)showAudio(false);focusControl($('reveal').disabled?$('close'):$('reveal'));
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
      focusControl($('scoreButtons').querySelector('.score-btn:not(:disabled)')||$('finish'));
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
  const previous=current;
  clearClip();clearAudio();$('photoClue').replaceChildren();$('photoClue').hidden=true;closeModal($('questionDialog'));current=null;revealed=false;save();renderBoard();renderTeams();
  const free=Array.from($('board').querySelectorAll('.tile:not(:disabled)'));
  free.sort((a,b)=>{const distance=el=>Math.abs(Number(el.dataset.category)-previous.ci)*6+Math.abs(Number(el.dataset.value)-previous.value)/100;return distance(a)-distance(b)});
  focusControl(free[0]||$('reset'));
}
$('reveal').onclick=()=>{
  if(!current||revealed||$('reveal').disabled)return;
  revealed=true;$('questionDialog').classList.add('is-revealed');state.used.push(current.ci+'-'+current.qi);save();
  $('answerPanel').hidden=!!current.splitPhotos;
  if(current.splitPhotos){
    const stage=$('photoClue').querySelector('.who-stage');
    stage.classList.add('who-revealed');
    stage.querySelector('.who-center').setAttribute('aria-hidden','true');
    stage.querySelectorAll('.who-side').forEach(el=>el.setAttribute('aria-hidden','false'));
  }
  $('revealArea').hidden=true;$('scoreArea').hidden=false;renderScoreButtons();if(current.audio)showAudio(true);else showClip();focusControl($('scoreButtons').querySelector('.score-btn:not(:disabled)')||$('finish'));
};
$('finish').onclick=leaveQuestion;$('close').onclick=leaveQuestion;
$('questionDialog').addEventListener('cancel',e=>{e.preventDefault();leaveQuestion()});
$('addTeam').onclick=()=>{if(state.teams.length<4&&state.used.length===0){let n=1;while(state.teams.some(t=>t.name==='Команда '+n))n++;state.teams.push({name:'Команда '+n,score:0});save();renderTeams()}};
$('reset').onclick=()=>{openModal($('resetDialog'));focusControl($('cancelReset'))};$('cancelReset').onclick=()=>{closeModal($('resetDialog'));focusControl($('reset'))};
$('confirmReset').onclick=()=>{state=blank();save();renderTeams();renderBoard();closeModal($('resetDialog'));focusControl($('board').querySelector('.tile:not(:disabled)'))};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};
if(!document.documentElement.requestFullscreen)$('full').hidden=true;
renderTeams();renderBoard();

// Пульт ДУ и клавиатура: пространственная навигация между видимыми кнопками.
function navigationScope(){
  if(isOpen($('resetDialog')))return $('resetDialog');
  if(isOpen($('questionDialog')))return $('questionDialog');
  return document.querySelector('.layout');
}
function navigationControls(scope){
  return Array.from(scope.querySelectorAll('button:not(:disabled),input:not(:disabled),a[href]')).filter(el=>el.getClientRects().length&&el.getBoundingClientRect().width>0);
}
function moveFocus(direction){
  const scope=navigationScope(),controls=navigationControls(scope);
  if(!controls.length)return;
  const from=document.activeElement;
  if(controls.indexOf(from)===-1){
    focusControl(scope===$('questionDialog')?(revealed?($('scoreButtons').querySelector('.score-btn:not(:disabled)')||$('finish')):($('reveal').disabled?$('close'):$('reveal'))):scope.querySelector('.tile:not(:disabled)')||controls[0]);return;
  }
  const rect=from.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2;
  const horizontal=direction==='ArrowLeft'||direction==='ArrowRight',sign=(direction==='ArrowRight'||direction==='ArrowDown')?1:-1;
  let best=null,bestScore=Infinity;
  controls.forEach(el=>{
    if(el===from)return;
    const r=el.getBoundingClientRect(),dx=r.left+r.width/2-x,dy=r.top+r.height/2-y;
    const main=(horizontal?dx:dy)*sign,side=Math.abs(horizontal?dy:dx);
    if(main<=3)return;
    const overlap=horizontal?Math.min(rect.bottom,r.bottom)-Math.max(rect.top,r.top):Math.min(rect.right,r.right)-Math.max(rect.left,r.left);
    const score=main+side*2+(overlap>0?0:10000);
    if(score<bestScore){bestScore=score;best=el}
  });
  if(best)focusControl(best);
}
document.addEventListener('keydown',e=>{
  const code=e.keyCode||e.which;
  const key=e.key&&e.key!=='Unidentified'?e.key:({37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',27:'Escape',8:'Backspace',13:'Enter'}[code]);
  const input=e.target&&e.target.tagName==='INPUT';
  const back=key==='Escape'||key==='BrowserBack'||key==='GoBack'||code===10009||code===461||(key==='Backspace'&&!input);
  if(back){
    if(isOpen($('resetDialog'))){e.preventDefault();closeModal($('resetDialog'));focusControl($('reset'))}
    else if(isOpen($('questionDialog'))){e.preventDefault();leaveQuestion()}
    return;
  }
  if((key==='OK'||key==='Select')&&e.target&&e.target.tagName==='BUTTON'&&!e.target.disabled){e.preventDefault();e.target.click();return}
  if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].indexOf(key)!==-1&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
    if(input&&(key==='ArrowLeft'||key==='ArrowRight'))return;
    if(e.target&&e.target.tagName==='VIDEO')return;
    e.preventDefault();moveFocus(key);
  }
});
$('resetDialog').addEventListener('cancel',e=>{e.preventDefault();closeModal($('resetDialog'));focusControl($('reset'))});
if(window.matchMedia&&window.matchMedia('(min-width: 850px) and (min-aspect-ratio: 4/3)').matches)focusControl($('board').querySelector('.tile:not(:disabled)')||$('reset'));
