import { logoutRequest } from './services/auth_service.js';
import { clearSession, getToken } from './services/session.js';

document.addEventListener('click', async (event) => {
  const link = event.target.closest('[data-logout]');
  if (!link) return;
  event.preventDefault();
  try { const token = getToken(); if (token) await logoutRequest(token); }
  finally { clearSession(); window.location.replace('./login.html'); }
});
