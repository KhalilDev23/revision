/* ============================================================
   EduManager — Student Management System
   Pure Vanilla JS, no frameworks
============================================================ */

// ─── DATA STORE ────────────────────────────────────────────
const DB = {
  get students() { return JSON.parse(localStorage.getItem('ems_students') || '[]'); },
  set students(v) { localStorage.setItem('ems_students', JSON.stringify(v)); },
  get grades()   { return JSON.parse(localStorage.getItem('ems_grades')   || '[]'); },
  set grades(v)  { localStorage.setItem('ems_grades',   JSON.stringify(v)); },
  get attendance(){ return JSON.parse(localStorage.getItem('ems_attend')  || '{}'); },
  set attendance(v){ localStorage.setItem('ems_attend', JSON.stringify(v)); },
};

// ─── SEED DATA (first run) ──────────────────────────────────
function seedIfEmpty() {
  if (DB.students.length) return;
  const classes = ['10A','10B','11A','11B','12A','12B'];
  const firstNames = ['Alice','Bob','Clara','David','Emma','Frank','Grace','Henry','Iris','Jack','Karen','Leo','Mia','Noah','Olivia','Paul','Quinn','Rose','Sam','Tina','Uma','Victor','Wendy','Xander','Yara','Zoe'];
  const lastNames  = ['Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Martinez','Wilson','Anderson','Taylor','Thomas','Moore','Jackson'];
  const students = [];
  for (let i = 1; i <= 30; i++) {
    const fn = firstNames[(i-1) % firstNames.length];
    const ln = lastNames[(i-1) % lastNames.length];
    students.push({
      id: `S${String(i).padStart(3,'0')}`,
      firstName: fn,
      lastName: ln,
      email: `${fn.toLowerCase()}.${ln.toLowerCase()}@school.edu`,
      class: classes[Math.floor(Math.random() * classes.length)],
      dob: `200${Math.floor(Math.random()*6)+4}-${String(Math.floor(Math.random()*12)+1).padStart(2,'0')}-${String(Math.floor(Math.random()*28)+1).padStart(2,'0')}`,
      phone: `+1 555 ${String(Math.floor(Math.random()*900)+100)} ${String(Math.floor(Math.random()*9000)+1000)}`,
      status: Math.random() > 0.15 ? 'active' : 'inactive',
      createdAt: new Date(Date.now() - Math.random() * 1e10).toISOString(),
    });
  }
  DB.students = students;

  const subjects = ['Mathematics','Science','English','History','Geography','Physics','Chemistry','Biology'];
  const grades = [];
  let gid = 1;
  students.forEach(s => {
    const count = Math.floor(Math.random()*4)+2;
    const usedSubjects = [...subjects].sort(()=>Math.random()-.5).slice(0,count);
    usedSubjects.forEach(sub => {
      grades.push({
        id: `G${String(gid++).padStart(4,'0')}`,
        studentId: s.id,
        subject: sub,
        score: Math.floor(Math.random()*55)+45,
        date: new Date(Date.now() - Math.random()*5e9).toISOString().split('T')[0],
      });
    });
  });
  DB.grades = grades;

  // seed attendance for today
  const today = todayStr();
  const attend = {};
  attend[today] = {};
  students.forEach(s => { attend[today][s.id] = Math.random() > 0.15; });
  DB.attendance = attend;
}

