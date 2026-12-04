/* Bayyina v2 prototype: one synthetic dataset for every view.
   Everything here is illustrative. Roles, skills, organizations, job ads and salary ranges are invented for the
   prototype; nothing comes from a live or licensed source. To replace it, keep the same shapes:
   sectors, roles, skills, majors, certificates, orgs, sources, and the ad generator (or a real ad array). */
(function () {
  'use strict';

  const SECTORS = [
    { id: 'tech', ar: 'التقنية وعلوم الحاسب', en: 'Technology and computer science' },
    { id: 'finance', ar: 'المالية والمحاسبة', en: 'Finance and accounting' },
    { id: 'business', ar: 'الأعمال والإدارة', en: 'Business and administration' },
    { id: 'marketing', ar: 'التسويق', en: 'Marketing' },
    { id: 'engineering', ar: 'الهندسة', en: 'Engineering' }
  ];

  const REGIONS = [
    { id: 'riyadh', ar: 'الرياض', en: 'Riyadh', w: 0.44 },
    { id: 'makkah', ar: 'مكة المكرمة', en: 'Makkah', w: 0.21 },
    { id: 'east', ar: 'المنطقة الشرقية', en: 'Eastern Province', w: 0.2 },
    { id: 'madinah', ar: 'المدينة المنورة', en: 'Madinah', w: 0.05 },
    { id: 'qassim', ar: 'القصيم', en: 'Qassim', w: 0.04 }
  ];
  const LEVELS = [
    { id: 'entry', ar: 'مبتدئ (0 إلى 2 سنوات)', en: 'Entry (0 to 2 years)', short: { ar: 'مبتدئ', en: 'Entry' } },
    { id: 'mid', ar: 'متوسط (3 إلى 5 سنوات)', en: 'Mid (3 to 5 years)', short: { ar: 'متوسط', en: 'Mid' } },
    { id: 'senior', ar: 'خبير (6 سنوات فأكثر)', en: 'Senior (6+ years)', short: { ar: 'خبير', en: 'Senior' } }
  ];
  const QUALS = [
    { id: 'diploma', ar: 'دبلوم', en: 'Diploma', w: 0.1 },
    { id: 'bachelor', ar: 'بكالوريوس', en: "Bachelor's", w: 0.66 },
    { id: 'master', ar: 'ماجستير', en: "Master's", w: 0.09 },
    { id: 'none', ar: 'غير مذكور', en: 'Not stated', w: 0.15 }
  ];

  // kind: t = technical, s = soft, d = domain
  const SKILLS = {
    sql: ['SQL', 'SQL', 't'], python: ['بايثون', 'Python', 't'], excel: ['إكسل', 'Excel', 't'], powerbi: ['Power BI', 'Power BI', 't'],
    stats: ['الإحصاء', 'Statistics', 't'], viz: ['تصوير البيانات', 'Data visualization', 't'], genai: ['أدوات الذكاء الاصطناعي التوليدي', 'Generative AI tools', 't'],
    java: ['جافا', 'Java', 't'], js: ['جافاسكربت', 'JavaScript', 't'], git: ['Git', 'Git', 't'], api: ['تصميم واجهات API', 'API design', 't'],
    testing: ['اختبار البرمجيات', 'Software testing', 't'], cloud: ['الحوسبة السحابية', 'Cloud platforms', 't'], linux: ['لينكس', 'Linux', 't'],
    network: ['الشبكات', 'Networking', 't'], secops: ['مراقبة الأمن', 'Security monitoring', 't'], risk: ['إدارة المخاطر', 'Risk management', 'd'],
    devops: ['DevOps', 'DevOps', 't'], ml: ['تعلّم الآلة', 'Machine learning', 't'], mlops: ['تشغيل النماذج MLOps', 'MLOps', 't'],
    ifrs: ['معايير IFRS', 'IFRS', 'd'], erp: ['أنظمة ERP', 'ERP systems', 't'], audit: ['التدقيق', 'Auditing', 'd'], tax: ['الزكاة والضريبة', 'Zakat and tax', 'd'],
    einv: ['الفوترة الإلكترونية', 'E-invoicing', 'd'], model: ['النمذجة المالية', 'Financial modeling', 'd'], budget: ['إعداد الموازنات', 'Budgeting', 'd'],
    reqs: ['تحليل المتطلبات', 'Requirements analysis', 'd'], process: ['تحسين العمليات', 'Process improvement', 'd'], pm: ['إدارة المشاريع', 'Project management', 'd'],
    agile: ['المنهجيات الرشيقة', 'Agile methods', 'd'], hr: ['أنظمة الموارد البشرية', 'HR systems', 'd'], labor: ['نظام العمل', 'Labor law', 'd'],
    supply: ['سلاسل الإمداد', 'Supply chain', 'd'], seo: ['تحسين محركات البحث', 'SEO', 't'], ads: ['الإعلانات الرقمية', 'Digital advertising', 't'],
    content: ['صناعة المحتوى', 'Content writing', 'd'], analytics: ['تحليلات التسويق', 'Marketing analytics', 't'], automation: ['أتمتة التسويق', 'Marketing automation', 't'],
    brand: ['إدارة العلامة التجارية', 'Brand management', 'd'], cad: ['التصميم بالحاسب CAD', 'CAD', 't'], matlab: ['MATLAB', 'MATLAB', 't'],
    power: ['أنظمة القوى', 'Power systems', 'd'], structural: ['التحليل الإنشائي', 'Structural analysis', 'd'], bim: ['نمذجة معلومات البناء BIM', 'BIM', 't'],
    lean: ['لين وسيجما ستة', 'Lean Six Sigma', 'd'], safety: ['السلامة المهنية', 'Occupational safety', 'd'],
    comm: ['التواصل', 'Communication', 's'], team: ['العمل الجماعي', 'Teamwork', 's'], problem: ['حل المشكلات', 'Problem solving', 's'],
    english: ['اللغة الإنجليزية', 'English', 's'], present: ['العرض والتقديم', 'Presentation', 's']
  };

  const CERTS = {
    cloudf: ['شهادة أساسيات الحوسبة السحابية', 'Cloud fundamentals certificate'],
    secplus: ['شهادة أساسيات الأمن السيبراني', 'Security fundamentals certificate'],
    analytics: ['شهادة تحليل البيانات', 'Data analytics certificate'],
    accprof: ['زمالة محاسبية مهنية', 'Professional accountancy fellowship'],
    finpro: ['شهادة محلل مالي مهني', 'Professional financial analyst certificate'],
    auditpro: ['شهادة مدقق داخلي', 'Internal auditor certificate'],
    pmcert: ['شهادة إدارة المشاريع', 'Project management certificate'],
    hrcert: ['شهادة الموارد البشرية', 'HR professional certificate'],
    mktcert: ['شهادة التسويق الرقمي', 'Digital marketing certificate'],
    engreg: ['التسجيل المهني الهندسي', 'Professional engineering registration'],
    leancert: ['شهادة الحزام الأخضر', 'Green belt certificate']
  };

  const MAJORS = [
    { id: 'is', ar: 'نظم المعلومات', en: 'Information systems' }, { id: 'cs', ar: 'علوم الحاسب', en: 'Computer science' },
    { id: 'acc', ar: 'المحاسبة', en: 'Accounting' }, { id: 'fin', ar: 'المالية', en: 'Finance' },
    { id: 'ba', ar: 'إدارة الأعمال', en: 'Business administration' }, { id: 'mkt', ar: 'التسويق', en: 'Marketing' },
    { id: 'me', ar: 'الهندسة الميكانيكية', en: 'Mechanical engineering' }, { id: 'ee', ar: 'الهندسة الكهربائية', en: 'Electrical engineering' },
    { id: 'ce', ar: 'الهندسة المدنية', en: 'Civil engineering' }, { id: 'ie', ar: 'الهندسة الصناعية', en: 'Industrial engineering' }
  ];

  /* Roles. skills: id -> share of ads in the sample that mention it (generator probability).
     listed: skills in the reviewed occupation profile (required unless in rec). certs: [id, 'required'|'recommended'].
     pay: illustrative monthly range in SAR per level [min, max]. vol: relative ad volume. lv: entry/mid/senior mix. */
  const R = (id, sector, ar, en, o) => Object.assign({ id, sector, ar, en }, o);
  const ROLES = [
    R('data_analyst', 'tech', 'محلل بيانات', 'Data analyst', { vol: 9, lv: [.45, .4, .15], majors: ['is', 'cs', 'fin', 'ie'],
      skills: { sql: .82, excel: .7, powerbi: .55, python: .48, stats: .44, viz: .4, comm: .36, english: .3, problem: .22 },
      listed: ['sql', 'excel', 'stats', 'viz', 'python', 'comm'], rec: ['python'], certs: [['analytics', 'recommended']],
      pay: [[8000, 12000], [12000, 18000], [18000, 28000]],
      tasks: [['تنظيف البيانات وتجهيزها للتحليل', 'Clean and prepare data for analysis'], ['بناء لوحات معلومات للإدارة', 'Build dashboards for managers'], ['شرح النتائج لأصحاب القرار', 'Explain results to decision makers']] }),
    R('software_dev', 'tech', 'مطور برمجيات', 'Software developer', { vol: 11, lv: [.4, .42, .18], majors: ['cs', 'is'],
      skills: { js: .62, java: .44, python: .4, git: .58, api: .46, testing: .38, sql: .4, cloud: .26, team: .3, english: .34 },
      listed: ['js', 'git', 'api', 'testing', 'sql', 'team'], rec: ['cloud'], certs: [['cloudf', 'recommended']],
      pay: [[9000, 14000], [14000, 22000], [22000, 35000]],
      tasks: [['كتابة شيفرة قابلة للصيانة واختبارها', 'Write and test maintainable code'], ['بناء واجهات برمجة التطبيقات', 'Build application interfaces (APIs)'], ['مراجعة شيفرة الزملاء', 'Review teammates’ code']] }),
    R('cyber_analyst', 'tech', 'محلل أمن سيبراني', 'Cybersecurity analyst', { vol: 6, lv: [.3, .46, .24], majors: ['cs', 'is'],
      skills: { secops: .74, network: .66, linux: .5, risk: .44, cloud: .3, python: .24, comm: .26, english: .4 },
      listed: ['secops', 'network', 'linux', 'risk', 'comm'], rec: ['cloud'], certs: [['secplus', 'required']],
      pay: [[10000, 15000], [15000, 24000], [24000, 38000]],
      tasks: [['مراقبة التنبيهات الأمنية والتحقيق فيها', 'Monitor and investigate security alerts'], ['تقييم الثغرات', 'Assess vulnerabilities'], ['كتابة تقارير الحوادث', 'Write incident reports']] }),
    R('cloud_eng', 'tech', 'مهندس سحابة', 'Cloud engineer', { vol: 5, lv: [.22, .48, .3], majors: ['cs', 'is', 'ee'],
      skills: { cloud: .88, linux: .6, devops: .56, network: .4, python: .34, git: .38, secops: .2, english: .36 },
      listed: ['cloud', 'linux', 'devops', 'network', 'git'], rec: ['python'], certs: [['cloudf', 'required']],
      pay: [[11000, 16000], [16000, 26000], [26000, 40000]],
      tasks: [['تشغيل البنية السحابية ومراقبتها', 'Run and monitor cloud infrastructure'], ['أتمتة النشر', 'Automate deployment'], ['ضبط التكلفة والأمان', 'Control cost and security']] }),
    R('ml_eng', 'tech', 'مهندس تعلّم آلة', 'Machine learning engineer', { vol: 3, lv: [.2, .45, .35], majors: ['cs', 'is'],
      skills: { python: .9, ml: .84, stats: .5, sql: .4, mlops: .36, cloud: .38, genai: .3, english: .4 },
      listed: ['python', 'ml', 'stats', 'sql', 'mlops'], rec: ['cloud'], certs: [],
      pay: [[12000, 18000], [18000, 28000], [28000, 45000]],
      tasks: [['تدريب النماذج وتقييمها', 'Train and evaluate models'], ['نشر النماذج في الإنتاج', 'Deploy models to production'], ['مراقبة أداء النماذج', 'Monitor model performance']] }),

    R('accountant', 'finance', 'محاسب', 'Accountant', { vol: 8, lv: [.48, .37, .15], majors: ['acc'],
      skills: { ifrs: .58, excel: .74, erp: .5, tax: .42, audit: .22, comm: .28, english: .32 },
      listed: ['ifrs', 'excel', 'erp', 'tax', 'comm'], rec: [], certs: [['accprof', 'recommended']],
      pay: [[7000, 10000], [10000, 15000], [15000, 24000]],
      tasks: [['إعداد القيود والقوائم المالية', 'Prepare journal entries and financial statements'], ['مطابقة الحسابات', 'Reconcile accounts'], ['دعم الإقرارات الزكوية والضريبية', 'Support zakat and tax filings']] }),
    R('fin_analyst', 'finance', 'محلل مالي', 'Financial analyst', { vol: 5, lv: [.36, .44, .2], majors: ['fin', 'acc'],
      skills: { model: .7, excel: .84, budget: .5, powerbi: .3, ifrs: .26, present: .34, english: .4 },
      listed: ['model', 'excel', 'budget', 'present'], rec: ['powerbi'], certs: [['finpro', 'recommended']],
      pay: [[9000, 13000], [13000, 20000], [20000, 32000]],
      tasks: [['بناء النماذج المالية والتوقعات الداخلية', 'Build financial models and internal forecasts'], ['تحليل الأداء مقابل الموازنة', 'Analyse performance against budget'], ['إعداد العروض للإدارة', 'Prepare management presentations']] }),
    R('auditor', 'finance', 'مدقق داخلي', 'Internal auditor', { vol: 4, lv: [.34, .44, .22], majors: ['acc', 'fin'],
      skills: { audit: .86, risk: .58, ifrs: .4, excel: .5, comm: .38, english: .34 },
      listed: ['audit', 'risk', 'ifrs', 'comm'], rec: [], certs: [['auditpro', 'recommended']],
      pay: [[9000, 13000], [13000, 20000], [20000, 30000]],
      tasks: [['تقييم الضوابط الداخلية', 'Assess internal controls'], ['اختبار الامتثال', 'Test compliance'], ['متابعة توصيات التدقيق', 'Follow up audit recommendations']] }),
    R('tax_specialist', 'finance', 'أخصائي زكاة وضريبة', 'Zakat and tax specialist', { vol: 3, lv: [.38, .42, .2], majors: ['acc'],
      skills: { tax: .9, einv: .34, ifrs: .36, excel: .6, erp: .3, english: .26 },
      listed: ['tax', 'ifrs', 'excel'], rec: [], certs: [['accprof', 'recommended']],
      pay: [[8000, 12000], [12000, 18000], [18000, 28000]],
      tasks: [['إعداد الإقرارات', 'Prepare returns'], ['مراجعة الفواتير', 'Review invoices'], ['متابعة التحديثات التنظيمية', 'Track regulatory updates']] }),

    R('business_analyst', 'business', 'محلل أعمال', 'Business analyst', { vol: 6, lv: [.4, .42, .18], majors: ['is', 'ba'],
      skills: { reqs: .78, process: .5, sql: .3, excel: .5, agile: .34, comm: .56, present: .3, english: .4 },
      listed: ['reqs', 'process', 'excel', 'comm', 'agile'], rec: ['sql'], certs: [['pmcert', 'recommended']],
      pay: [[9000, 13000], [13000, 20000], [20000, 30000]],
      tasks: [['جمع المتطلبات وتوثيقها', 'Gather and document requirements'], ['رسم العمليات الحالية والمقترحة', 'Map current and proposed processes'], ['التنسيق بين الأعمال والتقنية', 'Coordinate between business and IT']] }),
    R('project_manager', 'business', 'مدير مشاريع', 'Project manager', { vol: 5, lv: [.12, .43, .45], majors: ['ba', 'ie', 'is', 'ce'],
      skills: { pm: .84, agile: .44, risk: .4, budget: .36, comm: .6, team: .4, english: .44 },
      listed: ['pm', 'risk', 'budget', 'comm', 'team'], rec: ['agile'], certs: [['pmcert', 'required']],
      pay: [[11000, 16000], [16000, 26000], [26000, 42000]],
      tasks: [['تخطيط النطاق والجدول', 'Plan scope and schedule'], ['إدارة المخاطر والموارد', 'Manage risks and resources'], ['رفع التقارير لأصحاب المصلحة', 'Report to stakeholders']] }),
    R('hr_specialist', 'business', 'أخصائي موارد بشرية', 'HR specialist', { vol: 4, lv: [.5, .36, .14], majors: ['ba'],
      skills: { hr: .66, labor: .5, comm: .58, excel: .4, team: .3, english: .3 },
      listed: ['hr', 'labor', 'comm', 'excel'], rec: [], certs: [['hrcert', 'recommended']],
      pay: [[7000, 10000], [10000, 15000], [15000, 23000]],
      tasks: [['إدارة التوظيف والتهيئة', 'Run hiring and onboarding'], ['تطبيق سياسات نظام العمل', 'Apply labor-law policies'], ['متابعة بيانات الموظفين', 'Maintain employee records']] }),
    R('supply_coord', 'business', 'منسق سلاسل إمداد', 'Supply chain coordinator', { vol: 4, lv: [.46, .38, .16], majors: ['ba', 'ie'],
      skills: { supply: .8, erp: .5, excel: .62, process: .34, comm: .4, english: .3 },
      listed: ['supply', 'erp', 'excel', 'comm'], rec: ['process'], certs: [['leancert', 'recommended']],
      pay: [[7000, 10000], [10000, 15000], [15000, 22000]],
      tasks: [['تخطيط المخزون', 'Plan inventory'], ['التنسيق مع الموردين', 'Coordinate with suppliers'], ['متابعة الشحنات', 'Track shipments']] }),

    R('digital_marketer', 'marketing', 'أخصائي تسويق رقمي', 'Digital marketing specialist', { vol: 6, lv: [.52, .36, .12], majors: ['mkt', 'ba'],
      skills: { ads: .72, seo: .5, analytics: .46, content: .42, automation: .2, comm: .4, english: .44 },
      listed: ['ads', 'seo', 'analytics', 'content'], rec: [], certs: [['mktcert', 'recommended']],
      pay: [[7000, 10000], [10000, 15000], [15000, 24000]],
      tasks: [['إدارة الحملات المدفوعة', 'Run paid campaigns'], ['تحسين الظهور في محركات البحث', 'Improve search visibility'], ['قياس أداء القنوات', 'Measure channel performance']] }),
    R('content_strategist', 'marketing', 'مخطط محتوى', 'Content strategist', { vol: 3, lv: [.44, .4, .16], majors: ['mkt'],
      skills: { content: .88, seo: .44, brand: .34, analytics: .26, comm: .5, english: .5 },
      listed: ['content', 'seo', 'brand', 'comm'], rec: [], certs: [],
      pay: [[7000, 10000], [10000, 14000], [14000, 21000]],
      tasks: [['تخطيط تقويم المحتوى', 'Plan the content calendar'], ['كتابة المحتوى وتحريره', 'Write and edit content'], ['مواءمة النبرة مع الهوية', 'Keep tone aligned with the brand']] }),
    R('marketing_analyst', 'marketing', 'محلل تسويق', 'Marketing analyst', { vol: 3, lv: [.4, .44, .16], majors: ['mkt', 'is', 'ba'],
      skills: { analytics: .8, excel: .6, sql: .34, powerbi: .34, stats: .3, present: .3, english: .36 },
      listed: ['analytics', 'excel', 'sql', 'stats'], rec: ['powerbi'], certs: [['analytics', 'recommended']],
      pay: [[8000, 12000], [12000, 17000], [17000, 26000]],
      tasks: [['تحليل نتائج الحملات', 'Analyse campaign results'], ['بناء تقارير الأداء', 'Build performance reports'], ['اقتراح توزيع الميزانية', 'Suggest budget allocation']] }),
    R('brand_manager', 'marketing', 'مدير علامة تجارية', 'Brand manager', { vol: 2, lv: [.1, .44, .46], majors: ['mkt', 'ba'],
      skills: { brand: .86, comm: .6, budget: .36, analytics: .3, present: .44, english: .5 },
      listed: ['brand', 'comm', 'budget', 'present'], rec: [], certs: [],
      pay: [[10000, 15000], [15000, 24000], [24000, 38000]],
      tasks: [['قيادة هوية العلامة', 'Lead the brand identity'], ['إدارة الوكالات', 'Manage agencies'], ['متابعة صحة العلامة', 'Track brand health']] }),

    R('mech_eng', 'engineering', 'مهندس ميكانيكي', 'Mechanical engineer', { vol: 5, lv: [.42, .38, .2], majors: ['me'],
      skills: { cad: .7, matlab: .3, safety: .44, process: .3, problem: .4, english: .4 },
      listed: ['cad', 'safety', 'problem'], rec: ['matlab'], certs: [['engreg', 'required']],
      pay: [[8000, 12000], [12000, 18000], [18000, 30000]],
      tasks: [['تصميم الأنظمة والقطع', 'Design systems and parts'], ['متابعة الصيانة', 'Oversee maintenance'], ['تطبيق اشتراطات السلامة', 'Apply safety requirements']] }),
    R('elec_eng', 'engineering', 'مهندس كهربائي', 'Electrical engineer', { vol: 5, lv: [.4, .4, .2], majors: ['ee'],
      skills: { power: .74, cad: .44, matlab: .34, safety: .46, problem: .36, english: .38 },
      listed: ['power', 'cad', 'safety'], rec: ['matlab'], certs: [['engreg', 'required']],
      pay: [[8000, 12000], [12000, 19000], [19000, 31000]],
      tasks: [['تصميم شبكات القوى', 'Design power networks'], ['فحص الأنظمة الكهربائية', 'Inspect electrical systems'], ['إعداد المواصفات', 'Prepare specifications']] }),
    R('civil_eng', 'engineering', 'مهندس مدني', 'Civil engineer', { vol: 6, lv: [.38, .4, .22], majors: ['ce'],
      skills: { structural: .7, cad: .6, bim: .32, safety: .5, pm: .3, english: .34 },
      listed: ['structural', 'cad', 'safety', 'pm'], rec: ['bim'], certs: [['engreg', 'required']],
      pay: [[8000, 12000], [12000, 18000], [18000, 30000]],
      tasks: [['التحليل والتصميم الإنشائي', 'Structural analysis and design'], ['الإشراف على المواقع', 'Supervise sites'], ['مراجعة المخططات', 'Review drawings']] }),
    R('ind_eng', 'engineering', 'مهندس صناعي', 'Industrial engineer', { vol: 4, lv: [.44, .38, .18], majors: ['ie'],
      skills: { process: .72, lean: .46, excel: .5, supply: .34, stats: .3, problem: .4 },
      listed: ['process', 'excel', 'stats', 'problem'], rec: ['lean'], certs: [['leancert', 'recommended'], ['engreg', 'required']],
      pay: [[8000, 12000], [12000, 18000], [18000, 28000]],
      tasks: [['تحسين خطوط الإنتاج', 'Improve production lines'], ['قياس الإنتاجية', 'Measure productivity'], ['تقليل الهدر', 'Reduce waste']] })
  ];

  /* Fictional organizations for career connections. route: 'active' = verified active vacancy (checked date),
     'page' = official careers page checked, 'none' = no checked route. */
  const ORGS = [
    { id: 'o1', ar: 'وادي للتحليلات', en: 'Wadi Analytics', sector: 'tech', region: 'riyadh', roles: ['data_analyst', 'ml_eng'], majors: ['is', 'cs'], route: 'active', checked: '2026-11-28' },
    { id: 'o2', ar: 'سدو للحلول الرقمية', en: 'Sadu Digital', sector: 'tech', region: 'makkah', roles: ['software_dev', 'cloud_eng'], majors: ['cs', 'is'], route: 'page', checked: '2026-11-26' },
    { id: 'o3', ar: 'درع للأمن', en: 'Dir’ Security', sector: 'tech', region: 'east', roles: ['cyber_analyst'], majors: ['cs', 'is'], route: 'page', checked: '2026-11-20' },
    { id: 'o4', ar: 'مصرف الواحة', en: 'Oasis Bank', sector: 'finance', region: 'riyadh', roles: ['fin_analyst', 'auditor', 'data_analyst'], majors: ['fin', 'acc', 'is'], route: 'active', checked: '2026-11-27' },
    { id: 'o5', ar: 'نخلة للمحاسبة', en: 'Nakhla Accounting', sector: 'finance', region: 'makkah', roles: ['accountant', 'tax_specialist'], majors: ['acc'], route: 'page', checked: '2026-11-18' },
    { id: 'o6', ar: 'قمة للاستشارات', en: 'Qimma Consulting', sector: 'business', region: 'riyadh', roles: ['business_analyst', 'project_manager'], majors: ['ba', 'is', 'ie'], route: 'page', checked: '2026-11-25' },
    { id: 'o7', ar: 'رمال اللوجستية', en: 'Rimal Logistics', sector: 'business', region: 'east', roles: ['supply_coord', 'hr_specialist'], majors: ['ba', 'ie'], route: 'none', checked: '2026-11-10' },
    { id: 'o8', ar: 'صدى للتسويق', en: 'Sada Marketing', sector: 'marketing', region: 'riyadh', roles: ['digital_marketer', 'content_strategist', 'marketing_analyst'], majors: ['mkt', 'ba'], route: 'page', checked: '2026-11-22' },
    { id: 'o9', ar: 'بنيان للهندسة', en: 'Bunyan Engineering', sector: 'engineering', region: 'makkah', roles: ['civil_eng', 'mech_eng'], majors: ['ce', 'me'], route: 'active', checked: '2026-11-29' },
    { id: 'o10', ar: 'طاقة الشمال', en: 'North Energy', sector: 'engineering', region: 'qassim', roles: ['elec_eng', 'ind_eng'], majors: ['ee', 'ie'], route: 'page', checked: '2026-11-19' }
  ];

  const SOURCES = {
    ads1: { ar: 'عينة إعلانات وظيفية اصطناعية، النسخة 1', en: 'Synthetic job-ad sample, version 1', date: '2026-10-22' },
    ads2: { ar: 'دفعة إعلانات اصطناعية، النسخة 2', en: 'Synthetic job-ad batch, version 2', date: '2026-12-01' },
    facts: { ar: 'ملفات المهن المراجَعة (توضيحية)', en: 'Reviewed occupation profiles (illustrative)', date: '2026-11-15' },
    pay: { ar: 'رواتب منشورة في الإعلانات الاصطناعية', en: 'Salaries posted in the synthetic ads', date: '2026-10-22' }
  };

  /* Seeded generator: the same numbers on every load. */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pick(r, items, wKey) { let x = r() * items.reduce((s, i) => s + (wKey ? i[wKey] : i), 0); for (let k = 0; k < items.length; k++) { x -= wKey ? items[k][wKey] : items[k]; if (x <= 0) return k; } return items.length - 1; }

  function makeAds(version, total, seed, extraSkill) {
    const r = rng(seed), ads = [], volSum = ROLES.reduce((s, x) => s + x.vol, 0);
    ROLES.forEach(role => {
      const n = Math.round(total * role.vol / volSum);
      for (let i = 0; i < n; i++) {
        const lvl = LEVELS[pick(r, role.lv)].id;
        const region = r() < 0.07 ? null : REGIONS[pick(r, REGIONS, 'w')].id;           // 7% of ads give no region
        const qual = QUALS[pick(r, QUALS, 'w')].id;
        const skills = Object.keys(role.skills).filter(s => r() < role.skills[s]);
        if (extraSkill && extraSkill[role.id] && r() < extraSkill[role.id][1]) skills.push(extraSkill[role.id][0]);
        let pay = null;
        if (r() < 0.32) { const [lo, hi] = role.pay[LEVELS.findIndex(l => l.id === lvl)]; pay = Math.round((lo + (hi - lo) * (0.15 + 0.7 * r())) / 250) * 250; }
        ads.push({ id: `${version}-${ads.length + 1}`, version, role: role.id, sector: role.sector, level: lvl, region, qual, skills, pay });
      }
    });
    return ads;
  }
  const ADS_V1 = makeAds(1, 1240, 33, null);
  // Version 2 batch, waiting for the data steward: new ads, some with newly listed skills.
  const BATCH_V2 = makeAds(2, 160, 499, { data_analyst: ['genai', .38], accountant: ['einv', .4], digital_marketer: ['automation', .42], ind_eng: ['lean', .5], software_dev: ['genai', .2] });
  const BATCH_CHECKS = { missingRegion: BATCH_V2.filter(a => !a.region).length, duplicates: 4, unpermitted: 6 };
  // Profile changes the batch proposes; each one, once approved, becomes an update for followers of that sector.
  const PROPOSED = [
    { id: 'p1', role: 'data_analyst', skill: 'genai', status: 'recommended', span: { ar: '«خبرة في استخدام أدوات الذكاء الاصطناعي التوليدي في التحليل»', en: '“experience using generative AI tools for analysis”' } },
    { id: 'p2', role: 'accountant', skill: 'einv', status: 'required', span: { ar: '«معرفة بمتطلبات الفوترة الإلكترونية»', en: '“knowledge of e-invoicing requirements”' } },
    { id: 'p3', role: 'digital_marketer', skill: 'automation', status: 'recommended', span: { ar: '«إعداد رحلات أتمتة التسويق»', en: '“setting up marketing automation journeys”' } }
  ];
  const HISTORY = [
    { id: 'u0', sector: 'tech', role: 'data_analyst', skill: 'powerbi', status: 'listed', approved: '2026-10-22', source: 'facts' }
  ];

  /* ---- Query layer: every number on screen comes from here. ---- */
  const state = { published: false, approved: [] };
  const roleById = Object.fromEntries(ROLES.map(r => [r.id, r]));
  function ads(version) { return version === 2 && state.published ? ADS_V1.concat(BATCH_V2) : ADS_V1; }
  function filter(list, f) {
    return list.filter(a => (!f.sector || a.sector === f.sector) && (!f.role || a.role === f.role) && (!f.level || a.level === f.level) &&
      (!f.region || (f.region === 'unknown' ? !a.region : a.region === f.region)));
  }
  function countBy(list, key) { const m = {}; list.forEach(a => { const k = a[key] == null ? 'unknown' : a[key]; m[k] = (m[k] || 0) + 1; }); return m; }
  function skillShare(list, limit) {
    const m = {}; list.forEach(a => a.skills.forEach(s => { m[s] = (m[s] || 0) + 1; }));
    return Object.entries(m).map(([id, n]) => ({ id, n, share: list.length ? n / list.length : 0 })).sort((a, b) => b.n - a.n).slice(0, limit || 99);
  }
  function quantile(sorted, q) { if (!sorted.length) return null; const p = (sorted.length - 1) * q, b = Math.floor(p); return sorted[b] + ((sorted[b + 1] ?? sorted[b]) - sorted[b]) * (p - b); }
  function pay(list) {
    return LEVELS.map(l => { const v = list.filter(a => a.level === l.id && a.pay).map(a => a.pay).sort((x, y) => x - y);
      return { level: l.id, n: v.length, p25: quantile(v, .25), median: quantile(v, .5), p75: quantile(v, .75) }; });
  }
  function query(f) {
    const version = f.version || (state.published ? 2 : 1), list = filter(ads(version), f);
    return { version, n: list.length, list, byRole: countBy(list, 'role'), bySector: countBy(list, 'sector'), byLevel: countBy(list, 'level'),
      byRegion: countBy(list, 'region'), byQual: countBy(list, 'qual'), skills: skillShare(list), pay: pay(list), withPay: list.filter(a => a.pay).length };
  }
  function listedSkills(roleId) {
    const r = roleById[roleId], extra = state.approved.filter(p => p.role === roleId).map(p => p.skill);
    return r.listed.concat(extra.filter(s => !r.listed.includes(s)));
  }
  function suggestions(majorId) { return ROLES.filter(r => r.majors.includes(majorId)); }
  function compareDeclared(roleId, declared) {
    const listed = listedSkills(roleId), d = new Set(declared);
    return { matched: listed.filter(s => d.has(s)), missing: listed.filter(s => !d.has(s)) };
  }
  function matchOrgs(profile) {
    return ORGS.map(o => {
      const reasons = [], unmatched = [];
      (o.majors.includes(profile.major) ? reasons : unmatched).push('major');
      const roleHit = profile.role && o.roles.includes(profile.role);
      const skillHit = o.roles.some(rid => compareDeclared(rid, profile.skills).matched.length >= 2);
      (roleHit || skillHit ? reasons : unmatched).push('skills');
      (o.region === profile.region ? reasons : unmatched).push('region');
      if (profile.sector && o.sector === profile.sector) reasons.push('sector');
      return { org: o, reasons, unmatched, score: reasons.length };
    }).filter(m => m.reasons.includes('major') || m.reasons.includes('skills')).sort((a, b) => b.score - a.score);
  }

  window.BayyinaData = {
    SECTORS, REGIONS, LEVELS, QUALS, SKILLS, CERTS, MAJORS, ROLES, ORGS, SOURCES, PROPOSED, HISTORY, BATCH_V2, BATCH_CHECKS,
    roleById, state, query, listedSkills, suggestions, compareDeclared, matchOrgs,
    MIN_GROUP: 25 // smaller groups are not compared (FR-26)
  };
})();
