import { loginRequest, logoutRequest, validarSesionRequest } from './services/auth_service.js';
import { clearSession, getToken, saveSession } from './services/session.js';
import { mostrarMensaje } from './components/ui_components.js';

const form = document.getElementById('form-login');
const message = document.getElementById('auth-msg');

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const usuario = String(formData.get('usuario') || '').trim();
  const contrasena = String(formData.get('contrasena') || '');

  if (!usuario || !contrasena) {
    mostrarMensaje(message, 'Complete usuario/correo y contraseña.', 'error');
    return;
  }

  try {
    const { status, data } = await loginRequest(usuario, contrasena);
    if (status === 200 && data.ok && data.data?.token) {
      saveSession(data.data.token, data.data.usuario);
      sessionStorage.setItem('welcome_message', '¡Bienvenido!');
      mostrarMensaje(message, 'Sesión iniciada correctamente. Redirigiendo...', 'success');
      // Resolver la ruta desde la URL actual evita problemas al abrir el frontend
      // desde un servidor local o directamente desde una carpeta.
      const dashboardUrl = new URL('./dashboard.html', window.location.href).href;
      window.location.assign(dashboardUrl);
      return;
    }
    mostrarMensaje(message, data.mensaje || 'No fue posible iniciar sesión.', 'error');
  } catch {
    mostrarMensaje(message, 'Error de conexión con ms-auth.', 'error');
  }
});

export async function cerrarSesion() {
  const token = getToken();
  try {
    if (token) await logoutRequest(token);
  } finally {
    clearSession();
  }
}

export async function validarSesion() {
  const token = getToken();
  if (!token) return false;
  try {
    const { status, data } = await validarSesionRequest(token);
    if (status === 200 && data.ok) return true;
  } catch {
    // La sesión se limpia abajo cuando el servicio no responde.
  }
  clearSession();
  return false;
}

if (form && getToken()) {
  validarSesion().then((valida) => {
    if (valida) window.location.replace('./dashboard.html');
  });
}
