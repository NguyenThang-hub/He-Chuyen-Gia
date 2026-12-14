// Kiểm thử điều phối UI trong DOM giả lập, không thay thế kiểm thử trình duyệt/OCR thật.
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const K=require('../knowledge'),E=require('../expert-engine');
const X=require('../examples');
function setup(){
 const ids=[...fs.readFileSync('index.html','utf8').matchAll(/id="([^"]+)"/g)].map(m=>m[1]);
 const elements=Object.fromEntries(ids.map(id=>[id,{value:id==='targetRole'?'developer':'',disabled:false,checked:false,required:false,textContent:'',innerHTML:'',attributes:{},setAttribute(key,value){this.attributes[key]=value},style:{setProperty(){}},handlers:{},classList:{values:new Set(),add(x){this.values.add(x)},remove(x){this.values.delete(x)},toggle(x,yes){yes?this.values.add(x):this.values.delete(x)}},addEventListener(event,fn){this.handlers[event]=fn},scrollIntoView(){}}]));
 const context=vm.createContext({crypto:require('node:crypto'),window:{TalentKnowledge:K,TalentExpert:E,TalentExamples:X,print(){}},document:{addEventListener(){},getElementById(id){assert.ok(elements[id],'ID tồn tại: '+id);return elements[id]},querySelector(){return{style:{setProperty(){}}}}},console});
 vm.runInContext(fs.readFileSync('app.js','utf8'),context);
 return{el:elements,run:code=>vm.runInContext(code,context),event:(id,name)=>elements[id].handlers[name]({preventDefault(){}})};
}
test('Mẫu phải xác nhận trước, bộ câu hỏi cố định và gửi ra báo cáo',()=>{
 const s=setup();s.event('sampleBtn','click');assert.equal(s.el.q1.disabled,true);
 s.event('applyOcr','click');assert.equal(s.el.q1.disabled,false);assert.match(s.el.q1Label.textContent,/API trả lỗi/);
 assert.ok(!s.el.rotateQuestions);
 ['q1','q2','q3'].forEach(id=>s.el[id].value='Tôi trình bày một ví dụ công việc cụ thể có kiểm tra và theo dõi kết quả.');
 s.event('assessmentForm','submit');assert.ok(!s.el.resultPanel.classList.values.has('hidden'));assert.match(s.el.scoreFormula.textContent,/50%/);
});
test('Sai nghề cần HR xác nhận, không khóa vĩnh viễn luồng',()=>{
 const s=setup();s.event('sampleBtn','click');s.el.ocrText.value='Cabin Crew\nFirst aid và cabin safety\n2 years of experience';s.event('applyOcr','click');
 assert.equal(s.el.q1.disabled,true);assert.ok(!s.el.manualReview.classList.values.has('hidden'));
 s.el.allowReview.checked=true;s.event('allowReview','change');assert.equal(s.el.q1.disabled,false);
 s.el.allowReview.checked=false;s.event('allowReview','change');assert.equal(s.el.q1.disabled,true);
});
test('Sửa bản chép, đổi nghề và tải mới không giữ điểm/câu trả lời cũ',()=>{
 const s=setup();s.event('sampleBtn','click');s.event('applyOcr','click');
 s.el.q1.value='Cũ';s.el.targetRole.value='aviation';s.event('targetRole','change');assert.equal(s.el.q1.value,'');assert.match(s.el.q1Label.textContent,/hành khách/);
 s.event('ocrText','input');assert.equal(s.el.q1.disabled,true);
 s.run('resetForUpload()');assert.equal(s.el.analyzeBtn.disabled,true);assert.equal(s.el.q1.value,'');
});
test('PDF văn bản không hiển thị độ chính xác giả 100%',()=>{
 const s=setup();s.run("showTranscript('Một nội dung CV có đủ chữ để xác nhận.',{name:'cv.pdf',source:'PDF 2 trang',confidence:null},scanId)");
 assert.equal(s.el.ocrQuality.textContent,'Văn bản có sẵn');assert.match(s.el.ocrMeta.textContent,/không có chỉ số/);
});
test('Giới hạn tệp và lỗi định dạng làm sạch dữ liệu cũ',async()=>{
 const s=setup();s.event('sampleBtn','click');s.event('applyOcr','click');
 await s.run("upload({name:'large.pdf',type:'application/pdf',size:6000000})");
 assert.match(s.el.scanStatus.textContent,/vượt 5 MB/);assert.equal(s.el.analyzeBtn.disabled,true);
});
test('PDF hỗn hợp đọc đủ từng trang; trang scan mới dùng OCR',async()=>{
 const s=setup();s.run(`
  window.pdfjsLib={GlobalWorkerOptions:{},getDocument(){return{promise:Promise.resolve({numPages:2,getPage:async(n)=>({getTextContent:async()=>({items:n===1?[{str:'Software Developer with JavaScript React SQL and three years of experience.',hasEOL:true}]:[]}),getViewport:()=>({width:600,height:800}),render:()=>({promise:Promise.resolve()})}),destroy:async()=>{}})}}};
  globalThis.pdfjsLib=window.pdfjsLib;
  document.createElement=()=>({width:0,height:0,getContext:()=>({fillRect(){},drawImage(){}})});
  recognize=async()=>({text:'Trang hai có sơ cứu và cabin safety.',confidence:70});
 `);
 const result=await s.run("readPdf({arrayBuffer:async()=>new ArrayBuffer(0)},scanId)");
 assert.match(result.text,/Software Developer/);assert.match(result.text,/Trang hai/);assert.match(result.note,/2 trang; 1 trang cần OCR/);assert.equal(result.confidence,70);
});
test('HR nhập tay đối chiếu cùng bộ yêu cầu, không cần tải tệp hay OCR',()=>{
 const s=setup();s.event('manualMode','click');
 s.el.manualName.value='Nguyễn B';s.el.manualExperience.value='3';s.el.manualRole.value='Software Developer';s.el.manualSkills.value='React, SQL, Git';
 s.el.jobMust.value='React';s.el.jobPreferred.value='Docker';s.event('jobMust','input');s.event('applyJob','click');
 s.event('applyManual','click');assert.equal(s.el.q1.disabled,false);assert.match(s.el.criteriaBody.innerHTML,/React/);assert.match(s.el.criteriaBody.innerHTML,/Cần xác minh/);assert.match(s.el.emptyState.innerHTML,/HR nhập thông tin thủ công/);
 ['q1','q2','q3'].forEach(id=>s.el[id].value='Tôi làm rõ dữ liệu và trao đổi với đồng nghiệp về cách xử lý.');s.event('assessmentForm','submit');assert.match(s.el.rulesList.innerHTML,/JOB-M1/);assert.match(s.el.resultRole.textContent,/bản 2/);
});
test('Thiếu kỹ năng bắt buộc phải rà soát; sửa yêu cầu làm mất hiệu lực câu trả lời',()=>{
 const s=setup();s.event('sampleBtn','click');s.event('applyOcr','click');s.el.q1.value='Một câu trả lời trước đó';
 s.el.jobMust.value='Kubernetes';s.event('jobMust','input');assert.equal(s.el.analyzeBtn.disabled,true);
 s.event('applyJob','click');assert.equal(s.el.q1.value,'');assert.equal(s.el.q1.disabled,true);assert.match(s.el.fitReviewReason.textContent,/Kubernetes/);
 s.el.allowReview.checked=true;s.event('allowReview','change');assert.equal(s.el.q1.disabled,false);
});
test('Yêu cầu áp dụng được giữ riêng theo nghề trong phiên làm việc',()=>{
 const s=setup();s.el.jobMust.value='React';s.event('jobMust','input');s.event('applyJob','click');
 s.el.targetRole.value='aviation';s.event('targetRole','change');assert.equal(s.el.jobMust.value,'');
 s.el.targetRole.value='developer';s.event('targetRole','change');assert.equal(s.el.jobMust.value,'React');
});
test('Sửa hồ sơ nhập tay và đổi chế độ không giữ báo cáo cũ',()=>{
 const s=setup();s.event('manualMode','click');s.el.manualName.value='A';s.el.manualSkills.value='React SQL';s.el.manualExperience.value='3';s.event('applyManual','click');assert.equal(s.el.q1.disabled,false);
 s.event('manualSkills','input');assert.equal(s.el.analyzeBtn.disabled,true);assert.ok(s.el.jobComparison.classList.values.has('hidden'));
 s.event('fileMode','click');assert.equal(s.el.manualSkills.disabled,true);assert.equal(s.el.cvFile.disabled,false);
});
test('Nạp mẫu vào các ô thật, đối chiếu 8 kỳ vọng và chấm điểm từ luật',()=>{
 const s=setup();s.event('manualMode','click');s.event('loadManualExample','click');
 assert.equal(s.el.manualRole.value,'Software Developer');assert.equal(s.el.jobMust.value,'JavaScript\nSQL');
 assert.equal(s.el.q1.disabled,true);s.event('applyManual','click');assert.match(s.el.exampleStatus.textContent,/8\/8/);
 s.event('fillExampleAnswers','click');s.event('assessmentForm','submit');
 assert.equal(s.el.totalScore.textContent,100);assert.match(s.el.exampleScore.textContent,/Điểm thực tế: 100\/100/);
});
test('Sửa kinh nghiệm mẫu báo đang chờ, sau đối chiếu hiển thị khác kỳ vọng',()=>{
 const s=setup();s.event('manualMode','click');s.event('loadManualExample','click');s.event('applyManual','click');
 s.el.manualExperience.value='1';s.event('manualExperience','input');assert.match(s.el.exampleChecksBody.innerHTML,/Chưa đối chiếu lại/);
 s.event('applyManual','click');assert.match(s.el.exampleStatus.textContent,/Dữ liệu đã chỉnh/);assert.match(s.el.exampleChecksBody.innerHTML,/Thấp hơn ngưỡng/);assert.equal(s.el.q1.disabled,true);
 s.el.allowReview.checked=true;s.event('allowReview','change');s.event('fillExampleAnswers','click');s.event('assessmentForm','submit');assert.ok(s.el.totalScore.textContent<100);
});
test('Mẫu thiếu kỹ năng không tự duyệt HR; nạp mẫu khôi phục dữ liệu gốc',()=>{
 const s=setup();s.event('manualMode','click');s.el.exampleScenario.value='missingSkill';s.event('loadManualExample','click');s.event('applyManual','click');
 assert.match(s.el.exampleStatus.textContent,/8\/8/);assert.equal(s.el.fillExampleAnswers.disabled,true);assert.equal(s.el.allowReview.checked,false);
 s.el.manualExperience.value='0';s.event('manualExperience','input');s.event('loadManualExample','click');assert.equal(s.el.manualExperience.value,'3');
});
test('Đổi yêu cầu làm kỳ vọng chờ cập nhật và tải tệp rời chế độ mẫu',()=>{
 const s=setup();s.event('manualMode','click');s.event('loadManualExample','click');s.event('applyManual','click');
 s.el.jobExperience.value='5';s.event('jobExperience','input');assert.match(s.el.exampleChecksBody.innerHTML,/Chưa đối chiếu lại/);
 s.event('applyJob','click');assert.match(s.el.exampleStatus.textContent,/Dữ liệu đã chỉnh/);
 s.event('fileMode','click');assert.ok(s.el.exampleCheck.classList.values.has('hidden'));assert.ok(s.el.fillExampleAnswers.classList.values.has('hidden'));
});