// ─── HELPERS ───────────────────────────────────────────────
let idCounter = 0;
const uid = () => `id_${Date.now()}_${idCounter++}`;

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function scoreToGrade(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

function gradeBadge(g) {
  return `<span class="badge badge-${g.toLowerCase()}">${g}</span>`;
}

function statusBadge(s) {
  return `<span class="badge badge-${s}">${s.charAt(0).toUpperCase()+s.slice(1)}</span>`;
}

function studentAvg(studentId) {
  const gs = DB.grades.filter(g => g.studentId === studentId);
  if (!gs.length) return null;
  return Math.round(gs.reduce((a,b) => a + b.score, 0) / gs.length);
}

function toast(msg, type = 'success') {
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${icons[type]}</span><span>${msg}</span>`;
  document.getElementById('toastContainer').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// ─── NAVIGATION ────────────────────────────────────────────
const pageTitles = { dashboard: 'Dashboard', students: 'Students', grades: 'Grades', attendance: 'Attendance' };
let currentPage = 'dashboard';

function navigateTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  document.getElementById(`page-${page}`).classList.add('active');
  document.querySelector(`[data-page="${page}"]`).classList.add('active');
  document.getElementById('pageTitle').textContent = pageTitles[page];
  currentPage = page;

  if (page === 'dashboard')  renderDashboard();
  if (page === 'students')   renderStudents();
  if (page === 'grades')     renderGrades();
  if (page === 'attendance') renderAttendance();
}

// ─── DASHBOARD ─────────────────────────────────────────────
function renderDashboard() {
  const students = DB.students;
  const grades   = DB.grades;
  const attend   = DB.attendance[todayStr()] || {};

  const total   = students.length;
  const present = Object.values(attend).filter(Boolean).length;
  const avgs    = students.map(s => studentAvg(s.id)).filter(v => v !== null);
  const classAvg = avgs.length ? Math.round(avgs.reduce((a,b)=>a+b,0)/avgs.length) : null;
  const failing  = avgs.filter(a => a < 60).length;

  document.getElementById('statTotal').textContent   = total;
  document.getElementById('statPresent').textContent = present;
  document.getElementById('statAvg').textContent     = classAvg !== null ? `${classAvg}%` : '—';
  document.getElementById('statFailing').textContent = failing;

  // Recent students
  const recent = [...students].sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt)).slice(0,5);
  const tbody = document.getElementById('recentStudentsBody');
  if (!recent.length) {
    tbody.innerHTML = `<tr><td colspan="4"><div class="empty-state"><div class="empty-icon">👥</div><p>No students yet.</p></div></td></tr>`;
  } else {
    tbody.innerHTML = recent.map(s => {
      const avg = studentAvg(s.id);
      return `<tr>
        <td>${s.firstName} ${s.lastName}</td>
        <td>${s.class}</td>
        <td>${avg !== null ? avg+'%' : '—'}</td>
        <td>${statusBadge(s.status)}</td>
      </tr>`;
    }).join('');
  }

  // Grade distribution chart
  const buckets = { 'A (90-100)': 0, 'B (80-89)': 0, 'C (70-79)': 0, 'D (60-69)': 0, 'F (<60)': 0 };
  grades.forEach(g => {
    const gr = scoreToGrade(g.score);
    if (gr==='A') buckets['A (90-100)']++;
    else if (gr==='B') buckets['B (80-89)']++;
    else if (gr==='C') buckets['C (70-79)']++;
    else if (gr==='D') buckets['D (60-69)']++;
    else buckets['F (<60)']++;
  });
  const colors = ['#16a34a','#2563eb','#d97706','#c2410c','#dc2626'];
  const maxVal = Math.max(...Object.values(buckets), 1);
  const labels = Object.keys(buckets);
  const vals   = Object.values(buckets);

  document.getElementById('gradeChart').innerHTML = `
    <div class="chart-bars">
      ${labels.map((l,i) => `
        <div class="chart-bar-wrap">
          <div class="chart-bar" style="height:${Math.round((vals[i]/maxVal)*100)}%;background:${colors[i]}" data-value="${vals[i]}"></div>
          <span class="chart-label">${l.split(' ')[0]}</span>
        </div>`).join('')}
    </div>
    <div class="chart-legend">
      ${labels.map((l,i) => `<div class="legend-item"><div class="legend-dot" style="background:${colors[i]}"></div>${l}: ${vals[i]}</div>`).join('')}
    </div>`;
}

// ─── STUDENTS ──────────────────────────────────────────────
let studentsPage = 1;
const STUDENTS_PER_PAGE = 8;

function filteredStudents() {
  const q   = (document.getElementById('searchInput').value || '').toLowerCase();
  const cls = document.getElementById('filterClass').value;
  const sts = document.getElementById('filterStatus').value;
  return DB.students.filter(s => {
    const name = `${s.firstName} ${s.lastName} ${s.id} ${s.email}`.toLowerCase();
    return (!q || name.includes(q))
        && (!cls || s.class === cls)
        && (!sts || s.status === sts);
  });
}

function renderStudents() {
  const all = filteredStudents();
  const total = all.length;
  const totalPages = Math.max(1, Math.ceil(total / STUDENTS_PER_PAGE));
  if (studentsPage > totalPages) studentsPage = totalPages;

  const page = all.slice((studentsPage-1)*STUDENTS_PER_PAGE, studentsPage*STUDENTS_PER_PAGE);
  const tbody = document.getElementById('studentsBody');

  if (!page.length) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">🔍</div><p>No students found.</p></div></td></tr>`;
  } else {
    tbody.innerHTML = page.map(s => {
      const avg = studentAvg(s.id);
      const gr  = avg !== null ? scoreToGrade(avg) : null;
      return `<tr>
        <td><code>${s.id}</code></td>
        <td><strong>${s.firstName} ${s.lastName}</strong></td>
        <td><span class="badge badge-b">${s.class}</span></td>
        <td>${s.email}</td>
        <td>${avg !== null ? `${avg}% ${gradeBadge(gr)}` : '<span style="color:var(--text-muted)">—</span>'}</td>
        <td>${statusBadge(s.status)}</td>
        <td>
          <div style="display:flex;gap:4px">
            <button class="btn-icon view" onclick="openDetailModal('${s.id}')" title="View">👁</button>
            <button class="btn-icon edit" onclick="openEditStudent('${s.id}')" title="Edit">✏️</button>
            <button class="btn-icon delete" onclick="confirmDeleteStudent('${s.id}')" title="Delete">🗑</button>
          </div>
        </td>
      </tr>`;
    }).join('');
  }

  document.getElementById('tableInfo').textContent = `Showing ${Math.min((studentsPage-1)*STUDENTS_PER_PAGE+1, total)}–${Math.min(studentsPage*STUDENTS_PER_PAGE, total)} of ${total} students`;

  // Pagination
  const pag = document.getElementById('pagination');
  pag.innerHTML = '';
  if (totalPages <= 1) return;

  const mkBtn = (label, pg, active=false) => {
    const b = document.createElement('button');
    b.className = 'page-btn' + (active ? ' active' : '');
    b.textContent = label;
    b.disabled = active;
    b.onclick = () => { studentsPage = pg; renderStudents(); };
    pag.appendChild(b);
  };
  if (studentsPage > 1) mkBtn('‹', studentsPage-1);
  for (let i=1; i<=totalPages; i++) mkBtn(i, i, i===studentsPage);
  if (studentsPage < totalPages) mkBtn('›', studentsPage+1);
}

