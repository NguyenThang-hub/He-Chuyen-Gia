'use strict';
const K=window.TalentKnowledge,E=window.TalentExpert,$=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let confirmedText='',sourceName='',profile=null,currentFit=null,scanId=0,pending=null;
let entryMode='file',jobDraft=false,appliedJob=null;
const jobPrefix = 'talentlens.requirements.v1.';
let loadedJobRecord = null;
const criterionFields = {jobMust:'must', jobPreferred:'preferred', jobCertificates:'certificates', jobOther:'other'};
let interviewQuestions = [];
const manualFields=['manualName','manualExperience','manualRole','manualSkills','manualCertificates','manualAchievements','manualContact'];
const jobFields=['jobTitle','jobExperience',...Object.keys(criterionFields)];
const selectedRole=()=> $('targetRole').value;
$('targetRole').innerHTML=Object.entries(K.roles).map(([id,r])=>`<option value="${id}">${esc(r.label)}</option>`).join('');
const manualKeys=['name','experience','role','skills','certificates','achievements','contact'];
const readManualInputs=()=>Object.fromEntries(manualKeys.map((key,i)=>[key,String($(manualFields[i]).value).trim()]));
function comparableJob(job){const {revision,...rest}=E.normalizeJob(job);return rest}
function loadJob(){
  const role = K.roles[selectedRole()];
  let saved, warning = '';
  loadedJobRecord = null;
  try {
    loadedJobRecord = window.localStorage.getItem(jobPrefix + selectedRole());
    if (loadedJobRecord) saved = E.normalizeJob(JSON.parse(loadedJobRecord));
  } catch {
    warning = 'Chưa đọc được yêu cầu đã lưu. ';
  }
  appliedJob = saved || E.normalizeJob({title:role.label});
  $('jobTitle').value=appliedJob.title;$('jobExperience').value=appliedJob.minExperience;
  const skills = role.groups.flat();
  const suggestions = {must:skills, preferred:skills, certificates:['IELTS','TOEIC','PMP','MOS'], other:['Làm việc theo ca','Đi công tác','Thuyết trình','Viết báo cáo']};
  for (const [field,key] of Object.entries(criterionFields)) {
    $(field).value = appliedJob[key].map(terms => terms.join(' | ')).join('\n');
    $(field + 'Pick').innerHTML = '<option value="">Chọn gợi ý để thêm…</option>' + suggestions[key].map(term => `<option value="${esc(term)}">${esc(term)}</option>`).join('');
  }
  $('assessmentJob').textContent = (appliedJob.title || K.roles[selectedRole()].label) + ' · Yêu cầu bản ' + appliedJob.revision;
  jobDraft=false;
  $('reloadJob').classList.add('hidden');
  $('jobStatus').classList.toggle('job-error', Boolean(warning));
  const source = saved ? 'Đã lưu và áp dụng' : 'Yêu cầu mặc định';
  $('jobStatus').textContent = warning + source + ` · Bản ${appliedJob.revision} · Tối thiểu ${appliedJob.minExperience} năm.`;
}
function requiresReview(){return currentFit&&(currentFit.status!=='supported'||currentFit.comparison?.needsReview)}
function renderComparison(){
  if(!currentFit?.comparison)return;
  const c=currentFit.comparison,kind={must:'Bắt buộc',preferred:'Ưu tiên',certificate:'Chứng chỉ cần xác minh',experience:'Kinh nghiệm',other:'Yêu cầu bổ sung'};
  $('jobComparison').classList.remove('hidden');$('comparisonTitle').textContent=appliedJob.title||K.roles[selectedRole()].label;
  $('comparisonSummary').textContent=`Yêu cầu bản ${appliedJob.revision} • ${c.met}/${c.total} tiêu chí chính có bằng chứng. ${appliedJob.must.length+appliedJob.preferred.length===0?'Kỹ năng được chấm theo tri thức nghề mặc định. ':''}Đạt ở đây nghĩa là có đề cập; HR vẫn cần kiểm chứng.`;
  $('criteriaBody').innerHTML=c.rows.map(row=>`<tr><td>${esc(row.label)}<span class="criterion-kind">${esc(kind[row.kind])} · ${esc(row.id)}</span></td><td><span class="criterion-status ${row.status}">${row.status==='met'?'Có bằng chứng':row.status==='below'?'Thấp hơn ngưỡng':'Cần xác minh'}</span></td><td>${esc(row.evidence||row.reason)}</td></tr>`).join('');
}
function setEntryMode(mode){
  entryMode=mode;++scanId;resetForUpload();
  $('fileEntry').classList.toggle('hidden',mode!=='file');$('manualEntry').classList.toggle('hidden',mode!=='manual');
  $('fileMode').setAttribute('aria-pressed',String(mode==='file'));$('manualMode').setAttribute('aria-pressed',String(mode==='manual'));
  manualFields.forEach(id=>$(id).disabled=mode!=='manual');$('cvFile').disabled=mode!=='file';$('applyOcr').disabled=mode!=='file';
  $('emptyState').innerHTML='<h2>Chờ hồ sơ ứng viên</h2><p>Nhập các ý chính hoặc tải CV để đối chiếu với yêu cầu tuyển dụng.</p>';
}

