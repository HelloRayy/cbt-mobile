const ACCOUNTS = {
  admin: { password: 'admin123', role: 'admin', label: 'Admin' },
  guru: { password: 'guru123', role: 'guru', label: 'Guru (Bank Soal)' },
  'pengawas-pplg': { password: 'pengawas-pplg', role: 'pengawas', label: 'Pengawas PPLG' },
};

const state = {
  currentUser: null,
  isExamActive: true,
  startToken: 'CBT2026',
  startTokenExpiry: '2026-11-28T12:00',
  resetToken: 'RESET123',
  questions: [],
  students: [],
};

const loginView = document.getElementById('login-view');
const dashboardView = document.getElementById('dashboard-view');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const roleBadge = document.getElementById('role-badge');
const dashboardContent = document.getElementById('dashboard-content');
const logoutBtn = document.getElementById('logout-btn');

async function syncState() {
  const res = await fetch('/api/exam');
  const data = await res.json();
  Object.assign(state, data);
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const account = ACCOUNTS[username];

  if (!account || account.password !== password) {
    loginError.classList.remove('hidden');
    return;
  }

  loginError.classList.add('hidden');
  state.currentUser = { username, ...account };
  await syncState();
  renderDashboard();
});

logoutBtn.addEventListener('click', () => {
  state.currentUser = null;
  loginForm.reset();
  dashboardView.classList.add('hidden');
  loginView.classList.remove('hidden');
});

function renderDashboard() {
  loginView.classList.add('hidden');
  dashboardView.classList.remove('hidden');
  roleBadge.textContent = state.currentUser.label;

  if (state.currentUser.role === 'admin') {
    renderAdminView();
  } else if (state.currentUser.role === 'guru') {
    renderGuruView();
  } else {
    renderPengawasView();
  }
}