// Add / Edit Student
function openAddStudent() {
  document.getElementById('studentModalTitle').textContent = 'Add Student';
  document.getElementById('studentForm').reset();
  document.getElementById('studentId').value = '';
  clearStudentErrors();
  openModal('studentModal');
}

function openEditStudent(id) {
  const s = DB.students.find(x => x.id === id);
  if (!s) return;
  document.getElementById('studentModalTitle').textContent = 'Edit Student';
  document.getElementById('studentId').value  = s.id;
  document.getElementById('firstName').value  = s.firstName;
  document.getElementById('lastName').value   = s.lastName;
  document.getElementById('email').value      = s.email;
  document.getElementById('classSelect').value= s.class;
  document.getElementById('dob').value        = s.dob || '';
  document.getElementById('phone').value      = s.phone || '';
  document.getElementById('statusSelect').value = s.status;
  clearStudentErrors();
  openModal('studentModal');
}

function clearStudentErrors() {
  ['firstName','lastName','email','class'].forEach(f => {
    const el = document.getElementById(f === 'class' ? 'classSelect' : f);
    if (el) el.classList.remove('error');
  });
  ['firstNameErr','lastNameErr','emailErr','classErr'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = '';
  });
}

function validateStudentForm() {
  let valid = true;
  const setErr = (inputId, errId, msg) => {
    document.getElementById(inputId).classList.add('error');
    document.getElementById(errId).textContent = msg;
    valid = false;
  };
  clearStudentErrors();

  const fn = document.getElementById('firstName').value.trim();
  const ln = document.getElementById('lastName').value.trim();
  const em = document.getElementById('email').value.trim();
  const cl = document.getElementById('classSelect').value;

  if (!fn) setErr('firstName','firstNameErr','First name is required.');
  if (!ln) setErr('lastName','lastNameErr','Last name is required.');
  if (!em) {
    setErr('email','emailErr','Email is required.');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
    setErr('email','emailErr','Enter a valid email address.');
  }
  if (!cl) setErr('classSelect','classErr','Please select a class.');

  return valid;
}

