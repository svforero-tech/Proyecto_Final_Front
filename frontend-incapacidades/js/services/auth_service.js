const AUTH_BASE_URL = 'http://127.0.0.1:8001/api/auth';

async function readResponse(response) {
  const data = await response.json().catch(() => ({ ok: false, mensaje: 'Respuesta no válida del servidor.' }));
  return { status: response.status, data };
}

export async function loginRequest(identificador, contrasena) {
  const response = await fetch(`${AUTH_BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario: identificador, contrasena }),
  });
  return readResponse(response);
}

export async function validarSesionRequest(token) {
  const response = await fetch(`${AUTH_BASE_URL}/validar`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return readResponse(response);
}

export async function logoutRequest(token) {
  const response = await fetch(`${AUTH_BASE_URL}/logout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  return readResponse(response);
}
