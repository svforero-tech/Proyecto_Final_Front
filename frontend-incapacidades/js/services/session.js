const TOKEN_KEY = 'auth_token';
const USER_KEY = 'usuario';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function saveSession(token, usuario = null) {
  localStorage.setItem(TOKEN_KEY, token);
  if (usuario) localStorage.setItem(USER_KEY, JSON.stringify(usuario));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  // Limpia la clave antigua para no reutilizar sesiones incompatibles.
  localStorage.removeItem('token');
}

export function authHeaders(token = getToken(), json = false) {
  const headers = { Authorization: `Bearer ${token}` };
  if (json) headers['Content-Type'] = 'application/json';
  return headers;
}

export async function requireSession() {
  const token = getToken();
  if (!token) {
    window.location.replace('../html/login.html');
    return null;
  }
  return token;
}