document.getElementById('studentForm').addEventListener('submit', e => {
  e.preventDefault();
  if (!validateStudentForm()) return;

  const id    = document.getElementById('studentId').value;
  const fn    = document.getElementById('firstName').value.trim();
  const ln    = document.getElementById('lastName').value.trim();
  const em    = document.getElementById('email').value.trim();
  const cl    = document.getElementById('classSelect').value;
  const dob   = document.getElementById('dob').value;
  const phone = document.getElementById('phone').value.trim();
  const sts   = document.getElementById('statusSelect').value;

  const students = DB.students;

  if (id) {
    const idx = students.findIndex(s => s.id === id);
    if (idx !== -1) {
      students[idx] = { ...students[idx], firstName:fn, lastName:ln, email:em, class:cl, dob, phone, status:sts };
      DB.students = students;
      toast('Student updated successfully.');
    }
  } else {
    const newId = `S${String(students.length + 1).padStart(3,'0')}`;
    students.push({ id: newId, firstName:fn, lastName:ln, email:em, class:cl, dob, phone, status:sts, createdAt: new Date().toISOString() });
    DB.students = students;
    toast('Student added successfully.');
  }

  closeModal('studentModal');
  renderStudents();
  updateStudentSelects();
  if (currentPage === 'dashboard') renderDashboard();
});

// Delete student
let pendingDeleteStudentId = null;
function confirmDeleteStudent(id) {
  pendingDeleteStudentId = id;
  const s = DB.students.find(x => x.id === id);
  document.getElementById('confirmMsg').textContent = `Delete ${s.firstName} ${s.lastName}? All their grades will also be removed.`;
  openModal('confirmModal');
}

document.getElementById('confirmDelete').addEventListener('click', () => {
  if (!pendingDeleteStudentId) return;
  const students = DB.students.filter(s => s.id !== pendingDeleteStudentId);
  const grades   = DB.grades.filter(g => g.studentId !== pendingDeleteStudentId);
  DB.students = students;
  DB.grades   = grades;
  toast('Student deleted.', 'info');
  closeModal('confirmModal');
  pendingDeleteStudentId = null;
  renderStudents();
  updateStudentSelects();
  if (currentPage === 'dashboard') renderDashboard();
});

