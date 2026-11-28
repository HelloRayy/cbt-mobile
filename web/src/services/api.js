const BASE_URL = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  return res.json();
}

export const adminApi = {
  getState: () => request('/admin/state'),
  generateToken: (token = '') =>
    request('/admin/token/generate', {
      method: 'POST',
      body: JSON.stringify({ token }),
    }),
  toggleExam: () => request('/admin/exam/toggle', { method: 'POST' }),
  unlockStudent: (nis) =>
    request('/admin/students/unlock', {
      method: 'POST',
      body: JSON.stringify({ nis }),
    }),
};
