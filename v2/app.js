/* Bayyina v2 prototype: state, routing and the six views. Every number is read from BayyinaData.query(). */
(function (D, TXT, C, AI) {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = C.esc, pct = C.pct, fmt = n => Math.round(n).toLocaleString('en-US');
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem('bayyina.' + k); localStorage.setItem('bayyina.' + k, v); } catch (e) { return null; } };

  const S = {
    lang: store('lang') || 'ar', theme: store('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
    sector: 'tech', role: 'data_analyst', profile: { major: 'is', region: 'riyadh', skills: ['sql', 'excel', 'comm'] },
    an: { sector: '', region: '', level: '', version: 0, compare: 'finance', explain: false },
    compareRole: '', chat: [], rated: {}, follows: ['tech'], read: new Set(),
    acct: { email: '', draft: '', error: false, confirmed: false, on: false },
    rv: { stage: 0, decisions: {}, outcome: '' }, updates: D.HISTORY.slice()
  };
  const T = () => TXT[S.lang], nm = o => (S.lang === 'ar' ? o.ar : o.en), sk = id => D.SKILLS[id][S.lang === 'ar' ? 0 : 1];
  const VIEWS = ['assistant', 'explore', 'analytics', 'connections', 'updates', 'review'];
  const route = () => { const [v, a, b] = (location.hash.slice(1) || 'assistant').split('/'); return { view: VIEWS.includes(v) ? v : 'assistant', a, b }; };

  /* ---------- shell ---------- */
  function shell() {
    const t = T();
    document.documentElement.lang = S.lang; document.documentElement.dir = t.dir; document.documentElement.dataset.theme = S.theme;
    $('#skip').textContent = t.skip; $('#synthetic').textContent = t.synthetic;
    $('#langBtn').textContent = t.other; $('#langBtn').setAttribute('aria-label', t.lang);
    $('#themeBtn').setAttribute('aria-label', t.theme); $('#themeBtn').setAttribute('aria-pressed', S.theme === 'dark');
    $('#nav').setAttribute('aria-label', S.lang === 'ar' ? 'التنقل الرئيسي' : 'Main navigation');
    const cur = route().view;
    $('#nav').innerHTML = VIEWS.map((v, i) => `<a href="#${v}" ${v === cur ? 'aria-current="page"' : ''}><i>0${i + 1}</i>${t.nav[i]}</a>`).join('') + `<p class="foot">${t.navFoot}</p>`;
    const cx = $('#context'); if (cx) cx.innerHTML = `<label>${t.sector}<select id="ctxSector">${D.SECTORS.map(s => `<option value="${s.id}" ${s.id === S.sector ? 'selected' : ''}>${nm(s)}</option>`).join('')}</select></label>
      <label>${t.role}<select id="ctxRole">${D.ROLES.filter(r => r.sector === S.sector).map(r => `<option value="${r.id}" ${r.id === S.role ? 'selected' : ''}>${nm(r)}</option>`).join('')}</select></label>
      <span class="muted small">${nm(D.MAJORS.find(m => m.id === S.profile.major))} · ${nm(D.REGIONS.find(r => r.id === S.profile.region))} · ${S.profile.skills.length} ${S.lang === 'ar' ? 'مهارات' : 'skills'}</span>
      <button class="btn profile-btn" id="profileBtn">${t.profile}</button>`;
  }

  /* ---------- views ---------- */
  const head = (eye, title, lead, extra = '') => `<p class="eyebrow">${eye}</p><h1>${title}</h1><p class="lead">${lead}</p>${extra}`;

  function vAssistant() {
    const t = T(), r = D.roleById[S.role];
    const msgs = S.chat.map((m, i) => m.who === 'user' ? `<div class="msg user" lang="${m.lang}" dir="${m.lang === 'ar' ? 'rtl' : 'ltr'}">${esc(m.text)}</div>` : botMsg(m.a, i)).join('');
    return head(t.asstEyebrow, t.asstTitle, t.asstLead, `<p class="pill" style="margin:-10px 0 24px">${t.simulated}</p>`) +
      `<div class="chat"><div><div class="thread" id="thread" aria-live="polite">${msgs || `<p class="muted">${S.lang === 'ar' ? 'ابدأ بسؤال، أو اختر أحد الأسئلة المقترحة.' : 'Start with a question, or pick a suggested one.'}</p>`}</div>
        <form class="composer" id="composer"><label class="sr" for="q">${t.placeholder}</label><input id="q" autocomplete="off" placeholder="${t.placeholder}"><button class="btn primary" type="submit">${t.send}</button></form></div>
        <aside class="side"><h3>${t.tryAsking}</h3><div class="prompts">${AI.prompts({ lang: S.lang, role: S.role }).map(p => `<button type="button" data-act="ask" data-q="${esc(p)}">${esc(p)}</button>`).join('')}</div>
        <p class="xs muted" style="margin-top:18px">${t.contextNote}: ${nm(r)} · ${nm(D.SECTORS.find(s => s.id === S.sector))}</p></aside></div>`;
  }
  function botMsg(a, i) {
    const t = TXT[a.lang], dir = a.lang === 'ar' ? 'rtl' : 'ltr';
    return `<div class="msg bot" lang="${a.lang}" dir="${dir}"><div class="who"><b>${t.asstName}</b><span class="pill quiet">${a.lang === 'ar' ? 'محاكى' : 'simulated'}</span>${a.gap ? `<span class="pill warn">${a.lang === 'ar' ? 'لا يوجد دليل كافٍ' : 'Evidence gap'}</span>` : ''}</div>
      <div class="answer">${a.paras.map(p => `<p>${p}</p>`).join('')}
      ${a.facts.length ? `<ul class="facts">${a.facts.map(f => `<li><span>${esc(f.text)}</span><span class="cite">${esc(f.cite)}</span></li>`).join('')}</ul>` : ''}
      ${a.bars ? `<div style="margin-top:16px"><p class="small muted" style="margin:0 0 8px">${esc(a.bars.title)}</p>${C.bars(a.bars.rows.map(r => ({ label: r.label, value: r.value, text: pct(r.value) })), { max: 1, label: a.bars.title })}</div>` : ''}
      ${a.links.length ? `<p class="chips" style="margin:14px 0 0">${a.links.map(l => `<a class="btn" href="${l.href}">${esc(l.label)}</a>`).join('')}</p>` : ''}
      ${a.tools.length ? `<details class="trace"><summary>${t.howAnswered}</summary><ol>${a.tools.map(x => `<li>${t.tools[x.name]}: ${esc(x.label)}</li>`).join('')}</ol></details>` : ''}
      <div class="rate">${S.rated[i] ? t.thanks : `${t.helpful} <button class="btn ghost" data-act="rate" data-i="${i}">${t.yes}</button><button class="btn ghost" data-act="rate" data-i="${i}">${t.no}</button>`}</div></div></div>`;
  }

  function vExplore(a, b) {
    const t = T(); if (a && D.roleById[a]) { S.role = a; S.sector = D.roleById[a].sector; } if (b && D.roleById[b]) S.compareRole = b;
    const r = D.roleById[S.role], m = D.query({ role: r.id }), share = id => (m.skills.find(s => s.id === id) || { share: 0 }).share;
    const listed = D.listedSkills(r.id).slice().sort((x, y) => share(y) - share(x)), cmp = D.compareDeclared(r.id, S.profile.skills);
    const byMajor = D.suggestions(S.profile.major), inSector = D.ROLES.filter(x => x.sector === S.sector);
    const mode = S.exMode || 'major', list = mode === 'major' ? byMajor : inSector;
    const card = x => `<button class="role-card" data-act="role" data-key="${x.id}" aria-pressed="${x.id === r.id}"><b>${nm(x)}</b><span>${D.query({ role: x.id }).n} ${t.ads}${mode === 'major' && x.sector !== S.sector ? ' · ' + nm(D.SECTORS.find(s => s.id === x.sector)) : ''}</span></button>`;
    const other = S.compareRole && S.compareRole !== r.id ? D.roleById[S.compareRole] : null;
    let compareHtml = '';
    if (other) { const l2 = D.listedSkills(other.id), shared = listed.filter(s => l2.includes(s));
      compareHtml = `<div class="grid3" style="margin-top:14px"><div><h3>${t.shared}</h3><ul class="taglist">${shared.map(s => `<li class="tag hit">${sk(s)}</li>`).join('') || '—'}</ul></div>
        <div><h3>${t.onlyIn} ${nm(r)}</h3><ul class="taglist">${listed.filter(s => !l2.includes(s)).map(s => `<li class="tag">${sk(s)}</li>`).join('')}</ul></div>
        <div><h3>${t.onlyIn} ${nm(other)}</h3><ul class="taglist">${l2.filter(s => !listed.includes(s)).map(s => `<li class="tag">${sk(s)}</li>`).join('')}</ul></div></div>`; }
    const payRows = m.pay.map(p => ({ label: D.LEVELS.find(l => l.id === p.level).short[S.lang], lo: p.p25, mid: p.median, hi: p.p75, n: p.n, ok: p.n >= 5 }));
    return head(t.exEyebrow, t.exTitle, t.exLead) +
      `<section class="section"><div class="sec-head"><div class="seg" role="group" aria-label="${t.exEyebrow}"><button data-act="exMode" data-key="major" aria-pressed="${mode === 'major'}">${t.byMajor}</button><button data-act="exMode" data-key="sector" aria-pressed="${mode === 'sector'}">${nm(D.SECTORS.find(s => s.id === S.sector))}</button></div>
        ${mode === 'major' ? `<label class="field">${t.major}<select id="majorSel">${D.MAJORS.map(x => `<option value="${x.id}" ${x.id === S.profile.major ? 'selected' : ''}>${nm(x)}</option>`).join('')}</select></label>` : ''}</div>
        <div class="role-list">${list.map(card).join('')}</div></section>
      <section class="section" id="profileSec"><p class="eyebrow">${nm(D.SECTORS.find(s => s.id === r.sector))}</p><h2 style="font-size:var(--fs-xl)">${nm(r)}</h2>
        <p class="muted small">${m.n} ${t.ads} · ${D.SOURCES.facts[S.lang]} · ${D.SOURCES.facts.date}</p>
        <div class="grid2" style="margin-top:18px">
          <div><h3>${t.listed}</h3><p class="xs muted" style="margin:0 0 12px">${t.inSample}</p>${C.bars(listed.map(s => ({ label: sk(s), value: share(s), text: pct(share(s)), focus: S.profile.skills.includes(s) })), { max: 1, label: t.listed, table: { summary: t.showTable, head: [t.skills, t.inSample] } })}</div>
          <div><h3>${t.tasks}</h3><ul class="small" style="margin:0 0 18px;padding-inline-start:18px">${r.tasks.map(x => `<li>${x[S.lang === 'ar' ? 0 : 1]}</li>`).join('')}</ul>
            <h3>${t.certs}</h3>${r.certs.length ? `<ul class="taglist">${r.certs.map(([c, s]) => `<li class="tag ${s === 'required' ? 'miss' : ''}">${D.CERTS[c][S.lang === 'ar' ? 0 : 1]} · ${s === 'required' ? t.required : t.recommended}</li>`).join('')}</ul>` : `<p class="small muted">${t.noCerts}</p>`}
            <h3 style="margin-top:18px">${t.levels}</h3>${C.stack(D.LEVELS.map(l => ({ label: l.short[S.lang], n: m.byLevel[l.id] || 0 })))}</div></div></section>
      <section class="section"><div class="grid2"><div><h2>${t.yourSkills}</h2><p class="small muted">${t.noScore}</p>
          <p class="xs muted" style="margin:10px 0 6px">${t.declared}</p><ul class="taglist">${cmp.matched.map(s => `<li class="tag hit">${sk(s)}</li>`).join('') || '<li class="tag">—</li>'}</ul>
          <p class="xs muted" style="margin:12px 0 6px">${t.notDeclared}</p><ul class="taglist">${cmp.missing.map(s => `<li class="tag miss">${sk(s)}</li>`).join('') || '<li class="tag">—</li>'}</ul>
          <button class="btn ghost" style="margin-top:10px" data-act="profile">${t.profile}</button></div>
        <div><h2>${t.pay} <span class="pill">${t.illustrative}</span></h2><p class="xs muted">${t.payNote}</p>${C.ranges(payRows, { label: t.pay, fmt: v => fmt(v), medianL: t.median, tooFew: t.tooFew })}</div></div></section>
      <section class="section"><div class="sec-head"><h2>${t.compareWith}</h2><label class="field" style="min-width:240px"><span class="sr">${t.compareWith}</span><select id="compareSel"><option value="">—</option>${D.ROLES.filter(x => x.id !== r.id).map(x => `<option value="${x.id}" ${other && x.id === other.id ? 'selected' : ''}>${nm(x)}</option>`).join('')}</select></label></div>${compareHtml}</section>`;
  }

  function vAnalytics() {
    const t = T(), f = S.an, ver = f.version || (D.state.published ? 2 : 1);
    const q = D.query({ version: ver, sector: f.sector, region: f.region, level: f.level });
    const sel = (id, opts, val, label) => `<label class="field">${label}<select id="${id}">${opts.map(([v, l]) => `<option value="${v}" ${v === val ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
    const distinct = new Set(q.list.flatMap(a => a.skills)).size;
    let body = '';
    if (!q.n) body = `<p class="note">${t.noObs}</p>`;
    else {
      const byKey = f.sector ? Object.entries(q.byRole).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ key: k, label: nm(D.roleById[k]), value: n, text: fmt(n), focus: k === S.role }))
        : D.SECTORS.map(s => ({ key: s.id, label: nm(s), value: q.bySector[s.id] || 0, text: fmt(q.bySector[s.id] || 0) })).sort((a, b) => b.value - a.value);
      const top = q.skills.slice(0, 10).map(s => ({ label: sk(s.id), value: s.share, text: pct(s.share), focus: S.profile.skills.includes(s.id) }));
      const cmpA = f.sector || 'tech', cmpB = f.compare === cmpA ? D.SECTORS.find(s => s.id !== cmpA).id : f.compare;
      const qa = D.query({ version: ver, sector: cmpA, region: f.region, level: f.level }), qb = D.query({ version: ver, sector: cmpB, region: f.region, level: f.level });
      const ids = Array.from(new Set(qa.skills.slice(0, 5).map(s => s.id).concat(qb.skills.slice(0, 5).map(s => s.id))));
      const sh = (qq, id) => (qq.skills.find(s => s.id === id) || { share: 0 }).share;
      const regionRows = D.REGIONS.map(r => ({ key: r.id, label: nm(r), value: q.byRegion[r.id] || 0, text: fmt(q.byRegion[r.id] || 0) }));
      const smallGroups = regionRows.filter(r => r.value < D.MIN_GROUP);
      const rq = D.query({ version: ver, role: S.role, region: f.region, level: f.level });
      const payRows = rq.pay.map(p => ({ label: D.LEVELS.find(l => l.id === p.level).short[S.lang], lo: p.p25, mid: p.median, hi: p.p75, n: p.n, ok: p.n >= 5 }));
      body = `<section class="section"><div class="grid2">
          <div><h2>${f.sector ? t.adsByRole : t.adsBySector}</h2><p class="xs muted">${f.sector ? '' : (S.lang === 'ar' ? 'اختر قطاعًا لعرض مهنه' : 'Select a sector to see its occupations')}</p>${C.bars(byKey, { act: f.sector ? 'pickRole' : 'pickSector', label: f.sector ? t.adsByRole : t.adsBySector, table: { summary: t.showTable, head: [f.sector ? t.role : t.sector, t.ads] } })}</div>
          <div><h2>${t.topSkills}</h2><p class="xs muted">${t.perAds}</p>${C.bars(top, { max: 1, label: t.topSkills, table: { summary: t.showTable, head: [t.skills, t.perAds] } })}</div></div></section>
        <section class="section"><div class="sec-head"><div><h2>${t.skillCompare}</h2><p class="xs muted" style="margin:0">${t.perAds}</p></div>
          ${sel('cmpSector', D.SECTORS.filter(s => s.id !== cmpA).map(s => [s.id, `${nm(D.SECTORS.find(x => x.id === cmpA))} ${t.compareSector} ${nm(s)}`]), cmpB, `<span class="sr">${t.skillCompare}</span>`)}</div>
          ${C.pairs(ids.map(id => ({ label: sk(id), a: sh(qa, id), b: sh(qb, id), ta: pct(sh(qa, id)), tb: pct(sh(qb, id)) })), [nm(D.SECTORS.find(s => s.id === cmpA)), nm(D.SECTORS.find(s => s.id === cmpB))], { label: t.skillCompare, table: { summary: t.showTable, head: [t.skills] } })}</section>
        <section class="section"><div class="grid2">
          <div><h2>${t.expMix}</h2>${C.stack(D.LEVELS.map(l => ({ label: l.short[S.lang], n: q.byLevel[l.id] || 0 })))}
            <h2 style="margin-top:28px">${t.quals}</h2>${C.stack(D.QUALS.map(x => ({ label: nm(x), n: q.byQual[x.id] || 0 })))}</div>
          <div><h2>${t.regions}</h2>${f.region ? '' : (smallGroups.length ? `<p class="note warn small">${t.regionDisabled.replace('{n}', D.MIN_GROUP)}</p>` : '')}
            ${C.bars(regionRows, { label: t.regions, table: { summary: t.showTable, head: [t.region, t.ads] } })}<p class="xs muted">${t.unknownRegion}: ${q.byRegion.unknown || 0}</p></div></div></section>
        <section class="section"><div class="sec-head"><div><h2>${t.payTitle}: ${nm(D.roleById[S.role])}</h2><p class="xs muted" style="margin:0;max-width:70ch">${t.payNote}</p></div><span class="pill">${t.illustrative}</span></div>
          ${C.ranges(payRows, { label: t.payTitle, fmt: v => fmt(v), medianL: t.median, tooFew: t.tooFew })}<p class="xs muted">${t.sar} · n = ${rq.withPay} ${t.of} ${rq.n}</p></section>
        <section class="section"><button class="btn" data-act="explain" aria-expanded="${f.explain}">${t.explain}</button>
          ${f.explain ? `<p class="note" style="margin-top:12px">${explain(q, top, t)}<br><span class="xs muted">${t.explainNote}</span></p>` : ''}</section>`;
    }
    const filt = [f.sector && nm(D.SECTORS.find(s => s.id === f.sector)), f.region && (f.region === 'unknown' ? t.unknownRegion : nm(D.REGIONS.find(r => r.id === f.region))), f.level && D.LEVELS.find(l => l.id === f.level).short[S.lang]].filter(Boolean).join(' · ') || t.all;
    return head(t.anEyebrow, t.anTitle, t.anLead) +
      `<div class="filters">${D.state.published ? `<div class="field">${t.version}<div class="seg" role="group" aria-label="${t.version}">${[1, 2].map(v => `<button data-act="ver" data-key="${v}" aria-pressed="${ver === v}">v${v}</button>`).join('')}</div></div>` : ''}
        ${sel('fSector', [['', t.allSectors]].concat(D.SECTORS.map(s => [s.id, nm(s)])), f.sector, t.sector)}
        ${sel('fRegion', [['', t.all]].concat(D.REGIONS.map(r => [r.id, nm(r)]), [['unknown', t.unknownRegion]]), f.region, t.region)}
        ${sel('fLevel', [['', t.all]].concat(D.LEVELS.map(l => [l.id, l.short[S.lang]])), f.level, t.level)}</div>
      <div class="kpis"><div class="kpi"><b data-count="${q.n}">0</b><span>${t.kAds}</span></div><div class="kpi"><b data-count="${Object.keys(q.byRole).length}">0</b><span>${t.kRoles}</span></div>
        <div class="kpi"><b data-count="${distinct}">0</b><span>${t.kSkills}</span></div><div class="kpi"><b data-count="${q.withPay}">0</b><span>${t.kPay}</span></div></div>
      ${body}
      <details class="section limits"><summary><b>${t.limitsTitle}</b></summary><dl><dt>${t.lSource}</dt><dd>${D.SOURCES['ads' + ver][S.lang]} (${D.SOURCES['ads' + ver].date})</dd>
        <dt>${t.lFilters}</dt><dd>${filt}</dd><dt>${t.lMissing}</dt><dd>${t.unknownRegion}: ${q.byRegion.unknown || 0} · ${nm(D.QUALS[3])}: ${q.byQual.none || 0}</dd>
        <dt>${t.lExcl}</dt><dd>${t.exclText}</dd><dt>${t.lLimit}</dt><dd>${t.limitText}</dd></dl></details>`;
  }
  function explain(q, top, t) {
    const lead = top[0], second = top[1], lv = D.LEVELS.map(l => q.byLevel[l.id] || 0), maxL = lv.indexOf(Math.max(...lv));
    return S.lang === 'ar'
      ? `في هذا العرض ${fmt(q.n)} إعلانًا. أكثر المهارات ذكرًا ${lead.label} (${lead.text}) ثم ${second ? second.label + ' (' + second.text + ')' : ''}. أغلب الإعلانات لمستوى «${D.LEVELS[maxL].short.ar}». هذه نسب من العينة فقط، ولا تدل على حجم الطلب في السوق.`
      : `This view has ${fmt(q.n)} ads. The most mentioned skill is ${lead.label} (${lead.text}), then ${second ? second.label + ' (' + second.text + ')' : ''}. Most ads are ${D.LEVELS[maxL].short.en.toLowerCase()} level. These are shares of the sample only, not a measure of market demand.`;
  }

  function vConnections() {
    const t = T(), ms = D.matchOrgs({ ...S.profile, role: S.role, sector: S.sector });
    return head(t.coEyebrow, t.coTitle, t.coLead) +
      `<p class="small muted">${t.profileTitle}: ${nm(D.MAJORS.find(m => m.id === S.profile.major))} · ${nm(D.REGIONS.find(r => r.id === S.profile.region))} · ${S.profile.skills.map(sk).join(S.lang === 'ar' ? '، ' : ', ')} <button class="btn ghost" data-act="profile">${t.profile}</button></p>
      <div style="margin-top:12px">${ms.length ? ms.map(x => { const o = x.org;
        return `<article class="org"><div><h2 style="font-size:var(--fs-md)">${nm(o)} <span class="pill quiet">${t.fictional}</span></h2>
          <p class="why">${t.matched}: ${x.reasons.map(r => t.reasons[r]).join(S.lang === 'ar' ? '، ' : ', ')}${x.unmatched.length ? ` · <span class="muted">${t.unmatchedL}: ${x.unmatched.map(r => t.reasons[r]).join(S.lang === 'ar' ? '، ' : ', ')}</span>` : ''}</p>
          <p class="xs muted">${o.roles.map(id => nm(D.roleById[id])).join(' · ')} · ${nm(D.REGIONS.find(r => r.id === o.region))}</p></div>
          <div style="text-align:end"><span class="pill ${o.route === 'active' ? 'ok' : o.route === 'none' ? 'warn' : 'quiet'}">${o.route === 'active' ? t.routeActive : o.route === 'page' ? t.routePage : t.routeNone}</span>
          <p class="xs muted" style="margin:6px 0">${t.checked} ${o.checked}</p><button class="btn ${o.route === 'active' ? 'primary' : ''}" data-act="apply" ${o.route === 'active' ? '' : 'disabled'}>${t.apply}</button></div></article>`; }).join('')
      : `<p class="note">${t.noMatches}</p>`}</div>`;
  }

  function updateText(u) {
    const t = T(), st = { listed: t.statusListed, required: t.statusRequired, recommended: t.statusRecommended }[u.status];
    return t.upItem.replace('{skill}', sk(u.skill)).replace('{status}', st).replace('{role}', nm(D.roleById[u.role]));
  }
  function vUpdates() {
    const t = T(), a = S.acct, feed = S.updates.filter(u => S.follows.includes(u.sector)).slice().reverse();
    const acct = !a.email ? `<label class="field">${t.email}<input id="email" type="email" dir="ltr" autocomplete="email" value="${esc(a.draft)}" placeholder="name@example.com" aria-describedby="emailHelp" ${a.error ? 'aria-invalid="true"' : ''}></label>
        <p id="emailHelp" class="xs ${a.error ? '' : 'muted'}" style="${a.error ? 'color:var(--warn)' : ''}">${a.error ? t.emailBad : t.emailHelp}</p><button class="btn primary" data-act="signup">${t.signup}</button>`
      : `<p class="small" role="status">${(a.confirmed ? t.confirmed : t.sentTo).replace('{e}', `<bdi>${esc(a.email)}</bdi>`)}</p>
        <p class="chips">${a.confirmed ? '' : `<button class="btn primary" data-act="confirm">${t.confirm}</button>`}<button class="btn danger" data-act="delete">${t.deleteAcc}</button></p>`;
    return head(t.upEyebrow, t.upTitle, t.upLead) +
      `<div class="split"><div>
        <section class="section"><h2>${t.follow}</h2><div class="chips" style="margin-top:12px">${D.SECTORS.map(s => `<button class="chip" data-act="follow" data-key="${s.id}" aria-pressed="${S.follows.includes(s.id)}">${nm(s)}</button>`).join('')}</div>
          <p class="xs muted" style="margin-top:10px">${a.email ? '' : t.guestNote}</p></section>
        <section class="section"><h2>${t.latest}</h2><div class="feed" style="margin-top:12px">${feed.length ? feed.map(u => {
          const read = S.read.has(u.id), r = D.roleById[u.role];
          return `<article class="update ${read ? '' : 'unread'}"><div class="chips" style="margin-bottom:8px"><span class="pill ok">${t.approvedOn} ${u.approved}</span><span class="pill quiet">${nm(D.SECTORS.find(s => s.id === u.sector))}</span>${a.on && u.id !== 'u0' ? `<span class="pill">${t.emailed}</span>` : ''}<span class="pill ${read ? 'quiet' : 'warn'}">${read ? t.read : t.unread}</span></div>
            <h3>${updateText(u)}</h3><p class="xs muted" style="margin:0">${D.SOURCES[u.source][S.lang]} · ${nm(r)}</p>
            ${read ? '' : `<button class="btn ghost" data-act="read" data-key="${u.id}" style="margin-top:6px">${t.markRead}</button>`}</article>`; }).join('') : `<p class="note">${t.noUpdates}</p>`}</div></section></div>
        <div><section class="section"><h2>${t.account}</h2><div style="margin-top:12px;display:grid;gap:10px">${acct}
          <label class="check"><input type="checkbox" id="optIn" ${a.on ? 'checked' : ''} ${a.confirmed ? '' : 'disabled'}>${t.optIn}</label>
          <p class="small muted" role="status">${a.on ? t.deliveryOn.replace('{e}', `<bdi>${esc(a.email)}</bdi>`) : t.deliveryOff}</p>
          ${a.on ? `<details class="note"><summary>${t.preview}</summary><p class="small" style="margin:8px 0">${S.lang === 'ar' ? 'إلى' : 'To'}: <bdi>${esc(a.email)}</bdi><br>${feed[0] ? updateText(feed[0]) : t.noUpdates}</p><button class="btn ghost" data-act="unsub">${t.unsubscribe}</button></details>` : ''}</div></section></div></div>`;
  }

  function vReview() {
    const t = T(), rv = S.rv, B = D.BATCH_CHECKS;
    const steps = `<ol class="steps">${t.st.map((s, i) => `<li class="${i < rv.stage ? 'done' : i === rv.stage ? 'now' : ''}">${i + 1}. ${s}</li>`).join('')}</ol>`;
    let body = '';
    if (rv.stage === 0) body = `<button class="btn primary" data-act="load">${t.load}</button>`;
    else if (rv.stage < 3) {
      const ready = D.BATCH_V2.length;
      body = `<section class="section"><h2>${t.checks}</h2><div class="kpis" style="margin-top:12px"><div class="kpi"><b class="num">${ready}</b><span>${t.cAccepted}</span></div><div class="kpi"><b class="num">${B.missingRegion}</b><span>${t.cMissing}</span></div><div class="kpi"><b class="num">${B.duplicates}</b><span>${t.cDup}</span></div><div class="kpi"><b class="num">${B.unpermitted}</b><span>${t.cUnperm}</span></div></div></section>
        <section class="section"><h2>${t.proposed}</h2>${D.PROPOSED.map(p => { const d = rv.decisions[p.id];
          return `<div class="review-item"><div><h3>${updateText({ ...p, status: p.status })}</h3><p class="xs muted" style="margin:0">${t.span}: ${p.span[S.lang]}</p></div>
            <div class="seg" role="group" aria-label="${updateText(p)}"><button data-act="decide" data-key="${p.id}" data-v="approve" aria-pressed="${d === 'approve'}">${t.approve}</button><button data-act="decide" data-key="${p.id}" data-v="reject" aria-pressed="${d === 'reject'}">${t.reject}</button></div></div>`; }).join('')}
          <p class="chips" style="margin-top:18px"><button class="btn primary" data-act="publish">${t.publish}</button><button class="btn danger" data-act="rejectAll">${t.rejectAll}</button></p>
          <p class="small" role="status" style="color:var(--warn)">${rv.outcome === 'need' ? t.needDecisions : ''}</p></section>`;
    } else body = `<p class="note ${rv.outcome === 'rejected' ? 'warn' : ''}" role="status">${rv.outcome === 'rejected' ? t.rejected : t.published}</p>
      ${rv.outcome === 'published' ? `<p class="chips"><a class="btn" href="#analytics">${T().nav[2]}</a><a class="btn" href="#updates">${T().nav[4]}</a></p>` : ''}`;
    return head(t.rvEyebrow, t.rvTitle, t.rvLead, `<p class="pill warn" style="margin:-10px 0 24px">${t.roleNote}</p>`) + steps + body;
  }

  /* ---------- render ---------- */
  function render(focusId) {
    shell();
    const { view, a, b } = route(), main = $('#main');
    main.innerHTML = `<div class="wrap view">${view === 'review' ? '' : '<div class="context" id="context"></div>'}${{ assistant: vAssistant, explore: () => vExplore(a, b), analytics: vAnalytics, connections: vConnections, updates: vUpdates, review: vReview }[view]()}</div>`;
    C.animate(main); C.countUp(main);
    if (view === 'explore' && a) $('#profileSec') && $('#profileSec').scrollIntoView({ block: 'start' });
    if (focusId && document.getElementById(focusId)) document.getElementById(focusId).focus();
    const curNav = $('#nav [aria-current]'); if (curNav && innerWidth <= 900) curNav.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    shell();
  }
  function ask(text) {
    if (!text.trim()) return;
    const lang = /[؀-ۿ]/.test(text) ? 'ar' : 'en';
    S.chat.push({ who: 'user', text, lang });
    render(); const th = $('#thread'); const typing = document.createElement('div'); typing.className = 'typing'; typing.innerHTML = '<i></i><i></i><i></i>'; th.appendChild(typing);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      S.chat.push({ who: 'bot', a: AI.respond(text, { lang: S.lang, role: S.role, sector: S.sector, ...S.profile }) });
      render('q'); const last = $$('.msg.bot').pop(); if (last) last.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    }, reduce ? 0 : 550);
  }

  /* ---------- profile dialog ---------- */
  function profileDialog() {
    const t = T(), d = document.createElement('dialog'); d.className = 'drawer'; d.setAttribute('aria-labelledby', 'pTitle');
    const pool = Array.from(new Set(D.ROLES.filter(r => r.sector === S.sector).flatMap(r => D.listedSkills(r.id)).concat(['comm', 'team', 'english', 'problem', 'present'])));
    d.innerHTML = `<h2 id="pTitle">${t.profileTitle}</h2><p class="small muted">${t.profileHelp}</p>
      <div style="display:grid;gap:14px;margin:16px 0"><label class="field">${t.major}<select id="pMajor">${D.MAJORS.map(m => `<option value="${m.id}" ${m.id === S.profile.major ? 'selected' : ''}>${nm(m)}</option>`).join('')}</select></label>
      <label class="field">${t.region}<select id="pRegion">${D.REGIONS.map(r => `<option value="${r.id}" ${r.id === S.profile.region ? 'selected' : ''}>${nm(r)}</option>`).join('')}</select></label>
      <fieldset style="border:0;padding:0;margin:0"><legend class="small muted" style="margin-bottom:8px">${t.skills}</legend><div class="chips">${pool.map(s => `<button type="button" class="chip" data-skill="${s}" aria-pressed="${S.profile.skills.includes(s)}">${sk(s)}</button>`).join('')}</div></fieldset></div>
      <p class="chips"><button class="btn primary" id="pSave">${t.save}</button><button class="btn" id="pClose">${t.close}</button></p>`;
    document.body.appendChild(d); d.showModal();
    d.addEventListener('click', e => { const c = e.target.closest('[data-skill]'); if (c) c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true'); });
    const close = () => { d.close(); d.remove(); $('#profileBtn') && $('#profileBtn').focus(); };
    $('#pClose', d).onclick = close; d.addEventListener('cancel', e => { e.preventDefault(); close(); });
    $('#pSave', d).onclick = () => { S.profile = { major: $('#pMajor', d).value, region: $('#pRegion', d).value, skills: $$('[data-skill][aria-pressed="true"]', d).map(c => c.dataset.skill) }; close(); render(); };
  }
  function confirmDialog(title, text, ok, onOk) {
    const t = T(), d = document.createElement('dialog'); d.setAttribute('aria-labelledby', 'dTitle');
    d.innerHTML = `<h2 id="dTitle">${title}</h2><p class="small">${text}</p><p class="chips">${ok ? `<button class="btn danger" id="dOk">${ok}</button>` : ''}<button class="btn" id="dNo" autofocus>${ok ? t.cancel : t.close}</button></p>`;
    document.body.appendChild(d); d.showModal(); const close = () => { d.close(); d.remove(); };
    $('#dNo', d).onclick = close; if (ok) $('#dOk', d).onclick = () => { close(); onOk(); };
  }

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const act = el.dataset.act, key = el.dataset.key, t = T();
    if (act === 'ask') ask(el.dataset.q);
    else if (act === 'rate') { S.rated[el.dataset.i] = true; render('q'); }
    else if (act === 'role') { S.role = key; S.sector = D.roleById[key].sector; location.hash = `#explore/${key}`; }
    else if (act === 'pickSector') { S.an.sector = key; S.sector = key; S.role = D.ROLES.find(r => r.sector === key).id; render(); }
    else if (act === 'pickRole') { S.role = key; render(); }
    else if (act === 'ver') { S.an.version = +key; render(); }
    else if (act === 'exMode') { S.exMode = key; render(); }
    else if (act === 'explain') { S.an.explain = !S.an.explain; render(); }
    else if (act === 'profile') profileDialog();
    else if (act === 'apply') confirmDialog(t.applyTitle, t.applyText);
    else if (act === 'follow') { S.follows = S.follows.includes(key) ? S.follows.filter(x => x !== key) : S.follows.concat(key); render(); }
    else if (act === 'read') { S.read.add(key); render(); }
    else if (act === 'signup') { const v = (S.acct.draft || '').trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { S.acct.error = true; render('email'); return; } Object.assign(S.acct, { email: v, error: false, confirmed: false, on: false }); render(); }
    else if (act === 'confirm') { S.acct.confirmed = true; render('optIn'); }
    else if (act === 'unsub') { S.acct.on = false; render('optIn'); }
    else if (act === 'delete') confirmDialog(t.delTitle, t.delText, t.confirmDel, () => { S.acct = { email: '', draft: '', error: false, confirmed: false, on: false }; S.follows = []; S.read = new Set(); render(); });
    else if (act === 'load') { S.rv.stage = 2; render(); }
    else if (act === 'decide') { S.rv.decisions[key] = el.dataset.v; S.rv.outcome = ''; render(); }
    else if (act === 'publish') {
      if (D.PROPOSED.some(p => !S.rv.decisions[p.id])) { S.rv.outcome = 'need'; render(); return; }
      D.state.published = true; const ok = D.PROPOSED.filter(p => S.rv.decisions[p.id] === 'approve'); D.state.approved = ok;
      ok.forEach(p => S.updates.push({ id: 'u-' + p.id, sector: D.roleById[p.role].sector, role: p.role, skill: p.skill, status: p.status, approved: '2026-12-01', source: 'ads2' }));
      S.an.version = 2; S.rv.stage = 3; S.rv.outcome = 'published'; render();
    } else if (act === 'rejectAll') { S.rv.stage = 3; S.rv.outcome = 'rejected'; render(); }
  });
  document.addEventListener('keydown', e => { const el = e.target.closest && e.target.closest('.bar-row[data-act]'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); el.click(); } });
  document.addEventListener('change', e => {
    const id = e.target.id, v = e.target.value;
    if (id === 'ctxSector') { S.sector = v; S.role = D.ROLES.find(r => r.sector === v).id; if (route().view === 'explore') location.hash = `#explore/${S.role}`; else render('ctxSector'); }
    else if (id === 'ctxRole') { S.role = v; if (route().view === 'explore') location.hash = `#explore/${S.role}`; else render('ctxRole'); }
    else if (id === 'majorSel') { S.profile.major = v; render('majorSel'); }
    else if (id === 'compareSel') { S.compareRole = v; location.hash = v ? `#explore/${S.role}/${v}` : `#explore/${S.role}`; }
    else if (id === 'fSector') { S.an.sector = v; if (v) { S.sector = v; if (D.roleById[S.role].sector !== v) S.role = D.ROLES.find(r => r.sector === v).id; } render('fSector'); }
    else if (id === 'fRegion') { S.an.region = v; render('fRegion'); }
    else if (id === 'fLevel') { S.an.level = v; render('fLevel'); }
    else if (id === 'cmpSector') { S.an.compare = v; render('cmpSector'); }
    else if (id === 'optIn') { S.acct.on = S.acct.confirmed && e.target.checked; render('optIn'); }
  });
  document.addEventListener('input', e => { if (e.target.id === 'email') { S.acct.draft = e.target.value; if (S.acct.error) { S.acct.error = false; } } });
  document.addEventListener('submit', e => { if (e.target.id === 'composer') { e.preventDefault(); ask($('#q').value); } });
  document.addEventListener('DOMContentLoaded', () => {
    $('#langBtn').onclick = () => { S.lang = S.lang === 'ar' ? 'en' : 'ar'; store('lang', S.lang); render('langBtn'); };
    $('#themeBtn').onclick = () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; store('theme', S.theme); render('themeBtn'); };
    document.addEventListener('click', e => { if (e.target.id === 'profileBtn') profileDialog(); });
    render();
  });
  window.addEventListener('hashchange', () => { window.scrollTo({ top: 0 }); render(); if (!route().a) $('#main').focus({ preventScroll: true }); });
  window.__bayyina = { S, render, ask };
})(window.BayyinaData, window.BayyinaText, window.BayyinaCharts, window.BayyinaAssistant);