// View student detail
function openDetailModal(id) {
  const s  = DB.students.find(x => x.id === id);
  if (!s) return;
  const gs = DB.grades.filter(g => g.studentId === id);
  const avg = studentAvg(id);
  const attend = DB.attendance;
  let totalDays = 0, presentDays = 0;
  Object.values(attend).forEach(dayMap => {
    if (s.id in dayMap) { totalDays++; if (dayMap[s.id]) presentDays++; }
  });
  const rate = totalDays ? Math.round((presentDays/totalDays)*100) : null;

  document.getElementById('detailName').textContent = `${s.firstName} ${s.lastName}`;
  document.getElementById('detailBody').innerHTML = `
    <div class="detail-section">
      <h3>Personal Info</h3>
      <div class="detail-grid">
        <div class="detail-item"><div class="d-label">ID</div><div class="d-value"><code>${s.id}</code></div></div>
        <div class="detail-item"><div class="d-label">Class</div><div class="d-value">${s.class}</div></div>
        <div class="detail-item"><div class="d-label">Email</div><div class="d-value">${s.email}</div></div>
        <div class="detail-item"><div class="d-label">Phone</div><div class="d-value">${s.phone || '—'}</div></div>
        <div class="detail-item"><div class="d-label">Date of Birth</div><div class="d-value">${s.dob || '—'}</div></div>
        <div class="detail-item"><div class="d-label">Status</div><div class="d-value">${statusBadge(s.status)}</div></div>
      </div>
    </div>
    <div class="detail-section">
      <h3>Academic Summary</h3>
      <div class="detail-grid">
        <div class="detail-item"><div class="d-label">Overall Average</div><div class="d-value">${avg !== null ? `${avg}% ${gradeBadge(scoreToGrade(avg))}` : '—'}</div></div>
        <div class="detail-item"><div class="d-label">Attendance Rate</div><div class="d-value">${rate !== null ? rate+'%' : '—'}</div></div>
        <div class="detail-item"><div class="d-label">Grades Recorded</div><div class="d-value">${gs.length}</div></div>
        <div class="detail-item"><div class="d-label">Days Recorded</div><div class="d-value">${totalDays}</div></div>
      </div>
    </div>
    ${gs.length ? `
    <div class="detail-section">
      <h3>Grade Breakdown</h3>
      <table class="table">
        <thead><tr><th>Subject</th><th>Score</th><th>Grade</th><th>Date</th></tr></thead>
        <tbody>${gs.map(g=>`<tr>
          <td>${g.subject}</td>
          <td>${g.score}%</td>
          <td>${gradeBadge(scoreToGrade(g.score))}</td>
          <td>${g.date}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>` : ''}
  `;
  openModal('detailModal');
}

// ─── GRADES ────────────────────────────────────────────────
function filteredGrades() {
  const q   = (document.getElementById('gradesSearchInput').value || '').toLowerCase();
  const cls = document.getElementById('gradesFilterClass').value;
  const students = DB.students;
  return DB.grades.filter(g => {
    const s = students.find(x => x.id === g.studentId);
    if (!s) return false;
    const name = `${s.firstName} ${s.lastName}`.toLowerCase();
    return (!q || name.includes(q) || g.subject.toLowerCase().includes(q))
        && (!cls || s.class === cls);
  }).sort((a,b) => new Date(b.date)-new Date(a.date));
}

function renderGrades() {
  const all = filteredGrades();
  const students = DB.students;
  const tbody = document.getElementById('gradesBody');

  if (!all.length) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">📝</div><p>No grades found.</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = all.map(g => {
    const s = students.find(x => x.id === g.studentId);
    const name = s ? `${s.firstName} ${s.lastName}` : '—';
    const cls  = s ? s.class : '—';
    const gr   = scoreToGrade(g.score);
    return `<tr>
      <td><strong>${name}</strong></td>
      <td>${cls}</td>
      <td>${g.subject}</td>
      <td>${g.score}%</td>
      <td>${gradeBadge(gr)}</td>
      <td>${g.date}</td>
      <td>
        <div style="display:flex;gap:4px">
          <button class="btn-icon edit" onclick="openEditGrade('${g.id}')" title="Edit">✏️</button>
          <button class="btn-icon delete" onclick="confirmDeleteGrade('${g.id}')" title="Delete">🗑</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function updateStudentSelects() {
  const sel = document.getElementById('gradeStudentSelect');
  const val = sel.value;
  const students = DB.students.filter(s => s.status === 'active');
  sel.innerHTML = '<option value="">— Select Student —</option>' +
    students.map(s => `<option value="${s.id}">${s.firstName} ${s.lastName} (${s.class})</option>`).join('');
  sel.value = val;
}

function openAddGrade() {
  document.getElementById('gradeModalTitle').textContent = 'Add Grade';
  document.getElementById('gradeForm').reset();
  document.getElementById('gradeId').value = '';
  document.getElementById('gradeDate').value = todayStr();
  clearGradeErrors();
  updateStudentSelects();
  openModal('gradeModal');
}

function openEditGrade(id) {
  const g = DB.grades.find(x => x.id === id);
  if (!g) return;
  document.getElementById('gradeModalTitle').textContent = 'Edit Grade';
  document.getElementById('gradeId').value = g.id;
  updateStudentSelects();
  document.getElementById('gradeStudentSelect').value = g.studentId;
  document.getElementById('gradeSubject').value = g.subject;
  document.getElementById('gradeScore').value   = g.score;
  document.getElementById('gradeDate').value    = g.date;
  clearGradeErrors();
  openModal('gradeModal');
}

function clearGradeErrors() {
  ['gradeStudentErr','gradeSubjectErr','gradeScoreErr'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = '';
  });
  ['gradeStudentSelect','gradeSubject','gradeScore'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('error');
  });
}

