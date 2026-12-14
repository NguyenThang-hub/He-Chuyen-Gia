(function(root){
  const K=typeof module!=='undefined'&&module.exports?require('./knowledge.js'):root.TalentKnowledge;
  const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().replace(/\s+/g,' ').trim();
  const escapeRegex=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  // Ranh giới từ tránh JavaScript khớp Java, API khớp capital, R khớp mọi từ.
  function occurrences(text,term){
    const source=normalize(text),pattern=new RegExp('(^|[^a-z0-9])('+escapeRegex(normalize(term))+')(?=$|[^a-z0-9])','g');
    const hits=[];let m;
    while((m=pattern.exec(source))!==null){
      const start=m.index+m[1].length,before=source.slice(Math.max(0,start-55),start).split(/[.!?;\n]/).pop();
      if(/(?:khong|chua|not|no|never|without)(?:\s+(?:co|can|the|dinh|biet|tung|su dung|thanh thao|kinh nghiem|experience|using|know|use|with))*\s*$/.test(before))continue;
      hits.push({term,start});
    }
    return hits;
  }
  const matches=(text,terms)=>terms.filter(term=>occurrences(text,term).length);
  function excerpt(text,term){
    // Giữ nguyên dấu và chữ trong bằng chứng, dùng từng dòng/câu để đối chiếu.
    return String(text).split(/\n|(?<=[.!?])\s+/).find(line=>occurrences(line,term).length)?.trim().slice(0,300)||'';
  }
  function rankRoles(text){return Object.entries(K.roles).map(([id,r])=>{
    const titles=matches(text,r.titles),groups=r.groups.map(terms=>matches(text,terms)).filter(g=>g.length),hits=[...new Set(groups.flat())];
    return{id,r,titles,groups,hits,score:(titles.length?6:0)+groups.length*2};
  }).sort((a,b)=>b.score-a.score)}
  function detectRole(text){
    const ranked=rankRoles(text),top=ranked[0],next=ranked[1];
    if(top.score<4)return{id:null,label:'Chưa đủ bằng chứng nhận diện nghề',status:'unknown',ranked:ranked.slice(0,3)};
    if(next.score>0&&top.score-next.score<2)return{id:null,label:'Hồ sơ có nhiều nhóm nghề — cần HR xác nhận',status:'ambiguous',ranked:ranked.slice(0,3)};
    return{id:top.id,label:top.r.label,status:'identified',ranked:ranked.slice(0,3)};
  }
  function parseCriteria(value){
    const lines=Array.isArray(value)?value:String(value||'').split(/[\n,;]+/);
    const seen=new Set();
    return lines.map(line=>Array.isArray(line)?line:String(line).split('|')).map(terms=>[...new Set(terms.map(t=>String(t).trim()).filter(Boolean))]).filter(terms=>{
      const key=terms.map(normalize).sort().join('|');if(!key||seen.has(key))return false;seen.add(key);return true;
    });
  }
  function normalizeJob(input={}){
    const minExperience=input.minExperience===undefined?2:Number(input.minExperience);
    if(!Number.isFinite(minExperience)||minExperience<0||minExperience>40)throw Error('Kinh nghiệm tối thiểu phải từ 0 đến 40 năm.');
    const must=parseCriteria(input.must),preferred=parseCriteria(input.preferred),certificates=parseCriteria(input.certificates);
    const other=parseCriteria(input.other);
    if(must.length + preferred.length + certificates.length + other.length > 30)throw Error('Tối đa 30 tiêu chí cho một yêu cầu tuyển dụng.');
    const mustTerms=new Set(must.flat().map(normalize));
    if(preferred.flat().some(t=>mustTerms.has(normalize(t))))throw Error('Kỹ năng ưu tiên không được trùng kỹ năng bắt buộc.');
    return{title:String(input.title||'').trim().slice(0,150),minExperience,must,preferred,certificates,other,revision:Number(input.revision)||1};
  }
  function compareRequirements(text,input={}){
    const job=normalizeJob(input),profile=extractProfile(text);
    const prefix={must:'JOB-M',preferred:'JOB-P',certificate:'JOB-C',other:'JOB-X'};
    const check=(groups,kind)=>groups.map((terms,i)=>{const hits=matches(text,terms);return{id:prefix[kind]+(i+1),kind,label:terms.join(' | '),status:hits.length?'met':'unknown',evidence:hits.length?excerpt(text,hits[0]):'',reason:hits.length?'Có tín hiệu trong hồ sơ':'Chưa thấy bằng chứng; cần xác minh'};});
    const experience={id:'JOB-EXP',kind:'experience',label:`Kinh nghiệm tối thiểu ${job.minExperience} năm`,status:job.minExperience===0?'met':profile.experience===null?'unknown':profile.experience>=job.minExperience?'met':'below',evidence:profile.experience===null?'':`${profile.experience} năm được nêu trong hồ sơ`,reason:job.minExperience===0?'HR không yêu cầu kinh nghiệm':profile.experience===null?'Hồ sơ chưa ghi rõ số năm':profile.experience>=job.minExperience?'Đáp ứng ngưỡng HR đặt':'Số năm tự khai thấp hơn ngưỡng HR đặt'};
    const rows=[...check(job.must,'must'),experience,...check(job.certificates,'certificate'),...check(job.preferred,'preferred'),...check(job.other,'other')];
    const mandatory=rows.filter(r=>r.kind!=='preferred'),needsReview=mandatory.some(r=>r.status!=='met');
    return{job,rows,needsReview,met:mandatory.filter(r=>r.status==='met').length,total:mandatory.length};
  }
  function matchTarget(text,id,requirements){
    const candidate=rankRoles(text).find(r=>r.id===id);if(!candidate)throw Error('Vị trí không hợp lệ');
    const comparison=requirements?compareRequirements(text,requirements):null;
    const customEvidence=comparison?.rows.some(row=>row.kind==='must'&&row.status==='met');
    const detected=detectRole(text),status=candidate.titles.length||candidate.groups.length>=2||customEvidence?'supported':detected.id&&detected.id!==id?'mismatch':'insufficient';
    return{...candidate,detected,status,comparison,missing:candidate.r.groups.filter(g=>!matches(text,g).length).map(g=>g[0]),rule:status==='supported'?'FIT-01':status==='mismatch'?'FIT-02':'FIT-03'};
  }
  function extractProfile(text){
    const lines=String(text).split(/\n/).map(s=>s.trim()).filter(Boolean);
    const labeled=lines.find(s=>/^(họ\s*tên|họ\s*và\s*tên|full\s*name|name)\s*:/i.test(s));
    const name=labeled?labeled.replace(/^[^:]+:\s*/, '').slice(0,100):null;
    const email=(text.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i)||[])[0]||null;
    const phone=(text.match(/(?<!\d)(?:\+84[ .-]?|0)\d(?:[ .-]?\d){8}(?!\d)/)||[])[0]||null;
    const normalized=normalize(text);
    const exp=normalized.match(/(?:kinh nghiem|experience)\s*:?\s*(\d{1,2}(?:[.,]\d+)?)\s*\+?\s*(?:nam|years?)/)||normalized.match(/(\d{1,2}(?:[.,]\d+)?)\s*\+?\s*(?:nam|years?)(?:\s+(?:of|lam viec))?\s+(?:kinh nghiem|experience)/);
    const years=exp?Number(exp[1].replace(',','.')):null;
    const experience=years!==null&&years<=40?years:null;
    const achievements=lines.filter(line=>/\d+(?:[.,]\d+)?\s*(?:%|triệu|tỷ|users|người dùng|khách hàng|đơn hàng|tickets)/i.test(line)&&matches(line,['tăng','giảm','đạt','tiết kiệm','xử lý','phục vụ','increased','reduced','improved','achieved','served']).length).slice(0,3);
    return{name,email,phone,experience,achievements};
  }
  function buildManualProfile(input){
    const name=String(input.name||'').trim().replace(/[\r\n]+/g,' '),skills=String(input.skills||'').trim();
    if(!name||!skills)throw Error('Nhập họ tên và kỹ năng chính để tạo hồ sơ.');
    const years=input.experience===undefined?'':String(input.experience).trim();
    if(years!==''&&(!Number.isFinite(Number(years))||Number(years)<0||Number(years)>40))throw Error('Kinh nghiệm phải từ 0 đến 40 năm; có thể để trống nếu chưa rõ.');
    return[`Họ tên: ${name}`,input.role?`Chức danh tự khai: ${String(input.role).replace(/[\r\n]+/g,' ')}`:'',years!==''?`Kinh nghiệm: ${Number(years)} năm`:'',`Kỹ năng: ${skills}`,input.certificates?`Chứng chỉ: ${input.certificates}`:'',input.achievements?`Kết quả công việc: ${input.achievements}`:'',input.contact?`Liên hệ: ${input.contact}`:''].filter(Boolean).join('\n');
  }
  function scoreAnswer(answer,kind,rubric=K.rubrics[kind]){
    const sentences=String(answer).split(/\n|(?<=[.!?;])\s+/).map(s=>s.trim());
    const rows=rubric.map(([id,label,terms,prompt])=>{
      const evidence=sentences.find(sentence=>terms.some(term=>occurrences(sentence,term).length)) || null;
      return {id,label,passed:Boolean(evidence),evidence,followUp:evidence ? null : prompt};
    });
    const words=String(answer).trim().split(/\s+/).filter(Boolean).length;
    const points=Math.round(100*rows.filter(r=>r.passed).length/rows.length);
    // Câu liệt kê từ khóa ngắn không đủ ngữ cảnh để đạt điểm cao.
    return{score:words<15?Math.min(25,points):points,rows,short:words<15};
  }
  const weightedScore=(cv,responsibility,collaboration)=>Math.round(cv*.50+responsibility*.27+collaboration*.23);
  function evaluate(text,id,answers,requirements){
    const fit=matchTarget(text,id,requirements),profile=extractProfile(text);
    const technical=scoreAnswer(answers[0]||'','technical',fit.r.technicalRubric);
    const responsibility=scoreAnswer(answers[1]||'','responsibility'),collaboration=scoreAnswer(answers[2]||'','collaboration');
    const job=fit.comparison?.job||normalizeJob(),technicalHits=matches(answers[0]||'',fit.r.groups.flat().concat(job.must.flat(),job.preferred.flat()));
    if(!fit.r.technicalRubric && !technicalHits.length)technical.score=Math.min(50,technical.score);
    const customRows=fit.comparison?.rows.filter(r=>r.kind==='must'||r.kind==='preferred')||[];
    const requiredRows=customRows.filter(r=>r.kind==='must'),preferredRows=customRows.filter(r=>r.kind==='preferred');
    const proportion=rows=>rows.filter(r=>r.status==='met').length/rows.length;
    const skillPoints=customRows.length?Math.round(requiredRows.length&&preferredRows.length?30*proportion(requiredRows)+10*proportion(preferredRows):40*proportion(customRows)):Math.min(40,fit.groups.length/4*40);
    const experiencePoints=job.minExperience===0?20:profile.experience===null?0:Math.min(20,profile.experience/job.minExperience*20),achievementPoints=profile.achievements.length?20:0;
    const cv=Math.round(skillPoints+experiencePoints+achievementPoints+technical.score*.2),total=weightedScore(cv,responsibility.score,collaboration.score);
    const rules=[{id:fit.rule,label:fit.status==='supported'?'Có căn cứ từ chức danh, nhóm kỹ năng hoặc kỹ năng bắt buộc HR cấu hình':fit.status==='mismatch'?'Bằng chứng chủ yếu thuộc nghề khác':'Thiếu bằng chứng để đối chiếu',evidence:fit.titles.concat(fit.hits,customRows.filter(row=>row.kind==='must'&&row.status==='met').map(row=>row.label.split(' | ')[0])).slice(0,6).map(x=>excerpt(text,x)).filter(Boolean).filter((s,i,a)=>a.indexOf(s)===i).join(' | ')},
      {id:'CV-01',label:`${customRows.length?'Kỹ năng theo yêu cầu HR':'Nhóm kỹ năng mặc định'}: ${skillPoints}/40 điểm`,evidence:customRows.length?customRows.filter(r=>r.status==='met').map(r=>r.label).join(', '):fit.hits.join(', ')},
      {id:'CV-02',label:`Kinh nghiệm được nêu rõ: ${profile.experience===null?'chưa thấy':profile.experience+' năm'}; ngưỡng ${job.minExperience} năm; ${Math.round(experiencePoints*10)/10}/20 điểm`,evidence:profile.experience===null?'':String(text).split('\n').find(l=>/experience|kinh nghiệm/i.test(l))||''},
      {id:'CV-03',label:`Thành tựu có số liệu và hành động: ${achievementPoints}/20 điểm`,evidence:profile.achievements.join(' | ')},
      ...(fit.r.technicalRubric ? [] : [{id:'T-05',label:technicalHits.length?'Câu chuyên môn có thuật ngữ liên quan vị trí':'Chưa thấy thuật ngữ theo vị trí; điểm câu chuyên môn giới hạn 50/100',evidence:technicalHits.join(', ')}]),
      ...[technical,responsibility,collaboration].flatMap(x=>x.rows.map(row=>({id:row.id,label:row.label+': '+(row.passed?'có tín hiệu':'chưa thấy bằng chứng'),evidence:row.evidence||''})))];
    const follow=[];if(profile.experience===null)follow.push('Xác nhận kinh nghiệm theo công việc; hệ thống không suy từ tuổi hoặc ngày tháng.');if(!profile.achievements.length)follow.push('Hỏi một kết quả công việc cụ thể và cách xác minh.');if(fit.missing.length)follow.push('Kiểm chứng nhóm kỹ năng chưa thấy trong CV: '+fit.missing.slice(0,4).join(', '));if([technical,responsibility,collaboration].some(s=>s.short))follow.push('Một số câu trả lời quá ngắn; yêu cầu ví dụ theo bối cảnh – hành động – kết quả.');
    if(fit.comparison){
      rules.push(...fit.comparison.rows.map(row=>({id:row.id,label:`${row.label}: ${row.reason}`,evidence:row.evidence})));
      fit.comparison.rows.filter(row=>row.status!=='met'&&row.kind!=='preferred').forEach(row=>follow.push(`Xác minh yêu cầu HR: ${row.label} — ${row.reason}.`));
    }
    const review=fit.status!=='supported'||fit.comparison?.needsReview;
    return{fit,profile,technical,responsibility,collaboration,cv,total,rules,follow,verdict:review?(fit.status!=='supported'?'Cần HR rà soát nghề/vị trí':'Cần xác minh tiêu chí tuyển dụng'):total>=75?'Bằng chứng tốt để phỏng vấn sâu':total>=55?'Có bằng chứng, cần xác minh thêm':'Chưa đủ bằng chứng',decision:review?'Xác nhận tiêu chí và bằng chứng trước':'HR xác minh qua phỏng vấn',formula:`${cv} × 50% + ${responsibility.score} × 27% + ${collaboration.score} × 23% = ${total}/100`};
  }
  const engine={normalize,occurrences,matches,excerpt,rankRoles,detectRole,parseCriteria,normalizeJob,compareRequirements,matchTarget,extractProfile,buildManualProfile,scoreAnswer,weightedScore,evaluate};
  if(typeof module!=='undefined'&&module.exports)module.exports=engine;else root.TalentExpert=engine;
})(typeof globalThis!=='undefined'?globalThis:this);