test('Lịch sử ghi một mục sau khi phân tích và đọc lại được ở phiên mới', () => {
  const storage = new Map();
  const localStorage = {
    get length() { return storage.size },
    key(index) { return [...storage.keys()][index] },
    getItem(key) { return storage.get(key) },
    setItem(key, value) { storage.set(key, value) }
  };
  const session = setup();
  session.run('window').localStorage = localStorage;
  session.event('sampleBtn', 'click');
  session.event('applyOcr', 'click');
  assert.equal(storage.size, 0);
  for (const id of ['q1', 'q2', 'q3']) session.el[id].value = 'Trả lời để kiểm tra báo cáo.';
  session.event('assessmentForm', 'submit');
  const nextSession = setup();
  nextSession.run('window').localStorage = localStorage;
  const rows = nextSession.run('readAssessments()');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].role, 'developer');
  assert.equal(rows[0].sample, true);
  assert.equal(rows[0].score, session.el.totalScore.textContent);
  assert.equal(rows[0].name, session.el.resultName.textContent);
  assert.ok(!JSON.stringify(rows).includes('minh.anh@example.com'));
});

test('Tra cứu câu hỏi theo nghề giữ nguyên vị trí HR đang đánh giá', () => {
  const session = setup();
  session.el.bankRole.value = 'aviation';
  session.run('renderBank()');
  const html = session.el.questionBank.innerHTML;
  for (const question of K.roles.aviation.questions) assert.ok(html.includes(question));
  assert.match(html, /Bộ phỏng vấn đang dùng/);
  assert.equal(session.el.targetRole.value, 'developer');
});
function useBankStorage(session, entries = new Map()) {
  session.run('window').localStorage = {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value)
  };
  return entries;
}