function validateGradeForm() {
  let valid = true;
  clearGradeErrors();
  const setErr = (inputId, errId, msg) => {
    document.getElementById(inputId).classList.add('error');
    document.getElementById(errId).textContent = msg;
    valid = false;
  };
  if (!document.getElementById('gradeStudentSelect').value) setErr('gradeStudentSelect','gradeStudentErr','Select a student.');
  if (!document.getElementById('gradeSubject').value) setErr('gradeSubject','gradeSubjectErr','Select a subject.');
  const score = Number(document.getElementById('gradeScore').value);
  if (document.getElementById('gradeScore').value === '' || isNaN(score) || score < 0 || score > 100)
    setErr('gradeScore','gradeScoreErr','Enter a valid score between 0 and 100.');
  return valid;
}

document.getElementById('gradeForm').addEventListener('submit', e => {
  e.preventDefault();
  if (!validateGradeForm()) return;

  const id        = document.getElementById('gradeId').value;
  const studentId = document.getElementById('gradeStudentSelect').value;
  const subject   = document.getElementById('gradeSubject').value;
  const score     = Number(document.getElementById('gradeScore').value);
  const date      = document.getElementById('gradeDate').value || todayStr();

  const grades = DB.grades;
  if (id) {
    const idx = grades.findIndex(g => g.id === id);
    if (idx !== -1) grades[idx] = { ...grades[idx], studentId, subject, score, date };
    toast('Grade updated.');
  } else {
    grades.push({ id: `G${String(grades.length+1).padStart(4,'0')}`, studentId, subject, score, date });
    toast('Grade added.');
  }
  DB.grades = grades;
  closeModal('gradeModal');
  renderGrades();
  if (currentPage === 'dashboard') renderDashboard();
});

let pendingDeleteGradeId = null;
function confirmDeleteGrade(id) {
  pendingDeleteGradeId = id;
  document.getElementById('confirmMsg').textContent = 'Delete this grade record?';
  openModal('confirmModal');
}

// ─── ATTENDANCE ────────────────────────────────────────────
function renderAttendance() {
  const cls  = document.getElementById('attendanceFilterClass').value;
  const date = document.getElementById('attendanceDate').value || todayStr();
  document.getElementById('attendanceDate').value = date;

  const attend = DB.attendance;
  const dayMap = attend[date] || {};

  let students = DB.students.filter(s => s.status === 'active');
  if (cls) students = students.filter(s => s.class === cls);

  const tbody = document.getElementById('attendanceBody');
  if (!students.length) {
    tbody.innerHTML = `<tr><td colspan="4"><div class="empty-state"><div class="empty-icon">📅</div><p>No active students found.</p></div></td></tr>`;
    return;
  }

  // compute total attendance rate across all days
  tbody.innerHTML = students.map(s => {
    const checked = dayMap[s.id] !== undefined ? dayMap[s.id] : true;
    let totalDays = 0, presentDays = 0;
    Object.values(attend).forEach(dm => {
      if (s.id in dm) { totalDays++; if (dm[s.id]) presentDays++; }
    });
    const rate = totalDays ? Math.round((presentDays/totalDays)*100) : null;
    return `<tr>
      <td><strong>${s.firstName} ${s.lastName}</strong></td>
      <td>${s.class}</td>
      <td>
        <label class="attendance-toggle">
          <label class="toggle-switch">
            <input type="checkbox" class="attend-check" data-student="${s.id}" ${checked ? 'checked' : ''} />
            <span class="toggle-slider"></span>
          </label>
          <span>${checked ? 'Present' : 'Absent'}</span>
        </label>
      </td>
      <td>
        ${rate !== null
          ? `<div><span class="rate-bar"><span class="rate-fill" style="width:${rate}%"></span></span>${rate}% (${presentDays}/${totalDays} days)</div>`
          : '<span style="color:var(--text-muted)">No records</span>'}
      </td>
    </tr>`;
  }).join('');

  // Live toggle label update
  document.querySelectorAll('.attend-check').forEach(cb => {
    cb.addEventListener('change', function() {
      const label = this.closest('label.attendance-toggle').querySelector('span:last-child');
      label.textContent = this.checked ? 'Present' : 'Absent';
    });
  });
}