function renderAdminView() {
  dashboardContent.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="stat bg-base-100 rounded-box shadow">
        <div class="stat-title">Siswa Terhubung</div>
        <div class="stat-value">${state.students.length}</div>
      </div>
      <div class="stat bg-base-100 rounded-box shadow">
        <div class="stat-title">Total Soal</div>
        <div class="stat-value">${state.questions.length}</div>
      </div>
      <div class="stat bg-base-100 rounded-box shadow">
        <div class="stat-title">Jurusan Aktif</div>
        <div class="stat-value">PPLG</div>
      </div>
    </div>

    <div class="card bg-base-100 shadow">
      <div class="card-body">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="card-title">Status Ujian</h3>
            <p class="text-sm text-base-content/70">
              Status saat ini:
              <span class="badge ${state.isExamActive ? 'badge-success' : 'badge-error'} ml-1">
                ${state.isExamActive ? 'Aktif' : 'Dihentikan'}
              </span>
            </p>
          </div>
          <div class="flex gap-2">
            <button id="btn-activate-exam" class="btn btn-success btn-sm" ${state.isExamActive ? 'disabled' : ''}>Aktifkan</button>
            <button id="btn-stop-exam" class="btn btn-error btn-sm" ${!state.isExamActive ? 'disabled' : ''}>Hentikan</button>
          </div>
        </div>
      </div>
    </div>

    <div class="card bg-base-100 shadow">
      <div class="card-body">
        <h3 class="card-title">Pengaturan Token Mulai Ujian</h3>
        <form id="token-form" class="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
          <div class="form-control">
            <label class="label"><span class="label-text">Token Mulai</span></label>
            <input id="admin-start-token" type="text" value="${state.startToken}" class="input input-bordered font-mono uppercase" required />
          </div>
          <div class="form-control">
            <label class="label"><span class="label-text">Kadaluarsa Token</span></label>
            <input id="admin-token-expiry" type="datetime-local" value="${state.startTokenExpiry}" class="input input-bordered" required />
          </div>
          <button type="submit" class="btn btn-primary">Simpan Token</button>
        </form>
        <p class="text-sm text-base-content/70 mt-2">Ujian Aktif: Pemrograman Mobile (PPLG) • Berlaku s/d ${state.startTokenExpiry.replace('T', ' ')}</p>
      </div>
    </div>
  `;

  document.getElementById('btn-activate-exam').addEventListener('click', async () => {
    await fetch('/api/exam/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isExamActive: true }),
    });
    await syncState();
    renderAdminView();
  });

  document.getElementById('btn-stop-exam').addEventListener('click', async () => {
    await fetch('/api/exam/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isExamActive: false }),
    });
    await syncState();
    renderAdminView();
  });

  document.getElementById('token-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await fetch('/api/exam/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        startToken: document.getElementById('admin-start-token').value.trim().toUpperCase(),
        startTokenExpiry: document.getElementById('admin-token-expiry').value,
      }),
    });
    await syncState();
    renderAdminView();
  });
}

function renderGuruView() {
  const rows = state.questions.length
    ? state.questions
        .map(
          (q, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${q.text}</td>
            <td>${q.options[q.answer]}</td>
          </tr>`
        )
        .join('')
    : '<tr><td colspan="3" class="text-center text-base-content/60">Belum ada soal. Tambahkan soal di form atas.</td></tr>';

  dashboardContent.innerHTML = `
    <div class="card bg-base-100 shadow">
      <div class="card-body">
        <h3 class="card-title">Tambah Soal Pilihan Ganda</h3>
        <form id="add-question-form" class="space-y-3">
          <input id="q-text" type="text" placeholder="Tulis pertanyaan..." class="input input-bordered w-full" required />
          <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
            <input id="opt-0" type="text" placeholder="Opsi A" class="input input-bordered" required />
            <input id="opt-1" type="text" placeholder="Opsi B" class="input input-bordered" required />
            <input id="opt-2" type="text" placeholder="Opsi C" class="input input-bordered" required />
            <input id="opt-3" type="text" placeholder="Opsi D" class="input input-bordered" required />
          </div>
          <select id="q-answer" class="select select-bordered w-full max-w-xs">
            <option value="0">Kunci: Opsi A</option>
            <option value="1">Kunci: Opsi B</option>
            <option value="2">Kunci: Opsi C</option>
            <option value="3">Kunci: Opsi D</option>
          </select>
          <button type="submit" class="btn btn-primary">Simpan Soal</button>
        </form>
      </div>
    </div>

    <div class="card bg-base-100 shadow">
      <div class="card-body">
        <h3 class="card-title">Bank Soal (${state.questions.length})</h3>
        <div class="overflow-x-auto">
          <table class="table">
            <thead><tr><th>No</th><th>Pertanyaan</th><th>Kunci</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  document.getElementById('add-question-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await fetch('/api/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: document.getElementById('q-text').value.trim(),
        options: [
          document.getElementById('opt-0').value.trim(),
          document.getElementById('opt-1').value.trim(),
          document.getElementById('opt-2').value.trim(),
          document.getElementById('opt-3').value.trim(),
        ],
        answer: Number(document.getElementById('q-answer').value),
      }),
    });
    await syncState();
    renderGuruView();
  });
}

function renderPengawasView() {
  const rows = state.students.length
    ? state.students
        .map((s) => {
          const badgeClass =
            s.status === 'Terkunci'
              ? 'badge-error'
              : s.status === 'Selesai'
                ? 'badge-success'
                : 'badge-info';
          const actionBtn =
            s.status === 'Terkunci'
              ? `<button class="btn btn-xs btn-warning" onclick="unlockStudent('${s.nisn}')">Reset Status</button>`
              : '-';
          return `
            <tr>
              <td>${s.nisn}</td>
              <td>${s.name}</td>
              <td><span class="badge ${badgeClass}">${s.status}</span></td>
              <td class="text-sm">${s.violation}</td>
              <td>${actionBtn}</td>
            </tr>`;
        })
        .join('')
    : '<tr><td colspan="5" class="text-center text-base-content/60">Belum ada siswa yang masuk ruang ujian.</td></tr>';

  dashboardContent.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="card bg-base-100 shadow">
        <div class="card-body">
          <h3 class="card-title text-base">Token Mulai Ujian</h3>
          <div class="text-3xl font-mono font-bold tracking-widest">${state.startToken}</div>
        </div>
      </div>
      <div class="card bg-base-100 shadow">
        <div class="card-body">
          <h3 class="card-title text-base">Token Reset Pengawas</h3>
          <div class="text-3xl font-mono font-bold tracking-widest text-warning">${state.resetToken}</div>
        </div>
      </div>
    </div>

    <div class="card bg-base-100 shadow">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <h3 class="card-title">Pantauan Siswa Kelas PPLG</h3>
          <button id="btn-refresh-students" class="btn btn-outline btn-xs">Refresh</button>
        </div>
        <div class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr><th>NISN</th><th>Nama</th><th>Status</th><th>Log Pelanggaran</th><th>Aksi</th></tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  document.getElementById('btn-refresh-students').addEventListener('click', async () => {
    await syncState();
    renderPengawasView();
  });
}

window.unlockStudent = async function (nisn) {
  await fetch('/api/students/reset', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nisn }),
  });
  await syncState();
  renderPengawasView();
};
