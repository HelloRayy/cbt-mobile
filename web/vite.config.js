import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const examState = {
  isExamActive: true,
  startToken: 'CBT2026',
  startTokenExpiry: '2026-11-28T12:00',
  resetToken: 'RESET123',
  questions: [],
  students: [],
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
  res.end(JSON.stringify(payload));
}

function cbtApiPlugin() {
  return {
    name: 'cbt-api-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next();

        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
          return res.end();
        }

        if (req.url === '/api/exam' && req.method === 'GET') {
          return sendJson(res, 200, examState);
        }

        if (req.url === '/api/exam/toggle' && req.method === 'POST') {
          const body = await readJsonBody(req);
          examState.isExamActive = Boolean(body.isExamActive);
          return sendJson(res, 200, examState);
        }

        if (req.url === '/api/exam/token' && req.method === 'POST') {
          const body = await readJsonBody(req);
          if (body.startToken) examState.startToken = String(body.startToken).trim().toUpperCase();
          if (body.startTokenExpiry) examState.startTokenExpiry = String(body.startTokenExpiry);
          return sendJson(res, 200, examState);
        }

        if (req.url === '/api/questions' && req.method === 'POST') {
          const body = await readJsonBody(req);
          examState.questions.push({
            id: examState.questions.length + 1,
            text: String(body.text || ''),
            options: Array.isArray(body.options) ? body.options : [],
            answer: Number(body.answer || 0),
          });
          return sendJson(res, 200, examState);
        }

        if (req.url === '/api/students/violation' && req.method === 'POST') {
          const body = await readJsonBody(req);
          const student = examState.students.find((s) => s.nisn === body.nisn);
          if (student) {
            student.status = 'Terkunci';
            student.violation = String(body.reason || 'Pelanggaran terdeteksi');
          }
          return sendJson(res, 200, examState);
        }

        if (req.url === '/api/students/reset' && req.method === 'POST') {
          const body = await readJsonBody(req);
          const student = examState.students.find((s) => s.nisn === body.nisn);
          if (student) {
            student.status = 'Mengerjakan';
            student.violation = 'Direset pengawas';
          }
          return sendJson(res, 200, examState);
        }

        if (req.url === '/api/verify-start' && req.method === 'POST') {
          const body = await readJsonBody(req);
          const nis = String(body.nis || '').trim();
          const token = String(body.token || '').trim().toUpperCase();

          if (!examState.isExamActive) {
            return sendJson(res, 403, { ok: false, message: 'Ujian sedang dihentikan oleh Admin.' });
          }
          if (token !== examState.startToken) {
            return sendJson(res, 401, { ok: false, message: 'Token Mulai tidak sesuai.' });
          }
          if (examState.startTokenExpiry && Date.now() > Date.parse(examState.startTokenExpiry)) {
            return sendJson(res, 403, { ok: false, message: 'Token Mulai sudah kadaluarsa.' });
          }

          const existing = examState.students.find((s) => s.nisn === nis);
          if (!existing && nis) {
            examState.students.push({
              nisn: nis,
              name: `Siswa ${nis}`,
              status: 'Mengerjakan',
              violation: '-',
            });
          }

          return sendJson(res, 200, { ok: true, resetToken: examState.resetToken });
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
