(function () {
  const KEY = 'shalini_courses_data_v2', THEME_KEY = 'shalini_theme_v2';
  const SPRINT_URL = 'https://shalinipatilplacementspirit.vercel.app/';
  const DEFAULT_DATA = { ownerMode: true, courses: [{
    id: 'course-python-1', title: 'Python Basics', subtitle: 'Foundation to Pro • Part 1', category: 'PYTHON', badge: 'LIFETIME ACCESS',
    description: 'Complete Python for AI & ML (Beginner to Pro) with embedded HD lectures, notes, and practice links.',
    modules: [{ id: 'mod-py-1', title: 'Module 1: Getting Started', collapsed: false, lectures: [{
      id: 'lec-py-1', title: 'Python Full Course Introduction & Setup', videoUrl: 'https://www.youtube.com/watch?v=_uQrJ0TkZlc', duration: '12:30', completed: false,
      description: 'Welcome to SHALINI Job Ready Courses! In this lecture we set up Python and VS Code and write our very first program.\n\nTopics Covered:\n00:00 Course Roadmap\n03:15 Installing Python & VS Code\n08:40 First Hello World Script\n\nOfficial Python Docs: https://docs.python.org/3/\nPractice on Programiz: https://www.programiz.com/python-programming',
      resources: [{ label: 'Python Official Docs', url: 'https://docs.python.org/3/' }, { label: 'VS Code Download', url: 'https://code.visualstudio.com/' }, { label: 'Sample Notes (GitHub)', url: 'https://github.com/' }]
    }] }]
  }] };

  let state = load(), courseId = null, lectureId = null, expanded = false;

  const $ = (id) => document.getElementById(id);
  const val = (id) => $(id).value.trim();
  const on = (id, type, fn) => $(id).addEventListener(type, fn);
  const uid = (p) => p + '-' + Math.random().toString(36).slice(2, 9);
  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const linkify = (t) => esc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a class="desc-link" href="$1" target="_blank" rel="noopener noreferrer">$1</a>');

  function load() {
    try {
      const p = JSON.parse(localStorage.getItem(KEY));
      if (p && Array.isArray(p.courses)) return p;
    } catch (e) {}
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    $('toastWrap').appendChild(el);
    setTimeout(() => el.remove(), 2500);
  }

  function video(url) {
    const raw = (url || '').trim();
    if (!raw) return { type: 'none', label: 'No Video', src: '' };
    let m = raw.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    if (m) return { type: 'youtube', label: 'YouTube HD', src: `https://www.youtube.com/embed/${m[1]}?rel=0&modestbranding=1` };
    m = raw.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/) || raw.match(/drive\.google\.com\/.*[?&]id=([A-Za-z0-9_-]+)/);
    if (m) return { type: 'drive', label: 'Google Drive', src: `https://drive.google.com/file/d/${m[1]}/preview` };
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(raw)) return { type: 'mp4', label: 'MP4 Video', src: raw };
    return { type: 'iframe', label: 'Embed', src: raw };
  }

  function tilt(card) {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      card.style.setProperty('--mx', x + 'px');
      card.style.setProperty('--my', y + 'px');
      card.style.transform = `perspective(900px) rotateX(${(y / r.height - 0.5) * -10}deg) rotateY(${(x / r.width - 0.5) * 10}deg)`;
    });
    card.addEventListener('mouseleave', () => (card.style.transform = ''));
  }

  const course = () => state.courses.find((c) => c.id === courseId);
  const flat = (c) => c.modules.flatMap((mod) => mod.lectures.map((lec) => ({ mod, lec })));
  const find = () => (course() ? flat(course()).find((i) => i.lec.id === lectureId) : null);
  function stats(c) {
    const all = flat(c), done = all.filter((i) => i.lec.completed).length;
    return { mods: c.modules.length, total: all.length, done, pct: all.length ? Math.round((done / all.length) * 100) : 0 };
  }

  function applyTheme(t) {
    const theme = ['dark', 'pink-pista', 'light'].includes(t) ? t : 'dark';
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    document.querySelectorAll('[data-set-theme]').forEach((b) => b.classList.toggle('active', b.dataset.setTheme === theme));
  }

  function syncRole() {
    document.body.classList.toggle('learner-mode', !state.ownerMode);
    $('roleLabel').textContent = state.ownerMode ? 'Owner' : 'Learner';
  }

  window.closeModal = (id) => $(id).classList.add('hidden');
  const openModal = (id) => $(id).classList.remove('hidden');

  function addResRow(label = '', url = '') {
    const row = document.createElement('div');
    row.className = 'res-row';
    row.innerHTML = `<input class="field-input res-label" placeholder="Label" value="${esc(label)}" />
      <input class="field-input res-url" placeholder="https://..." value="${esc(url)}" />
      <button type="button" class="btn-danger-ghost">&times;</button>`;
    row.querySelector('button').onclick = () => row.remove();
    $('resRowsContainer').appendChild(row);
  }

  function dashboard() {
    $('dashboardView').classList.remove('hidden');
    $('playerView').classList.add('hidden');
    $('videoContainer').innerHTML = '';
    syncRole();

    let total = 0, done = 0;
    state.courses.forEach((c) => { const s = stats(c); total += s.total; done += s.done; });
    const pct = total ? Math.round((done / total) * 100) : 0;
    $('overallProgressText').textContent = `${pct}% (${done}/${total})`;
    $('overallProgressBar').style.width = pct + '%';

    const grid = $('coursesGrid');
    grid.innerHTML = `<article class="course-card sprint-featured">
      <div>
        <div class="card-top"><span class="access-badge">70-DAY SPRINT</span><span class="source-chip">LIVE TRACKER</span></div>
        <div class="card-cat">PYTHON &bull; C++ &bull; DSA + AI</div>
        <h3 class="card-title">70-DAY PLACEMENT SPRINT</h3>
        <p class="card-subtitle">Interactive Day-by-Day Matrix</p>
        <p class="card-desc">Zero se placement-ready. Python, C++, DSA patterns, AI projects &amp; mock gauntlet with auto-save tracker.</p>
      </div>
      <div class="card-footer">
        <div class="card-meta"><span>62 modules &bull; 168 videos</span><span class="stat-accent">Same Tab &rarr;</span></div>
        <a href="${SPRINT_URL}" class="btn-primary">Launch Sprint &rarr;</a>
      </div>
    </article>`;
    tilt(grid.firstElementChild);
    $('emptyCoursesState').classList.toggle('hidden', state.courses.length > 0);

    state.courses.forEach((c) => {
      const s = stats(c), card = document.createElement('article');
      card.className = 'course-card';
      card.innerHTML = `<div>
          <div class="card-top"><span class="access-badge">${esc(c.badge || 'LIFETIME ACCESS')}</span>
            <div style="display:flex;gap:4px;"><button type="button" class="btn-danger-ghost owner-only" data-left title="Move Left">←</button><button type="button" class="btn-danger-ghost owner-only" data-right title="Move Right">→</button><button type="button" class="btn-danger-ghost owner-only" data-edit-course title="Edit Course">✎</button><button type="button" class="btn-danger-ghost owner-only" data-del title="Delete Course">🗑</button></div></div>
          <div class="card-cat">${esc(c.category || 'COURSE')}</div>
          <h3 class="card-title">${esc(c.title)}</h3>
          <p class="card-subtitle">${esc(c.subtitle || 'Job Ready Batch')}</p>
          <p class="card-desc">${esc(c.description)}</p>
        </div>
        <div class="card-footer">
          <div class="card-meta"><span>${s.mods} modules &bull; ${s.total} lectures</span><span class="stat-accent">${s.done}/${s.total} Done (${s.pct}%)</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${s.pct}%"></div></div>
          <button type="button" class="btn-primary" data-open>Open Course &rarr;</button>
        </div>`;
      tilt(card);
      card.querySelector('[data-left]').onclick = () => {
        const i = state.courses.indexOf(c);
        if (i > 0) {
          [state.courses[i - 1], state.courses[i]] = [state.courses[i], state.courses[i - 1]];
          save(); dashboard();
        }
      };
      card.querySelector('[data-right]').onclick = () => {
        const i = state.courses.indexOf(c);
        if (i < state.courses.length - 1) {
          [state.courses[i + 1], state.courses[i]] = [state.courses[i], state.courses[i + 1]];
          save(); dashboard();
        }
      };
      card.querySelector('[data-edit-course]').onclick = () => {
        const title = prompt('Course Title:', c.title);
        if (title !== null && title.trim()) c.title = title.trim();
        const sub = prompt('Subtitle:', c.subtitle || '');
        if (sub !== null) c.subtitle = sub.trim();
        const cat = prompt('Category (top small text):', c.category || '');
        if (cat !== null) c.category = cat.trim().toUpperCase();
        const desc = prompt('Description:', c.description || '');
        if (desc !== null) c.description = desc.trim();
        save(); dashboard(); toast('Course updated');
      };
      card.querySelector('[data-open]').onclick = () => openCourse(c.id);
      card.querySelector('[data-del]').onclick = () => {
        state.courses = state.courses.filter((x) => x.id !== c.id);
        save(); dashboard(); toast('Course deleted');
      };
      grid.appendChild(card);
    });
  }

  function openCourse(id) {
    courseId = id;
    const first = flat(course())[0];
    lectureId = first ? first.lec.id : null;
    expanded = false;
    player();
  }

  function player() {
    const c = course();
    if (!c) return dashboard();
    $('dashboardView').classList.add('hidden');
    $('playerView').classList.remove('hidden');
    syncRole();

    const s = stats(c), list = flat(c), idx = list.findIndex((i) => i.lec.id === lectureId), found = list[idx];
    $('playerCourseTitle').textContent = c.title;
    $('playerCourseSub').textContent = c.subtitle || '';
    $('playerProgressPct').textContent = s.pct + '%';
    $('playerProgressBar').style.width = s.pct + '%';
    $('playerProgressCount').textContent = `${s.done}/${s.total}`;
    $('curriculumSummary').textContent = `${s.mods} modules • ${s.total} lectures`;
    $('prevLectureBtn').disabled = idx <= 0;
    $('nextLectureBtn').disabled = idx < 0 || idx >= list.length - 1;

    const box = $('videoContainer'), mark = $('markCompleteBtn'), desc = $('descText');
    const info = found ? video(found.lec.videoUrl) : { type: 'none', label: 'Empty', src: '' };
    // Reload the video only when it changes, so it keeps playing
    if (box.dataset.src !== info.src || !box.firstElementChild) {
      box.dataset.src = info.src;
      box.innerHTML = !info.src ? '<div class="video-placeholder"><strong>No video yet</strong><span>Add a lecture to start streaming.</span></div>'
        : info.type === 'mp4' ? `<video controls playsinline src="${esc(info.src)}"></video>`
        : `<iframe src="${esc(info.src)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    }
    $('videoSourceBadge').textContent = info.label;
    $('activeModuleBadge').textContent = found ? found.mod.title : 'Course';
    $('activeLectureTitle').textContent = found ? found.lec.title : 'No lectures yet';
    mark.classList.toggle('hidden', !found);

    const raw = found ? found.lec.description || 'No description added yet.' : 'Add a lecture to see its description here.';
    desc.innerHTML = linkify(raw);
    desc.classList.toggle('clamped', !expanded);
    $('toggleDescBtn').classList.toggle('hidden', !(raw.length > 180 || raw.split('\n').length > 3));
    $('toggleDescBtn').textContent = expanded ? 'Show less' : '...more';
    if (found) {
      mark.textContent = found.lec.completed ? '✓ Completed' : 'Mark as Complete';
      mark.className = found.lec.completed ? 'btn-primary' : 'btn-secondary';
    }

    const res = found ? (found.lec.resources || []).filter((r) => r && r.url) : [];
    $('resourcesSection').classList.toggle('hidden', !res.length);
    $('resourcesList').innerHTML = res.map((r) => `<a class="resource-pill" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">🔗 ${esc(r.label || 'Resource')}</a>`).join('');

    const modules = $('modulesList');
    modules.innerHTML = '';
    c.modules.forEach((mod) => {
      const wrap = document.createElement('div');
      wrap.className = 'module-box';
      wrap.innerHTML = `<div class="module-head">
        <div><div class="module-title">${esc(mod.title)}</div><div class="module-meta">${mod.lectures.filter((l) => l.completed).length}/${mod.lectures.length} completed</div></div>
        <div style="display:flex;align-items:center;gap:6px;"><button type="button" class="btn-danger-ghost owner-only" data-edit-mod>✎</button><button type="button" class="btn-danger-ghost owner-only" data-del>&times;</button><span>${mod.collapsed ? '▸' : '▾'}</span></div>
      </div>`;
      wrap.firstElementChild.onclick = (e) => {
        if (e.target.closest('[data-edit-mod]')) {
          const next = prompt('Rename module:', mod.title);
          if (next && next.trim()) { mod.title = next.trim(); save(); player(); }
          return;
        }
        if (e.target.closest('[data-del]')) {
          c.modules = c.modules.filter((m) => m.id !== mod.id);
          save(); openCourse(c.id); toast('Module deleted');
          return;
        }
        mod.collapsed = !mod.collapsed;
        save(); player();
      };
      if (!mod.collapsed) mod.lectures.forEach((lec) => {
        const row = document.createElement('div');
        row.className = 'lecture-row' + (lec.id === lectureId ? ' active' : '');
        row.innerHTML = `<div style="display:flex;gap:10px;flex:1;min-width:0;">
            <button type="button" class="lec-check ${lec.completed ? 'done' : ''}" data-check>${lec.completed ? '✓' : ''}</button>
            <div style="min-width:0;"><div class="lec-name">${esc(lec.title)}</div><div class="lec-sub">${esc(video(lec.videoUrl).label)}${lec.duration ? ' • ' + esc(lec.duration) : ''}</div></div>
          </div>
          <div class="owner-only" style="gap:4px;"><button type="button" class="btn-danger-ghost" data-edit>✎</button><button type="button" class="btn-danger-ghost" data-del>&times;</button></div>`;
        row.onclick = (e) => {
          if (e.target.closest('[data-check]')) lec.completed = !lec.completed;
          else if (e.target.closest('[data-edit]')) return lectureModal(mod.id, lec);
          else if (e.target.closest('[data-del]')) {
            mod.lectures = mod.lectures.filter((l) => l.id !== lec.id);
            if (lectureId === lec.id) { const f = flat(c)[0]; lectureId = f ? f.lec.id : null; }
            toast('Lecture deleted');
          } else { lectureId = lec.id; expanded = false; }
          save(); player();
        };
        wrap.appendChild(row);
      });
      modules.appendChild(wrap);
    });
  }

  function lectureModal(modId, lec) {
    const c = course();
    if (!c) return;
    if (!c.modules.length) { c.modules.push({ id: uid('mod'), title: 'Module 1: Core Lectures', collapsed: false, lectures: [] }); save(); }
    $('lectureModuleSelect').innerHTML = c.modules.map((m) => `<option value="${esc(m.id)}">${esc(m.title)}</option>`).join('');
    $('lectureModuleSelect').value = modId || c.modules[0].id;
    $('editLectureId').value = lec ? lec.id : '';
    $('editOrigModuleId').value = lec ? modId : '';
    $('lectureModalTitle').textContent = lec ? 'Edit Lecture & Links' : 'Add New Lecture';
    $('lectureTitleInput').value = lec ? lec.title : '';
    $('lectureDurationInput').value = lec ? lec.duration || '' : '';
    $('lectureUrlInput').value = lec ? lec.videoUrl : '';
    $('lectureDescInput').value = lec ? lec.description || '' : '';
    $('resRowsContainer').innerHTML = '';
    const res = lec && lec.resources && lec.resources.length ? lec.resources : [{}];
    res.forEach((r) => addResRow(r.label, r.url));
    openModal('lectureModal');
  }

  on('brandHomeBtn', 'click', dashboard);
  on('backToCoursesBtn', 'click', dashboard);
  on('roleToggleBtn', 'click', () => {
    state.ownerMode = !state.ownerMode;
    save();
    $('playerView').classList.contains('hidden') ? dashboard() : player();
    toast(state.ownerMode ? 'Switched to Owner Mode' : 'Switched to Learner Mode');
  });
  ['addCourseBtn', 'emptyAddCourseBtn'].forEach((id) => on(id, 'click', () => { $('courseForm').reset(); openModal('courseModal'); }));
  on('courseForm', 'submit', (e) => {
    e.preventDefault();
    state.courses.unshift({ id: uid('course'), title: val('courseTitleInput'), subtitle: val('courseSubtitleInput'),
      category: (val('courseCategoryInput') || 'COURSE').toUpperCase(), badge: val('courseBadgeInput') || 'LIFETIME ACCESS',
      description: val('courseDescInput'), modules: [{ id: uid('mod'), title: 'Module 1: Getting Started', collapsed: false, lectures: [] }] });
    save(); closeModal('courseModal'); dashboard(); toast('Course created!');
  });
  on('addModuleBtn', 'click', () => { $('moduleForm').reset(); openModal('moduleModal'); });
  on('moduleForm', 'submit', (e) => {
    e.preventDefault();
    if (!course()) return;
    course().modules.push({ id: uid('mod'), title: val('moduleTitleInput'), collapsed: false, lectures: [] });
    save(); closeModal('moduleModal'); player(); toast('Module added');
  });
  on('addLectureBtn', 'click', () => lectureModal());
  on('addResRowBtn', 'click', () => addResRow());
  on('lectureForm', 'submit', (e) => {
    e.preventDefault();
    const c = course(), target = c && c.modules.find((m) => m.id === $('lectureModuleSelect').value);
    if (!target) return;
    const resources = [...document.querySelectorAll('#resRowsContainer .res-row')]
      .map((r) => ({ label: r.querySelector('.res-label').value.trim() || 'Resource Link', url: r.querySelector('.res-url').value.trim() }))
      .filter((r) => r.url);
    const data = { title: val('lectureTitleInput'), duration: val('lectureDurationInput'), videoUrl: val('lectureUrlInput'), description: val('lectureDescInput'), resources };
    const editId = $('editLectureId').value;
    if (editId) {
      const orig = c.modules.find((m) => m.id === $('editOrigModuleId').value);
      const lec = orig && orig.lectures.find((l) => l.id === editId);
      if (!lec) return;
      Object.assign(lec, data);
      if (orig !== target) { orig.lectures = orig.lectures.filter((l) => l !== lec); target.lectures.push(lec); }
      lectureId = lec.id;
    } else {
      const lec = { id: uid('lec'), ...data, completed: false };
      target.lectures.push(lec);
      lectureId = lec.id;
    }
    save(); closeModal('lectureModal'); player(); toast(editId ? 'Lecture updated' : 'Lecture added');
  });
  on('editDescBtn', 'click', () => { const f = find(); if (f) lectureModal(f.mod.id, f.lec); });
  on('toggleDescBtn', 'click', () => { expanded = !expanded; player(); });
  on('markCompleteBtn', 'click', () => { const f = find(); if (f) { f.lec.completed = !f.lec.completed; save(); player(); } });
  const step = (d) => {
    if (!course()) return;
    const list = flat(course()), next = list[list.findIndex((i) => i.lec.id === lectureId) + d];
    if (next) { lectureId = next.lec.id; expanded = false; player(); }
  };
  on('prevLectureBtn', 'click', () => step(-1));
  on('nextLectureBtn', 'click', () => step(1));

  on('exportBtn', 'click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    a.download = 'shalini-courses-backup.json';
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Backup exported!');
  });
  on('importBtn', 'click', () => $('importFileInput').click());
  on('importFileInput', 'change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const p = JSON.parse(reader.result);
        if (!p || !Array.isArray(p.courses)) throw new Error();
        state = p; save(); dashboard(); toast('Backup restored!');
      } catch (err) { toast('Invalid JSON file'); }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  document.querySelectorAll('[data-set-theme]').forEach((b) => b.addEventListener('click', () => applyTheme(b.dataset.setTheme)));
  let saved = 'dark';
  try { saved = localStorage.getItem(THEME_KEY) || 'dark'; } catch (e) {}
  applyTheme(saved);
  dashboard();
})();

