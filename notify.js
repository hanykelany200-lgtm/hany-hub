/* هاني Hub — واجهة الإشعارات: زرار الجرس + شيت الإعدادات + الفحص وقت فتح التطبيق */
(() => {
  'use strict';
  const Core = window.HubNotifyCore;
  if (!Core) return;

  const DONE_KEY = 'hanyhub.done.v1';
  const $ = (s, r = document) => r.querySelector(s);
  const supported = typeof window.Notification !== 'undefined' && 'serviceWorker' in navigator;
  let installEvent = null;
  let lastBadge = 0;

  const doneIds = () => {
    try {
      const v = JSON.parse(localStorage.getItem(DONE_KEY));
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  };

  const standalone = () =>
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;

  /* ---------- زرار الجرس في الهيدر ---------- */
  const bell = document.createElement('button');
  bell.id = 'bellBtn';
  bell.className = 'icon-btn bell-btn';
  bell.type = 'button';
  bell.setAttribute('aria-label', 'الإشعارات');
  bell.title = 'الإشعارات';
  bell.innerHTML =
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M18 8.5a6 6 0 1 0-12 0c0 5-2 6.5-2 6.5h16s-2-1.5-2-6.5"/>' +
    '<path d="M10.3 19a2 2 0 0 0 3.4 0"/></svg>' +
    '<span class="bell-dot" id="bellDot" hidden></span>';

  const refreshBtn = $('#refreshBtn');
  if (refreshBtn && refreshBtn.parentNode) {
    const box = document.createElement('div');
    box.className = 'topbar-actions';
    refreshBtn.parentNode.insertBefore(box, refreshBtn);
    box.appendChild(bell);
    box.appendChild(refreshBtn);
  } else {
    document.body.appendChild(bell);
  }

  /* ---------- شيت الإشعارات ---------- */
  const wrap = document.createElement('div');
  wrap.id = 'notifSheet';
  wrap.className = 'sheet-wrap';
  wrap.hidden = true;
  wrap.innerHTML = `
    <div class="sheet-backdrop" data-notif-close></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="notifTitle">
      <div class="sheet-grab" aria-hidden="true"></div>
      <h2 id="notifTitle">الإشعارات</h2>
      <p class="sheet-note" id="notifStatus">بنجهّز الحالة…</p>

      <button id="notifEnable" class="btn btn-primary btn-block" type="button">فعّل الإشعارات</button>
      <button id="notifInstall" class="btn btn-ghost btn-block" type="button" hidden>ثبّت التطبيق على الشاشة</button>

      <div class="notif-toggles">
        <label class="nrow"><span>تاسكات مستحقة عليّ</span><input type="checkbox" id="tglTasks" class="switch"></label>
        <label class="nrow"><span>تاسكات وعملاء جدد</span><input type="checkbox" id="tglFresh" class="switch"></label>
        <label class="nrow"><span>تذكير يومي بالفيديو</span>
          <span class="nrow-end"><input type="time" id="dailyTime" class="time-in" aria-label="وقت التذكير اليومي"><input type="checkbox" id="tglDaily" class="switch"></span>
        </label>
      </div>

      <button id="notifTest" class="btn btn-ghost btn-block" type="button">ابعت إشعار تجربة</button>

      <div class="section-title" style="margin:14px 2px 6px"><span>آخر الإشعارات</span></div>
      <div id="notifList" class="notif-list"></div>
      <button class="btn btn-text btn-block" type="button" data-notif-close>إغلاق</button>
    </div>`;
  document.body.appendChild(wrap);

  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2400);
  }

  const fmtWhen = iso => {
    try {
      return new Date(iso).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  function statusText(bg) {
    if (!supported) return 'المتصفح ده مش بيدعم إشعارات الموبايل. على الآيفون لازم iOS 16.4 أو أحدث والتطبيق مثبّت على الشاشة.';
    const perm = Notification.permission;
    if (perm === 'denied') return 'الإشعارات مرفوضة من المتصفح. افتحها من إعدادات الموقع (أيقونة القفل جنب العنوان) وبعدها ارجع هنا.';
    if (perm !== 'granted') return 'الإشعارات مقفولة دلوقتي. دوس «فعّل الإشعارات» ووافق على الإذن — مرة واحدة بس.';
    if (standalone() && bg && bg.periodic) return 'الإشعارات شغالة، والتطبيق بيفحص التاسكات والشغل في الخلفية كمان ولو مقفول.';
    if (standalone()) return 'الإشعارات شغالة. الفحص في الخلفية بيتفعّل لما كروم يسمح بيه (غالبًا بعد ما تستخدم التطبيق كام يوم).';
    return 'الإشعارات شغالة والتطبيق مفتوح. ثبّت التطبيق على الشاشة عشان توصلك وإنت مقفله.';
  }

  async function ensureBackground() {
    const out = { periodic: false, oneoff: false };
    try {
      const reg = await navigator.serviceWorker.ready;
      if ('periodicSync' in reg) {
        let allowed = true;
        try {
          const st = await navigator.permissions.query({ name: 'periodic-background-sync' });
          allowed = st.state === 'granted';
        } catch {}
        if (allowed) {
          await reg.periodicSync.register('hub-check', { minInterval: 6 * 60 * 60 * 1000 });
          out.periodic = true;
        }
      }
      if ('sync' in reg) {
        await reg.sync.register('hub-check');
        out.oneoff = true;
      }
    } catch {}
    return out;
  }

  async function paint() {
    const st = await Core.readState();
    const s = st.settings;
    $('#tglTasks').checked = !!s.tasks;
    $('#tglFresh').checked = !!s.fresh;
    $('#tglDaily').checked = !!s.daily;
    $('#dailyTime').value = s.dailyTime || '13:00';
    $('#dailyTime').disabled = !s.daily;

    const perm = supported ? Notification.permission : 'unsupported';
    const enableBtn = $('#notifEnable');
    enableBtn.hidden = perm === 'granted' || perm === 'unsupported';
    enableBtn.textContent = perm === 'denied' ? 'الإذن مرفوض — افتحه من إعدادات المتصفح' : 'فعّل الإشعارات';
    $('#notifInstall').hidden = !!standalone();

    const bg = perm === 'granted' ? await ensureBackground() : null;
    $('#notifStatus').textContent = statusText(bg);

    const list = $('#notifList');
    if (!st.log.length) {
      list.innerHTML = '<div class="notif-empty">لسه مفيش إشعارات. أول ما يبقى فيه تاسك مستحق أو رسالة من إنستنكت هتلاقيها هنا.</div>';
    } else {
      list.innerHTML = st.log.map(n =>
        `<div class="notif-item"><b>${esc(n.title)}</b>${n.body ? `<p>${esc(n.body)}</p>` : ''}<span>${esc(fmtWhen(n.at))}</span></div>`
      ).join('');
    }
    return st;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function setBadge(n) {
    lastBadge = n || 0;
    const dot = $('#bellDot');
    if (!dot) return;
    if (lastBadge > 0) {
      dot.textContent = lastBadge > 9 ? '٩+' : new Intl.NumberFormat('ar-EG').format(lastBadge);
      dot.hidden = false;
    } else {
      dot.hidden = true;
    }
  }

  function open() {
    wrap.hidden = false;
    document.body.style.overflow = 'hidden';
    paint().catch(() => {});
  }
  function close() {
    wrap.hidden = true;
    document.body.style.overflow = '';
  }

  bell.addEventListener('click', open);
  wrap.addEventListener('click', e => { if (e.target.closest('[data-notif-close]')) close(); });

  $('#notifEnable').addEventListener('click', async () => {
    if (!supported) { toast('المتصفح ده مش بيدعم الإشعارات'); return; }
    try {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') {
        toast(perm === 'denied' ? 'الإذن مرفوض — افتحه من إعدادات المتصفح' : 'من غير إذن مش هينفع يوصلك إشعار');
        await paint();
        return;
      }
      const st = await Core.readState();
      st.settings = Object.assign(st.settings, { enabled: true });
      await Core.writeState(st);
      await ensureBackground();
      await check('notify');
      toast('الإشعارات اتفعّلت ✓');
      await paint();
    } catch {
      toast('حصلت مشكلة في تفعيل الإذن');
    }
  });

  $('#notifTest').addEventListener('click', async () => {
    if (!supported) { toast('المتصفح ده مش بيدعم الإشعارات'); return; }
    if (Notification.permission !== 'granted') { toast('فعّل الإشعارات الأول'); return; }
    try {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification('إشعار تجربة من الـ Hub', {
        body: 'لو شفت الرسالة دي على شاشة الموبايل، يبقى الإشعارات شغالة تمام.',
        tag: 'hub-test',
        dir: 'rtl',
        lang: 'ar',
        icon: 'icons/icon-192.png',
        badge: 'icons/icon-192.png',
        vibrate: [80, 40, 80],
        data: { url: './', kind: 'test' }
      });
      toast('اتبعت ✓ شوف شاشة الموبايل');
    } catch {
      toast('مش قادر أبعت إشعار دلوقتي');
    }
  });

  const saveSettings = async patch => {
    const st = await Core.readState();
    st.settings = Object.assign(st.settings, patch);
    await Core.writeState(st);
    await paint();
  };
  $('#tglTasks').addEventListener('change', e => saveSettings({ tasks: e.target.checked }));
  $('#tglFresh').addEventListener('change', e => saveSettings({ fresh: e.target.checked }));
  $('#tglDaily').addEventListener('change', e => saveSettings({ daily: e.target.checked }));
  $('#dailyTime').addEventListener('change', e => saveSettings({ dailyTime: e.target.value || '13:00' }));

  $('#notifInstall').addEventListener('click', async () => {
    if (installEvent) {
      installEvent.prompt();
      try { await installEvent.userChoice; } catch {}
      installEvent = null;
      await paint();
      return;
    }
    toast('من قايمة المتصفح: «إضافة إلى الشاشة الرئيسية»');
  });

  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    installEvent = e;
    const b = $('#notifInstall');
    if (b) b.hidden = !!standalone();
  });

  /* ---------- الفحص ---------- */
  async function check(mode) {
    const perm = supported ? Notification.permission : 'unsupported';
    const live = mode === 'notify' && perm === 'granted';
    const visible = document.visibilityState === 'visible';
    // لو التطبيق قدامه على الشاشة منعرضش إشعار نظام — بنسجّله في القايمة وبنطلّع تنبيه صغير
    const r = await Core.runCheck({ done: doneIds(), preview: !live, show: live ? !visible : undefined });
    setBadge(r.badge);
    if (live && visible && r.notifications && r.notifications.length) {
      toast(r.notifications[0].title);
      if (!wrap.hidden) paint().catch(() => {});
    }
    return r;
  }

  let running = false;
  async function safeCheck(mode) {
    if (running) return;
    running = true;
    try { await check(mode); } catch {}
    running = false;
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready.then(() => safeCheck('notify')).catch(() => {});
    navigator.serviceWorker.addEventListener('message', e => {
      if (e.data && e.data.type === 'hub-badge') setBadge(e.data.badge || 0);
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      // آخر خطوة قبل ما يقفل: بلّغ الـ SW يفحص في الخلفية
      if (supported && Notification.permission === 'granted' && navigator.serviceWorker.controller) {
        navigator.serviceWorker.ready.then(reg => {
          if ('sync' in reg) reg.sync.register('hub-check').catch(() => {});
        }).catch(() => {});
      }
      return;
    }
    safeCheck('notify');
  });

  // التطبيق مفتوح في الخلفية: نفحص كل شوية عشان إشعار إنستنكت يوصل بسرعة
  setInterval(() => {
    if (document.hidden && supported && Notification.permission === 'granted') safeCheck('notify');
  }, 3 * 60 * 1000);

  // أول ما المستخدم يعلّم تاسك خلص، نبلّغ النواة بالمنجز
  document.addEventListener('click', e => {
    if (e.target.closest('[data-toggle]')) setTimeout(() => safeCheck('preview'), 60);
  });

  window.HubNotifyUI = { check: safeCheck, open };
})();
