const {test}=require('node:test');
const assert=require('node:assert/strict');
const E=require('../expert-engine');
const K=require('../knowledge');
const answers=[
 'Tôi kiểm tra log API theo mã yêu cầu. Nếu bản mới gây lỗi, tôi quay lại phiên bản ổn định. Sau khi sửa, tôi chạy lại ca lỗi và theo dõi tỷ lệ lỗi.',
 'Tôi nhận trách nhiệm về lỗi của tôi và thông báo ngay với người phụ trách. Tôi lập kế hoạch khắc phục, cập nhật tiến độ, theo dõi kết quả và thêm checklist để phòng ngừa.',
 'Tôi lắng nghe quan điểm của đồng nghiệp và trao đổi tôn trọng. Chúng tôi dùng dữ liệu, so sánh bằng chứng, phối hợp phân công và thống nhất giải pháp chung để thực hiện.'
];
const cv='Họ tên: Nguyễn Văn A\nSoftware Developer\n3 years of experience\nJavaScript React Node.js SQL Git Docker\nGiảm 30% thời gian xử lý API.\nEmail: a@example.com\n0901234567';
test('Chuẩn hóa thang điểm: 0, điểm giữa và điểm tối đa',()=>{
 assert.equal(E.weightedScore(0,0,0),0);assert.equal(E.weightedScore(100,100,100),100);
 assert.equal(E.weightedScore(80,75,50),72);
 const report=E.evaluate(cv,'developer',answers);
 assert.equal(report.total,100);assert.equal(report.cv,100);assert.equal(report.responsibility.score,100);
 assert.ok(report.total>=75);assert.equal(E.evaluate(cv,'developer',['','','']).responsibility.score,0);
});
test('JavaScript/GitHub/capital không được tính là Java/Git/API',()=>{
 assert.deepEqual(E.matches('JavaScript GitHub capital',['java','git','api']),[]);
 assert.deepEqual(E.matches('C++ C# Node.js',['c++','c#','node.js']),['c++','c#','node.js']);
});
test('Tiếng Việt có dấu, không dấu và phủ định đơn giản',()=>{
 assert.equal(E.normalize('ĐÀM PHÁN'),'dam phan');
 assert.equal(E.detectRole('Tiep vien hang khong. First aid và cabin safety.').id,'aviation');
 assert.deepEqual(E.matches('Tôi chưa biết Python. Tôi không có kinh nghiệm Java. Not using SQL.',['python','java','sql']),[]);
});
test('Không ép nghề mặc định; trả lại trạng thái mơ hồ khi ngang điểm',()=>{
 assert.equal(E.detectRole('Một hồ sơ chưa có thông tin nghề nghiệp.').status,'unknown');
 assert.equal(E.detectRole('Software Developer. Data Analyst.').status,'ambiguous');
});
for(const [id,r] of Object.entries(K.roles)){
 test('Nhận diện chức danh và ngân hàng riêng: '+r.label,()=>{
   assert.equal(E.detectRole(r.titles[0]).id,id);
   assert.equal(r.questions.length,3);assert.equal(new Set(r.questions).size,3);
   assert.equal(E.matchTarget(r.titles[0],id).status,'supported');
 });
}
test('Tiếp viên được đối chiếu với vị trí tuyển, không bị đổi thành chăm sóc khách hàng',()=>{
 const text='Cabin Crew\nCabin safety, first aid, inflight service\n2 years of experience';
 assert.equal(E.detectRole(text).id,'aviation');assert.equal(E.matchTarget(text,'aviation').status,'supported');
 assert.equal(E.matchTarget(text,'developer').status,'mismatch');
 assert.equal(E.evaluate(text,'developer',answers).verdict,'Cần HR rà soát nghề/vị trí');
});
test('Họ tên chỉ từ nhãn; kinh nghiệm không suy từ tuổi/ngày tháng',()=>{
 assert.equal(E.extractProfile('Born 1998\n27 years old').experience,null);
 assert.equal(E.extractProfile('Kinh nghiệm: 2 năm').experience,2);
 assert.equal(E.extractProfile('Trần A Software Engineer').name,null);
 assert.equal(E.extractProfile(cv).name,'Nguyễn Văn A');assert.equal(E.extractProfile(cv).phone,'0901234567');
});
test('Thành tựu cần số liệu đi với hành động; từ khóa ngắn không đủ điểm cao',()=>{
 assert.equal(E.extractProfile('10 năm kinh nghiệm\n30%\nSố điện thoại: 0901234567').achievements.length,0);
 assert.equal(E.extractProfile(cv).achievements.length,1);
 assert.ok(E.scoreAnswer('trách nhiệm thông báo khắc phục checklist','responsibility').score<=25);
 assert.equal(E.scoreAnswer('Tôi không nhận trách nhiệm. Tôi không thông báo.','responsibility').score,0);
});
test('Báo cáo có mã luật và nguyên văn bằng chứng',()=>{
 const x=E.evaluate(cv,'developer',answers);
 assert.ok(x.rules.some(r=>r.id==='FIT-01'));assert.ok(x.rules.find(r=>r.id==='R-01').evidence.includes('Tôi nhận trách nhiệm'));
 assert.ok(x.rules.find(r=>r.id==='CV-03').evidence.includes('Giảm 30%'));
});

test('Câu API trích bằng chứng và chỉ hỏi thêm cho các tiêu chí còn thiếu',()=>{
  const answer='Em xem log theo mã yêu cầu để tìm những lần API bị lỗi.';
  const report=E.evaluate(cv,'developer',[answer,'','']);
  const [scope,repair,verify]=report.technical.rows;
  assert.equal(scope.id,'API-01');assert.equal(scope.evidence,answer);assert.equal(scope.followUp,null);
  for (const row of [repair,verify]) {
    assert.equal(row.passed,false);assert.equal(row.evidence,null);assert.ok(row.followUp.endsWith('?'));
  }
  const vague='Em phân tích dữ liệu, đề xuất phương án, rồi theo dõi kết quả theo mức độ ưu tiên.';
  assert.equal(E.evaluate(cv,'developer',[vague,'','']).technical.score,0);
  assert.equal(E.evaluate(cv,'developer',['Em không xem log và chưa chạy lại ca lỗi.','','']).technical.score,0);
  assert.ok(!E.evaluate(cv,'data',[answer,'','']).technical.rows.some(row=>row.id.startsWith('API-')));
});
