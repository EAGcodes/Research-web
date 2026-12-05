const $ = id => document.getElementById(id);
const STORAGE_QUESTIONS = 'fieldnote_questions_v1';
const STORAGE_FILES = 'fieldnote_responses_v1';
let questions = load(STORAGE_QUESTIONS, []);
let responses = load(STORAGE_FILES, []);
let toastTimer;

function load(key, fallback){try{return JSON.parse(localStorage.getItem(key)) ?? fallback}catch{return fallback}}
function persistQuestions(){localStorage.setItem(STORAGE_QUESTIONS,JSON.stringify(questions));updateCounts()}
function persistResponses(){localStorage.setItem(STORAGE_FILES,JSON.stringify(responses));updateCounts()}
function updateCounts(){
  $('questionTotal').textContent=`${questions.length} question${questions.length===1?'':'s'}`;
  $('savedCount').textContent=responses.length;$('sideCount').textContent=responses.length;
  $('archiveTotal').textContent=`${responses.length} file${responses.length===1?'':'s'}`;
}
function showToast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2400)}
function makeQuestion(type='choice'){
  return {id:crypto.randomUUID(),type,text:'',options:['Option A','Option B','Option C','Option D'],optionCount:4};
}
function escapeHTML(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function letters(n){return Array.from({length:n},(_,i)=>String.fromCharCode(65+i))}
function renderBuilder(){
  $('questionList').innerHTML=questions.map((q,index)=>`
    <article class="question-card" data-id="${q.id}">
      <div class="question-card-top"><span class="q-number">QUESTION #${index+1}</span><div class="q-actions">
        <button class="mini-action" data-action="up" title="Move up">↑</button><button class="mini-action" data-action="down" title="Move down">↓</button><button class="mini-action" data-action="delete" title="Delete question">Remove ×</button>
      </div></div>
      <input type="text" class="question-text" value="${escapeHTML(q.text)}" placeholder="Write your question…" aria-label="Question ${index+1}">
      <div class="type-row"><label>ANSWER TYPE</label><select class="type-select question-type">
        <option value="choice" ${q.type==='choice'?'selected':''}>Multiple choice</option>
        <option value="truefalse" ${q.type==='truefalse'?'selected':''}>True / False</option>
        <option value="short" ${q.type==='short'?'selected':''}>Short answer</option>
      </select></div>
      ${q.type==='choice'?`<div class="options-editor"><div class="options-title"><span>CHOICES</span><div class="option-controls"><select class="option-count" aria-label="Number of options">${[2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26].map(n=>`<option value="${n}" ${n===q.optionCount?'selected':''}>A–${String.fromCharCode(64+n)} (${n})</option>`).join('')}</select></div></div>
      <div class="option-list">${letters(q.optionCount).map((letter,i)=>`<div class="option-line"><span class="option-letter">${letter}</span><input class="option-text" data-index="${i}" value="${escapeHTML(q.options[i]??'')}" placeholder="Choice ${letter}"></div>`).join('')}</div></div>`:''}
    </article>`).join('');
  $('builderHint').textContent=questions.length?`${questions.length} question${questions.length===1?'':'s'} ready to preview.`:'Add your first question to begin.';
  updateCounts();
}
function switchView(name){
  ['builder','respond','saved'].forEach(v=>{$(v+'View').classList.toggle('hidden',v!==name)});
  document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===name));
  if(name==='respond')renderRespond();if(name==='saved')renderSaved();
  window.scrollTo({top:document.querySelector('.workspace').offsetTop-20,behavior:'smooth'});
}
document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>switchView(b.dataset.view)));
$('savedToggle').addEventListener('click',()=>switchView('saved'));
$('addQuestion').addEventListener('click',()=>{questions.push(makeQuestion());persistQuestions();renderBuilder();$('questionList').lastElementChild?.querySelector('.question-text').focus()});
$('questionList').addEventListener('input',e=>{
  const card=e.target.closest('.question-card');if(!card)return;const q=questions.find(x=>x.id===card.dataset.id);if(!q)return;
  if(e.target.classList.contains('question-text'))q.text=e.target.value;
  if(e.target.classList.contains('option-text'))q.options[Number(e.target.dataset.index)]=e.target.value;
  persistQuestions();
});
$('questionList').addEventListener('change',e=>{
  const card=e.target.closest('.question-card');if(!card)return;const q=questions.find(x=>x.id===card.dataset.id);if(!q)return;
  if(e.target.classList.contains('question-type')){q.type=e.target.value;persistQuestions();renderBuilder()}
  if(e.target.classList.contains('option-count')){q.optionCount=Number(e.target.value);q.options=letters(q.optionCount).map((_,i)=>q.options[i]??`Option ${letters(q.optionCount)[i]}`);persistQuestions();renderBuilder()}
});
$('questionList').addEventListener('click',e=>{
  const btn=e.target.closest('[data-action]');if(!btn)return;const card=btn.closest('.question-card'),index=questions.findIndex(q=>q.id===card.dataset.id);
  if(btn.dataset.action==='delete'){questions.splice(index,1)}
  if(btn.dataset.action==='up'&&index>0){[questions[index-1],questions[index]]=[questions[index],questions[index-1]]}
  if(btn.dataset.action==='down'&&index<questions.length-1){[questions[index+1],questions[index]]=[questions[index],questions[index+1]]}
  persistQuestions();renderBuilder();
});
$('studyTitle').value=localStorage.getItem('fieldnote_title_v1')||'';
$('studyIntro').value=localStorage.getItem('fieldnote_intro_v1')||'';
$('studyTitle').addEventListener('input',()=>localStorage.setItem('fieldnote_title_v1',$('studyTitle').value));
$('studyIntro').addEventListener('input',()=>localStorage.setItem('fieldnote_intro_v1',$('studyIntro').value));
$('goRespond').addEventListener('click',()=>{if(!questions.length){showToast('Add at least one question first.');return}switchView('respond')});
$('backBuilder').addEventListener('click',()=>switchView('builder'));

