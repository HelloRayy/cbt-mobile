import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const examState = {
  isExamActive: true,
  startToken: 'CBT2026',
  resetToken: 'RESET123',
  students: [
    { id: '202401001', name: 'Rayhan Pratama', exam: 'Matematika Wajib', progress: '0/4', status: 'active', violations: 0 },
    { id: '202401002', name: 'Siti Aisyah', exam: 'Matematika Wajib', progress: '4/4', status: 'finished', violations: 0 },
    { id: '202401003', name: 'Budi Santoso', exam: 'Matematika Wajib', progress: '2/4', status: 'locked', violations: 2 },
  ],
  violations: [
    { id: 1, nis: '202401003', name: 'Budi Santoso', reason: 'Keluar dari aplikasi (Background)', time: '20:45:12' },
    { id: 2, nis: '202401003', name: 'Budi Santoso', reason: 'Split screen terdeteksi', time: '20:47:03' },
  ],
};

function readJsonBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.end(JSON.stringify(payload));
}

function cbtApiPlugin() {
  return {
    name: 'cbt-api-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next();
        if (req.method === 'OPTIONS') return sendJson(res, 200, { ok: true });

        const url = req.url.split('?')[0];

        if (req.method === 'GET' && url === '/api/admin/state') {
          return sendJson(res, 200, { ok: true, data: examState });
        }

        if (req.method === 'POST' && url === '/api/admin/token/generate') {
          const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
          let nextToken = '';
          for (let i = 0; i < 6; i++) {
            nextToken += chars[Math.floor(Math.random() * chars.length)];
          }
          examState.startToken = nextToken;
          return sendJson(res, 200, { ok: true, startToken: examState.startToken });
        }

        if (req.method === 'POST' && url === '/api/admin/exam/toggle') {
          examState.isExamActive = !examState.isExamActive;
          return sendJson(res, 200, { ok: true, isExamActive: examState.isExamActive });
        }

        if (req.method === 'POST' && url === '/api/admin/students/unlock') {
          const body = await readJsonBody(req);
          const student = examState.students.find((s) => s.id === body.nis);
          if (!student) return sendJson(res, 404, { ok: false, message: 'Siswa tidak ditemukan' });
          student.status = 'active';
          return sendJson(res, 200, { ok: true, student });
        }

        if (req.method === 'POST' && url === '/api/students/login') {
          const body = await readJsonBody(req);
          const nis = String(body.nis || '').trim();
          const token = String(body.token || '').trim().toUpperCase();

          if (!nis || !token) {
            return sendJson(res, 400, { ok: false, message: 'NIS dan Token wajib diisi' });
          }
          if (!examState.isExamActive) {
            return sendJson(res, 403, { ok: false, message: 'Ujian sedang dinonaktifkan oleh pengawas' });
          }
          if (token !== examState.startToken) {
            return sendJson(res, 401, { ok: false, message: 'Token ujian tidak valid' });
          }

          let student = examState.students.find((s) => s.id === nis);
          if (!student) {
            student = {
              id: nis,
              name: `Siswa ${nis}`,
              exam: 'Matematika Wajib',
              progress: '0/4',
              status: 'active',
              violations: 0,
            };
            examState.students.unshift(student);
          }
          return sendJson(res, 200, { ok: true, student, resetToken: examState.resetToken });
        }

        if (req.method === 'POST' && url === '/api/students/progress') {
          const body = await readJsonBody(req);
          const student = examState.students.find((s) => s.id === body.nis);
          if (student && body.progress) {
            student.progress = String(body.progress);
          }
          return sendJson(res, 200, { ok: true });
        }

        if (req.method === 'POST' && url === '/api/students/violation') {
          const body = await readJsonBody(req);
          const nis = String(body.nis || '202401001');
          const reason = String(body.reason || 'Pelanggaran terdeteksi');
          const student = examState.students.find((s) => s.id === nis);
          if (student) {
            student.status = 'locked';
            student.violations += 1;
          }
          examState.violations.unshift({
            id: Date.now(),
            nis,
            name: student?.name || `Siswa ${nis}`,
            reason,
            time: new Date().toLocaleTimeString('id-ID', { hour12: false }),
          });
          return sendJson(res, 200, { ok: true });
        }

        if (req.method === 'POST' && url === '/api/students/submit') {
          const body = await readJsonBody(req);
          const student = examState.students.find((s) => s.id === body.nis);
          if (student) {
            student.status = 'finished';
          }
          return sendJson(res, 200, { ok: true });
        }

        return sendJson(res, 404, { ok: false, message: 'Endpoint not found' });
      });
    },
  };
}

export default defineConfig({
  server: {
    host: true,
    port: 5173,
  },
  plugins: [react(), tailwindcss(), cbtApiPlugin()],
});
