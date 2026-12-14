/* Tri thức minh họa phục vụ học phần; cần HR thẩm định trước khi vận hành. */
(function (root) {
  const define = (label, titles, groups, questions) => ({ label, titles, groups, questions });
  const roles = {
    developer: define('Lập trình viên', ['software developer','software engineer','lập trình viên','frontend developer','backend developer'], [
      ['javascript','typescript'],['python','java','c#','c++'],['react','vue','angular'],['node.js','nodejs','django','spring'],['sql','postgresql','mysql'],['git','docker','unit test','api']
    ], [
      'Một API trả lỗi ngắt quãng sau khi triển khai. Bạn thu thập log, khoanh vùng và kiểm chứng bản sửa như thế nào?',
      'Bạn phát hiện thay đổi của mình gây lỗi production sát hạn bàn giao. Bạn thông báo, khắc phục và phòng ngừa tái diễn ra sao?',
      'Trong code review, bạn và đồng đội bất đồng về kiến trúc. Bạn kiểm chứng hai phương án và thống nhất cách làm thế nào?',
      'Bạn thiết kế kiểm thử cho luồng thanh toán có nguy cơ gửi yêu cầu hai lần như thế nào?',
      'Một truy vấn SQL chậm khi dữ liệu tăng. Bạn đo và tối ưu dựa trên những bằng chứng nào?',
      'Bạn bảo vệ API khỏi truy cập trái phép và lộ dữ liệu bằng cách nào?',
      'Khi nào bạn chọn xử lý bất đồng bộ thay vì đồng bộ? Nêu một ví dụ cụ thể.',
      'Bạn tổ chức rollback cho một bản phát hành có thay đổi cơ sở dữ liệu thế nào?',
      'Bạn đánh đổi tốc độ phát triển và nợ kỹ thuật thế nào trong một dự án thực tế?',
      'Bạn bàn giao một dịch vụ cho nhóm vận hành với tài liệu và chỉ số giám sát nào?'
    ]),
    data: define('Chuyên viên Dữ liệu', ['data analyst','data scientist','data engineer','chuyên viên dữ liệu','phân tích dữ liệu'], [
      ['sql'],['python','r language'],['power bi','tableau'],['pandas','numpy'],['etl','data warehouse'],['statistics','thống kê','dashboard']
    ], [
      'Dashboard báo doanh thu giảm 30% nhưng Sales không ghi nhận giảm. Bạn kiểm tra nguồn, phép JOIN và định nghĩa KPI theo thứ tự nào?',
      'Bạn phát hiện báo cáo đã gửi có dữ liệu sai. Bạn thông báo ảnh hưởng, sửa số liệu và ngăn tái diễn ra sao?',
      'Marketing và Finance định nghĩa doanh thu khác nhau. Bạn phối hợp chốt định nghĩa và nguồn chuẩn như thế nào?',
      'Bạn xử lý dữ liệu thiếu và ngoại lệ mà không làm sai lệch kết luận như thế nào?',
      'Khi JOIN hai bảng làm số dòng tăng bất thường, bạn kiểm tra khóa và quan hệ như thế nào?',
      'Bạn phân biệt tương quan và quan hệ nhân quả bằng một ví dụ kinh doanh nào?',
      'Bạn thiết kế A/B test để so sánh hai phiên bản sản phẩm ra sao?',
      'Bạn chọn biểu đồ nào để trình bày xu hướng và phân phối cho người không chuyên?',
      'Bạn kiểm soát chất lượng một pipeline ETL bằng những kiểm tra nào?',
      'Bạn hạn chế truy cập và ẩn dữ liệu cá nhân trong bộ dữ liệu phân tích thế nào?'
    ]),
    marketing: define('Chuyên viên Marketing', ['marketing specialist','digital marketer','chuyên viên marketing','content marketer'], [
      ['seo','sem'],['google ads','facebook ads','meta ads'],['google analytics','ga4'],['content marketing','nội dung'],['campaign','chiến dịch'],['conversion','roas','ctr']
    ], [
      'Chiến dịch có CTR cao nhưng ít đơn hàng. Bạn kiểm tra phễu chuyển đổi và đề xuất thử nghiệm như thế nào?',
      'Bạn phát hiện chiến dịch đang vượt ngân sách nhưng chưa đạt mục tiêu. Bạn báo cáo, điều chỉnh và theo dõi ra sao?',
      'Sales cho rằng lead từ Marketing kém chất lượng. Bạn cùng Sales thống nhất tiêu chuẩn và phản hồi như thế nào?',
      'Bạn xác định khách hàng mục tiêu và insight trước khi viết brief chiến dịch thế nào?',
      'Bạn phân bổ ngân sách khi một kênh có CPA thấp nhưng giá trị đơn hàng cũng thấp ra sao?',
      'Bạn thiết kế A/B test quảng cáo để kết luận có ý nghĩa như thế nào?',
      'Bạn đánh giá hiệu quả SEO bằng các chỉ số nào ngoài thứ hạng từ khóa?',
      'Bạn kiểm tra tracking khi số liệu nền tảng quảng cáo khác với GA4 thế nào?',
      'Bạn xử lý một phản hồi tiêu cực lan truyền trên mạng xã hội ra sao?',
      'Bạn báo cáo ROAS và giới hạn của mô hình attribution cho quản lý thế nào?'
    ]),
    sales: define('Chuyên viên Kinh doanh', ['sales executive','account executive','sales representative','chuyên viên kinh doanh','nhân viên kinh doanh'], [
      ['crm','salesforce','hubspot'],['pipeline','sales funnel'],['đàm phán','negotiation'],['b2b','b2c'],['doanh số','sales target'],['chốt đơn','closing']
    ], [
      'Khách hàng phản đối giá cao hơn đối thủ. Bạn làm rõ nhu cầu, chứng minh giá trị và đề xuất bước tiếp theo thế nào?',
      'Bạn đã hứa tiến độ mà vận hành có nguy cơ không đáp ứng. Bạn báo khách hàng, phối hợp khắc phục và theo dõi thế nào?',
      'Sales và vận hành bất đồng về yêu cầu hợp đồng. Bạn thống nhất phạm vi và trách nhiệm giữa hai bên ra sao?',
      'Bạn phân loại và ưu tiên cơ hội trong pipeline dựa trên tiêu chí nào?',
      'Bạn khai thác nhu cầu trước khi trình bày sản phẩm bằng những câu hỏi nào?',
      'Bạn dự báo doanh số từ CRM và kiểm tra chất lượng dữ liệu ra sao?',
      'Bạn xử lý khách hàng ngừng phản hồi sau khi nhận báo giá thế nào?',
      'Bạn đánh giá nguyên nhân một thương vụ thất bại bằng dữ kiện nào?',
      'Bạn thương lượng điều khoản mà vẫn giữ lợi ích dài hạn của khách hàng ra sao?',
      'Bạn chuyển giao khách hàng sau ký hợp đồng cho đội triển khai như thế nào?'
    ]),
    hr: define('Chuyên viên Nhân sự', ['human resources','hr specialist','recruiter','chuyên viên nhân sự','chuyên viên tuyển dụng'], [
      ['recruitment','tuyển dụng'],['payroll','c&b'],['onboarding'],['labor law','luật lao động'],['hris','ats'],['phỏng vấn','interview']
    ], [
      'Vị trí tuyển nhiều ứng viên nhưng ít người đạt vòng chuyên môn. Bạn phân tích JD, nguồn tuyển và tiêu chí sàng lọc thế nào?',
      'Bạn phát hiện dữ liệu lương hoặc lịch phỏng vấn bị sai. Bạn thông báo đúng người, khắc phục và phòng ngừa ra sao?',
      'Trưởng bộ phận và HR bất đồng về tiêu chí tuyển. Bạn thu thập bằng chứng và thống nhất thang đánh giá thế nào?',
      'Bạn thiết kế phỏng vấn có cấu trúc cho một vị trí mới ra sao?',
      'Bạn đo hiệu quả tuyển dụng ngoài số lượng hồ sơ bằng chỉ số nào?',
      'Bạn tổ chức onboarding để theo dõi kết quả trong giai đoạn đầu thế nào?',
      'Bạn bảo mật hồ sơ ứng viên và giới hạn người truy cập ra sao?',
      'Bạn đối soát dữ liệu chấm công trước khi tính lương bằng những bước nào?',
      'Bạn xử lý ứng viên từ chối offer và rút kinh nghiệm cho đợt sau ra sao?',
      'Bạn cập nhật và kiểm chứng thông tin chính sách lao động trước khi tư vấn thế nào?'
    ]),
    design: define('UI/UX Designer', ['ui designer','ux designer','product designer','ui/ux designer','thiết kế trải nghiệm'], [
      ['figma'],['wireframe'],['prototype','prototyping'],['user research','nghiên cứu người dùng'],['design system'],['usability','accessibility']
    ], [
      'Người dùng thường bỏ dở một biểu mẫu. Bạn nghiên cứu nguyên nhân, thiết kế thử nghiệm và đo cải thiện như thế nào?',
      'Bản thiết kế bạn bàn giao thiếu trạng thái lỗi khiến triển khai chậm. Bạn nhận phản hồi và khắc phục ra sao?',
      'Developer cho rằng thiết kế khó triển khai đúng hạn. Bạn cùng nhóm xác định ưu tiên và thống nhất phương án thế nào?',
      'Bạn xây dựng kế hoạch usability test với ít người tham gia ra sao?',
      'Bạn phân biệt yêu cầu stakeholder và nhu cầu thực của người dùng bằng cách nào?',
      'Bạn xây dựng component trong design system để tránh thiếu nhất quán ra sao?',
      'Bạn kiểm tra khả năng tiếp cận của một trang web bằng tiêu chí nào?',
      'Bạn chọn mức độ chi tiết của prototype ở từng giai đoạn thế nào?',
      'Bạn bàn giao thiết kế responsive và các trạng thái tương tác cho developer ra sao?',
      'Bạn chứng minh tác động của thay đổi UX bằng dữ liệu nào?'
    ]),
    product: define('Product Manager', ['product manager','product owner','quản lý sản phẩm','chủ sản phẩm'], [
      ['roadmap'],['backlog'],['user story','prd'],['stakeholder'],['discovery','product analytics'],['scrum','prioritization']
    ], [
      'Có ba yêu cầu gấp nhưng chỉ đủ nguồn lực làm một. Bạn ưu tiên dựa trên tác động, bằng chứng và chi phí thế nào?',
      'Một tính năng bạn phụ trách không đạt KPI sau ra mắt. Bạn báo cáo, kiểm tra giả thuyết và điều chỉnh ra sao?',
      'Sales và Engineering bất đồng về cam kết roadmap. Bạn thống nhất mục tiêu và phạm vi ra sao?',
      'Bạn kiểm chứng nhu cầu trước khi đưa một tính năng vào roadmap như thế nào?',
      'Bạn viết tiêu chí chấp nhận cho một user story để kiểm thử được ra sao?',
      'Bạn chọn north-star metric và các chỉ số bảo vệ sản phẩm như thế nào?',
      'Bạn tổ chức thử nghiệm MVP để học nhanh với ít nguồn lực thế nào?',
      'Bạn xử lý một tính năng có lượng dùng cao nhưng phản hồi tiêu cực ra sao?',
      'Bạn truyền đạt thay đổi roadmap cho stakeholder như thế nào?',
      'Bạn phân tích nguyên nhân người dùng rời bỏ sản phẩm dựa trên dữ liệu nào?'
    ]),
    finance: define('Tài chính – Kế toán', ['accountant','financial analyst','kế toán','chuyên viên tài chính','auditor'], [
      ['báo cáo tài chính','financial statement'],['hạch toán','bookkeeping'],['thuế','tax'],['kiểm toán','audit'],['sap','misa'],['đối soát','reconciliation']
    ], [
      'Số dư sổ kế toán và sao kê ngân hàng lệch nhau cuối kỳ. Bạn đối soát và xử lý chứng từ thế nào?',
      'Bạn phát hiện bút toán sai sau khi đã gửi báo cáo. Bạn báo cáo ảnh hưởng và điều chỉnh có dấu vết ra sao?',
      'Bộ phận mua hàng chưa cung cấp đủ chứng từ sát kỳ khóa sổ. Bạn phối hợp thống nhất cách xử lý thế nào?',
      'Bạn kiểm tra tính hợp lệ và đầy đủ của một bộ chứng từ thanh toán ra sao?',
      'Bạn phân tích dòng tiền và lợi nhuận khi hai chỉ tiêu đi ngược chiều thế nào?',
      'Bạn kiểm tra một khoản chi trước khi phân loại vào kỳ báo cáo thế nào?',
      'Bạn xây dựng kiểm soát để tránh thanh toán trùng lặp ra sao?',
      'Bạn lập dự báo ngân sách khi doanh thu biến động như thế nào?',
      'Bạn chuẩn bị hồ sơ phục vụ kiểm toán với truy vết số liệu ra sao?',
      'Bạn kiểm chứng quy định thuế áp dụng trước khi đưa ra xử lý nghiệp vụ thế nào?'
    ]),
    logistics: define('Logistics / Chuỗi cung ứng', ['logistics specialist','supply chain','chuyên viên logistics','xuất nhập khẩu','warehouse manager'], [
      ['incoterms'],['inventory','tồn kho'],['procurement','thu mua'],['warehouse','kho vận'],['vận tải','freight'],['hải quan','customs']
    ], [
      'Lô hàng có nguy cơ chậm giao và ảnh hưởng khách hàng. Bạn xác định nguyên nhân, phương án vận chuyển và chi phí thế nào?',
      'Bạn phát hiện sai chứng từ hoặc tồn kho do mình xử lý. Bạn thông báo, khắc phục và kiểm soát tái diễn ra sao?',
      'Sales yêu cầu giao gấp nhưng kho thiếu hàng. Bạn phối hợp thống nhất ưu tiên và cam kết thế nào?',
      'Bạn xác định mức tồn kho an toàn dựa trên nhu cầu và thời gian cung ứng thế nào?',
      'Bạn đối soát chênh lệch kiểm kê với hệ thống bằng những bước nào?',
      'Bạn đánh giá nhà cung cấp ngoài tiêu chí giá bằng những dữ kiện nào?',
      'Bạn kiểm tra tính nhất quán của bộ chứng từ xuất nhập khẩu ra sao?',
      'Bạn theo dõi OTIF và phân tích nguyên nhân giao hàng chậm như thế nào?',
      'Bạn lựa chọn phương thức vận chuyển khi cần cân bằng chi phí và thời gian ra sao?',
      'Bạn xử lý đứt gãy nguồn cung và cập nhật kế hoạch cho các bên như thế nào?'
    ]),
    service: define('Chăm sóc khách hàng', ['customer service','customer support','chăm sóc khách hàng','support agent'], [
      ['ticket','zendesk'],['csat','nps'],['sla'],['khiếu nại','complaint'],['call center','tổng đài'],['knowledge base']
    ], [
      'Khách hàng báo lỗi lặp lại dù ticket đã đóng. Bạn kiểm tra lịch sử, xác định nguyên nhân và theo dõi tới khi giải quyết thế nào?',
      'Bạn đã cung cấp thông tin sai khiến khách hàng mất thời gian. Bạn nhận trách nhiệm và khắc phục ra sao?',
      'Ticket cần đội kỹ thuật xử lý nhưng sắp quá SLA. Bạn phối hợp chuyển cấp và cập nhật cho khách hàng thế nào?',
      'Bạn ưu tiên nhiều ticket đồng thời dựa trên tác động và mức khẩn cấp ra sao?',
      'Bạn hạ nhiệt một cuộc gọi khi khách hàng tức giận như thế nào?',
      'Bạn viết câu trả lời dễ hiểu cho một vấn đề kỹ thuật ra sao?',
      'Bạn đo chất lượng hỗ trợ ngoài thời gian phản hồi bằng chỉ số nào?',
      'Bạn nhận biết và bảo vệ dữ liệu nhạy cảm trong yêu cầu hỗ trợ như thế nào?',
      'Bạn cập nhật knowledge base từ các ticket phổ biến ra sao?',
      'Bạn xác nhận khách hàng đã được giải quyết trước khi đóng ticket như thế nào?'
    ]),
    aviation: define('Tiếp viên hàng không', ['tiếp viên hàng không','flight attendant','cabin crew','cabin attendant','purser'], [
      ['cabin safety','an toàn khoang khách'],['safety demonstration','hướng dẫn an toàn'],['first aid','sơ cứu'],['inflight service','phục vụ trên chuyến bay'],['crew resource management','crm hàng không'],['emergency evacuation','sơ tán khẩn cấp']
    ], [
      'Trong chuyến bay, một hành khách không tuân thủ hướng dẫn an toàn. Bạn giao tiếp và báo cáo theo quy trình hãng như thế nào?',
      'Bạn phát hiện mình bỏ sót một bước kiểm tra khoang khách. Bạn thông báo người phụ trách, khắc phục và ghi nhận ra sao?',
      'Đồng nghiệp đang xử lý hành khách khó tính trong khi bạn còn nhiệm vụ khác. Bạn phối hợp phân công và báo cáo thế nào?',
      'Bạn chuẩn bị thông tin và phối hợp trong briefing trước chuyến bay như thế nào?',
      'Nếu phát hiện bất thường trong khoang khách, bạn ưu tiên và chuyển thông tin theo chuỗi trách nhiệm ra sao?',
      'Bạn phục vụ hành khách có nhu cầu hỗ trợ đặc biệt theo quy trình của hãng thế nào?',
      'Bạn xử lý bất đồng về dịch vụ với hành khách nói ngôn ngữ khác ra sao?',
      'Bạn duy trì chất lượng bàn giao thông tin giữa các thành viên tổ bay như thế nào?',
      'Bạn phản hồi khi hành khách yêu cầu điều trái với hướng dẫn an toàn ra sao?',
      'Bạn học và kiểm tra việc cập nhật tài liệu khai thác, an toàn của hãng như thế nào?'
    ])
  };
  const rubrics = {
    technical: [ ['T-01','Xác minh dữ kiện',['kiểm tra','phân tích','đo lường','log','dữ liệu','xác định','verify','investigate']], ['T-02','Đề xuất hành động',['thử nghiệm','kiểm thử','đề xuất','xử lý','đối soát','khắc phục','phương án','test','resolve']], ['T-03','Kiểm chứng kết quả',['kết quả','theo dõi','so sánh','xác nhận','đánh giá','giám sát','monitor','result']], ['T-04','Giải thích ưu tiên',['ưu tiên','rủi ro','ảnh hưởng','nguyên nhân','bởi vì','chi phí','an toàn','risk','because']] ],
    responsibility: [ ['R-01','Nhận trách nhiệm',['nhận trách nhiệm','trách nhiệm của tôi','tôi chịu trách nhiệm','lỗi của tôi','take responsibility']], ['R-02','Thông báo kịp thời',['thông báo','báo sớm','báo cáo','cập nhật','notify','inform']], ['R-03','Lập phương án khắc phục',['khắc phục','kế hoạch','ưu tiên','phương án','sửa lỗi','correct','remedy']], ['R-04','Theo dõi và phòng ngừa',['theo dõi','rút kinh nghiệm','phòng ngừa','checklist','ngăn tái diễn','kiểm tra lại','prevent']] ],
    collaboration: [ ['B-01','Lắng nghe quan điểm',['lắng nghe','quan điểm','hỏi lại','listen']], ['B-02','Trao đổi tôn trọng',['tôn trọng','trao đổi','góp ý','respect','discuss']], ['B-03','Dùng bằng chứng',['dữ liệu','bằng chứng','kiểm chứng','so sánh','evidence','data']], ['B-04','Phối hợp và thống nhất',['thống nhất','phối hợp','phân công','giải pháp chung','agree','coordinate']] ]
  };
  const knowledge = { roles, rubrics, version:'2.0.0' };
  if (typeof module !== 'undefined' && module.exports) module.exports=knowledge;
  else root.TalentKnowledge=knowledge;
})(typeof globalThis !== 'undefined' ? globalThis : this);
