const {test}=require('node:test'),assert=require('node:assert/strict'),E=require('../expert-engine');
test('Tiêu chí có lựa chọn tương đương, bỏ trùng và không khớp từ con',()=>{
 const job=E.normalizeJob({must:'React | Vue\nSQL\nSQL',preferred:'Docker'});
 assert.equal(job.must.length,2);
 const result=E.compareRequirements('Kinh nghiệm: 3 năm\nVue và PostgreSQL',job);
 assert.equal(result.rows.find(r=>r.id==='JOB-M1').status,'met');
 assert.equal(result.rows.find(r=>r.id==='JOB-M2').status,'unknown');
});
test('Phân biệt thiếu thông tin với số năm chưa đủ, hỗ trợ số thập phân',()=>{
 assert.equal(E.compareRequirements('React',{minExperience:2.5}).rows[0].status,'unknown');
 const result=E.compareRequirements('Kinh nghiệm: 1,5 năm',{minExperience:2.5});
 assert.equal(result.rows[0].status,'below');assert.equal(E.extractProfile('Kinh nghiệm: 1.5 năm').experience,1.5);
 assert.equal(E.compareRequirements('Kinh nghiệm: 3 năm',{minExperience:2.5}).rows[0].status,'met');
});
test('Không yêu cầu kinh nghiệm không phạt ứng viên chưa ghi số năm',()=>{
 const c=E.compareRequirements('React',{minExperience:0});assert.equal(c.rows[0].status,'met');assert.equal(c.needsReview,false);
});
test('Kỹ năng ưu tiên chưa thấy không ngăn hồ sơ đáp ứng tiêu chí chính',()=>{
 const c=E.compareRequirements('React\nKinh nghiệm: 3 năm',{must:'React',preferred:'Docker',minExperience:2});
 assert.equal(c.needsReview,false);assert.equal(c.rows.find(r=>r.kind==='preferred').status,'unknown');
});
test('Thiếu chứng chỉ ưu tiên rà soát dù điểm cao; mã luật có thể truy vết',()=>{
 const x=E.evaluate('Software Developer\nReact SQL Git Python\nKinh nghiệm: 3 năm\nGiảm 30% thời gian',['developer'][0],['','',''],{must:'React',certificates:'AWS Certified'});
 assert.equal(x.fit.status,'supported');assert.equal(x.verdict,'Cần xác minh tiêu chí tuyển dụng');assert.ok(x.rules.find(r=>r.id==='JOB-C1'));assert.ok(x.follow.some(s=>s.includes('AWS Certified')));
});
test('Đổi ngưỡng kinh nghiệm và kỹ năng thực sự đổi điểm',()=>{
 const cv='Software Developer\nReact SQL\nKinh nghiệm: 2 năm';
 const a=E.evaluate(cv,'developer',['','',''],{must:'React',minExperience:2});
 const b=E.evaluate(cv,'developer',['','',''],{must:'React, Kubernetes',minExperience:4});
 assert.ok(a.cv>b.cv);assert.ok(a.total>b.total);assert.equal(b.fit.comparison.needsReview,true);
});
test('Bắt buộc và ưu tiên chia 30/10 khi cấu hình cả hai',()=>{
 const x=E.evaluate('Software Developer\nReact\nKinh nghiệm: 2 năm','developer',['','',''],{must:'React',preferred:'Docker'});
 assert.match(x.rules.find(r=>r.id==='CV-01').label,/30\/40/);assert.equal(x.cv,50);
});
test('Thông tin nhập tay không tự lấy chức danh mục tiêu để gán nghề',()=>{
 const text=E.buildManualProfile({name:'A',skills:'Kỹ năng chưa có trong cơ sở tri thức',experience:''});
 assert.equal(E.extractProfile(text).experience,null);assert.equal(E.detectRole(text).status,'unknown');
 assert.equal(E.extractProfile(E.buildManualProfile({name:'A',skills:'SQL',experience:0})).experience,0);
});
test('Yêu cầu và hồ sơ sai dữ liệu bị từ chối rõ ràng',()=>{
 assert.throws(()=>E.normalizeJob({minExperience:-1}));assert.throws(()=>E.normalizeJob({must:'React',preferred:'react'}));
 assert.throws(()=>E.buildManualProfile({name:'',skills:'React'}));assert.throws(()=>E.buildManualProfile({name:'A',skills:'React',experience:'abc'}));
});
