/* Tri thức minh họa phục vụ học phần; cần HR thẩm định trước khi vận hành. */
(function (root) {
  const define = (label, titles, groups, questions) => ({ label, titles, groups, questions });
  const roles = {
    developer: define('Lập trình viên', ['software developer','software engineer','lập trình viên','frontend developer','backend developer'], [
      ['javascript','typescript'],['python','java','c#','c++'],['react','vue','angular'],['node.js','nodejs','django','spring'],['sql','postgresql','mysql'],['git','docker','unit test','api']
    ], [
      'Một API trả lỗi ngắt quãng sau khi triển khai. Bạn dựa vào đâu để khoanh vùng lỗi, chọn cách xử lý và xác minh kết quả sau khi sửa?',
      'Bạn phát hiện thay đổi của mình gây lỗi production sát hạn bàn giao. Bạn thông báo, khắc phục và phòng ngừa tái diễn ra sao?',
      'Trong code review, bạn và đồng đội bất đồng về kiến trúc. Bạn kiểm chứng hai phương án và thống nhất cách làm thế nào?'
    ]),
    data: define('Chuyên viên Dữ liệu', ['data analyst','data scientist','data engineer','chuyên viên dữ liệu','phân tích dữ liệu'], [
      ['sql'],['python','r language'],['power bi','tableau'],['pandas','numpy'],['etl','data warehouse'],['statistics','thống kê','dashboard']
    ], [
      'Dashboard báo doanh thu giảm 30% nhưng Sales không ghi nhận giảm. Bạn kiểm tra nguồn, phép JOIN và định nghĩa KPI theo thứ tự nào?',
      'Bạn phát hiện báo cáo đã gửi có dữ liệu sai. Bạn thông báo ảnh hưởng, sửa số liệu và ngăn tái diễn ra sao?',
      'Marketing và Finance định nghĩa doanh thu khác nhau. Bạn phối hợp chốt định nghĩa và nguồn chuẩn như thế nào?'
    ]),
    marketing: define('Chuyên viên Marketing', ['marketing specialist','digital marketer','chuyên viên marketing','content marketer'], [
      ['seo','sem'],['google ads','facebook ads','meta ads'],['google analytics','ga4'],['content marketing','nội dung'],['campaign','chiến dịch'],['conversion','roas','ctr']
    ], [
      'Chiến dịch có CTR cao nhưng ít đơn hàng. Bạn kiểm tra phễu chuyển đổi và đề xuất thử nghiệm như thế nào?',
      'Bạn phát hiện chiến dịch đang vượt ngân sách nhưng chưa đạt mục tiêu. Bạn báo cáo, điều chỉnh và theo dõi ra sao?',
      'Sales cho rằng lead từ Marketing kém chất lượng. Bạn cùng Sales thống nhất tiêu chuẩn và phản hồi như thế nào?'
    ]),
    sales: define('Chuyên viên Kinh doanh', ['sales executive','account executive','sales representative','chuyên viên kinh doanh','nhân viên kinh doanh'], [
      ['crm','salesforce','hubspot'],['pipeline','sales funnel'],['đàm phán','negotiation'],['b2b','b2c'],['doanh số','sales target'],['chốt đơn','closing']
    ], [
      'Khách hàng phản đối giá cao hơn đối thủ. Bạn làm rõ nhu cầu, chứng minh giá trị và đề xuất bước tiếp theo thế nào?',
      'Bạn đã hứa tiến độ mà vận hành có nguy cơ không đáp ứng. Bạn báo khách hàng, phối hợp khắc phục và theo dõi thế nào?',
      'Sales và vận hành bất đồng về yêu cầu hợp đồng. Bạn thống nhất phạm vi và trách nhiệm giữa hai bên ra sao?'
    ]),
    hr: define('Chuyên viên Nhân sự', ['human resources','hr specialist','recruiter','chuyên viên nhân sự','chuyên viên tuyển dụng'], [
      ['recruitment','tuyển dụng'],['payroll','c&b'],['onboarding'],['labor law','luật lao động'],['hris','ats'],['phỏng vấn','interview']
    ], [
      'Vị trí tuyển nhiều ứng viên nhưng ít người đạt vòng chuyên môn. Bạn phân tích JD, nguồn tuyển và tiêu chí sàng lọc thế nào?',
      'Bạn phát hiện dữ liệu lương hoặc lịch phỏng vấn bị sai. Bạn thông báo đúng người, khắc phục và phòng ngừa ra sao?',
      'Trưởng bộ phận và HR bất đồng về tiêu chí tuyển. Bạn thu thập bằng chứng và thống nhất thang đánh giá thế nào?'
    ]),
    design: define('UI/UX Designer', ['ui designer','ux designer','product designer','ui/ux designer','thiết kế trải nghiệm'], [
      ['figma'],['wireframe'],['prototype','prototyping'],['user research','nghiên cứu người dùng'],['design system'],['usability','accessibility']
    ], [
      'Người dùng thường bỏ dở một biểu mẫu. Bạn nghiên cứu nguyên nhân, thiết kế thử nghiệm và đo cải thiện như thế nào?',
      'Bản thiết kế bạn bàn giao thiếu trạng thái lỗi khiến triển khai chậm. Bạn nhận phản hồi và khắc phục ra sao?',
      'Developer cho rằng thiết kế khó triển khai đúng hạn. Bạn cùng nhóm xác định ưu tiên và thống nhất phương án thế nào?'
    ]),
    product: define('Product Manager', ['product manager','product owner','quản lý sản phẩm','chủ sản phẩm'], [
      ['roadmap'],['backlog'],['user story','prd'],['stakeholder'],['discovery','product analytics'],['scrum','prioritization']
    ], [
      'Có ba yêu cầu gấp nhưng chỉ đủ nguồn lực làm một. Bạn ưu tiên dựa trên tác động, bằng chứng và chi phí thế nào?',
      'Một tính năng bạn phụ trách không đạt KPI sau ra mắt. Bạn báo cáo, kiểm tra giả thuyết và điều chỉnh ra sao?',
      'Sales và Engineering bất đồng về cam kết roadmap. Bạn thống nhất mục tiêu và phạm vi ra sao?'
    ]),
    finance: define('Tài chính – Kế toán', ['accountant','financial analyst','kế toán','chuyên viên tài chính','auditor'], [
      ['báo cáo tài chính','financial statement'],['hạch toán','bookkeeping'],['thuế','tax'],['kiểm toán','audit'],['sap','misa'],['đối soát','reconciliation']
    ], [
      'Số dư sổ kế toán và sao kê ngân hàng lệch nhau cuối kỳ. Bạn đối soát và xử lý chứng từ thế nào?',
      'Bạn phát hiện bút toán sai sau khi đã gửi báo cáo. Bạn báo cáo ảnh hưởng và điều chỉnh có dấu vết ra sao?',
      'Bộ phận mua hàng chưa cung cấp đủ chứng từ sát kỳ khóa sổ. Bạn phối hợp thống nhất cách xử lý thế nào?'
    ]),
    logistics: define('Logistics / Chuỗi cung ứng', ['logistics specialist','supply chain','chuyên viên logistics','xuất nhập khẩu','warehouse manager'], [
      ['incoterms'],['inventory','tồn kho'],['procurement','thu mua'],['warehouse','kho vận'],['vận tải','freight'],['hải quan','customs']
    ], [
      'Lô hàng có nguy cơ chậm giao và ảnh hưởng khách hàng. Bạn xác định nguyên nhân, phương án vận chuyển và chi phí thế nào?',
      'Bạn phát hiện sai chứng từ hoặc tồn kho do mình xử lý. Bạn thông báo, khắc phục và kiểm soát tái diễn ra sao?',
      'Sales yêu cầu giao gấp nhưng kho thiếu hàng. Bạn phối hợp thống nhất ưu tiên và cam kết thế nào?'
    ]),
    service: define('Chăm sóc khách hàng', ['customer service','customer support','chăm sóc khách hàng','support agent'], [
      ['ticket','zendesk'],['csat','nps'],['sla'],['khiếu nại','complaint'],['call center','tổng đài'],['knowledge base']
    ], [
      'Khách hàng báo lỗi lặp lại dù ticket đã đóng. Bạn kiểm tra lịch sử, xác định nguyên nhân và theo dõi tới khi giải quyết thế nào?',
      'Bạn đã cung cấp thông tin sai khiến khách hàng mất thời gian. Bạn nhận trách nhiệm và khắc phục ra sao?',
      'Ticket cần đội kỹ thuật xử lý nhưng sắp quá SLA. Bạn phối hợp chuyển cấp và cập nhật cho khách hàng thế nào?'
    ]),
    aviation: define('Tiếp viên hàng không', ['tiếp viên hàng không','flight attendant','cabin crew','cabin attendant','purser'], [
      ['cabin safety','an toàn khoang khách'],['safety demonstration','hướng dẫn an toàn'],['first aid','sơ cứu'],['inflight service','phục vụ trên chuyến bay'],['crew resource management','crm hàng không'],['emergency evacuation','sơ tán khẩn cấp']
    ], [
      'Trong chuyến bay, một hành khách không tuân thủ hướng dẫn an toàn. Bạn giao tiếp và báo cáo theo quy trình hãng như thế nào?',
      'Bạn phát hiện mình bỏ sót một bước kiểm tra khoang khách. Bạn thông báo người phụ trách, khắc phục và ghi nhận ra sao?',
      'Đồng nghiệp đang xử lý hành khách khó tính trong khi bạn còn nhiệm vụ khác. Bạn phối hợp phân công và báo cáo thế nào?'
    ])
  };
  roles.developer.technicalRubric = [
    ['API-01', 'Khoanh vùng lỗi',
      ['xem log', 'đọc log', 'kiểm tra log', 'thu thập log', 'phân tích log', 'đối chiếu log', 'lọc log', 'tra log', 'truy vết theo request id', 'tra theo mã yêu cầu', 'tái hiện lỗi', 'tái lập lỗi', 'đọc nhật ký', 'xem nhật ký', 'đối chiếu phiên bản'],
      'Bạn sẽ dùng log hoặc trường hợp nào để phân biệt lỗi do bản triển khai mới với lỗi từ dịch vụ phụ thuộc?'],
    ['API-02', 'Xử lý nguyên nhân hoặc giảm ảnh hưởng',
      ['quay lại phiên bản', 'quay lại bản ổn định', 'quay về bản', 'khôi phục phiên bản', 'khôi phục bản', 'rollback', 'roll back', 'sửa cấu hình', 'sửa đoạn mã', 'sửa đoạn code', 'sửa truy vấn', 'sửa nguyên nhân', 'tắt tính năng', 'tăng timeout', 'điều chỉnh timeout'],
      'Từ nguyên nhân nghi ngờ, bạn sẽ sửa điều gì hoặc khi nào sẽ quay lại bản ổn định?'],
    ['API-03', 'Kiểm tra sau khi sửa',
      ['chạy lại ca lỗi', 'chạy lại trường hợp', 'chạy lại tình huống', 'chạy lại yêu cầu', 'chạy lại request', 'kiểm thử hồi quy', 'kiểm tra hồi quy', 'theo dõi tỷ lệ lỗi', 'giám sát tỷ lệ lỗi', 'so sánh tỷ lệ lỗi', 'so sánh tỉ lệ lỗi', 'theo dõi tỉ lệ lỗi', 'đo lại tỷ lệ lỗi', 'regression test'],
      'Sau khi sửa, bạn sẽ chạy lại trường hợp nào hoặc so sánh chỉ số nào để biết lỗi đã hết?']
  ];
  const rubrics = {
    technical: [ ['T-01','Xác minh dữ kiện',['kiểm tra','phân tích','đo lường','log','dữ liệu','xác định','verify','investigate']], ['T-02','Đề xuất hành động',['thử nghiệm','kiểm thử','đề xuất','xử lý','đối soát','khắc phục','phương án','test','resolve']], ['T-03','Kiểm chứng kết quả',['kết quả','theo dõi','so sánh','xác nhận','đánh giá','giám sát','monitor','result']], ['T-04','Giải thích ưu tiên',['ưu tiên','rủi ro','ảnh hưởng','nguyên nhân','bởi vì','chi phí','an toàn','risk','because']] ],
    responsibility: [ ['R-01','Nhận trách nhiệm',['nhận trách nhiệm','trách nhiệm của tôi','tôi chịu trách nhiệm','lỗi của tôi','take responsibility']], ['R-02','Thông báo kịp thời',['thông báo','báo sớm','báo cáo','cập nhật','notify','inform']], ['R-03','Lập phương án khắc phục',['khắc phục','kế hoạch','ưu tiên','phương án','sửa lỗi','correct','remedy']], ['R-04','Theo dõi và phòng ngừa',['theo dõi','rút kinh nghiệm','phòng ngừa','checklist','ngăn tái diễn','kiểm tra lại','prevent']] ],
    collaboration: [ ['B-01','Lắng nghe quan điểm',['lắng nghe','quan điểm','hỏi lại','listen']], ['B-02','Trao đổi tôn trọng',['tôn trọng','trao đổi','góp ý','respect','discuss']], ['B-03','Dùng bằng chứng',['dữ liệu','bằng chứng','kiểm chứng','so sánh','evidence','data']], ['B-04','Phối hợp và thống nhất',['thống nhất','phối hợp','phân công','giải pháp chung','agree','coordinate']] ]
  };
  const knowledge = { roles, rubrics, version:'2.0.0' };
  if (typeof module !== 'undefined' && module.exports) module.exports=knowledge;
  else root.TalentKnowledge=knowledge;
})(typeof globalThis !== 'undefined' ? globalThis : this);
