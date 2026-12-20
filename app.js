/* هاني Hub — تطبيق صغير بيقرأ التاسكات من data/tasks.json */
(() => {
  'use strict';

  const TASKS_URL = 'data/tasks.json';
  const K_DONE = 'hanyhub.done.v1';
  const K_SKILLS = 'hanyhub.skills.v1';
  const K_TASKS = 'hanyhub.tasks.v1';
  const K_OPEN = 'hanyhub.openSkill.v1';

  /* نسخة احتياطية تظهر لو أول فتحة من غير نت */
  const FALLBACK = {
    updated: null,
    tasks: [
      { id: 'cafes-20', title: 'قايمة ٢٠ كافيه + رسالة المنيو الرقمي جاهزة لكل واحد', category: 'شغل', priority: 'high', due: '2026-12-20', source: 'تاسك مفتوح' },
      { id: 'post-daily', title: 'بوست ByteTech اليومي (تصميم + كابشن)', category: 'شغل', priority: 'high', due: '2026-12-20', source: 'روتين يومي' },
      { id: 'menu-reel', title: 'ريل المنيو الإلكتروني — ينشر على صفحة ByteTech', category: 'شغل', due: '2026-12-20', source: 'الريل جاهز' },
      { id: 'ispace-follow', title: 'متابعة iSpace Technology بعد ميل التقديم', category: 'تقديمات', due: '2026-12-23', source: 'اتقدم ١٦ ديسمبر' },
      { id: 'partovio', title: 'Partovio — محتاج إجاباتك قبل التقديم', category: 'تقديمات', priority: 'high', source: 'شغل من المعادي ٦ أيام' },
      { id: 'orders-repo', title: 'أول commit في ريبو Orders', category: 'تعلّم', source: 'خطة الـ ١٣ أسبوع' }
    ]
  };

  const SKILLS = [
    {
      id: 'clean-arch', name: 'Clean Architecture و DDD', badge: 'CA', sub: 'أساس خطة الـ ١٣ أسبوع',
      items: [
        { id: 'video', t: 'فيديو Milan Jovanovic عن Clean Architecture' },
        { id: 'solution', t: 'سوليوشن ٤ طبقات: Domain / Application / Infrastructure / WebApi' },
        { id: 'orders', t: 'أول commit في ريبو Orders' },
        { id: 'cqrs', t: 'CQRS + MediatR' },
        { id: 'efdapper', t: 'EF Core + Dapper في نفس المشروع' },
        { id: 'ddd', t: 'Aggregates و Value Objects' }
      ]
    },
    {
      id: 'sql', name: 'SQL Server Performance', badge: 'SQL', sub: 'تحسين استعلامات على بيانات حقيقية',
      items: [
        { id: 'plans', t: 'Indexes و Execution Plans' },
        { id: 'window', t: 'Window Functions' },
        { id: 'tune', t: 'تحسين استعلامات على بيانات Byte POS' },
        { id: 'locks', t: 'Deadlocks و Isolation Levels' }
      ]
    },
    {
      id: 'azure', name: 'Azure', badge: 'AZ', sub: 'نشر وتشغيل حقيقي',
      items: [
        { id: 'appservice', t: 'App Service' },
        { id: 'sql-db', t: 'Azure SQL' },
        { id: 'bus', t: 'Service Bus' },
        { id: 'actions', t: 'GitHub Actions CI/CD' },
        { id: 'deploy', t: 'نشر Orders على Azure' }
      ]
    },
    {
      id: 'testing', name: 'Testing', badge: 'QA', sub: 'اختبارات قبل التسليم',
      items: [
        { id: 'xunit', t: 'xUnit basics' },
        { id: 'moq', t: 'Moq' },
        { id: 'integration', t: 'Integration tests بـ WebApplicationFactory' }
      ]
    },
    {
      id: 'docker', name: 'Docker', badge: 'DK', sub: 'تشغيل ونشر',
      items: [
        { id: 'dockerfile', t: 'Dockerfile للـ WebApi' },
        { id: 'compose', t: 'docker-compose مع SQL Server' },
        { id: 'registry', t: 'نشر image على registry' }
      ]
    },
    {
      id: 'micro', name: 'Microservices', badge: 'MS', sub: 'بعد الأساس',
      items: [
        { id: 'rabbit', t: 'RabbitMQ' },
        { id: 'redis', t: 'Redis caching' },
        { id: 'saga', t: 'Saga / Outbox pattern' }
      ]
    },
    {
      id: 'design', name: 'System Design', badge: 'SD', sub: 'تفكير قبل الكود',
      items: [
        { id: 'pos', t: 'تصميم نظام POS متعدد الفروع (حالة Byte POS)' },
        { id: 'cache', t: 'طبقات الكاش' },
        { id: 'queues', t: 'Queues و Background jobs' },
        { id: 'scale', t: 'Scaling و Load balancing' }
      ]
    },
    {
      id: 'lead', name: 'Team Lead Skills', badge: 'TL', sub: 'إدارة مطورين وشغل',
      items: [
        { id: 'review', t: 'Code review احترافي' },
        { id: 'estimate', t: 'تقدير الوقت وتقسيم المهام' },
        { id: 'spec', t: 'كتابة Spec واضح' },
        { id: 'manage', t: 'إدارة مطورين شغالين على Byte POS' },
        { id: 'mentor', t: '1:1 و Mentoring' }
      ]
    },
    {
      id: 'english', name: 'English للمقابلات', badge: 'EN', sub: 'كلام مش مذاكرة',
      items: [
        { id: 'daily', t: '١٥ دقيقة كلام يومي' },
        { id: 'projects', t: 'وصف مشاريعه بالإنجليزي' },
        { id: 'mock', t: 'Mock interview' }
      ]
    }
  ];

  const PROJECTS = [
    { name: 'Byte POS', desc: 'نقاط بيع ومخزون، أكتر من ٣٠ ألف صنف', link: 'https://bytetechsuite.com/projects/apos-pos.html', icon: 'B' },
    { name: 'CafeFlow', desc: 'كافيهات ومطاعم، تطبيق عميل وولاء', link: 'https://bytetechsuite.com/projects/cafeflow.html', icon: 'C' },
    { name: 'Capital Clinics', desc: 'إدارة عيادات متعددة وأطباء وتقارير', link: 'https://bytetechsuite.com/projects/capital-clinics.html', icon: 'K' },
    { name: 'المنيو الرقمي', desc: 'منيو QR وطلب مباشر', link: 'https://bytetechsuite.com/digital-menu.html', icon: 'M' },
    { name: 'City Home', desc: 'متجر أجهزة كهربائية ومنزلية', link: 'https://bytetechsuite.com/projects/ecommerce-app.html', icon: 'H' },
    { name: 'Aqua Bravo', desc: 'متجر فلاتر مياه', link: 'https://bytetechsuite.com/projects/ecommerce-platform.html', icon: 'A' },
    { name: 'مواقع الشركات', desc: 'مواقع تعريفية مهيأة للبحث', link: 'https://bytetechsuite.com/website-development.html', icon: 'W' }
  ];

  const ASSETS = [
    { t: 'ريل CafeFlow — «تحافظ على العميل»', s: 'جاهز للنشر', warn: false },
    { t: 'ريل Byte POS — قصة الكاشير', s: 'جاهز للنشر', warn: false },
    { t: 'ريل العيادات SMS — ٥٩ ثانية', s: 'جاهز للنشر', warn: false },
    { t: 'بوست المنيو الرقمي — تغيير الأسعار', s: 'جاهز للنشر', warn: false },
    { t: '٥ ريلز للقطاعات — أجهزة / سوبرماركت / ملابس / قطع غيار / مكتبات', s: 'جاهز للنشر', warn: false },
    { t: 'رسالة عرض كافيهات المنيو الرقمي', s: 'جاهزة للاستخدام', warn: false },
    { t: 'فيديوهات كودينج — SQL Injection و Backup و Backend vs Frontend', s: 'جاهزة للنشر', warn: false },
    { t: 'ريل ريتنشن العملاء (SMS / إشعارات)', s: 'محتاج موافقة', warn: true }
  ];

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const fmtNum = n => new Intl.NumberFormat('ar-EG').format(n);
  const todayISO = () => new Date().toISOString().slice(0, 10);
  const AR_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

  function longDate() {
    const d = new Date();
    return d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
  }
  function shortDate(iso) {
    if (!iso) return '';
    const [, m, d] = iso.split('-').map(Number);
    return `${fmtNum(d)} ${AR_MONTHS[m - 1] || ''}`;
  }
  function dueLabel(iso) {
    if (!iso) return null;
    const t = todayISO();
    if (iso === t) return { txt: 'النهاردة', soon: true };
    const d1 = new Date(iso + 'T00:00:00'), d2 = new Date(t + 'T00:00:00');
    const diff = Math.round((d1 - d2) / 86400000);
    if (diff === 1) return { txt: 'بكرة', soon: true };
    if (diff < 0) return { txt: `متأخر ${fmtNum(Math.abs(diff))} يوم`, soon: true };
    return { txt: shortDate(iso), soon: diff <= 2 };
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2000);
  }

  /* ---------- state ---------- */
  let data = read(K_TASKS, null) || FALLBACK;
  let done = new Set(read(K_DONE, []));
  let skillDone = new Set(read(K_SKILLS, []));
  let openSkill = read(K_OPEN, null);
  const hashTab = (location.hash || '').replace('#', '');
  let tab = ['tasks', 'skills', 'company'].includes(hashTab) ? hashTab : 'tasks';
  let filter = 'الكل';

  const iconCheck = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';

  /* ---------- tasks view ---------- */
  function filteredTasks() {
    const t = todayISO();
    let list = data.tasks.slice();
    if (filter === 'النهاردة') list = list.filter(x => x.due === t);
    else if (filter !== 'الكل') list = list.filter(x => x.category === filter);
    const weight = x => (x.priority === 'high' ? 0 : 1);
    return list.sort((a, b) => {
      const da = done.has(a.id), db = done.has(b.id);
      if (da !== db) return da ? 1 : -1;
      if (a.due && b.due && a.due !== b.due) return a.due < b.due ? -1 : 1;
      if (!!a.due !== !!b.due) return a.due ? -1 : 1;
      return weight(a) - weight(b);
    });
  }

  function taskHTML(t) {
    const isDone = done.has(t.id);
    const due = dueLabel(t.due);
    return `
      <div class="task cat-${esc(t.category)} ${isDone ? 'done' : ''}" data-task="${esc(t.id)}">
        <button class="check" data-toggle="${esc(t.id)}" aria-label="${isDone ? 'إرجاع' : 'خلصت'}">${iconCheck}</button>
        <div class="task-body">
          <p class="task-title">${esc(t.title)}</p>
          <div class="task-meta">
            <span class="tag">${esc(t.category)}</span>
            ${due ? `<span class="tag due ${due.soon ? 'soon' : ''}">${due.txt}</span>` : ''}
            ${t.priority === 'high' && !isDone ? '<span class="tag p-high">مهم</span>' : ''}
            ${t.source ? `<span class="tag">${esc(t.source)}</span>` : ''}
          </div>
          ${t.link ? `<a class="task-link" href="${esc(t.link)}" target="_blank" rel="noopener">افتح الرابط ↗</a>` : ''}
        </div>
      </div>`;
  }

  function tasksView() {
    const all = data.tasks;
    const total = all.length;
    const doneCount = all.filter(t => done.has(t.id)).length;
    const pct = total ? Math.round((doneCount / total) * 100) : 0;
    const todayCount = all.filter(t => t.due === todayISO() && !done.has(t.id)).length;
    const list = filteredTasks();
    const open = list.filter(t => !done.has(t.id));
    const closed = list.filter(t => done.has(t.id));

    return `
      <section class="hero">
        <div class="hero-top">
          <div>
            <h1>أهلاً هاني</h1>
            <p>${todayCount ? `عندك ${fmtNum(todayCount)} تاسك مستني النهاردة` : 'مفيش حاجة مستعجلة النهاردة'}</p>
          </div>
          <span class="hero-date">${longDate()}</span>
        </div>
        <div class="hero-stats">
          <div class="stat accent"><b>${fmtNum(open.length)}</b><span>مفتوح</span></div>
          <div class="stat"><b>${fmtNum(doneCount)}</b><span>خلصت</span></div>
          <div class="stat"><b>${fmtNum(pct)}٪</b><span>الإنجاز</span></div>
        </div>
        <div class="bar" style="margin-top:14px"><i style="width:${pct}%"></i></div>
      </section>

      <div class="section-title"><b>التاسكات</b><span>${data.updated ? 'آخر تحديث ' + shortDate(data.updated.slice(0, 10)) : 'نسخة أوفلاين'}</span></div>
      <div class="chips">
        ${['الكل', 'النهاردة', 'تقديمات', 'شغل', 'تعلّم', 'شخصي'].map(f =>
          `<button class="chip ${filter === f ? 'on' : ''}" data-filter="${f}">${f}</button>`).join('')}
      </div>
      <div class="task-list">
        ${open.length ? open.map(taskHTML).join('') : `<div class="empty"><b>خلصت اللي في القسم ده</b>مفيش تاسكات مفتوحة هنا دلوقتي.</div>`}
        ${closed.length ? `<div class="section-title" style="margin:14px 2px 6px"><span>خلصتها (${fmtNum(closed.length)})</span></div>` : ''}
        ${closed.map(taskHTML).join('')}
      </div>`;
  }

  /* ---------- skills view ---------- */
  function skillStats(s) {
    const total = s.items.length;
    const d = s.items.filter(i => skillDone.has(`${s.id}:${i.id}`)).length;
    return { total, d, pct: total ? Math.round((d / total) * 100) : 0 };
  }

  function skillsView() {
    const allItems = SKILLS.reduce((n, s) => n + s.items.length, 0);
    const allDone = SKILLS.reduce((n, s) => n + s.items.filter(i => skillDone.has(`${s.id}:${i.id}`)).length, 0);
    const pct = allItems ? Math.round((allDone / allItems) * 100) : 0;

    return `
      <section class="hero">
        <div class="hero-top">
          <div>
            <h1>خطة المهارات</h1>
            <p>علّم اللي خلصته، والباقي بيفضل مستني</p>
          </div>
          <span class="hero-date">${fmtNum(pct)}%</span>
        </div>
        <div class="hero-stats">
          <div class="stat accent"><b>${fmtNum(allDone)}</b><span>خلصتها</span></div>
          <div class="stat"><b>${fmtNum(allItems - allDone)}</b><span>فاضلة</span></div>
          <div class="stat"><b>${fmtNum(SKILLS.length)}</b><span>مهارات</span></div>
        </div>
        <div class="bar" style="margin-top:14px"><i style="width:${pct}%"></i></div>
      </section>

      <div class="section-title"><b>المهارات</b><span>التقدم محفوظ على الموبايل</span></div>
      ${SKILLS.map(s => {
        const st = skillStats(s);
        const open = openSkill === s.id;
        return `
        <article class="skill ${open ? 'open' : ''}" data-skill="${s.id}">
          <button class="skill-head" type="button" data-toggle-skill="${s.id}" aria-expanded="${open}">
            <span class="skill-badge">${s.badge}</span>
            <span class="skill-main">
              <span class="skill-name">${esc(s.name)}</span>
              <span class="skill-sub">${esc(s.sub)} — ${fmtNum(st.d)} من ${fmtNum(st.total)}</span>
            </span>
            <span class="skill-pct">${st.pct === 100 ? 'تم ✓' : fmtNum(st.pct) + '٪'}</span>
          </button>
          <div class="bar" style="margin:0 14px 0"><i style="width:${st.pct}%"></i></div>
          <div class="skill-body">
            ${s.items.map(i => {
              const key = `${s.id}:${i.id}`;
              const d = skillDone.has(key);
              return `<div class="sub ${d ? 'done' : ''}">
                <button class="check" data-skill-toggle="${key}" aria-label="${d ? 'إرجاع' : 'اتعلمت'}">${iconCheck}</button>
                <span class="sub-text">${esc(i.t)}</span>
              </div>`;
            }).join('')}
          </div>
        </article>`;
      }).join('')}`;
  }

  /* ---------- company view ---------- */
  function companyView() {
    return `
      <section class="hero">
        <div class="hero-top">
          <div>
            <h1>ByteTech Solutions</h1>
            <p>٦ أنظمة شغالة، ٤ قطاعات، مواقع ومتاجر</p>
          </div>
          <span class="hero-date">bytetechsuite.com</span>
        </div>
        <div class="hero-stats">
          <div class="stat accent"><b>٦</b><span>أنظمة شغالة</span></div>
          <div class="stat"><b>٤</b><span>قطاعات</span></div>
          <div class="stat"><b>+٣٠ ألف</b><span>صنف في Byte POS</span></div>
        </div>
      </section>

      <div class="section-title"><b>البروجكتس</b><span>كل واحد ليه صفحة</span></div>
      <div class="proj-grid">
        ${PROJECTS.map(p => `
          <a class="proj" href="${p.link}" target="_blank" rel="noopener">
            <span class="proj-ico">${p.icon}</span>
            <span class="proj-txt"><b>${esc(p.name)}</b><span>${esc(p.desc)}</span></span>
            <span class="proj-arrow">↗</span>
          </a>`).join('')}
      </div>

      <div class="section-title"><b>التسويق</b><span>اللي جاهز ينزل</span></div>
      ${ASSETS.map(a => `
        <div class="asset">
          <span class="asset-ico ${a.warn ? 'warn' : ''}"></span>
          <span class="asset-txt">${esc(a.t)}<small>${a.warn ? 'محتاج موافقة قبل الاستخدام' : 'جاهز'}</small></span>
          <span class="pill ${a.warn ? 'warn' : ''}">${a.warn ? 'معلّق' : 'جاهز'}</span>
        </div>`).join('')}

      <a class="site-link" href="https://bytetechsuite.com/" target="_blank" rel="noopener">افتح موقع ByteTech ↗</a>`;
  }

  /* ---------- render ---------- */
  function render() {
    const view = $('#view');
    if (tab === 'tasks') view.innerHTML = tasksView();
    else if (tab === 'skills') view.innerHTML = skillsView();
    else view.innerHTML = companyView();
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  function renderTasksOnly() {
    if (tab === 'tasks') render();
  }

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      tab = tabBtn.dataset.tab;
      try { history.replaceState(null, '', '#' + tab); } catch {}
      document.querySelectorAll('.tab').forEach(b => {
        const on = b.dataset.tab === tab;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      render();
      return;
    }

    const f = e.target.closest('[data-filter]');
    if (f) { filter = f.dataset.filter; render(); return; }

    const tgl = e.target.closest('[data-toggle]');
    if (tgl) {
      const id = tgl.dataset.toggle;
      if (done.has(id)) done.delete(id); else { done.add(id); toast('تمام، اتشالت من القايمة ✓'); }
      write(K_DONE, [...done]);
      renderTasksOnly();
      return;
    }

    const sk = e.target.closest('[data-toggle-skill]');
    if (sk) {
      openSkill = openSkill === sk.dataset.toggleSkill ? null : sk.dataset.toggleSkill;
      write(K_OPEN, openSkill);
      render();
      return;
    }

    const st = e.target.closest('[data-skill-toggle]');
    if (st) {
      const key = st.dataset.skillToggle;
      if (skillDone.has(key)) skillDone.delete(key); else skillDone.add(key);
      write(K_SKILLS, [...skillDone]);
      render();
      return;
    }

    if (e.target.closest('[data-close-sheet]')) { closeSheet(); return; }
  });

  /* ---------- tasks data ---------- */
  async function loadTasks(bust) {
    try {
      const url = TASKS_URL + (bust ? `?t=${Date.now()}` : '');
      const res = await fetch(url, { cache: bust ? 'reload' : 'default' });
      if (!res.ok) throw new Error(res.status);
      const json = await res.json();
      if (!json || !Array.isArray(json.tasks)) throw new Error('bad shape');
      data = json;
      write(K_TASKS, json);
      if ($('#brandSub')) $('#brandSub').textContent = 'ByteTech Hub';
    } catch {
      if (!read(K_TASKS, null)) data = FALLBACK;
    }
  }

  const refreshBtn = $('#refreshBtn');
  refreshBtn.addEventListener('click', async () => {
    refreshBtn.classList.add('spin');
    await loadTasks(true);
    refreshBtn.classList.remove('spin');
    render();
    toast('اتحدثت ✓');
  });

  /* ---------- call sheet ---------- */
  const sheet = $('#sheet');
  const PLAY = 'https://play.google.com/store/apps/details?id=co.instinct.mobile';
  const APPLE = 'https://apps.apple.com/us/app/instinct-personal-assistant/id6759595676';

  function openSheet() {
    const ua = navigator.userAgent;
    $('#storeLink').href = /iPhone|iPad|iPod/i.test(ua) ? APPLE : PLAY;
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeSheet() {
    sheet.hidden = true;
    document.body.style.overflow = '';
  }

  $('#callBtn').addEventListener('click', openSheet);
  $('#openAppBtn').addEventListener('click', () => {
    const ua = navigator.userAgent;
    if (/Android/i.test(ua)) {
      let left = false;
      const t = setTimeout(() => { if (!left) window.location.href = PLAY; }, 1200);
      document.addEventListener('visibilitychange', () => { if (document.hidden) { left = true; clearTimeout(t); } });
      window.location.href = 'intent://#Intent;package=co.instinct.mobile;end';
    } else if (/iPhone|iPad|iPod/i.test(ua)) {
      window.location.href = APPLE;
    } else {
      window.open('https://instinct.com/', '_blank', 'noopener');
    }
  });
  $('#copyMsgBtn').addEventListener('click', async () => {
    const msg = 'هاني من تطبيق الـ Hub: ';
    try {
      await navigator.clipboard.writeText(msg);
      toast('اتنسخت — الصقها في الشات');
    } catch {
      toast('مش قادر أنسخ، اكتب رسالتك في الشات');
    }
  });

  /* ---------- init ---------- */
  loadTasks(false).then(() => {
    if (!data.updated) data = { ...data, updated: new Date().toISOString() };
    render();
  });
  render();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