test('HR quản lý câu hỏi riêng cho từng nghề và giữ đúng ba câu khi xóa', () => {
  const s = setup(), entries = useBankStorage(s);
  function save(edit) {
    s.run('window').change = edit;
    return s.run(`(() => {
      const bank = readBank('developer');
      applyBankEdit(bank, {version: bank.version, ...window.change});
      window.localStorage.setItem(bankPrefix + 'developer', JSON.stringify(bank));
      return bank;
    })()`);
  }
  const text = 'Bạn kiểm tra API trước khi bàn giao như thế nào?';
  let bank = save({action:'add', text});
  const added = bank.items.at(-1).id;
  save({action:'edit', id:added, text:text + ' Cho ví dụ.'});
  bank = save({action:'select', picks:[added,'q2','q3']});
  assert.throws(() => save({action:'select', picks:[added,added,'q3']}), /3 câu khác nhau/);
  assert.throws(() => save({action:'delete', id:added}), /3 câu khác nhau/);
  assert.throws(() => save({action:'edit', id:added, text:'   '}), /Nhập câu hỏi/);
  assert.throws(() => save({action:'edit', id:added, text, version:0}), /tab khác/);
  const fresh = setup(); useBankStorage(fresh,entries);
  assert.equal(fresh.run("pickedQuestions(readBank('developer'))[0]"), text + ' Cho ví dụ.');
  assert.equal(fresh.run("pickedQuestions(readBank('aviation'))[0]"), K.roles.aviation.questions[0]);
  bank = save({action:'delete', id:added, replacement:'q4'});
  assert.ok(!bank.items.some(item => item.id === added));
  assert.equal(bank.picks[0], 'q4');
  bank = save({action:'delete', id:'q10'});
  assert.equal(bank.items.length, 9);
});

test('Bộ đã chọn được chốt khi xác nhận hồ sơ, kể cả khi quay lại rà soát', () => {
  const s = setup();
  useBankStorage(s);
  s.run("const roleBank = readBank('developer'); roleBank.picks = ['q4','q2','q3']; window.localStorage.setItem(bankPrefix + 'developer', JSON.stringify(roleBank));");
  s.event('sampleBtn','click'); s.event('applyOcr','click');
  assert.ok(s.el.q1Label.textContent.includes(K.roles.developer.questions[3]));
  s.el.q1.value = 'Câu trả lời đang nhập';
  s.run("roleBank.picks[0] = 'q5'; window.localStorage.setItem(bankPrefix + 'developer', JSON.stringify(roleBank));");
  s.event('allowReview','change');
  assert.equal(s.el.q1.value, 'Câu trả lời đang nhập');
  assert.ok(s.el.q1Label.textContent.includes(K.roles.developer.questions[3]));
  s.event('applyOcr','click');
  assert.equal(s.el.q1.value, '');
  assert.ok(s.el.q1Label.textContent.includes(K.roles.developer.questions[4]));
});
