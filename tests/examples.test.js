const {test}=require('node:test'),assert=require('node:assert/strict');
const K=require('../knowledge'),E=require('../expert-engine'),X=require('../examples');
for(const role of Object.keys(K.roles))for(const scenario of Object.keys(X.scenarios)){
 test(`Ca mẫu ${role}/${scenario}: so với kỳ vọng định nghĩa sẵn`,()=>{
   const ex=X.makeExample(role,scenario),text=E.buildManualProfile(ex.profile),f=E.matchTarget(text,role,ex.job);
   const actual={role:f.detected.id,fit:f.status,review:f.status!=='supported'||f.comparison.needsReview,...Object.fromEntries(f.comparison.rows.map(row=>[row.id,row.status]))};
   for(const check of ex.checks)assert.equal(actual[check.key],check.expected,check.key);
   const report=E.evaluate(text,role,ex.answers,ex.job);
   if(scenario==='good')assert.equal(report.total,100,'Đủ các tiêu chí với đúng câu trả lời mẫu');
   else assert.match(report.verdict,/rà soát|xác minh/,'Ưu tiên luật rà soát khi thiếu tiêu chí chính');
 });
}
