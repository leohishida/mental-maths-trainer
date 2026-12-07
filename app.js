import {categories,numericalReasoningCategories,generate,valid,choices} from './questions.js';
import {history,append,save,preferences,setPreferences} from './storage.js';
import {summarize} from './statistics.js';
import {techniques} from './techniques.js';
const $=id=>document.getElementById(id), main=$('mainView'), nav=$('bottomNav');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let p={level:1,mode:'none',minutes:5,limit:0,format:'numeric',cats:categories,theme:'auto',...preferences()}, s=null, tick=null, view='practice';
function persist(){setPreferences(p)}
function theme(){document.documentElement.dataset.theme=p.theme;document.body.dataset.theme=p.theme}theme();
const opts=(values,selected)=>values.map(([v,t])=>'<option value="'+v+'" '+(String(v)===String(selected)?'selected':'')+'>'+t+'</option>').join('');
function field(id,label,values,selected){return '<label class="field">'+label+'<select id="'+id+'">'+opts(values,selected)+'</select></label>'}
function presetButton(id,label,selected){
 return '<button class="btn small'+(selected?' primary':'')+'" id="'+id+'" aria-pressed="'+selected+'">'+label+'</button>';
}
function matchesCategories(list){
 return p.cats.length===list.length&&list.every(category=>p.cats.includes(category));
}
function recentAnswer(row){
 const input=row.userAnswer??row.given;
 const correctAnswer=row.correctAnswer??row.answer;
 const isCorrect=row.isCorrect??row.correct;
 const suffix=row.optionSuffix||'';
 const userAnswer=input==null?'Answer unavailable':input+suffix;
 return '<p>'+esc(row.question)+'<br>You: <span class="submitted-answer">'+esc(userAnswer)
  +'</span> '+(isCorrect?'✓':'✗')+' | Correct: '+esc(correctAnswer+suffix)+'</p>';
}
function render(v='practice'){view=v;nav.classList.remove('hidden');$('backBtn').classList.add('hidden');nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.view===v));
 if(v==='practice'){main.innerHTML='<h2>Practice</h2><div class="card grid2">'+field('level','Difficulty',[[0,'Easy'],[1,'Medium'],[2,'Hard'],[3,'Expert']],p.level)+field('mode','Timer',[['none','Untimed'],['up','Count up'],['down','Countdown']],p.mode)+field('minutes','Countdown duration',[[1,'1 min'],[3,'3 min'],[5,'5 min'],[10,'10 min'],[15,'15 min'],[20,'20 min']],p.minutes)+field('limit','Questions',[[0,'Unlimited'],[10,'10'],[20,'20'],[50,'50']],p.limit)+field('format','Answer mode',[['numeric','Keypad'],['mcq','Multiple choice']],p.format)+'</div><div class="card"><h3>Categories</h3><div class="row wrap">'+presetButton('all','All',matchesCategories(categories))+presetButton('numerical','Numerical Reasoning',matchesCategories(numericalReasoningCategories))+'<button class="btn small" id="none">Clear</button></div>'+categories.map(c=>'<label class="toggle-row">'+c+'<input type="checkbox" value="'+c+'" '+(p.cats.includes(c)?'checked':'')+'></label>').join('')+'</div><button class="btn primary full" id="start">Start practice</button><p><button class="btn full" id="review">Review incorrect answers</button></p><button class="btn full" id="weak">Practise weakest category</button>';
 ['level','mode','minutes','limit','format'].forEach(id=>$(id).onchange=()=>{p[id]=['level','minutes','limit'].includes(id)?Number($(id).value):$(id).value;persist()});
 const update=()=>{
  p.cats=[...main.querySelectorAll('input:checked')].map(x=>x.value);
  persist();
  for(const [id,list] of [['all',categories],['numerical',numericalReasoningCategories]]){
   const selected=matchesCategories(list);
   $(id).classList.toggle('primary',selected);
   $(id).setAttribute('aria-pressed',String(selected));
  }
 };main.querySelectorAll('input').forEach(x=>x.onchange=update);
 $('all').onclick=()=>{p.cats=[...categories];persist();render()};$('numerical').onclick=()=>{p.cats=[...numericalReasoningCategories];persist();render()};$('none').onclick=()=>{p.cats=[];persist();render()};$('start').onclick=()=>p.cats.length?start():alert('Choose at least one category.');
 $('review').onclick=()=>{let rows=history().filter(x=>!x.correct&&x.question&&Number.isFinite(x.answer));if(!rows.length)return alert('No incorrect answers yet.');start({queue:rows.slice(-20).reverse(),limit:Math.min(20,rows.length)})};
 $('weak').onclick=()=>{let rows=history(),rank=categories.map(c=>({c,r:rows.filter(x=>x.category===c)})).filter(o=>o.r.length).sort((a,b)=>summarize(a.r).accuracy-summarize(b.r).accuracy);start({cats:[rank[0]?.c||'Percentages']})};
 }else if(v==='daily'){main.innerHTML='<h2>Daily challenge</h2><div class="card"><h3>Five-minute mixed practice</h3><p>All categories, medium difficulty.</p><button id="dailyStart" class="btn primary full">Start challenge</button></div>';$('dailyStart').onclick=()=>start({cats:categories,mode:'down',minutes:5,level:1,limit:0})}
 else if(v==='techniques'){main.innerHTML='<h2>Mental shortcuts</h2>'+techniques.map(([a,b])=>'<article class="card technique"><h3>'+esc(a)+'</h3><p>'+esc(b)+'</p></article>').join('')}
 else if(v==='stats'){let rows=history(),m=summarize(rows);main.innerHTML='<h2>Statistics</h2><div class="card grid2">'+[['Attempted',m.count],['Correct',m.correct],['Accuracy',m.accuracy+'%'],['Average',m.average.toFixed(1)+' s'],['Median',m.median.toFixed(1)+' s'],['Correct/min',m.average?(m.accuracy/100*60/m.average).toFixed(1):'0']].map(([a,b])=>'<div class="muted">'+a+'<div class="metric">'+b+'</div></div>').join('')+'</div><div class="card"><h3>By category</h3>'+categories.map(c=>{let a=summarize(rows.filter(x=>x.category===c));return '<div class="toggle-row">'+c+'<span>'+a.correct+'/'+a.count+' · '+a.accuracy+'%</span></div>'}).join('')+'</div><div class="card"><h3>Recent answers</h3>'+rows.slice(-15).reverse().map(recentAnswer).join('')+'</div>'}
 else {main.innerHTML='<h2>Settings</h2><div class="card">'+field('theme','Appearance',[['auto','Automatic'],['light','Light'],['dark','Dark']],p.theme)+'</div><div class="card"><h3>Local data</h3><p>History stays on this device.</p><button id="json" class="btn full">Export JSON</button><p><button id="csv" class="btn full">Export CSV</button></p><label>Import JSON <input type="file" id="import" accept=".json,application/json"></label></div>';$('theme').onchange=()=>{p.theme=$('theme').value;persist();theme()};$('json').onclick=()=>download('history.json',JSON.stringify(history()),'application/json');$('csv').onclick=()=>download('history.csv','category,question,answer,correct,seconds,date\n'+history().map(x=>[x.category,x.question,x.answer,x.correct,x.seconds,x.date].map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n'),'text/csv');$('import').onchange=async()=>{try{let a=JSON.parse(await $('import').files[0].text());if(!Array.isArray(a)||!a.every(x=>typeof x.question==='string'&&typeof x.category==='string'&&Number.isFinite(x.answer)&&Number.isFinite(x.seconds)&&x.seconds>=0&&typeof x.correct==='boolean'))throw Error();save(a);alert('Imported '+a.length+' answers.')}catch{alert('Invalid history file.')}}}
}
function download(name,data,type){let url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function start(over={}){if(tick)clearInterval(tick);s={...p,...over,rows:[],elapsed:0,started:Date.now(),paused:false,done:false,input:'',feedback:false};nav.classList.add('hidden');$('backBtn').classList.remove('hidden');next();tick=setInterval(clock,200)}
function elapsed(){return s.elapsed+(s.paused?0:Date.now()-s.started)}
function clock(){if(!s||s.done)return;let ms=s.mode==='down'?s.minutes*60000-elapsed():elapsed();if(s.mode==='down'&&ms<=0){finish();return}let t=Math.max(0,Math.floor(ms/1000));if($('timer'))$('timer').textContent=s.mode==='none'?'':Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function next(){if(s.limit&&s.rows.length>=s.limit)return finish();s.q=s.queue?.shift()||generate(s.cats[Math.floor(Math.random()*s.cats.length)],s.level);s.input='';s.feedback=false;s.qStart=elapsed();s.options=(Array.isArray(s.q.options)?s.q.options:null)??(s.format==='mcq'?choices(s.q.answer):null);draw()}
function draw(){main.innerHTML='<div class="exercise-shell"><div class="exercise-head"><span>Question '+(s.rows.length+(s.feedback?0:1))+'</span><strong id="timer"></strong><span>'+s.rows.filter(x=>x.correct).length+' correct</span></div><div class="expression">'+esc(s.q.question)+'</div>'+(s.options?'<div class="choices">'+s.options.map(x=>'<button class="btn" data-answer="'+esc(x)+'">'+esc(x+(s.q.optionSuffix||''))+'</button>').join('')+'</div>':'<div class="answer-line" id="answer">'+esc(s.input||'—')+'</div><div class="keypad">'+['7','8','9','⌫','4','5','6','C','1','2','3','−','.','0','Submit'].map(k=>'<button data-key="'+k+'" '+(k==='Submit'?'class="submit"':'')+'>'+k+'</button>').join('')+'</div>')+'<div id="feedback" aria-live="polite"></div><div class="row"><button class="btn full" id="pause">Pause</button><button class="btn full" id="finish">Finish</button></div></div>';
 main.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>key(b.dataset.key));main.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>submit(b.dataset.answer));$('pause').onclick=pause;$('finish').onclick=finish;clock()}
function key(k){if(!s||s.paused||s.done||s.feedback)return;if(k==='Submit')return submit(s.input);if(k==='C')s.input='';else if(k==='⌫')s.input=s.input.slice(0,-1);else if(s.input.length<18){if(k==='−'){s.input=s.input.startsWith('-')?s.input.slice(1):'-'+s.input}else if(!['.',','].includes(k)||!/[.,]/.test(s.input))s.input+=k}$('answer').textContent=s.input||'—'}
function submit(value){if(s.paused||s.feedback||s.done||String(value).trim()==='')return;if(s.mode==='down'&&elapsed()>=s.minutes*60000)return finish();const {question,category,answer,hint,options,optionSuffix}=s.q;
 const isCorrect=valid(value,answer),userAnswer=String(value);
 // Keep the legacy fields used by existing exports and older imports.
 const row={question,category,answer,hint,options,optionSuffix,level:s.level,
  correctAnswer:answer,isCorrect,userAnswer,correct:isCorrect,given:userAnswer,
  seconds:Math.max(0,(elapsed()-s.qStart)/1000),date:new Date().toISOString()};
 s.rows.push(row);try{append(row)}catch{alert('Device storage unavailable; this answer may not be saved.')}s.feedback=true;$('feedback').innerHTML='<div class="feedback '+(row.correct?'correct':'wrong')+'">'+(row.correct?'Correct!':'Correct answer: '+esc(row.correctAnswer+(row.optionSuffix||'')))+'<br><small>'+esc(row.hint||'')+'</small></div><button id="next" class="btn primary full">Next</button>';$('next').onclick=next;main.querySelectorAll('[data-key],[data-answer]').forEach(b=>b.disabled=true)}
function pause(){if(s.paused){s.paused=false;s.started=Date.now();$('pause').textContent='Pause'}else{s.elapsed=elapsed();s.paused=true;$('pause').textContent='Resume'}main.querySelectorAll('[data-key],[data-answer],#next').forEach(b=>b.disabled=s.paused||s.feedback&&b.id!=='next')}
function finish(){if(!s||s.done)return;s.done=true;clearInterval(tick);let m=summarize(s.rows);main.innerHTML='<h2>Session complete</h2><div class="card"><p class="metric">'+m.correct+' / '+m.count+' correct</p><p>Accuracy: '+m.accuracy+'%</p><p>Average response: '+m.average.toFixed(1)+' s</p></div><button id="again" class="btn primary full">Back to practice</button>';$('again').onclick=()=>{s=null;render()};nav.classList.remove('hidden');$('backBtn').classList.add('hidden')}
nav.onclick=e=>{let b=e.target.closest('[data-view]');if(b){s=null;clearInterval(tick);render(b.dataset.view)}};$('backBtn').onclick=finish;
document.addEventListener('keydown',e=>{if(!s||s.done||s.paused)return;if(s.feedback&&e.key==='Enter'){e.preventDefault();next();return}if(s.options)return;let k=e.key;if(/^[0-9.]$/.test(k)||['Enter','Backspace','-','Escape',','].includes(k)){e.preventDefault();key(({Enter:'Submit',Backspace:'⌫','-':'−',Escape:'C'})[k]||k)}});
render();
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('offlineBadge').textContent='Ready for offline use';$('offlineBadge').classList.add('ready')}).catch(()=>{$('offlineBadge').textContent='Offline setup failed'});setTimeout(()=>{if(!$('offlineBadge').classList.contains('ready'))$('offlineBadge').textContent='Offline setup pending'},8000)}else $('offlineBadge').textContent='Offline unavailable';