function renderRespond(){
  $('respondTitle').textContent=$('studyTitle').value.trim()||'Untitled research';
  $('respondIntro').textContent=$('studyIntro').value.trim();
  $('respondProgress').textContent=`${questions.length} QUESTIONS`;
  $('respondQuestions').innerHTML=questions.map((q,i)=>`
    <section class="response-question"><h4><span>Q${i+1}</span>${escapeHTML(q.text||'Untitled question')}</h4>
    ${q.type==='short'?`<textarea name="${q.id}" placeholder="Your answer…"></textarea>`:
      `<div class="answer-options">${(q.type==='truefalse'?['True','False']:q.options.slice(0,q.optionCount)).map((opt,j)=>`<label class="answer-choice"><input type="${q.type==='truefalse'?'radio':'radio'}" name="${q.id}" value="${escapeHTML(q.type==='truefalse'?opt:letters(q.optionCount)[j]+' — '+opt)}"> ${q.type==='truefalse'?escapeHTML(opt):`<b>${letters(q.optionCount)[j]}.</b> ${escapeHTML(opt)}`}</label>`).join('')}</div>`}
    </section>`).join('');
}
$('responseForm').addEventListener('submit',e=>{
  e.preventDefault();if(!questions.length)return;
  const data=new FormData(e.target),answers=questions.map((q,i)=>({questionNumber:i+1,question:q.text,type:q.type,answer:String(data.get(q.id)||'').trim()}));
  if(answers.some(a=>!a.answer)){showToast('Please answer every question before saving.');return}
  const nextNumber=responses.reduce((max,r)=>Math.max(max,r.fileNumber||0),0)+1;
  const response={fileNumber:nextNumber,filename:`File #${nextNumber}`,researchTitle:$('studyTitle').value.trim()||'Untitled research',respondentId:$('respondentName').value.trim()||`Respondent ${nextNumber}`,savedAt:new Date().toISOString(),answers};
  responses.unshift(response);persistResponses();e.target.reset();showToast(`File #${nextNumber} saved.`);switchView('saved');
});
function safeFilename(value){return String(value||'research').replace(/[^a-z0-9-_ ]/gi,'').trim().replace(/\s+/g,'-').slice(0,70)||'research'}
function responseDocument(response){
  const date=new Date(response.savedAt).toLocaleString();
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  body{font-family:Arial,sans-serif;color:#202820;line-height:1.55;margin:42px}h1{font-size:24pt;color:#304d3d;margin-bottom:6px}h2{font-size:15pt;margin-top:25px;border-bottom:1px solid #ddd;padding-bottom:6px}p{font-size:11pt}.meta{color:#555;font-size:10pt}.question{margin:18px 0;page-break-inside:avoid}.question strong{display:block;margin-bottom:5px}.answer{margin-left:14px;color:#304d3d}.footer{margin-top:38px;border-top:1px solid #ddd;padding-top:10px;color:#777;font-size:9pt}
  </style></head><body><h1>${escapeHTML(response.researchTitle)}</h1><p class="meta">EAGX · Research questionnaire response</p><p class="meta"><b>Respondent:</b> ${escapeHTML(response.respondentId)}<br><b>Saved:</b> ${escapeHTML(date)}<br><b>File:</b> ${escapeHTML(response.filename)}</p><h2>Responses</h2>${response.answers.map(a=>`<div class="question"><strong>Q${a.questionNumber}. ${escapeHTML(a.question||'Question')}</strong><div class="answer">${escapeHTML(a.answer)}</div></div>`).join('')}<div class="footer">© EAGX — Made for research.</div></body></html>`;
}
function downloadWord(response){
  const blob=new Blob(['\ufeff',responseDocument(response)],{type:'application/msword'});
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`EAGX-${safeFilename(response.filename)}.doc`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function printPDF(response){
  const win=window.open('','_blank');
  if(!win){showToast('Allow pop-ups to create the PDF.');return}
  win.document.open();win.document.write(responseDocument(response));win.document.close();
  win.onload=()=>{win.focus();win.print()};
  showToast('In the print window, choose “Save as PDF”.');
}
function downloadJSON(obj,name){const blob=new Blob([JSON.stringify(obj,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function renderSaved(){
  updateCounts();
  $('savedList').innerHTML=responses.length?responses.map(r=>`
    <article class="saved-file"><div class="file-icon">DOC</div><div class="file-info"><strong>${escapeHTML(r.filename)} — ${escapeHTML(r.researchTitle)}</strong><span>${escapeHTML(r.respondentId)} · ${new Date(r.savedAt).toLocaleString()}</span></div><div class="file-actions"><button data-word="${r.fileNumber}">Word</button><button data-pdf="${r.fileNumber}">PDF</button><button data-json="${r.fileNumber}">JSON</button><button data-delete="${r.fileNumber}">Delete</button></div></article>`).join(''):`<div class="empty-state"><b>No responses saved yet.</b>Completed questionnaires will appear here, numbered in order.</div>`;
}
$('savedList').addEventListener('click',e=>{
  const word=e.target.closest('[data-word]'),pdf=e.target.closest('[data-pdf]'),json=e.target.closest('[data-json]'),del=e.target.closest('[data-delete]');
  if(word){const r=responses.find(x=>x.fileNumber===Number(word.dataset.word));if(r)downloadWord(r)}
  if(pdf){const r=responses.find(x=>x.fileNumber===Number(pdf.dataset.pdf));if(r)printPDF(r)}
  if(json){const r=responses.find(x=>x.fileNumber===Number(json.dataset.json));if(r)downloadJSON(r,`research-file-${r.fileNumber}.json`)}
  if(del){const n=Number(del.dataset.delete);responses=responses.filter(x=>x.fileNumber!==n);persistResponses();renderSaved();showToast(`File #${n} deleted.`)}
});
$('exportAll').addEventListener('click',()=>{if(!responses.length){showToast('There are no saved files yet.');return}const combined={...responses[0],filename:'All responses',respondentId:'Combined archive',answers:responses.flatMap((r,ri)=>[{questionNumber:null,question:`${r.filename} · ${r.respondentId}`,type:'section',answer:''},...r.answers.map(a=>({...a,questionNumber:`${ri+1}.${a.questionNumber}`}))])};downloadWord(combined)});
renderBuilder();updateCounts();
