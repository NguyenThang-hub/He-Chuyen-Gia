/* Dữ liệu giả lập có kỳ vọng độc lập với bộ suy luận; không phải CV thật. */
(function(root){
  const bases={
    developer:['Software Developer','JavaScript','SQL','Docker','AWS Certified','Xây dựng API giúp giảm 30% thời gian xử lý.','Tôi kiểm tra log API theo mã yêu cầu và đối chiếu thời điểm triển khai. Nếu bản mới gây lỗi, tôi quay lại phiên bản ổn định. Khi sửa xong tôi chạy lại ca lỗi và theo dõi tỷ lệ lỗi.'],
    data:['Data Analyst','SQL','Power BI','Python','PL-300','Phân tích dữ liệu giúp giảm 20% thời gian làm báo cáo.','Tôi kiểm tra dữ liệu SQL và Power BI để xác định nguồn chênh lệch doanh thu. Tôi ưu tiên đối soát định nghĩa KPI, đề xuất kiểm thử lại phép JOIN và theo dõi kết quả.'],
    marketing:['Marketing Specialist','SEO','Google Ads','GA4','Marketing Certificate','Tối ưu chiến dịch giúp tăng 20% chuyển đổi.','Tôi kiểm tra dữ liệu Google Ads và GA4 để xác định điểm rơi trong phễu. Tôi ưu tiên xử lý tracking, đề xuất thử nghiệm landing page rồi so sánh kết quả chuyển đổi.'],
    sales:['Sales Executive','CRM','Đàm phán','B2B','Sales Training','Cải thiện quy trình giúp tăng 15% doanh số.','Tôi xác định nhu cầu và kiểm tra dữ liệu CRM trước khi đàm phán. Tôi ưu tiên giá trị khách hàng, đề xuất phương án phù hợp rồi theo dõi kết quả và bước tiếp theo.'],
    hr:['HR Specialist','Tuyển dụng','Onboarding','HRIS','HR Certificate','Tối ưu tuyển dụng giúp giảm 20% thời gian xử lý hồ sơ.','Tôi kiểm tra dữ liệu tuyển dụng và onboarding để xác định nguyên nhân ứng viên chưa đạt. Tôi ưu tiên thống nhất tiêu chí, đề xuất điều chỉnh JD rồi theo dõi kết quả qua từng vòng.'],
    design:['UI/UX Designer','Figma','Prototype','User Research','UX Certificate','Thiết kế biểu mẫu giúp tăng 25% tỷ lệ hoàn thành.','Tôi kiểm tra dữ liệu user research và prototype Figma để xác định nguyên nhân bỏ dở. Tôi ưu tiên lỗi ảnh hưởng lớn, đề xuất kiểm thử usability rồi so sánh kết quả hoàn thành biểu mẫu.'],
    product:['Product Manager','Roadmap','Backlog','PRD','PSPO','Điều chỉnh sản phẩm giúp tăng 15% người dùng.','Tôi kiểm tra dữ liệu backlog và roadmap để xác định tác động từng yêu cầu. Tôi ưu tiên theo rủi ro và chi phí, đề xuất phương án phạm vi nhỏ rồi theo dõi kết quả KPI.'],
    finance:['Accountant','Hạch toán','Đối soát','MISA','Accounting Certificate','Điều chỉnh quy trình giúp giảm 20% thời gian khóa sổ.','Tôi kiểm tra dữ liệu hạch toán và đối soát sao kê để xác định chênh lệch. Tôi ưu tiên chứng từ có ảnh hưởng lớn, đề xuất phương án điều chỉnh rồi theo dõi kết quả cân bằng số dư.'],
    logistics:['Logistics Specialist','Incoterms','Tồn kho','Hải quan','Logistics Certificate','Điều chỉnh vận tải giúp giảm 10% chi phí.','Tôi kiểm tra dữ liệu tồn kho và Incoterms để xác định nguyên nhân giao chậm. Tôi ưu tiên lô hàng rủi ro cao, đề xuất phương án vận tải và theo dõi kết quả giao hàng.'],
    service:['Customer Service','Ticket','SLA','CSAT','Service Certificate','Xử lý khiếu nại giúp tăng 20% mức hài lòng.','Tôi kiểm tra dữ liệu ticket và SLA để xác định lỗi tái diễn. Tôi ưu tiên yêu cầu có ảnh hưởng lớn, đề xuất xử lý cùng kỹ thuật rồi theo dõi kết quả với khách hàng.'],
    aviation:['Cabin Crew','Cabin safety','First aid','Inflight service','Cabin Crew Training','Phục vụ trên chuyến bay giúp tăng 15% mức hài lòng.','Tôi kiểm tra tình huống theo cabin safety để xác định rủi ro an toàn. Tôi ưu tiên hướng dẫn hành khách theo quy trình hãng, đề xuất phối hợp người phụ trách và theo dõi kết quả tuân thủ.']
  };
  const scenarios={
    good:{label:'Đáp ứng đầy đủ yêu cầu',note:'Các tiêu chí chính và ưu tiên đều có bằng chứng.'},
    missingSkill:{label:'Thiếu một kỹ năng bắt buộc',note:'Kỹ năng bắt buộc thứ hai chưa có bằng chứng; cần HR xác minh.'},
    lowExperience:{label:'Kinh nghiệm thấp hơn yêu cầu',note:'Hồ sơ tự khai 1 năm trong khi yêu cầu tối thiểu 2 năm.'},
    unknownExperience:{label:'Chưa khai kinh nghiệm',note:'Không được biến ô trống thành 0 năm; trạng thái cần xác minh.'},
    wrongRole:{label:'Hồ sơ trái ngành',note:'Chức danh và kỹ năng thuộc nghề khác; không tự động từ chối.'},
    negatedSkill:{label:'Phủ định kỹ năng bắt buộc',note:'Cụm “chưa biết” trước kỹ năng không được tính là đã có kỹ năng.'}
  };
  function makeExample(role,scenario){
    if(!bases[role]||!scenarios[scenario])throw Error('Ví dụ không hợp lệ');
    const b=bases[role],job={title:'Đợt tuyển mẫu — '+b[0],minExperience:2,must:[b[1],b[2]].join('\n'),preferred:b[3],certificates:b[4]};
    const profile={name:'Ứng viên minh họa',role:b[0],experience:'3',skills:[b[1],b[2],b[3]].join(', '),certificates:b[4],achievements:b[5],contact:'ungvien.mau@example.com'};
    const checks=[{key:'role',label:'Nghề nhận diện',expected:role},{key:'fit',label:'Đối chiếu nghề',expected:'supported'},{key:'JOB-M1',label:'Kỹ năng bắt buộc 1',expected:'met'},{key:'JOB-M2',label:'Kỹ năng bắt buộc 2',expected:'met'},{key:'JOB-EXP',label:'Kinh nghiệm',expected:'met'},{key:'JOB-C1',label:'Chứng chỉ được đề cập',expected:'met'},{key:'JOB-P1',label:'Kỹ năng ưu tiên',expected:'met'},{key:'review',label:'Cần HR rà soát',expected:false}];
    const set=(key,value)=>checks.find(c=>c.key===key).expected=value;
    if(scenario==='missingSkill'||scenario==='negatedSkill'){
      profile.skills=scenario==='missingSkill'?[b[1],b[3]].join(', '):`${b[1]}, ${b[3]}. Tôi chưa biết ${b[2]}.`;
      set('JOB-M2','unknown');set('review',true);
    }
    if(scenario==='lowExperience'){profile.experience='1';set('JOB-EXP','below');set('review',true)}
    if(scenario==='unknownExperience'){profile.experience='';set('JOB-EXP','unknown');set('review',true)}
    if(scenario==='wrongRole'){
      const other=role==='aviation'?'developer':'aviation',o=bases[other];
      Object.assign(profile,{role:o[0],skills:[o[1],o[2],o[3]].join(', '),certificates:o[4],achievements:o[5]});
      set('role',other);set('fit','mismatch');['JOB-M1','JOB-M2','JOB-C1','JOB-P1'].forEach(k=>set(k,'unknown'));set('review',true);
    }
    const answers=[b[6],'Tôi nhận trách nhiệm về sai sót của tôi và thông báo ngay với người phụ trách. Tôi lập kế hoạch khắc phục, cập nhật tiến độ, theo dõi kết quả và thêm checklist để phòng ngừa tái diễn.','Tôi lắng nghe quan điểm của đồng nghiệp và trao đổi tôn trọng. Chúng tôi so sánh dữ liệu, kiểm chứng bằng chứng rồi phối hợp phân công và thống nhất giải pháp chung để thực hiện.'];
    return{role,scenario,label:scenarios[scenario].label,note:scenarios[scenario].note,job,profile,checks,answers};
  }
  const api={scenarios,makeExample};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TalentExamples=api;
})(typeof globalThis!=='undefined'?globalThis:this);