/* ===== Futuristic 3D effects ===== */
(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.id = 'fxCanvas';
  document.querySelector('.bg-scene').appendChild(canvas);
  const glow = document.createElement('div');
  glow.id = 'fxCursor';
  document.body.appendChild(glow);
  const ctx = canvas.getContext('2d');

  let w, h, c1, c2, c3, mx = 0, my = 0;
  const colors = () => {
    const s = getComputedStyle(root);
    [c1, c2, c3] = [1, 2, 3].map(i => s.getPropertyValue('--accent-' + i).trim());
  };
  const resize = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    w = innerWidth; h = innerHeight;
    canvas.width = w * d; canvas.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  };

  const stars = Array.from({ length: innerWidth < 700 ? 60 : 150 }, () =>
    ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() }));
  const globe = Array.from({ length: 260 }, (_, i) => {
    const y = 1 - (i / 259) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });

  const dot = (x, y, size, color, alpha) => {
    ctx.globalAlpha = alpha; ctx.fillStyle = color;
    ctx.fillRect(x, y, size, size);
  };

  function draw(t) {
    ctx.clearRect(0, 0, w, h);

    // Flying stars
    for (const s of stars) {
      s.z -= 0.0016; if (s.z <= 0.05) s.z = 1;
      dot(w / 2 + (s.x / s.z) * w * 0.3 - mx * 30, h / 2 + (s.y / s.z) * h * 0.3 - my * 30,
          (1 - s.z) * 2.6, c2, 1 - s.z);
    }

    // Rotating 3D globe with an orbit ring
    const R = Math.min(w, h) * 0.3, gx = w * 0.76, gy = h * 0.55;
    const a = t * 0.00025 + mx * 0.8, b = 0.35 + my * 0.5;
    for (const [x, y, z] of globe) {
      const x1 = x * Math.cos(a) - z * Math.sin(a), z1 = x * Math.sin(a) + z * Math.cos(a);
      const y1 = y * Math.cos(b) - z1 * Math.sin(b), z2 = y * Math.sin(b) + z1 * Math.cos(b);
      const p = 3 / (3 - z2);
      dot(gx + x1 * R * p, gy + y1 * R * p, 2 * p, z2 > 0 ? c1 : c3, 0.25 + (z2 + 1) * 0.3);
    }
    ctx.globalAlpha = 0.35; ctx.strokeStyle = c2; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(gx, gy, R * 1.55, R * 0.4, -0.3, 0, Math.PI * 2); ctx.stroke();

    // Wave floor
    for (let row = 1; row <= 16; row++) {
      const depth = row / 16;
      ctx.globalAlpha = depth * 0.3; ctx.strokeStyle = c1;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const x = w / 2 + (i / 40 - 0.5) * w * (0.8 + depth * 1.4);
        const y = h * 0.68 + depth * depth * h * 0.34 + Math.sin(i * 0.5 + row * 0.7 + t * 0.0015) * 14 * depth;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (!still) requestAnimationFrame(draw);
  }

  // 3D tilt for the message and profile cards
  document.querySelectorAll('.hero-left > .glass, .stats-card').forEach(el => {
    el.classList.add('fx-tilt');
    el.addEventListener('pointermove', e => {
      if (still || e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`;
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  });

  // Mouse light and magnetic buttons
  let magnet = null;
  addEventListener('pointermove', e => {
    mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5;
    glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    if (still || e.pointerType !== 'mouse') return;
    const el = e.target.closest('.btn-primary, .icon-btn, .hero a');
    if (magnet && magnet !== el) magnet.style.translate = '';
    magnet = el;
    if (el) {
      const r = el.getBoundingClientRect();
      el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.12}px ${(e.clientY - r.top - r.height / 2) * 0.2}px`;
    }
  });

  addEventListener('resize', () => { resize(); if (still) draw(0); });
  new MutationObserver(() => { colors(); if (still) draw(0); })
    .observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  colors(); resize(); draw(0);
})();