function disableQuestions(){
  ['q1','q2','q3'].forEach(id=>{$(id).disabled=true;$(id).required=false;$(id).value=''});
  $('analyzeBtn').disabled=true;$('resultPanel').classList.add('hidden');
  ['q1Label','q2Label','q3Label'].forEach((id,i)=>$(id).textContent=`Câu hỏi ${i+1}`);
}
function resetForUpload(){
  $('manualStatus').textContent='';
  confirmedText='';profile=null;currentFit=null;pending=null;disableQuestions();
  $('ocrReview').classList.add('hidden');$('manualReview').classList.add('hidden');$('allowReview').checked=false;
  $('jobComparison').classList.add('hidden');
  $('emptyState').classList.remove('profile-panel');$('emptyState').classList.add('empty-state');
  $('emptyState').innerHTML='<h2>Đang đọc hồ sơ mới</h2><p>Kết quả sẽ xuất hiện sau khi bạn kiểm tra bản chép.</p>';
  $('questionContext').textContent='Kiểm tra nội dung CV trước khi mở câu hỏi.';
}
function openQuestions(){
  if(!currentFit)return;
  const enabled=!jobDraft&&(!requiresReview()||$('allowReview').checked);
  const kinds=['Chuyên môn','Trách nhiệm trong công việc','Phối hợp với đồng nghiệp'];
  interviewQuestions.forEach((q,i)=>{
    $('q'+(i+1)+'Label').textContent=`${i+1}. ${kinds[i]} — ${q}`;
    $('q'+(i+1)).disabled=!enabled;$('q'+(i+1)).required=enabled;
  });
  $('analyzeBtn').disabled=!enabled;
  $('questionContext').textContent=enabled?`${K.roles[selectedRole()].label} • Bộ 3 câu đã chốt cho lần đối chiếu này.`:'Cần HR xác nhận bên trên để mở câu hỏi. Chưa kết luận loại ứng viên.';
}
function renderProfile(){
  const f=currentFit,p=profile;
  const status={supported:'Có bằng chứng phù hợp sơ bộ',mismatch:'Bằng chứng nghiêng về nghề khác',insufficient:'Chưa đủ bằng chứng đối chiếu'}[f.status];
  const rows=[['Họ tên',p.name||'Chưa xác định — HR kiểm tra hồ sơ'],['Nguồn hồ sơ',pending?.source||sourceName],['Vị trí đang tuyển',appliedJob.title||f.r.label],['Nhóm nghề',f.r.label],['Nghề nhận diện',f.detected.label],['Đối chiếu',status],['Kinh nghiệm',p.experience===null?'Chưa thấy số năm được nêu rõ':p.experience+' năm (thông tin tự khai)'],['Liên hệ',[p.email,p.phone].filter(Boolean).join(' • ')||'Chưa trích xuất'],['Kỹ năng nghề khớp',f.hits.join(', ')||'Chưa thấy']];
  $('emptyState').classList.remove('empty-state');$('emptyState').classList.add('profile-panel');
  $('emptyState').innerHTML='<div class="profile-head"><div><p class="eyebrow">Hồ sơ đã trích xuất</p><h2>Thông tin cho HR</h2></div></div><table class="profile-table"><tbody>'+rows.map(([a,b])=>`<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')+'</tbody></table><p class="profile-note">Nghề nhận diện dựa trên chức danh và nhóm kỹ năng, có thể cần HR xác nhận. Không dùng tên tệp làm họ tên.</p>';
}
function confirmTranscript(){
  if(jobDraft){$('jobStatus').textContent='Hãy áp dụng yêu cầu đã chỉnh trước khi đối chiếu hồ sơ.';return}
  const text=$('ocrText').value.trim();
  if(text.length<20){$('ocrMeta').textContent='Nội dung quá ngắn. Hãy kiểm tra hoặc tải tài liệu rõ hơn.';return}
  interviewQuestions = pickedQuestions(readBank(selectedRole()));
  confirmedText=text;sourceName=pending?.name||'Hồ sơ đã xác nhận';currentFit=E.matchTarget(text,selectedRole(),appliedJob);profile=E.extractProfile(text);
  disableQuestions();$('allowReview').checked=false;renderProfile();renderComparison();
  $('manualReview').classList.toggle('hidden',!requiresReview());
  const gaps=currentFit.comparison.rows.filter(row=>row.kind!=='preferred'&&row.status!=='met').map(row=>row.label+': '+row.reason);
  $('fitReviewReason').textContent=`${currentFit.rule}: ${currentFit.detected.label}. ${gaps.length?gaps.join('; '):'Kiểm tra căn cứ nghề và nhóm kỹ năng còn thiếu.'} HR có thể xác nhận tiếp tục hoặc điều chỉnh vị trí.`;
  openQuestions();$('scanStatus').textContent='Đã xác nhận nội dung. Hồ sơ và câu hỏi được đối chiếu với vị trí HR chọn.';
  $('questionSection').scrollIntoView({behavior:'smooth',block:'start'});
}
function showTranscript(text,meta,id){
  if(id!==scanId)return;pending=meta;$('ocrReview').classList.remove('hidden');$('ocrText').value=text;
  const conf=meta.confidence;
  $('ocrQuality').textContent=conf===null?'Văn bản có sẵn':`Chỉ số OCR: ${conf}/100`;
  $('ocrQuality').classList.toggle('low',conf!==null&&conf<60);
  $('ocrMeta').textContent=`${meta.source} • ${text.trim().length.toLocaleString('vi-VN')} ký tự. ${meta.note||''} ${conf===null?'Trích xuất trực tiếp không có chỉ số độ chính xác.':'Chỉ số OCR không phải xác suất đúng của hồ sơ.'} Hãy kiểm tra tên, chức danh và số liệu trước khi xác nhận.`;
  $('applyOcr').disabled=false;$('applyOcr').textContent='Xác nhận nội dung và mở bộ câu hỏi';
  $('scanStatus').textContent='Đã đọc tệp. Kiểm tra bản chép bên dưới để mở câu hỏi.';
}
function prepareSurface(source,w,h){
  const scale=Math.min(2,3000/Math.max(w,h));
  const canvas=document.createElement('canvas');canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(source,0,0,canvas.width,canvas.height);
  return canvas;
}
async function recognize(canvas,id,label){
  if(!window.Tesseract)throw Error('Thư viện OCR chưa tải được. Kiểm tra Internet rồi tải lại trang.');
  const result=await Tesseract.recognize(canvas,'vie+eng',{logger:m=>{
    if(id===scanId&&m.status==='recognizing text')$('scanStatus').textContent=`${label}: ${Math.round(m.progress*100)}%`;
  }});
  return{text:result.data.text,confidence:Math.round(result.data.confidence||0)};
}
async function readImage(file,id){
  const bitmap=await createImageBitmap(file);let canvas;
  try{canvas=prepareSurface(bitmap,bitmap.width,bitmap.height)}finally{bitmap.close()}
  const result=await recognize(canvas,id,'OCR ảnh');
  return{...result,source:'OCR ảnh Việt–Anh',note:`Ảnh xử lý: ${canvas.width}×${canvas.height}px.`};
}
async function readPdf(file,id){
  if(!window.pdfjsLib)throw Error('Thư viện đọc PDF chưa tải được. Kiểm tra Internet rồi tải lại trang.');
  pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
  try{
    if(pdf.numPages>5)throw Error('CV vượt 5 trang. Hãy dùng bản CV tối đa 5 trang để tránh bỏ sót nội dung.');
    const texts=[],confidences=[];let ocrPages=0;
    for(let n=1;n<=pdf.numPages;n++){
      if(id!==scanId)return null;
      $('scanStatus').textContent=`Đang đọc PDF: trang ${n}/${pdf.numPages}…`;
      const page=await pdf.getPage(n),content=await page.getTextContent();
      const text=content.items.map(item=>item.str+(item.hasEOL?'\n':' ')).join('');
      if(text.trim().length>=40)texts.push(text);
      else{
        const view=page.getViewport({scale:2}),canvas=document.createElement('canvas');canvas.width=Math.ceil(view.width);canvas.height=Math.ceil(view.height);
        if(canvas.width*canvas.height>16000000)throw Error('Trang PDF quá lớn để OCR. Hãy xuất lại ở khổ A4.');
        await page.render({canvasContext:canvas.getContext('2d'),viewport:view}).promise;
        const result=await recognize(prepareSurface(canvas,canvas.width,canvas.height),id,`OCR trang ${n}/${pdf.numPages}`);
        texts.push(result.text);confidences.push(result.confidence);ocrPages++;
      }
    }
    return{text:texts.join('\n\n'),confidence:ocrPages?Math.round(confidences.reduce((a,b)=>a+b,0)/ocrPages):null,source:`PDF ${pdf.numPages} trang`,note:`Đã đọc đủ ${pdf.numPages} trang; ${ocrPages} trang cần OCR.`};
  }finally{await pdf.destroy()}
}
async function upload(file){
  const id=++scanId;resetForUpload();$('fileLabel').textContent='Đã chọn: '+file.name;$('applyOcr').disabled=true;
  try{
    if(file.size>5*1024*1024)throw Error('Tệp vượt 5 MB. Hãy nén hoặc xuất lại CV.');
    const isPdf=file.type==='application/pdf'||/\.pdf$/i.test(file.name);
    if(!isPdf&&!file.type.startsWith('image/'))throw Error('Chọn tệp ảnh JPG/PNG hoặc PDF.');
    $('scanStatus').textContent='Đang đọc tệp…';
    const result=await (isPdf?readPdf(file,id):readImage(file,id));
    if(!result||id!==scanId)return;
    if(result.text.trim().length<20)throw Error('Không đọc được đủ chữ. Hãy dùng ảnh rõ hơn hoặc PDF có văn bản.');
    showTranscript(result.text,{...result,name:file.name},id);
  }catch(err){if(id===scanId){$('scanStatus').textContent=err.name==='PasswordException'?'PDF cần mật khẩu. Hãy tải bản PDF đã mở khóa.':err.message||'Không đọc được tệp. Hãy thử ảnh/PDF khác.';$('emptyState').innerHTML='<h2>Chưa có dữ liệu để đánh giá</h2><p>Vui lòng kiểm tra thông báo bên cạnh.</p>'}}
}
function renderReport(result){
  $('resultPanel').classList.remove('hidden');$('resultName').textContent=result.profile.name||'Báo cáo hồ sơ';$('resultRole').textContent=`${appliedJob.title||result.fit.r.label} • Yêu cầu bản ${appliedJob.revision}`;
  $('totalScore').textContent=result.total;document.querySelector('.score-ring').style.setProperty('--score',result.total+'%');
  $('verdict').textContent=result.verdict;$('verdictText').textContent='Mức đáp ứng bằng chứng trong CV và ba câu trả lời đã xác nhận.';
  [['cv',result.cv],['responsibility',result.responsibility.score],['behavior',result.collaboration.score]].forEach(([prefix,value])=>{$(prefix+'Score').textContent=value+'/100';$(prefix+'Bar').style.width=value+'%'});
  $('scoreFormula').textContent=result.formula;
  $('rulesList').innerHTML=result.rules.map(r=>`<li><b>${esc(r.id)}</b> — ${esc(r.label)}${r.evidence?`<blockquote>${esc(r.evidence)}</blockquote>`:''}</li>`).join('');
  $('questionsList').innerHTML=(result.follow.length?result.follow:['Kiểm chứng bằng bài tập hoặc phỏng vấn chuyên môn.']).map(s=>`<li>${esc(s)}</li>`).join('');
  $('decisionText').textContent=result.decision;$('resultPanel').scrollIntoView({behavior:'smooth',block:'start'});
  recordAssessment(result);
}
$('cvFile').addEventListener('change',e=>{if(e.target.files[0])upload(e.target.files[0])});
$('applyOcr').addEventListener('click',confirmTranscript);
$('ocrText').addEventListener('input',()=>{if(confirmedText){confirmedText='';currentFit=null;disableQuestions();$('manualReview').classList.add('hidden');$('emptyState').innerHTML='<h2>Bản chép đã thay đổi</h2><p>Xác nhận lại để cập nhật hồ sơ và câu hỏi.</p>';$('questionContext').textContent='Nội dung thay đổi: cần xác nhận lại.'}});
$('targetRole').addEventListener('change',()=>{loadJob();if(confirmedText)confirmTranscript();});
$('allowReview').addEventListener('change',()=>{openQuestions();$('resultPanel').classList.add('hidden')});
['q1','q2','q3'].forEach(id=>$(id).addEventListener('input',()=>{$('resultPanel').classList.add('hidden')}));
$('assessmentForm').addEventListener('submit',e=>{e.preventDefault();if(jobDraft||!confirmedText||!currentFit)return;if(requiresReview()&&!$('allowReview').checked)return;const answers=['q1','q2','q3'].map(id=>$(id).value.trim());if(answers.some(a=>!a))return;renderReport(E.evaluate(confirmedText,selectedRole(),answers,appliedJob))});
$('printBtn').addEventListener('click',()=>window.print());
function markJobDraft(){
  $('assessmentJob').textContent = 'Có yêu cầu đang chỉnh. Xác nhận trong mục Yêu cầu nhân sự để tiếp tục.';
  jobDraft=true;
  for (const id of ['q1','q2','q3','analyzeBtn']) $(id).disabled = true;
  $('reloadJob').classList.remove('hidden');
  $('jobStatus').classList.remove('job-error');
  $('jobStatus').textContent='Bản nháp. Xác nhận để lưu và đối chiếu lại hồ sơ theo yêu cầu mới.';
}
jobFields.forEach(id => $(id).addEventListener('input',markJobDraft));
for (const field of Object.keys(criterionFields)) {
  const picker = $(field + 'Pick');
  picker.addEventListener('change', () => {
    const term = picker.value;
    picker.value = '';
    const input = $(field);
    if (!term || E.parseCriteria(input.value).some(group => group.some(value => E.normalize(value) === E.normalize(term)))) return;
    input.value = [input.value.trim(),term].filter(Boolean).join('\n');
    markJobDraft();
  });
}
function reloadAppliedJob(){
  const previous = appliedJob;
  loadJob();
  if (confirmedText && JSON.stringify(previous) !== JSON.stringify(appliedJob)) confirmTranscript();
  else if (currentFit) openQuestions();
}
$('reloadJob').addEventListener('click',reloadAppliedJob);
$('applyJob').addEventListener('click',async () => {
  const role = selectedRole(), key = jobPrefix + role;
  if ($('applyJob').disabled) return;
  $('applyJob').disabled = true;
  try {
    const save = () => {
      if (selectedRole() !== role) return;
      if ($('jobExperience').value === '') throw Error('Nhập kinh nghiệm tối thiểu; nhập 0 nếu không yêu cầu.');
      const criteria = Object.fromEntries(Object.entries(criterionFields).map(([id,kind]) => [kind,$(id).value]));
      const job = E.normalizeJob({...criteria,title:$('jobTitle').value,minExperience:$('jobExperience').value,revision:appliedJob.revision + 1});
      const changed = JSON.stringify(comparableJob(job)) !== JSON.stringify(comparableJob(appliedJob));
      let saved;
      try { saved = window.localStorage.getItem(key); }
      catch { throw Error('Trình duyệt chưa cho phép lưu yêu cầu. Bản nháp vẫn ở đây.'); }
      if (saved !== loadedJobRecord) {
        $('reloadJob').classList.remove('hidden');
        throw Error('Một tab khác đã cập nhật vị trí này. Hãy nạp lại yêu cầu đã lưu trước khi chỉnh tiếp.');
      }
      if (changed || !saved) {
        try { window.localStorage.setItem(key,JSON.stringify(job)); }
        catch { throw Error('Chưa lưu được yêu cầu. Kiểm tra dung lượng hoặc quyền lưu trữ của trình duyệt.'); }
      }
      reloadAppliedJob();
    };
    if (window.navigator?.locks) await window.navigator.locks.request(key,save);
    else save();
  } catch (err) {
    $('jobStatus').classList.add('job-error');
    $('jobStatus').textContent = err.message;
  } finally {
    $('applyJob').disabled = false;
  }
});
$('fileMode').addEventListener('click',()=>{if(entryMode!=='file')setEntryMode('file')});
$('manualMode').addEventListener('click',()=>{if(entryMode!=='manual')setEntryMode('manual')});
$('applyManual').addEventListener('click',()=>{
  try{
    if(jobDraft)throw Error('Áp dụng yêu cầu tuyển dụng trước khi tạo hồ sơ.');
    const text=E.buildManualProfile(readManualInputs());
    pending={name:'Hồ sơ HR nhập tay',source:'HR nhập thông tin thủ công'};$('ocrText').value=text;confirmTranscript();$('manualStatus').textContent='Đã đối chiếu hồ sơ nhập tay với yêu cầu đang áp dụng.';
  }catch(err){$('manualStatus').textContent=err.message}
});
manualFields.forEach(id=>$(id).addEventListener('input',()=>{
  if(entryMode==='manual'&&confirmedText){confirmedText='';currentFit=null;disableQuestions();$('jobComparison').classList.add('hidden');$('manualReview').classList.add('hidden');$('emptyState').innerHTML='<h2>Hồ sơ nhập tay đã thay đổi</h2><p>Nhấn Đối chiếu hồ sơ để cập nhật.</p>';$('manualStatus').textContent='Cần đối chiếu lại thông tin đã chỉnh.'}
}));
loadJob();manualFields.forEach(id=>$(id).disabled=true);

const recordPrefix = 'talentlens.assessment.v1.';
const unsavedRecords = new Map();
const questionKinds = ['Chuyên môn', 'Trách nhiệm', 'Phối hợp'];

function recordAssessment(result) {
  const record = {
    date: new Date().toISOString(),
    name: result.profile.name || 'Chưa rõ họ tên',
    role: selectedRole(),
    title: appliedJob.title || result.fit.r.label,
    score: result.total
  };
  const key = recordPrefix + crypto.randomUUID();
  try {
    window.localStorage.setItem(key, JSON.stringify(record));
  } catch {
    unsavedRecords.set(key, record);
    $('historyNotice').textContent = 'Trình duyệt chưa lưu được lịch sử. Kết quả này chỉ có trong phiên đang mở.';
  }
}

function readAssessments() {
  const records = [...unsavedRecords.values()];
  try {
    const storage = window.localStorage;
    for (let index = 0; index < storage.length; index++) {
      const key = storage.key(index);
      if (!key?.startsWith(recordPrefix)) continue;
      try {
        const row = JSON.parse(storage.getItem(key));
        if (row && Object.hasOwn(K.roles, row.role) && Number.isFinite(row.score) && Number.isFinite(Date.parse(row.date))) records.push(row);
      } catch { /* Một mục lỗi không ảnh hưởng các mục còn lại. */ }
    }
  } catch {
    $('historyNotice').textContent = 'Trình duyệt đang giới hạn quyền truy cập lịch sử đã lưu.';
  }
  return records.sort((a, b) => b.date.localeCompare(a.date));
}

function historyTable(records, filtered = false) {
  if (!records.length) {
    const message = filtered ? 'Chưa có lượt đánh giá cho vị trí này.' : 'Kết quả sẽ xuất hiện sau khi bạn phân tích hồ sơ đầu tiên.';
    return '<div class="history-empty"><span aria-hidden="true">◷</span><div><strong>Chưa có kết quả đánh giá</strong><p>' + message + '</p></div></div>';
  }
  const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
  const rows = records.map(row => `<tr><th scope="row">${esc(row.name)}${row.sample ? '<small>Hồ sơ mẫu</small>' : ''}</th><td>${esc(row.title)}</td><td><b class="score-pill">${esc(row.score)}/100</b></td><td>${esc(dateFormat.format(new Date(row.date)))}</td></tr>`);
  return '<div class="table-scroll"><table class="history-table"><thead><tr><th>Ứng viên</th><th>Vị trí tuyển</th><th>Điểm</th><th>Thời gian</th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
}

function refreshHistory() {
  const records = readAssessments();
  const role = $('historyRole').value;
  $('historyTotal').textContent = records.length;
  $('recentRecords').innerHTML = historyTable(records.slice(0, 4));
  $('historyRecords').innerHTML = historyTable(records.filter(row => !role || row.role === role), Boolean(role));
}

const bankPrefix = 'talentlens.bank.v1.';
let bankEdit = null;

function readBank(role) {
  const defaults = K.roles[role].questions.map((text, i) => ({id: `q${i + 1}`, text}));
  const initial = {items: defaults, picks: ['q1','q2','q3'], version: 0};
  try {
    const saved = window.localStorage?.getItem(bankPrefix + role);
    return saved ? JSON.parse(saved) : initial;
  } catch {
    return initial;
  }
}

function pickedQuestions(bank) {
  return bank.picks.map(id => bank.items.find(item => item.id === id).text);
}

function updateQuestionCount() {
  $('questionTotal').textContent = Object.keys(K.roles).reduce((total, role) => total + readBank(role).items.length, 0);
}

function renderBank() {
  const bank = readBank($('bankRole').value);
  const picks = pickedQuestions(bank).map((text,i) =>
    `<li><div><small>${questionKinds[i]}</small>${esc(text)}</div></li>`).join('');
  const rows = bank.items.map(item => {
    const slot = bank.picks.indexOf(item.id);
    return `<li><div>${slot >= 0 ? `<small>Đang chọn · ${questionKinds[slot]}</small>` : ''}${esc(item.text)}</div>
      <div class="bank-actions"><button type="button" data-action="edit" data-id="${esc(item.id)}">Sửa</button>
      <button type="button" data-action="delete" data-id="${esc(item.id)}" ${bank.items.length <= 3 ? 'disabled title="Thêm một câu thay thế trước khi xóa"' : ''}>Xóa</button></div></li>`;
  }).join('');
  $('questionBank').innerHTML = `<div class="bank-selected"><div class="section-line"><h2>Bộ phỏng vấn đang dùng</h2><button type="button" data-action="select" class="outline-button">Chọn 3 câu</button></div><ol class="bank-list">${picks}</ol></div>
    <div class="section-line bank-library"><h2>Danh sách câu hỏi (${bank.items.length})</h2><button type="button" data-action="add" class="bank-primary">+ Thêm câu hỏi</button></div>
    ${bank.items.length === 3 ? '<p>Thêm một câu thay thế để có thể xóa câu trong bộ ba hiện tại.</p>' : ''}<ul class="bank-list bank-rows">${rows}</ul>`;
}

function bankOptions(items, selected) {
  return items.map(item => `<option value="${esc(item.id)}"${item.id === selected ? ' selected' : ''}>${esc(item.text)}</option>`).join('');
}

function openBankEditor(action, id) {
  const role = $('bankRole').value;
  const bank = readBank(role);
  const item = bank.items.find(row => row.id === id);
  if ((action === 'edit' || action === 'delete') && !item) {
    renderBank();
    $('bankStatus').textContent = 'Câu hỏi này vừa được xóa ở tab khác.';
    return;
  }
  bankEdit = {role, action, id, version: bank.version};
  const title = {add:'Thêm câu hỏi',edit:'Sửa câu hỏi',delete:'Xóa câu hỏi',select:'Chọn 3 câu phỏng vấn'};
  $('bankDialogTitle').textContent = title[action];
  $('bankDialogHelp').textContent = K.roles[role].label;
  $('bankStatus').textContent = '';
  $('bankError').textContent = '';
  $('saveBank').textContent = action === 'delete' ? 'Xóa câu hỏi' : 'Lưu';
  let fields;
  if (action === 'select') {
    $('bankDialogHelp').textContent += ' · Chọn một câu khác nhau cho mỗi tiêu chí chấm. Bộ mới áp dụng khi xác nhận hồ sơ.';
    fields = questionKinds.map((kind,i) => `<label>${i + 1}. ${kind}<select id="pick${i}">${bankOptions(bank.items,bank.picks[i])}</select></label>`).join('');
  } else if (action === 'delete') {
    fields = `<p class="delete-preview">${esc(item.text)}</p>`;
    if (bank.picks.includes(id)) {
      fields += `<label>Câu thay thế cho phần ${questionKinds[bank.picks.indexOf(id)]}<select required id="replacement"><option value="">Chọn câu thay thế</option>${bankOptions(bank.items.filter(row => !bank.picks.includes(row.id)))}</select></label>`;
    }
  } else {
    fields = `<label>Nội dung câu hỏi<textarea id="bankText" rows="4" required maxlength="2000">${esc(item?.text || '')}</textarea></label>`;
  }
  $('bankDialogFields').innerHTML = fields;
  $('bankDialog').showModal();
}

function applyBankEdit(bank, edit) {
  const {action,id,text,picks,replacement} = edit;
  if (bank.version !== edit.version) throw Error('Ngân hàng vừa thay đổi ở tab khác. Hủy và mở lại để dùng phiên bản mới.');
  if (action === 'select') {
    bank.picks = picks;
  } else if (action === 'delete') {
    bank.items = bank.items.filter(row => row.id !== id);
    bank.picks = bank.picks.map(pick => pick === id ? replacement : pick);
  } else {
    const clean = text.trim();
    if (!clean || clean.length > 2000) throw Error('Nhập câu hỏi từ 1 đến 2.000 ký tự.');
    if (bank.items.some(row => row.id !== id && row.text.toLocaleLowerCase('vi') === clean.toLocaleLowerCase('vi'))) throw Error('Vị trí này đã có câu hỏi trùng nội dung.');
    if (action === 'add') bank.items.push({id: crypto.randomUUID(), text: clean});
    else bank.items.find(row => row.id === id).text = clean;
  }
  if (bank.picks.length !== 3 || new Set(bank.picks).size !== 3 || !bank.picks.every(pick => bank.items.some(row => row.id === pick))) {
    throw Error('Bộ phỏng vấn cần đúng 3 câu khác nhau. Hãy chọn lại câu hỏi.');
  }
  bank.version++;
  return bank;
}

async function saveBankEditor(event) {
  event.preventDefault();
  if ($('saveBank').disabled || !bankEdit) return;
  const edit = {...bankEdit};
  if (edit.action === 'select') edit.picks = questionKinds.map((_,i) => $('pick' + i).value);
  if (edit.action === 'add' || edit.action === 'edit') edit.text = $('bankText').value;
  if (edit.action === 'delete') edit.replacement = $('replacement')?.value;
  const key = bankPrefix + edit.role;
  const commit = () => {
    const bank = applyBankEdit(readBank(edit.role),edit);
    try { window.localStorage.setItem(key,JSON.stringify(bank)); }
    catch { throw Error('Chưa lưu được thay đổi. Kiểm tra quyền lưu trữ hoặc dung lượng của trình duyệt.'); }
  };
  $('saveBank').disabled = true;
  try {
    if (navigator.locks) await navigator.locks.request(key,commit);
    else commit();
    $('bankDialog').close();
    renderBank();
    updateQuestionCount();
    $('bankStatus').textContent = 'Đã lưu thay đổi cho ' + K.roles[edit.role].label + '.';
  } catch (error) {
    $('bankError').textContent = error.message;
  } finally {
    $('saveBank').disabled = false;
  }
}

function showDashboardPage() {
  const pages = [...document.querySelectorAll('[data-page]')];
  const active = pages.find(page => page.dataset.page === location.hash.slice(1)) || pages[0];
  for (const page of pages) page.hidden = page !== active;
  for (const link of document.querySelectorAll('.dash-nav nav a')) {
    if (link.hash.slice(1) === active.dataset.page) {
      link.setAttribute('aria-current', 'page');
      $('pageName').textContent = link.lastChild.textContent;
    } else {
      link.removeAttribute('aria-current');
    }
  }
  if (['tong-quan','lich-su'].includes(active.dataset.page)) refreshHistory();
  document.title = $('pageName').textContent + ' | TalentLens';
  window.scrollTo(0, 0);
}

document.addEventListener('DOMContentLoaded', () => {
  const roles = Object.values(K.roles);
  updateQuestionCount();
  $('roleTotal').textContent = roles.length;
  $('bankCaption').textContent = 'Câu hỏi cho ' + roles.length + ' nhóm vị trí';
  $('bankRole').innerHTML = $('targetRole').innerHTML;
  $('historyRole').innerHTML = '<option value="">Tất cả vị trí</option>' + $('targetRole').innerHTML;
  $('bankRole').addEventListener('change', () => { $('bankStatus').textContent = ''; renderBank(); });
  $('questionBank').addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (button) openBankEditor(button.dataset.action, button.dataset.id);
  });
  $('cancelBank').addEventListener('click', () => $('bankDialog').close());
  $('bankForm').addEventListener('submit', saveBankEditor);
  $('historyRole').addEventListener('change', refreshHistory);
  window.addEventListener('hashchange', showDashboardPage);
  window.addEventListener('storage', event => {
    if (!event.key || event.key === jobPrefix + selectedRole()) {
      if (!jobDraft) reloadAppliedJob();
      else {
        $('reloadJob').classList.remove('hidden');
        $('jobStatus').textContent = 'Yêu cầu đã lưu vừa thay đổi ở tab khác. Nạp lại để xem bản mới.';
      }
    }
    if (!event.key || event.key.startsWith(recordPrefix)) refreshHistory();
    if (!event.key || event.key.startsWith(bankPrefix)) { updateQuestionCount(); renderBank(); }
  });
  renderBank();
  showDashboardPage();
});
