(function () {
  const PRIMARY = '#6C63FF';
  const YELLOW = '#FFD400';
  const LIVE = '#FF4444';

  const ADMIN_CODE = '26127';
  const routes = {
    HOME: '#/home',
    COURSES: '#/courses',
    SETTINGS: '#/settings',
    ADMIN: '#/admin',
  };

  const state = {
    isAdmin: false,
    currentRoute: routes.HOME,
    activeBatchId: null,
    activeSubjectId: null,
  };

  const storageKeys = {
    data: 'nextToppers:data:v1',
    session: 'nextToppers:session:v1',
  };

  const defaultData = {
    app: {
      name: 'Next Toppers',
      donateEnabled: true,
      social: {
        telegram: '',
        whatsapp: '',
        instagram: '',
        discord: '',
        youtube: '',
        otherApps: ''
      }
    },
    batches: [
      {
        id: uid(),
        name: 'AARAMBH 2.0 Batch 9th (25-26)',
        class: '9',
        year: '2025-26'
      }
    ],
    subjects: [
      { id: uid(), name: 'Science', batchId: null },
      { id: uid(), name: 'Mathematics', batchId: null },
      { id: uid(), name: 'Social Science', batchId: null }
    ],
    lectures: [],
    notes: [],
    dpps: [],
    liveClasses: [],
    users: []
  };

  // Utilities
  function uid() {
    return 'id_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
  function saveData(data) {
    localStorage.setItem(storageKeys.data, JSON.stringify(data));
    return data;
  }
  function loadData() {
    const raw = localStorage.getItem(storageKeys.data);
    if (!raw) {
      // link demo subjects to first batch
      const seeded = { ...defaultData };
      const firstBatchId = seeded.batches[0].id;
      seeded.subjects = seeded.subjects.map(s => ({ ...s, batchId: firstBatchId }));
      return saveData(seeded);
    }
    try { return JSON.parse(raw); } catch { return saveData(defaultData); }
  }
  function saveSession(s) {
    localStorage.setItem(storageKeys.session, JSON.stringify(s));
  }
  function loadSession() {
    try { return JSON.parse(localStorage.getItem(storageKeys.session) || '{}'); } catch { return {}; }
  }

  // Router
  function navigate(hash) {
    if (!hash) hash = routes.HOME;
    state.currentRoute = hash;
    window.location.hash = hash;
    render();
  }

  function setActiveNav() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
      const route = btn.getAttribute('data-route');
      if (route === state.currentRoute) btn.classList.add('active');
      else btn.classList.remove('active');
    });
  }

  // Renderers
  function render() {
    const data = loadData();
    const app = document.getElementById('app');
    if (!app) return;
    setActiveNav();
    const route = state.currentRoute || routes.HOME;

    if (route === routes.HOME) {
      app.innerHTML = renderHome(data);
      bindHomeEvents(data);
      return;
    }
    if (route === routes.COURSES) {
      app.innerHTML = renderCourses(data);
      bindCoursesEvents(data);
      return;
    }
    if (route === routes.SETTINGS) {
      app.innerHTML = renderSettings(data);
      bindSettingsEvents(data);
      return;
    }
    if (route === routes.ADMIN && state.isAdmin) {
      app.innerHTML = renderAdmin(data);
      bindAdminEvents(data);
      return;
    }
    // fallback
    navigate(routes.HOME);
  }

  function renderHome(data) {
    const batches = data.batches;
    const activeBatchId = state.activeBatchId || (batches[0] && batches[0].id);
    state.activeBatchId = activeBatchId;
    const subjects = data.subjects.filter(s => s.batchId === activeBatchId);

    const subjectCards = subjects.map(s => {
      const vids = data.lectures.filter(l => l.subjectId === s.id).length;
      const nts = data.notes.filter(n => n.subjectId === s.id).length;
      const dpp = data.dpps.filter(d => d.subjectId === s.id).length;
      return `
        <div class="card">
          <h3>${escapeHtml(s.name)}</h3>
          <div class="row">
            <span class="pill">📽️ ${vids} videos</span>
            <span class="pill">📘 ${nts} notes</span>
            <span class="pill">📅 ${dpp} DPP</span>
          </div>
          <div class="row" style="margin-top:10px;">
            <button class="btn secondary" data-open-subject="${s.id}">Open</button>
          </div>
        </div>`;
    }).join('');

    const live = data.liveClasses.find(l => l.batchId === activeBatchId && l.status === 'Live');
    const liveCard = `
      <div class="card live-card">
        <div class="space-between">
          <div class="row">
            <span class="pill live">LIVE NOW</span>
            <strong>${live ? escapeHtml(live.title) : 'No live class right now'}</strong>
          </div>
          ${live ? `<a class="btn" href="${escapeAttr(live.link)}" target="_blank" rel="noopener">Join</a>` : ''}
        </div>
      </div>`;

    const batchSelect = `
      <div class="row" style="margin-bottom:12px;">
        <strong>Select Batch:</strong>
        <select id="batchSelect">
          ${batches.map(b => `<option value="${b.id}" ${b.id===activeBatchId?'selected':''}>${escapeHtml(b.name)}</option>`).join('')}
        </select>
      </div>`;

    return `
      <div>
        <div class="section-title">Batches</div>
        ${batchSelect}
        <div class="section-title">Subjects</div>
        <div class="grid cards">${subjectCards || '<div class="muted">No subjects</div>'}</div>
        <div class="section-title">Live Class</div>
        ${liveCard}
      </div>`;
  }

  function bindHomeEvents(data) {
    const app = document.getElementById('app');
    const sel = app.querySelector('#batchSelect');
    if (sel) sel.addEventListener('change', (e) => {
      state.activeBatchId = e.target.value;
      render();
    });
    app.querySelectorAll('[data-open-subject]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeSubjectId = btn.getAttribute('data-open-subject');
        navigate(routes.COURSES);
      });
    });
  }

  function renderCourses(data) {
    const subject = data.subjects.find(s => s.id === state.activeSubjectId) || data.subjects[0];
    if (!subject) return '<div class="muted">No subject selected.</div>';
    state.activeSubjectId = subject.id;
    const lectures = data.lectures.filter(l => l.subjectId === subject.id);
    const notes = data.notes.filter(n => n.subjectId === subject.id);

    const tabs = `
      <div class="tabs">
        <button class="tab ${state.tab==='notes'?'':'active'}" data-tab="lectures">Lectures</button>
        <button class="tab ${state.tab==='notes'?'active':''}" data-tab="notes">Notes</button>
      </div>`;

    const lectureList = lectures.map(l => `
      <div class="card">
        <div class="thumbnail">${l.thumbnail ? `<img src="${escapeAttr(l.thumbnail)}" alt="" style="width:100%;height:100%;object-fit:cover;"/>` : ''}</div>
        <div class="space-between">
          <div>
            <h3>${escapeHtml(l.title)}</h3>
            <div class="muted">${escapeHtml(l.date || '')}</div>
          </div>
          <span class="pill violet">${escapeHtml(l.duration || '')}</span>
        </div>
        <div class="row" style="margin-top:8px;">
          <a class="btn" href="${escapeAttr(l.url)}" target="_blank" rel="noopener">Play</a>
        </div>
      </div>`).join('');

    const notesList = notes.map(n => `
      <div class="card">
        <h3>${escapeHtml(n.title)}</h3>
        <div class="muted">${escapeHtml(n.date || '')}</div>
        <div class="row" style="margin-top:8px;">
          <a class="btn" href="${escapeAttr(n.url)}" target="_blank" rel="noopener" download>Download</a>
        </div>
      </div>`).join('');

    const activeTab = state.tab === 'notes' ? notesList : lectureList;

    return `
      <div>
        <div class="section-title">${escapeHtml(subject.name)}</div>
        ${tabs}
        <div class="list">${activeTab || '<div class="muted">Nothing here yet</div>'}</div>
      </div>`;
  }

  function bindCoursesEvents(_data) {
    const app = document.getElementById('app');
    app.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.tab = btn.getAttribute('data-tab');
        render();
      });
    });
  }

  function renderSettings(data) {
    const s = data.app.social || {};
    const donateBadge = data.app.donateEnabled ? '<span class="pill yellow">New</span>' : '';
    return `
      <div class="grid cards">
        <div class="card space-between">
          <div>
            <strong>Donate Now</strong>
            ${donateBadge}
          </div>
          <a class="btn secondary" href="#" id="donateBtn">Open</a>
        </div>
        <div class="card space-between"><span>Other Apps</span><a class="btn secondary" href="${escapeAttr(s.otherApps||'#')}" target="_blank" rel="noopener">Open</a></div>
        <div class="card space-between"><span>Join Telegram</span><a class="btn secondary" href="${escapeAttr(s.telegram||'#')}" target="_blank" rel="noopener">Open</a></div>
        <div class="card space-between"><span>WhatsApp</span><a class="btn secondary" href="${escapeAttr(s.whatsapp||'#')}" target="_blank" rel="noopener">Open</a></div>
        <div class="card space-between"><span>Instagram</span><a class="btn secondary" href="${escapeAttr(s.instagram||'#')}" target="_blank" rel="noopener">Open</a></div>
        <div class="card space-between"><span>Discord</span><a class="btn secondary" href="${escapeAttr(s.discord||'#')}" target="_blank" rel="noopener">Open</a></div>
        <div class="card space-between"><span>YouTube</span><a class="btn secondary" href="${escapeAttr(s.youtube||'#')}" target="_blank" rel="noopener">Open</a></div>
        <div class="card space-between">
          <div>
            <strong>ChangeLog</strong>
            <span class="pill yellow">New</span>
          </div>
          <button class="btn secondary" id="changelogBtn">View</button>
        </div>
      </div>`;
  }

  function bindSettingsEvents(_data) {
    // placeholder hooks
  }

  function renderAdmin(data) {
    // Sidebar-like tabs simplified for SPA
    return `
      <div class="grid" style="grid-template-columns: 260px 1fr; gap: 16px;">
        <div class="card">
          <div class="section-title">Admin</div>
          <div class="list">
            <button class="btn secondary" data-admin-tab="dashboard">Dashboard</button>
            <button class="btn secondary" data-admin-tab="batches">Batches</button>
            <button class="btn secondary" data-admin-tab="subjects">Subjects</button>
            <button class="btn secondary" data-admin-tab="lectures">Lectures</button>
            <button class="btn secondary" data-admin-tab="notes">Notes</button>
            <button class="btn secondary" data-admin-tab="live">Live Classes</button>
            <button class="btn secondary" data-admin-tab="settings">Settings</button>
          </div>
        </div>
        <div class="card" id="adminContent">${renderAdminTab(data, state.adminTab || 'dashboard')}</div>
      </div>`;
  }

  function renderAdminTab(data, tab) {
    if (tab === 'dashboard') {
      const cards = `
        <div class="grid cards">
          <div class="card"><strong>Total Batches</strong><div class="section-title">${data.batches.length}</div></div>
          <div class="card"><strong>Total Subjects</strong><div class="section-title">${data.subjects.length}</div></div>
          <div class="card"><strong>Total Lectures</strong><div class="section-title">${data.lectures.length}</div></div>
          <div class="card"><strong>Total Students</strong><div class="section-title">${data.users.length}</div></div>
        </div>`;
      return cards;
    }
    if (tab === 'batches') {
      const rows = data.batches.map(b => `
        <tr>
          <td>${escapeHtml(b.name)}</td>
          <td>${escapeHtml(b.class)}</td>
          <td>${escapeHtml(b.year)}</td>
          <td class="row">
            <button class="btn secondary" data-edit-batch="${b.id}">Edit</button>
            <button class="btn secondary" data-del-batch="${b.id}">Delete</button>
          </td>
        </tr>`).join('');
      return `
        <div class="space-between"><div class="section-title">Batches</div><button class="btn" id="addBatch">Add New Batch</button></div>
        <div class="card">
          <table style="width:100%; border-collapse: collapse;">
            <thead><tr><th align="left">Batch Name</th><th align="left">Class</th><th align="left">Year</th><th>Actions</th></tr></thead>
            <tbody>${rows || '<tr><td colspan="4" class="muted">No batches</td></tr>'}</tbody>
          </table>
        </div>`;
    }
    if (tab === 'subjects') {
      const rows = data.subjects.map(s => {
        const batch = data.batches.find(b => b.id === s.batchId);
        const lecCount = data.lectures.filter(l => l.subjectId === s.id).length;
        const noteCount = data.notes.filter(n => n.subjectId === s.id).length;
        const dppCount = data.dpps.filter(d => d.subjectId === s.id).length;
        return `
        <tr>
          <td>${escapeHtml(s.name)}</td>
          <td>${escapeHtml(batch ? batch.name : '')}</td>
          <td>${lecCount}</td>
          <td>${noteCount}</td>
          <td>${dppCount}</td>
          <td class="row">
            <button class="btn secondary" data-edit-subject="${s.id}">Edit</button>
            <button class="btn secondary" data-del-subject="${s.id}">Delete</button>
          </td>
        </tr>`;
      }).join('');
      return `
        <div class="space-between"><div class="section-title">Subjects</div><button class="btn" id="addSubject">Add Subject</button></div>
        <div class="card">
          <table style="width:100%; border-collapse: collapse;">
            <thead><tr><th align="left">Subject Name</th><th align="left">Batch</th><th>Lectures</th><th>Notes</th><th>DPP</th><th>Actions</th></tr></thead>
            <tbody>${rows || '<tr><td colspan="6" class="muted">No subjects</td></tr>'}</tbody>
          </table>
        </div>`;
    }
    if (tab === 'lectures') {
      const rows = data.lectures.map(l => {
        const subject = data.subjects.find(s => s.id === l.subjectId);
        return `
        <tr>
          <td>${escapeHtml(l.title)}</td>
          <td>${escapeHtml(subject ? subject.name : '')}</td>
          <td>${escapeHtml(l.date || '')}</td>
          <td>${escapeHtml(l.duration || '')}</td>
          <td class="row"><button class="btn secondary" data-edit-lecture="${l.id}">Edit</button><button class="btn secondary" data-del-lecture="${l.id}">Delete</button></td>
        </tr>`;
      }).join('');
      return `
        <div class="space-between"><div class="section-title">Lectures</div><button class="btn" id="addLecture">Upload Lecture</button></div>
        <div class="card">
          <table style="width:100%; border-collapse: collapse;">
            <thead><tr><th align="left">Title</th><th align="left">Subject</th><th>Date</th><th>Duration</th><th>Actions</th></tr></thead>
            <tbody>${rows || '<tr><td colspan="5" class="muted">No lectures</td></tr>'}</tbody>
          </table>
        </div>`;
    }
    if (tab === 'notes') {
      const rows = data.notes.map(n => {
        const subject = data.subjects.find(s => s.id === n.subjectId);
        return `
        <tr>
          <td>${escapeHtml(n.title)}</td>
          <td>${escapeHtml(subject ? subject.name : '')}</td>
          <td>${escapeHtml(n.date || '')}</td>
          <td class="row"><button class="btn secondary" data-edit-note="${n.id}">Edit</button><button class="btn secondary" data-del-note="${n.id}">Delete</button></td>
        </tr>`;
      }).join('');
      return `
        <div class="space-between"><div class="section-title">Notes / PDFs</div><button class="btn" id="addNote">Upload PDF</button></div>
        <div class="card">
          <table style="width:100%; border-collapse: collapse;">
            <thead><tr><th align="left">File Name</th><th align="left">Subject</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>${rows || '<tr><td colspan="4" class="muted">No notes</td></tr>'}</tbody>
          </table>
        </div>`;
    }
    if (tab === 'live') {
      const rows = data.liveClasses.map(l => {
        const batch = data.batches.find(b => b.id === l.batchId);
        return `
        <tr>
          <td>${escapeHtml(l.title)}</td>
          <td>${escapeHtml(batch ? batch.name : '')}</td>
          <td>${escapeHtml(l.status)}</td>
          <td class="row"><button class="btn secondary" data-edit-live="${l.id}">Edit</button><button class="btn secondary" data-del-live="${l.id}">Delete</button></td>
        </tr>`;
      }).join('');
      return `
        <div class="space-between"><div class="section-title">Live Classes</div><button class="btn" id="addLive">Schedule Live</button></div>
        <div class="card">
          <table style="width:100%; border-collapse: collapse;">
            <thead><tr><th align="left">Title</th><th align="left">Batch</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>${rows || '<tr><td colspan="4" class="muted">No live sessions</td></tr>'}</tbody>
          </table>
        </div>`;
    }
    if (tab === 'settings') {
      const s = data.app.social || {};
      return `
        <div class="section-title">App Settings</div>
        <div class="list">
          <label>App Name <input id="setAppName" value="${escapeAttr(data.app.name)}"/></label>
          <label>Donate Enabled <input id="setDonate" type="checkbox" ${data.app.donateEnabled?'checked':''}/></label>
          <label>Telegram <input id="setTelegram" value="${escapeAttr(s.telegram||'')}"/></label>
          <label>WhatsApp <input id="setWhatsApp" value="${escapeAttr(s.whatsapp||'')}"/></label>
          <label>Instagram <input id="setInstagram" value="${escapeAttr(s.instagram||'')}"/></label>
          <label>Discord <input id="setDiscord" value="${escapeAttr(s.discord||'')}"/></label>
          <label>YouTube <input id="setYouTube" value="${escapeAttr(s.youtube||'')}"/></label>
          <label>Other Apps <input id="setOtherApps" value="${escapeAttr(s.otherApps||'')}"/></label>
          <button class="btn" id="saveSettings">Save</button>
        </div>`;
    }
    return '';
  }

  function bindAdminEvents(data) {
    const app = document.getElementById('app');
    app.querySelectorAll('[data-admin-tab]').forEach(b => b.addEventListener('click', () => {
      state.adminTab = b.getAttribute('data-admin-tab');
      document.getElementById('adminContent').innerHTML = renderAdminTab(loadData(), state.adminTab);
      bindAdminEvents(loadData());
    }));

    // Batches
    const addBatch = app.querySelector('#addBatch');
    if (addBatch) addBatch.addEventListener('click', () => {
      const name = prompt('Batch name'); if (!name) return;
      const cls = prompt('Class'); if (!cls) return;
      const year = prompt('Year'); if (!year) return;
      const d = loadData();
      d.batches.push({ id: uid(), name, class: cls, year });
      saveData(d); render();
    });
    app.querySelectorAll('[data-del-batch]').forEach(btn => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-del-batch');
      const d = loadData();
      d.batches = d.batches.filter(b => b.id !== id);
      d.subjects = d.subjects.map(s => s.batchId === id ? { ...s, batchId: null } : s);
      saveData(d); render();
    }));
    app.querySelectorAll('[data-edit-batch]').forEach(btn => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-edit-batch');
      const d = loadData();
      const b = d.batches.find(x => x.id === id); if (!b) return;
      const name = prompt('Batch name', b.name) || b.name;
      const cls = prompt('Class', b.class) || b.class;
      const year = prompt('Year', b.year) || b.year;
      Object.assign(b, { name, class: cls, year });
      saveData(d); render();
    }));

    // Subjects
    const addSubject = app.querySelector('#addSubject');
    if (addSubject) addSubject.addEventListener('click', () => {
      const name = prompt('Subject name'); if (!name) return;
      const d = loadData();
      const batchId = prompt('Assign to batchId (copy from list)') || (d.batches[0] && d.batches[0].id) || null;
      d.subjects.push({ id: uid(), name, batchId });
      saveData(d); render();
    });
    app.querySelectorAll('[data-del-subject]').forEach(btn => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-del-subject');
      const d = loadData();
      d.subjects = d.subjects.filter(s => s.id !== id);
      d.lectures = d.lectures.filter(l => l.subjectId !== id);
      d.notes = d.notes.filter(n => n.subjectId !== id);
      saveData(d); render();
    }));
    app.querySelectorAll('[data-edit-subject]').forEach(btn => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-edit-subject');
      const d = loadData();
      const s = d.subjects.find(x => x.id === id); if (!s) return;
      const name = prompt('Subject name', s.name) || s.name;
      const batchId = prompt('BatchId', s.batchId || '') || s.batchId;
      Object.assign(s, { name, batchId });
      saveData(d); render();
    }));

    // Lectures
    const addLecture = app.querySelector('#addLecture');
    if (addLecture) addLecture.addEventListener('click', () => {
      const d = loadData();
      const title = prompt('Lecture title'); if (!title) return;
      const subjectId = prompt('SubjectId') || (d.subjects[0] && d.subjects[0].id);
      const url = prompt('Video URL (YouTube etc.)'); if (!url) return;
      const date = prompt('Upload date (e.g., 2025-10-06)') || '';
      const duration = prompt('Duration (e.g., 45m)') || '';
      const thumbnail = prompt('Thumbnail URL (optional)') || '';
      d.lectures.push({ id: uid(), title, subjectId, url, date, duration, thumbnail });
      saveData(d); render();
    });
    app.querySelectorAll('[data-del-lecture]').forEach(btn => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-del-lecture');
      const d = loadData();
      d.lectures = d.lectures.filter(l => l.id !== id);
      saveData(d); render();
    }));
    app.querySelectorAll('[data-edit-lecture]').forEach(btn => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-edit-lecture');
      const d = loadData();
      const l = d.lectures.find(x => x.id === id); if (!l) return;
      const title = prompt('Lecture title', l.title) || l.title;
      const subjectId = prompt('SubjectId', l.subjectId) || l.subjectId;
      const url = prompt('Video URL', l.url) || l.url;
      const date = prompt('Date', l.date || '') || l.date;
      const duration = prompt('Duration', l.duration || '') || l.duration;
      const thumbnail = prompt('Thumbnail', l.thumbnail || '') || l.thumbnail;
      Object.assign(l, { title, subjectId, url, date, duration, thumbnail });
      saveData(d); render();
    }));

    // Notes
    const addNote = app.querySelector('#addNote');
    if (addNote) addNote.addEventListener('click', () => {
      const d = loadData();
      const title = prompt('File name / Note title'); if (!title) return;
      const subjectId = prompt('SubjectId') || (d.subjects[0] && d.subjects[0].id);
      const url = prompt('PDF URL') || '';
      const date = prompt('Date') || '';
      d.notes.push({ id: uid(), title, subjectId, url, date });
      saveData(d); render();
    });
    app.querySelectorAll('[data-del-note]').forEach(btn => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-del-note');
      const d = loadData();
      d.notes = d.notes.filter(n => n.id !== id);
      saveData(d); render();
    }));
    app.querySelectorAll('[data-edit-note]').forEach(btn => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-edit-note');
      const d = loadData();
      const n = d.notes.find(x => x.id === id); if (!n) return;
      const title = prompt('Title', n.title) || n.title;
      const subjectId = prompt('SubjectId', n.subjectId) || n.subjectId;
      const url = prompt('PDF URL', n.url) || n.url;
      const date = prompt('Date', n.date || '') || n.date;
      Object.assign(n, { title, subjectId, url, date });
      saveData(d); render();
    }));

    // Live
    const addLive = app.querySelector('#addLive');
    if (addLive) addLive.addEventListener('click', () => {
      const d = loadData();
      const title = prompt('Live title'); if (!title) return;
      const batchId = prompt('BatchId') || (d.batches[0] && d.batches[0].id);
      const link = prompt('Join link (YouTube/Zoom)') || '';
      const status = prompt('Status (Upcoming/Live/Completed)', 'Upcoming') || 'Upcoming';
      d.liveClasses.push({ id: uid(), title, batchId, link, status });
      saveData(d); render();
    });
    app.querySelectorAll('[data-del-live]').forEach(btn => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-del-live');
      const d = loadData();
      d.liveClasses = d.liveClasses.filter(l => l.id !== id);
      saveData(d); render();
    }));
    app.querySelectorAll('[data-edit-live]').forEach(btn => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-edit-live');
      const d = loadData();
      const l = d.liveClasses.find(x => x.id === id); if (!l) return;
      const title = prompt('Live title', l.title) || l.title;
      const batchId = prompt('BatchId', l.batchId) || l.batchId;
      const link = prompt('Join link', l.link) || l.link;
      const status = prompt('Status', l.status) || l.status;
      Object.assign(l, { title, batchId, link, status });
      saveData(d); render();
    }));

    // Admin settings
    const saveSettings = app.querySelector('#saveSettings');
    if (saveSettings) saveSettings.addEventListener('click', () => {
      const d = loadData();
      d.app.name = document.getElementById('setAppName').value || d.app.name;
      d.app.donateEnabled = !!document.getElementById('setDonate').checked;
      d.app.social.telegram = document.getElementById('setTelegram').value || '';
      d.app.social.whatsapp = document.getElementById('setWhatsApp').value || '';
      d.app.social.instagram = document.getElementById('setInstagram').value || '';
      d.app.social.discord = document.getElementById('setDiscord').value || '';
      d.app.social.youtube = document.getElementById('setYouTube').value || '';
      d.app.social.otherApps = document.getElementById('setOtherApps').value || '';
      saveData(d); render();
    });
  }

  // Helpers
  function escapeHtml(s) {
    return (s==null?'' : String(s))
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }
  function escapeAttr(s) { return escapeHtml(s); }

  // Global events
  function setupNav() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const route = btn.getAttribute('data-route');
        if (route === routes.COURSES && !state.activeSubjectId) {
          navigate(routes.HOME); return;
        }
        navigate(route);
      });
    });
    const back = document.getElementById('backButton');
    back && back.addEventListener('click', () => window.history.back());

    const keyBtn = document.getElementById('adminKeyButton');
    keyBtn && keyBtn.addEventListener('click', () => {
      const code = prompt('Enter admin code');
      if (code === ADMIN_CODE) {
        state.isAdmin = true;
        saveSession({ isAdmin: true });
        state.currentRoute = routes.ADMIN;
        render();
      } else {
        alert('Invalid code');
      }
    });

    window.addEventListener('hashchange', () => {
      state.currentRoute = window.location.hash || routes.HOME;
      render();
    });
  }

  function init() {
    // restore session
    const sess = loadSession();
    state.isAdmin = !!sess.isAdmin;
    state.currentRoute = window.location.hash || routes.HOME;
    setupNav();
    render();
  }

  // kick off
  document.addEventListener('DOMContentLoaded', init);
})();


