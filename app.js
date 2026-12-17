const $ = selector => document.querySelector(selector);
const screenView = $('.screen');
const hold = $('#hold');
const sheet = $('#sheet');
const edition = $('#edition');
const save = $('#save');
let reading, frame, timer, activeKey;

function selectTheme(index, button) {
  const [paper, ink, accent, water] = palettes[index];
  for (const [key, value] of Object.entries({paper, ink, accent, water})) {
    screenView.style.setProperty('--'+key,value);
  }
  for (const item of $('.swatches').children) item.setAttribute('aria-pressed',item===button);
  $('#theme-name').textContent=button.title;
  $('#art').dataset.theme=index;
  printLake($('#art'),index);
}
const themes=['Vesper Woodblock','Compline Dark','Gethsemane Dawn','Terracotta Horizon','Sanctuary Minimal','Indigo Lake'];
themes.forEach((name,index)=>{
  const button=document.createElement('button');
  button.title=name;
  button.setAttribute('aria-label',name);
  button.innerHTML='<canvas aria-hidden="true"></canvas>';
  button.firstChild.dataset.theme=index;
  resizeArt.observe(button.firstChild);
  button.onclick=()=>selectTheme(index,button);
  $('.swatches').append(button);
  if(!index) selectTheme(index,button);
});

function passage(container, entry) {
  container.replaceChildren();
  for(const line of entry.contextPassage) {
    const p=document.createElement('p');
    const number=document.createElement('sup');
    number.textContent=line.number;
    p.append(number,' '+line.text);
    if(line.number===entry.verse) p.className='highlight';
    container.append(p);
  }
}
function favorite(saved) {
  save.setAttribute('aria-pressed',saved);
  $('#save span').textContent=saved?reading.saved:reading.save;
}
function translate() {
  cancel();
  if(sheet.open) sheet.close();
  const lang=edition.value;
  reading=editions[lang];
  screenView.lang=lang;
  $('.compact').textContent=lang.toUpperCase()+' · '+reading.code+' ⌄';
  $('#date').textContent=new Date().toLocaleDateString(lang,{weekday:'short',month:'short',day:'numeric'});
  $('.ref').textContent=reading.reference+' · '+reading.code;
  $('.verse p').textContent=reading.text;
  $('#hold span').textContent=reading.hold;
  $('#context span').textContent=reading.context;
  $('#ritual p').textContent=reading.body;
  $('#ritual label').textContent=reading.oneLine;
  $('#ritual small').textContent=reading.notice;
  $('#note').placeholder=reading.note;
  $('#close').textContent=reading.close;
  favorite(false);
  passage($('#passage'),reading);
}
edition.onchange=translate;
save.onclick=()=>favorite(save.getAttribute('aria-pressed')!=='true');

function openSheet(prayer) {
  $('#sheet-title').textContent=prayer?reading.prayer:reading.reference+' · '+reading.code;
  $('#ritual').hidden=!prayer;
  $('#passage').hidden=prayer;
  if(prayer){
    const end=Date.now()+20000;
    const tick=()=>{
      const left=Math.max(0,Math.ceil((end-Date.now())/1000));
      $('.timer').textContent=left?left+'s':'✓';
      $('.timer').style.setProperty('--elapsed',(20-left)*5+'%');
      if(!left) clearInterval(timer);
    };
    tick();
    timer=setInterval(tick,250);
  }
  sheet.show();
  $('.scroll').scrollTop=0;
  $('#close').focus({preventScroll:true});
  for(const el of [hold,save,$('#context')]) el.inert=true;
}
$('#context').onclick=()=>openSheet(false);
$('#close').onclick=()=>sheet.close();
sheet.addEventListener('close',()=>{
  clearInterval(timer);
  $('#note').value='';
  for(const el of [hold,save,$('#context')]) el.inert=false;
  if(document.activeElement===document.body) ($('#ritual').hidden?$('#context'):hold).focus({preventScroll:true});
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&sheet.open) sheet.close();
});

// Pointer capture keeps the gesture cancellable outside the pill.
function cancel() {
  cancelAnimationFrame(frame);
  activeKey=null;
  hold.classList.remove('breathing');
  $('.ring circle').style.strokeDashoffset=100;
}
function start(key) {
  if(activeKey!=null || sheet.open) return;
  activeKey=key;
  const began=performance.now();
  hold.classList.add('breathing');
  function step(time) {
    const progress=Math.min(1,(time-began)/3000);
    $('.ring circle').style.strokeDashoffset=100*(1-progress);
    if(progress<1) frame=requestAnimationFrame(step);
    else {
      cancel();
      openSheet(true);
    }
  }
  frame=requestAnimationFrame(step);
}
hold.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0) return;
  hold.setPointerCapture(e.pointerId);
  start(e.pointerId);
};
hold.onpointerup=hold.onpointercancel=hold.onlostpointercapture=e=>{
  if(activeKey===e.pointerId) cancel();
};
hold.oncontextmenu=e=>e.preventDefault();
hold.onkeydown=e=>{
  if(e.key===' '||e.key==='Enter') {
    e.preventDefault();
    if(!e.repeat) start(e.key);
  }
};
hold.onkeyup=e=>{if(activeKey===e.key) cancel()};
hold.onblur=window.onblur=cancel;
document.addEventListener('visibilitychange',cancel);
// Assistive technology can invoke a click without a preceding key or pointer.
hold.onclick=e=>{if(e.detail===0&&!activeKey&&!sheet.open) openSheet(true)};
translate();

for (const [name,entry] of Object.entries(moods)) {
  const button=document.createElement('button');
  button.textContent=name;
  button.onclick=()=>{
    for(const item of $('#choices').children) item.setAttribute('aria-pressed',item===button);
    $('blockquote p').textContent=entry.text;
    $('cite').textContent=entry.reference+' · WEB';
    $('#reader').open=false;
    passage($('#reader div'),entry);
  };
  $('#choices').append(button);
}
$('#choices button').click();
for (const tile of document.querySelectorAll('.tile')) {
  tile.insertAdjacentHTML('beforeend','<div aria-hidden="true"><svg class="i"><use href="#heart"/></svg><svg class="i"><use href="#arrow"/></svg></div>');
}
