/* هاني Hub — نواة الإشعارات: بتشتغل جوه الصفحة وجوه الـ service worker */
(function (scope) {
  'use strict';

  const STATE_CACHE = 'hanyhub-notify';
  const STATE_KEY = '/__hanyhub_notify_state';
  const TASKS_URL = 'data/tasks.json';
  const LEADS_URL = 'leads.json';
  const FEED_URL = 'notifications.json';
  const ISSUES_URL = 'https://api.github.com/repos/hanykelany200-lgtm/hany-hub/issues?state=all&per_page=30';
  const MARKER = 'hub-notify';
  const ICON = 'icons/icon-192.png';

  const DEFAULT_SETTINGS = { enabled: false, tasks: true, fresh: true, daily: true, dailyTime: '13:00' };

  const pad = n => String(n).padStart(2, '0');
  function todayISO(d) {
    const x = d || new Date();
    return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
  }
  function minutesOf(hhmm) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ''));
    if (!m) return 13 * 60;
    return (+m[1]) * 60 + (+m[2]);
  }

  function blankState() {
    return {
      v: 1,
      settings: { ...DEFAULT_SETTINGS },
      done: [],
      seenTasks: null,
      leadTotal: null,
      notifiedDue: { day: '', ids: [] },
      seenFeed: [],
      seenIssues: [],
      dailyDay: '',
      log: [],
      lastCheck: null
    };
  }

  async function readState() {
    const blank = blankState();
    try {
      const c = await caches.open(STATE_CACHE);
      const res = await c.match(STATE_KEY);
      if (!res) return blank;
      const s = await res.json();
      return {
        ...blank,
        ...s,
        settings: { ...DEFAULT_SETTINGS, ...(s.settings || {}) },
        notifiedDue: { day: '', ids: [], ...(s.notifiedDue || {}) },
        log: Array.isArray(s.log) ? s.log : []
      };
    } catch {
      return blank;
    }
  }

  async function writeState(s) {
    try {
      const c = await caches.open(STATE_CACHE);
      await c.put(STATE_KEY, new Response(JSON.stringify(s), { headers: { 'Content-Type': 'application/json' } }));
      return true;
    } catch {
      return false;
    }
  }

  /* البيانات: التاسكات + العملاء + ملف الإشعارات + إشعارات إنستنكت (issues) */
  async function fetchJSON(url) {
    const sep = url.indexOf('?') === -1 ? '?' : '&';
    const res = await fetch(url + sep + 'hub=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) throw new Error(url + ' ' + res.status);
    return res.json();
  }

  async function fetchAll() {
    const out = { tasks: null, leads: null, feed: null, issues: null };
    await Promise.all([
      fetchJSON(TASKS_URL).then(j => { if (j && Array.isArray(j.tasks)) out.tasks = j.tasks; }).catch(() => {}),
      fetchJSON(LEADS_URL).then(j => { if (j && j.systems) out.leads = j.systems; }).catch(() => {}),
      fetchJSON(FEED_URL).then(j => { if (j && Array.isArray(j.items)) out.feed = j.items; }).catch(() => {}),
      fetchJSON(ISSUES_URL).then(j => { if (Array.isArray(j)) out.issues = j; }).catch(() => {})
    ]);
    return out;
  }

  const listOf = (arr, max) => arr.slice(0, max).map(t => '• ' + t).join('\n') + (arr.length > max ? `\nو${arr.length - max} كمان` : '');

  /* يبني قايمة الإشعارات اللي المفروض تطلع دلوقتي */
  function buildPlan(opts) {
    const now = opts.now || new Date();
    const state = opts.state;
    const data = opts.data || {};
    const s = state.settings;
    const day = todayISO(now);
    const done = new Set(state.done || []);
    const out = [];

    /* ١. تاسكات جديدة */
    const tasks = Array.isArray(data.tasks) ? data.tasks : [];
    const allIds = tasks.map(t => t.id);
    if (state.seenTasks === null) {
      state.seenTasks = allIds;
    } else {
      const fresh = tasks.filter(t => !state.seenTasks.includes(t.id) && !done.has(t.id));
      if (s.fresh && fresh.length) {
        out.push({
          kind: 'new',
          tag: 'hub-new-tasks',
          title: fresh.length === 1 ? 'تاسك جديد في الـ Hub' : `${fresh.length} تاسكات جديدة في الـ Hub`,
          body: listOf(fresh.map(t => t.title), 3)
        });
      }
      state.seenTasks = Array.from(new Set(state.seenTasks.concat(allIds)));
    }

    /* ٢. المستحق النهاردة والمتأخر */
    const due = tasks.filter(t => !done.has(t.id) && t.due && t.due <= day);
    if (state.notifiedDue.day !== day) state.notifiedDue = { day, ids: [] };
    const freshDue = due.filter(t => !state.notifiedDue.ids.includes(t.id));
    if (s.tasks && freshDue.length) {
      out.push({
        kind: 'due',
        tag: 'hub-due-' + day,
        title: freshDue.length === 1 ? 'تاسك مستحق عليك' : `${freshDue.length} تاسكات مستحقة عليك`,
        body: listOf(freshDue.map(t => t.title), 3)
      });
      state.notifiedDue.ids = state.notifiedDue.ids.concat(freshDue.map(t => t.id));
    }

    /* ٣. عملاء جدد */
    if (data.leads) {
      const total = Object.values(data.leads).reduce((n, a) => n + (Array.isArray(a) ? a.length : 0), 0);
      if (state.leadTotal === null) state.leadTotal = total;
      else if (total > state.leadTotal) {
        if (s.fresh) {
          out.push({
            kind: 'leads',
            tag: 'hub-new-leads',
            title: `${total - state.leadTotal} عميل جديد في الشركة`,
            body: 'قايمة عملاء ByteTech اتحدثت — افتح تبويب الشركة.'
          });
        }
        state.leadTotal = total;
      } else if (total < state.leadTotal) {
        state.leadTotal = total;
      }
    }

    /* ٤. إشعارات إنستنكت من ملف notifications.json */
    const feed = Array.isArray(data.feed) ? data.feed : [];
    feed.forEach(item => {
      if (!item || !item.id || state.seenFeed.includes(item.id)) return;
      if (item.at && new Date(item.at).getTime() > now.getTime()) return;
      out.push({
        kind: 'msg',
        tag: 'hub-feed-' + item.id,
        title: item.title || 'رسالة من إنستنكت',
        body: item.body || ''
      });
      state.seenFeed.push(item.id);
    });

    /* ٥. إشعارات إنستنكت من issues الريبو (علامة hub-notify) */
    const issues = Array.isArray(data.issues) ? data.issues : [];
    issues.forEach(iss => {
      if (!iss || !iss.number || iss.pull_request) return;
      const body = String(iss.body || '');
      const labelled = Array.isArray(iss.labels) && iss.labels.some(l => String((l && l.name) || '').toLowerCase() === MARKER);
      if (!labelled && body.indexOf(MARKER) === -1) return;
      if (state.seenIssues.includes(iss.number)) return;
      const text = body.replace(/<!--\s*hub-notify\s*-->/gi, '').trim();
      out.push({
        kind: 'msg',
        tag: 'hub-issue-' + iss.number,
        title: iss.title || 'إشعار من إنستنكت',
        body: text.slice(0, 500)
      });
      state.seenIssues.push(iss.number);
    });

    /* ٦. تذكير الفيديو اليومي */
    if (s.daily && state.dailyDay !== day && minutesOf(now.getHours() + ':' + pad(now.getMinutes())) >= minutesOf(s.dailyTime)) {
      out.push({
        kind: 'daily',
        tag: 'hub-daily-' + day,
        title: 'تذكير: انزل فيديو النهاردة',
        body: 'الروتين اليومي — فيديو أو بوست ByteTech قبل ما اليوم يخلص.'
      });
      state.dailyDay = day;
    }

    return { notifications: out, badge: due.length };
  }

  function pushLog(state, items, now) {
    const at = now.toISOString();
    items.forEach(n => state.log.unshift({ at, kind: n.kind, title: n.title, body: n.body }));
    state.log = state.log.slice(0, 25);
  }

  async function getReg() {
    if (scope.registration && typeof scope.registration.showNotification === 'function') return scope.registration;
    return navigator.serviceWorker.ready;
  }

  async function showAll(items, badge) {
    let shown = 0;
    const reg = await getReg();
    for (const n of items) {
      try {
        await reg.showNotification(n.title, {
          body: n.body,
          tag: n.tag,
          renotify: false,
          dir: 'rtl',
          lang: 'ar',
          icon: ICON,
          badge: ICON,
          vibrate: [80, 40, 80],
          data: { url: './', kind: n.kind }
        });
        shown++;
      } catch {}
    }
    try { if (typeof navigator.setAppBadge === 'function') await navigator.setAppBadge(badge || 0); } catch {}
    return shown;
  }

  /* الفحص الكامل. preview = احسب بس من غير ما تعرض أو تعلّم حاجة */
  async function runCheck(opts) {
    const o = opts || {};
    const now = o.now || new Date();
    const state = await readState();
    if (Array.isArray(o.done)) state.done = o.done;
    if (o.settings) state.settings = { ...state.settings, ...o.settings };

    const data = o.data || await fetchAll();
    const plan = buildPlan({ state, data, now });

    if (o.preview) return { notifications: plan.notifications, badge: plan.badge, state };

    let shown = 0;
    if (plan.notifications.length) {
      if (o.show === false) shown = plan.notifications.length;
      else shown = await showAll(plan.notifications, plan.badge);
    } else if (o.show !== false) {
      try { if (typeof navigator.setAppBadge === 'function') await navigator.setAppBadge(plan.badge || 0); } catch {}
    }

    if (shown) pushLog(state, plan.notifications, now);
    state.lastCheck = now.toISOString();
    await writeState(state);
    return { notifications: plan.notifications, badge: plan.badge, shown, state };
  }

  scope.HubNotifyCore = {
    DEFAULT_SETTINGS,
    todayISO,
    minutesOf,
    readState,
    writeState,
    fetchAll,
    buildPlan,
    showAll,
    runCheck
  };
})(typeof self !== 'undefined' ? self : this);
