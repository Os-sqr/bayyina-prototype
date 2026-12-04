/* Simulated career assistant. It is NOT a language model: it reads the question with simple rules, calls the same three
   read-only tools the report specifies (reviewedFacts, sampleMetrics, connections) on the synthetic dataset, and writes
   the answer from templates. A real provider can replace `simulated` later: it receives (question, context, tools) and
   must return the same Answer shape { lang, intent, paras, facts, bars, links, tools, gap }. */
(function (D) {
  'use strict';
  const MIN_PAY = 5;
  const norm = s => (s || '').toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  const noAl = s => s.replace(/(^|\s)(وال|بال|لل|ال)/g, '$1');
  const has = (q, w) => { const n = norm(w); return q.includes(n) || noAl(q).includes(noAl(n)); };
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const pct = x => Math.round(x * 100) + '%';
  const sar = x => Math.round(x).toLocaleString('en-US');

  const tools = {
    reviewedFacts: roleId => { const r = D.roleById[roleId]; return { role: r, listed: D.listedSkills(roleId), certs: r.certs, tasks: r.tasks }; },
    sampleMetrics: f => D.query(f),
    connections: p => D.matchOrgs(p)
  };

  const SECTOR_WORDS = { tech: ['تقنيه', 'حاسب', 'تكنولوجيا', 'technology', 'tech', 'computer', 'it sector'], finance: ['ماليه', 'محاسبه', 'finance', 'accounting', 'banking'],
    business: ['اعمال', 'اداره', 'business', 'administration', 'management'], marketing: ['تسويق', 'marketing'], engineering: ['هندسه', 'engineering'] };
  const ALIAS = { data_analyst: ['محلل بيانات', 'data analyst', 'analyst data'], software_dev: ['مبرمج', 'مطور', 'developer', 'programmer', 'software engineer'],
    cyber_analyst: ['امن سيبراني', 'سيبراني', 'cyber', 'security analyst'], cloud_eng: ['سحابه', 'cloud'], ml_eng: ['تعلم اله', 'تعلم الاله', 'machine learning', 'ml engineer', 'ai engineer'],
    accountant: ['محاسب', 'accountant'], fin_analyst: ['محلل مالي', 'financial analyst'], auditor: ['مدقق', 'auditor'], tax_specialist: ['زكاه', 'ضريبه', 'tax'],
    business_analyst: ['محلل اعمال', 'business analyst'], project_manager: ['مدير مشاريع', 'مدير مشروع', 'project manager'], hr_specialist: ['موارد بشريه', 'hr ', 'human resources'],
    supply_coord: ['سلاسل امداد', 'سلاسل الامداد', 'supply chain', 'logistics'], digital_marketer: ['تسويق رقمي', 'digital market'], content_strategist: ['محتوي', 'content'],
    marketing_analyst: ['محلل تسويق', 'marketing analyst'], brand_manager: ['علامه تجاريه', 'brand'], mech_eng: ['ميكانيك', 'mechanical'], elec_eng: ['كهربا', 'electrical'],
    civil_eng: ['مدني', 'civil'], ind_eng: ['صناعي', 'industrial'] };
  const ROLE_ORDER = ['data_analyst', 'fin_analyst', 'business_analyst', 'marketing_analyst', 'cyber_analyst', 'digital_marketer', 'content_strategist', 'project_manager', 'brand_manager',
    'software_dev', 'cloud_eng', 'ml_eng', 'tax_specialist', 'auditor', 'accountant', 'hr_specialist', 'supply_coord', 'mech_eng', 'elec_eng', 'civil_eng', 'ind_eng'];

  function findRoles(q) {
    const out = [];
    ROLE_ORDER.forEach(id => { const r = D.roleById[id]; const words = [r.ar, r.en].concat(ALIAS[id] || []);
      const at = Math.min(...words.map(w => { const n = norm(w); let i = q.indexOf(n); if (i < 0) i = noAl(q).indexOf(noAl(n)); return i < 0 ? 1e9 : i; }));
      if (at < 1e9 && !out.some(o => o.id === id)) out.push({ id, at }); });
    // a longer, more specific match wins over a contained one (e.g. "financial analyst" over "analyst")
    return out.sort((a, b) => a.at - b.at).map(o => o.id).filter((id, i, arr) => !(id === 'accountant' && arr.includes('tax_specialist') && false));
  }
  function findSkills(q) { return Object.entries(D.SKILLS).filter(([id, s]) => id !== 'english' && (has(q, s[0]) || new RegExp(`(^|[^a-z])${s[1].toLowerCase()}([^a-z]|$)`).test(q))).map(([id]) => id); }
  function findSector(q) { return Object.keys(SECTOR_WORDS).find(k => SECTOR_WORDS[k].some(w => q.includes(norm(w)))) || null; }
  function findRegion(q) { const r = D.REGIONS.find(x => has(q, x.ar) || q.includes(x.en.toLowerCase())); return r ? r.id : null; }

  function intentOf(q, roles) {
    const t = re => re.test(q);
    if (t(/مستقبل|بعد \d+ سن|خلال \d+ سن|سيزيد|هل سيرتفع|توقع|future|forecast|predict|will .{0,20}(grow|increase|rise)|in 20\d\d/)) return 'forecast';
    if (t(/راتب|رواتب|اجر|دخل|salary|salaries|\bpay\b|\bearn|\bincome/)) return 'salary';
    if (roles.length >= 2 || t(/قارن|مقارنه|الفرق بين|مقابل|compare|difference between|\bvs\b|versus/)) return 'compare';
    if (t(/شهاد|certif/)) return 'certs';
    if (t(/شركه|شركات|جهه|جهات|اتقدم|تقديم|وظيفه شاغره|توظيف|company|companies|employer|hiring|apply|vacanc/)) return 'connect';
    if (t(/(^|[^a-z])gap([^a-z]|$)|ينقصني|ناقص|فجوه/)) return 'gap';
    if (t(/اتعلم|تعلم|ابدا|اطور|خطوه|learn|next skill|improve|start with|roadmap/)) return 'next';
    if (t(/اعرف|عندي|اتقن|مهاراتي|i know|my skills|i have|i can|gap|ينقصني|ناقص/)) return 'gap';
    if (t(/منطقه|مدينه|اين|وين|region|city|where/) || findRegion(q)) return 'region';
    return 'requirements';
  }

  function L(lang) { return (ar, en) => lang === 'ar' ? ar : en; }
  const nm = (lang, o) => lang === 'ar' ? o.ar : o.en;
  const sk = (lang, id) => D.SKILLS[id][lang === 'ar' ? 0 : 1];
  const listJoin = (lang, arr) => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(lang === 'ar' ? '، ' : ', ') + (lang === 'ar' ? ' و' : ' and ') + arr[arr.length - 1];

  function respond(question, ctx) {
    const raw = question.trim(), q = norm(raw);
    const lang = /[؀-ۿ]/.test(raw) ? 'ar' : (/[a-z]/i.test(raw) ? 'en' : ctx.lang);
    const t = L(lang), v = hash(q) % 3;
    const roles = findRoles(q), intent = intentOf(q, roles), sector = findSector(q), region = findRegion(q), qSkills = findSkills(q).filter(id => !roles.some(r => norm(D.roleById[r].en).includes(D.SKILLS[id][1].toLowerCase()) || norm(D.roleById[r].ar).includes(norm(D.SKILLS[id][0]))));
    const used = [], A = { lang, intent, paras: [], facts: [], bars: null, links: [], tools: used, gap: false };
    const call = (name, arg, label) => { used.push({ name, label }); return tools[name](arg); };
    const ver = D.state.published ? 2 : 1, vLabel = t(`العينة، النسخة ${ver}`, `Sample v${ver}`), fLabel = t('ملف مراجَع', 'Reviewed profile');
    let roleId = roles[0] || null, fromCtx = false;

    if (intent === 'forecast') {
      A.paras.push(t('لا أستطيع توقع الطلب المستقبلي. البيانات عينة إعلانات بلا تواريخ كافية، وبيّنة لا تقدم توقعات غير مدعومة.',
        'I can’t forecast future demand. The data is a sample of ads without enough dates, and Bayyina makes no unsupported forecasts.'));
      A.paras.push(t('أستطيع أن أعرض ما تطلبه الإعلانات الحالية في العينة لمهنة أو قطاع.', 'I can show what the current ads in the sample ask for in an occupation or sector.'));
      A.gap = true; A.links.push({ label: t('افتح تحليلات السوق', 'Open market analytics'), href: '#analytics' });
      return A;
    }
    if (!roleId && sector && !['compare', 'connect'].includes(intent)) return sectorAnswer(A, t, lang, sector, call, vLabel);
    if (!roleId && intent !== 'connect') {
      if (/اصير|اصبح|اشتغل|مهنه |وظيفه |become|career as|work as|job as|role of/.test(q + ' ')) {
        {
          A.gap = true;
          A.paras.push(t('لا يوجد ملف مراجَع لهذه المهنة في بيانات النموذج، فلن أخمّن إجابة.', 'There is no reviewed profile for this occupation in the prototype data, so I won’t guess an answer.'));
          A.paras.push(t('المهن المغطاة موزعة على خمسة قطاعات: ', 'Covered occupations span five sectors: ') + listJoin(lang, D.SECTORS.map(s => nm(lang, s))) + '.');
          A.links.push({ label: t('تصفح المهن', 'Browse occupations'), href: '#explore' });
          return A;
        }
      } else if (ctx.role) { roleId = ctx.role; fromCtx = true; }
    }
    if (!roleId && intent !== 'connect') {
      A.paras.push(t('اختر مهنة من الشريط العلوي أو اذكرها في سؤالك، مثل: «وش يحتاج محلل البيانات؟»', 'Pick an occupation in the bar above or name it, for example: “What does a data analyst need?”'));
      return A;
    }
    const role = roleId ? D.roleById[roleId] : null, lowFirst = s => lang === 'en' ? s.charAt(0).toLowerCase() + s.slice(1) : s, rn = role ? lowFirst(nm(lang, role)) : '';
    if (fromCtx) A.paras.push(`<span class="muted small">${t('أجيب عن المهنة المختارة: ', 'Answering for the selected occupation: ')}${rn}</span>`);

    if (intent === 'salary') {
      const m = call('sampleMetrics', { role: roleId }, t('رواتب ', 'Salaries for ') + rn);
      const rows = m.pay.filter(p => p.n >= MIN_PAY);
      A.paras.push([t(`هذه رواتب منشورة في إعلانات اصطناعية لمهنة ${rn}، وهي توضيحية فقط.`, `These are salaries posted in synthetic ads for ${rn}, for illustration only.`),
        t(`نطاقات الرواتب لمهنة ${rn} في العينة الاصطناعية:`, `Posted salary ranges for ${rn} in the synthetic sample:`),
        t(`من ${m.withPay} إعلانًا ذكر راتبًا لمهنة ${rn}:`, `${m.withPay} ads for ${rn} state a salary:`)][v]);
      m.pay.forEach(p => { const l = D.LEVELS.find(x => x.id === p.level);
        A.facts.push({ text: p.n >= MIN_PAY ? `${l.short[lang]}: ${sar(p.p25)} – ${sar(p.p75)} ${t('ريال، والوسيط', 'SAR, median')} ${sar(p.median)} (${p.n} ${t('إعلان', 'ads')})` : `${l.short[lang]}: ${t('عدد قليل لا يكفي', 'too few salaries to show')} (${p.n})`, cite: vLabel }); });
      A.paras.push(`<span class="pill">${t('بيانات توضيحية خارج متطلبات IS 498', 'Illustrative data, outside the IS 498 requirements')}</span>`);
      if (!rows.length) A.gap = true;
      A.links.push({ label: t('نطاقات الرواتب في التحليلات', 'Salary ranges in analytics'), href: '#analytics' });
      return A;
    }
    if (intent === 'compare') {
      const r2 = roles[1] ? roles[1] : (roleId !== ctx.role ? ctx.role : null);
      if (!r2) { A.paras.push(t('اذكر مهنتين للمقارنة، مثل: «قارن محلل البيانات ومحلل الأعمال».', 'Name two occupations, for example: “Compare data analyst and business analyst”.')); return A; }
      const a = call('reviewedFacts', roleId, rn), b = call('reviewedFacts', r2, nm(lang, D.roleById[r2]));
      const ma = call('sampleMetrics', { role: roleId }, rn).n, mb = tools.sampleMetrics({ role: r2 }).n;
      const shared = a.listed.filter(s => b.listed.includes(s)), onlyA = a.listed.filter(s => !b.listed.includes(s)), onlyB = b.listed.filter(s => !a.listed.includes(s));
      const n2 = lowFirst(nm(lang, D.roleById[r2]));
      A.paras.push(t(`${rn} و${n2} يشتركان في ${shared.length} من مهارات الملف المراجَع.`, `The ${rn} and ${n2} profiles share ${shared.length} reviewed skills.`));
      A.facts.push({ text: t('مشتركة: ', 'Shared: ') + (shared.map(s => sk(lang, s)).join(lang === 'ar' ? '، ' : ', ') || t('لا شيء', 'none')), cite: fLabel });
      A.facts.push({ text: t(`فقط في ${rn}: `, `Only in ${rn}: `) + onlyA.map(s => sk(lang, s)).join(lang === 'ar' ? '، ' : ', '), cite: fLabel });
      A.facts.push({ text: t(`فقط في ${n2}: `, `Only in ${n2}: `) + onlyB.map(s => sk(lang, s)).join(lang === 'ar' ? '، ' : ', '), cite: fLabel });
      A.facts.push({ text: t(`الإعلانات في العينة: ${rn} ${ma}، ${n2} ${mb}`, `Ads in the sample: ${rn} ${ma}, ${n2} ${mb}`), cite: vLabel });
      A.links.push({ label: t('قارن في صفحة المهن', 'Compare on the occupations page'), href: `#explore/${roleId}/${r2}` });
      return A;
    }
    if (intent === 'certs') {
      const f = call('reviewedFacts', roleId, rn);
      if (!f.certs.length) { A.paras.push(t(`لا توجد شهادة في الملف المراجَع لمهنة ${rn}.`, `The reviewed ${rn} profile lists no certificate.`)); A.gap = true; return A; }
      A.paras.push(t(`الملف المراجَع لمهنة ${rn} يفرّق بين الشهادات المطلوبة والموصى بها:`, `The reviewed ${rn} profile separates required from recommended certificates:`));
      f.certs.forEach(([c, s]) => A.facts.push({ text: `${D.CERTS[c][lang === 'ar' ? 0 : 1]} · ${s === 'required' ? t('مطلوبة', 'required') : t('موصى بها', 'recommended')}`, cite: fLabel }));
      return A;
    }
    if (intent === 'connect') {
      const prof = { major: ctx.major, skills: ctx.skills, region: ctx.region, role: roleId || ctx.role, sector: sector || ctx.sector };
      const m = call('connections', prof, t('جهات مطابقة لملفك', 'Organizations matching your profile')).slice(0, 3);
      if (!m.length) { A.gap = true; A.paras.push(t('لا توجد جهة مطابقة لملفك الحالي.', 'No organization matches your current profile.')); return A; }
      A.paras.push(t('أقرب الجهات لملفك (كلها خيالية). التقديم يكون في موقع الجهة نفسه:', 'The closest organizations to your profile (all fictional). You apply on their own sites:'));
      const T = window.BayyinaText[lang];
      m.forEach(x => A.facts.push({ text: `${nm(lang, x.org)}: ${t('يتطابق في', 'matches on')} ${listJoin(lang, x.reasons.map(r => T.reasons[r]))}`, cite: x.org.route === 'active' ? T.routeActive : x.org.route === 'page' ? T.routePage : T.routeNone }));
      A.links.push({ label: t('افتح الروابط المهنية', 'Open career connections'), href: '#connections' });
      return A;
    }
    if (intent === 'gap' || intent === 'next') {
      const declared = Array.from(new Set(qSkills.concat(intent === 'gap' && qSkills.length ? [] : ctx.skills)));
      const f = call('reviewedFacts', roleId, rn), m = call('sampleMetrics', { role: roleId }, rn);
      const share = id => (m.skills.find(s => s.id === id) || { share: 0 }).share;
      const cmp = D.compareDeclared(roleId, declared), missing = cmp.missing.slice().sort((a, b) => share(b) - share(a));
      if (!declared.length) A.paras.push(t('لم تذكر مهارات، فاعتمدت على الملف المراجَع فقط.', 'You listed no skills, so I used the reviewed profile only.'));
      A.paras.push(intent === 'next'
        ? t(`ابدأ بما يتكرر أكثر في إعلانات ${rn} ولم تذكره بعد:`, `Start with what ${rn} ads mention most that you haven’t listed:`)
        : t(`مقارنة ما ذكرته بالملف المراجَع لمهنة ${rn}، دون درجة أو حكم على كفاءتك:`, `What you listed against the reviewed ${rn} profile, with no score or judgement of your ability:`));
      if (cmp.matched.length) A.facts.push({ text: t('ذكرتها: ', 'You listed: ') + cmp.matched.map(s => sk(lang, s)).join(lang === 'ar' ? '، ' : ', '), cite: fLabel });
      missing.forEach(s => A.facts.push({ text: `${sk(lang, s)} · ${t('في', 'in')} ${pct(share(s))} ${t('من الإعلانات', 'of ads')}`, cite: vLabel }));
      if (!missing.length) A.paras.push(t('ذكرت كل مهارات الملف المراجَع.', 'You listed every skill in the reviewed profile.'));
      A.links.push({ label: t('افتح ملف المهنة', 'Open the occupation profile'), href: `#explore/${roleId}` });
      return A;
    }
    if (intent === 'region') {
      const m = call('sampleMetrics', { role: roleId }, rn), groups = D.REGIONS.map(r => ({ r, n: m.byRegion[r.id] || 0 }));
      const small = groups.filter(g => g.n < D.MIN_GROUP);
      if (region) { const g = groups.find(x => x.r.id === region);
        A.paras.push(t(`في العينة ${g.n} إعلانًا لمهنة ${rn} في ${nm(lang, g.r)} من أصل ${m.n}.`, `The sample has ${g.n} ${rn} ads in ${nm(lang, g.r)}, out of ${m.n}.`)); }
      else A.paras.push(t(`توزيع إعلانات ${rn} على المناطق في العينة:`, `How ${rn} ads spread across regions in the sample:`));
      groups.forEach(g => A.facts.push({ text: `${nm(lang, g.r)}: ${g.n} ${t('إعلان', 'ads')}`, cite: vLabel }));
      A.facts.push({ text: `${t('بلا منطقة', 'No region')}: ${m.byRegion.unknown || 0}`, cite: vLabel });
      if (small.length) A.paras.push(t(`لا أقارن بين المناطق لأن ${small.length} منها أقل من ${D.MIN_GROUP} إعلانًا.`, `I don’t compare regions, because ${small.length} of them have fewer than ${D.MIN_GROUP} ads.`));
      return A;
    }
    // requirements (default)
    const f = call('reviewedFacts', roleId, rn), m = call('sampleMetrics', { role: roleId }, rn);
    const share = id => (m.skills.find(s => s.id === id) || { share: 0 }).share;
    const top = f.listed.slice().sort((a, b) => share(b) - share(a));
    const lv = D.LEVELS.map(l => (m.byLevel[l.id] || 0) / (m.n || 1));
    A.paras.push([
      t(`الملف المراجَع لمهنة ${rn} يذكر ${f.listed.length} مهارات، وأكثرها تكرارًا في الإعلانات ${listJoin(lang, top.slice(0, 3).map(s => sk(lang, s)))}.`,
        `The reviewed ${rn} profile lists ${f.listed.length} skills; the ads mention ${listJoin(lang, top.slice(0, 3).map(s => sk(lang, s)))} most.`),
      t(`لمهنة ${rn}: أهم المهارات حسب العينة ${listJoin(lang, top.slice(0, 3).map(s => sk(lang, s)))}، ومعها ${f.listed.length - 3} مهارات أخرى في الملف.`,
        `For the ${rn} role, the sample puts ${listJoin(lang, top.slice(0, 3).map(s => sk(lang, s)))} first, with ${f.listed.length - 3} more skills in the profile.`),
      t(`من ${m.n} إعلانًا لمهنة ${rn} في العينة، تتكرر ${listJoin(lang, top.slice(0, 3).map(s => sk(lang, s)))} أكثر من غيرها.`,
        `Across ${m.n} ${rn} ads in the sample, ${listJoin(lang, top.slice(0, 3).map(s => sk(lang, s)))} come up most.`)][v]);
    A.paras.push(t(`${pct(lv[0])} من الإعلانات للمبتدئين، و${pct(lv[1])} للمتوسطين، و${pct(lv[2])} للخبراء.`,
      `${pct(lv[0])} of the ads are entry level, ${pct(lv[1])} mid level and ${pct(lv[2])} senior.`));
    f.tasks.slice(0, 2).forEach(tk => A.facts.push({ text: tk[lang === 'ar' ? 0 : 1], cite: fLabel }));
    f.certs.forEach(([c, s]) => A.facts.push({ text: `${D.CERTS[c][lang === 'ar' ? 0 : 1]} · ${s === 'required' ? t('مطلوبة', 'required') : t('موصى بها', 'recommended')}`, cite: fLabel }));
    A.bars = { title: t(`المهارات في إعلانات ${rn}`, `Skills in ${rn} ads`), rows: top.map(s => ({ label: sk(lang, s), value: share(s) })) };
    A.links.push({ label: t('ملف المهنة', 'Occupation profile'), href: `#explore/${roleId}` }, { label: t('التحليلات', 'Analytics'), href: '#analytics' });
    return A;
  }

  function sectorAnswer(A, t, lang, sector, call, vLabel) {
    const s = D.SECTORS.find(x => x.id === sector), m = call('sampleMetrics', { sector }, nm(lang, s));
    const roles = Object.entries(m.byRole).sort((a, b) => b[1] - a[1]);
    A.paras.push(t(`في قطاع ${nm(lang, s)} ${m.n} إعلانًا في العينة، موزعة على ${roles.length} مهن.`, `${nm(lang, s)} has ${m.n} ads in the sample across ${roles.length} occupations.`));
    roles.forEach(([id, n]) => A.facts.push({ text: `${nm(lang, D.roleById[id])}: ${n} ${t('إعلان', 'ads')}`, cite: vLabel }));
    A.bars = { title: t('أكثر المهارات ذكرًا في القطاع', 'Most mentioned skills in the sector'), rows: m.skills.slice(0, 6).map(x => ({ label: sk(lang, x.id), value: x.share })) };
    A.links.push({ label: t('حلّل القطاع', 'Analyse the sector'), href: '#analytics' });
    return A;
  }

  function prompts(ctx) {
    const lang = ctx.lang, t = L(lang), r = ctx.role ? D.roleById[ctx.role] : D.roleById.data_analyst, rn = nm(lang, r);
    const other = D.ROLES.find(x => x.sector === r.sector && x.id !== r.id) || D.roleById.business_analyst;
    return [
      t(`وش يحتاج ${rn}؟`, `What does a ${rn.toLowerCase()} need?`),
      t(`أعرف ${D.SKILLS[r.listed[0]][0]} و${D.SKILLS[r.listed[1] || 'excel'][0]}، وش أتعلم بعدها لأصير ${rn}؟`, `I know ${D.SKILLS[r.listed[0]][1]} and ${D.SKILLS[r.listed[1] || 'excel'][1]}. What should I learn next to become a ${rn.toLowerCase()}?`),
      t(`قارن ${rn} و${nm(lang, other)}`, `Compare ${rn.toLowerCase()} and ${nm(lang, other).toLowerCase()}`),
      t(`كم راتب ${rn}؟`, `What does a ${rn.toLowerCase()} earn?`),
      t(`هل سيزيد الطلب على ${rn} بعد خمس سنوات؟`, `Will demand for ${rn.toLowerCase()}s grow in five years?`)
    ];
  }

  window.BayyinaAssistant = { provider: 'simulated', respond, prompts, tools };
})(window.BayyinaData);