document.getElementById('saveAttendanceBtn').addEventListener('click', () => {
  const date = document.getElementById('attendanceDate').value || todayStr();
  const checks = document.querySelectorAll('.attend-check');
  const attend = DB.attendance;
  if (!attend[date]) attend[date] = {};
  checks.forEach(cb => {
    attend[date][cb.dataset.student] = cb.checked;
  });
  DB.attendance = attend;
  toast('Attendance saved for ' + date);
  if (currentPage === 'dashboard') renderDashboard();
});

// ─── WIRE UP EVENTS ────────────────────────────────────────

// Sidebar
document.getElementById('sidebarToggle').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('collapsed');
  document.querySelector('.main-wrapper').classList.toggle('sidebar-collapsed');
});

// Nav links
document.querySelectorAll('[data-page]').forEach(el => {
  el.addEventListener('click', e => {
    e.preventDefault();
    navigateTo(el.dataset.page);
  });
});

// Students page
document.getElementById('addStudentBtn').addEventListener('click', openAddStudent);
document.getElementById('searchInput').addEventListener('input', () => { studentsPage = 1; renderStudents(); });
document.getElementById('filterClass').addEventListener('change', () => { studentsPage = 1; renderStudents(); });
document.getElementById('filterStatus').addEventListener('change', () => { studentsPage = 1; renderStudents(); });

// Grades page
document.getElementById('addGradeBtn').addEventListener('click', openAddGrade);
document.getElementById('gradesSearchInput').addEventListener('input', renderGrades);
document.getElementById('gradesFilterClass').addEventListener('change', renderGrades);

// Attendance page
document.getElementById('attendanceFilterClass').addEventListener('change', renderAttendance);
document.getElementById('attendanceDate').addEventListener('change', renderAttendance);

// Modal close buttons
document.getElementById('closeStudentModal').addEventListener('click', () => closeModal('studentModal'));
document.getElementById('cancelStudentModal').addEventListener('click', () => closeModal('studentModal'));
document.getElementById('closeGradeModal').addEventListener('click', () => closeModal('gradeModal'));
document.getElementById('cancelGradeModal').addEventListener('click', () => closeModal('gradeModal'));
document.getElementById('closeDetailModal').addEventListener('click', () => closeModal('detailModal'));
document.getElementById('closeConfirmModal').addEventListener('click', () => { closeModal('confirmModal'); pendingDeleteStudentId = null; pendingDeleteGradeId = null; });
document.getElementById('cancelConfirm').addEventListener('click', () => { closeModal('confirmModal'); pendingDeleteStudentId = null; pendingDeleteGradeId = null; });

// Shared confirm delete
document.getElementById('confirmDelete').addEventListener('click', () => {
  if (pendingDeleteStudentId) {
    DB.students = DB.students.filter(s => s.id !== pendingDeleteStudentId);
    DB.grades   = DB.grades.filter(g => g.studentId !== pendingDeleteStudentId);
    toast('Student deleted.', 'info');
    closeModal('confirmModal');
    pendingDeleteStudentId = null;
    renderStudents();
    updateStudentSelects();
    if (currentPage === 'dashboard') renderDashboard();
  } else if (pendingDeleteGradeId) {
    DB.grades = DB.grades.filter(g => g.id !== pendingDeleteGradeId);
    toast('Grade deleted.', 'info');
    closeModal('confirmModal');
    pendingDeleteGradeId = null;
    renderGrades();
    if (currentPage === 'dashboard') renderDashboard();
  }
});

// Close modal on overlay click
['studentModal','gradeModal','detailModal','confirmModal'].forEach(id => {
  document.getElementById(id).addEventListener('click', e => {
    if (e.target.id === id) closeModal(id);
  });
});

// Date in topbar
function updateDate() {
  document.getElementById('dateDisplay').textContent = new Date().toLocaleDateString('en-US', { weekday:'short', year:'numeric', month:'short', day:'numeric' });
}

// ─── INIT ──────────────────────────────────────────────────
seedIfEmpty();
updateDate();
navigateTo('dashboard');
