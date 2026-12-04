import { listarEmpleadosRequest } from './services/empleados_service.js';
import { listarIncapacidadesRequest } from './services/incapacidades_service.js';
import { listarSeguimientosRequest } from './services/seguimiento_service.js';
import { logoutRequest } from './services/auth_service.js';
import { clearSession, getToken, requireSession } from './services/session.js';
import { mostrarMensaje } from './components/ui_components.js';

function setText(id, value) { const element = document.getElementById(id); if (element) element.textContent = value; }

async function cargarResumen(token) {
  const message = document.getElementById('dashboard-msg');
  try {
    const [empRes, incRes, segRes] = await Promise.all([
      listarEmpleadosRequest(token), listarIncapacidadesRequest(token), listarSeguimientosRequest(token),
    ]);
    if (empRes.data?.ok) setText('resumen-empleados', Array.isArray(empRes.data.data) ? empRes.data.data.length : 0);
    if (segRes.data?.ok) setText('resumen-seguimientos', Array.isArray(segRes.data.data) ? segRes.data.data.length : 0);
    const items = incRes.data?.ok && Array.isArray(incRes.data.data) ? incRes.data.data : [];
    setText('resumen-incapacidades', items.length);
    const tbody = document.getElementById('resumen-tabla-incapacidades'); tbody.replaceChildren();
    if (!items.length) { tbody.innerHTML = '<tr><td colspan="6">Sin incapacidades registradas.</td></tr>'; return; }
    items.slice(0, 5).forEach((item) => {
      const row = document.createElement('tr');
      [item.id, item.empleado_id, item.tipo, `${item.fecha_inicio ?? ''} → ${item.fecha_fin ?? ''}`, item.dias_incapacidad, item.estado]
        .forEach((value) => { const cell = document.createElement('td'); cell.textContent = value ?? ''; row.appendChild(cell); });
      tbody.appendChild(row);
    });
  } catch { mostrarMensaje(message, 'No fue posible consultar los microservicios.', 'error'); }
}

const token = await requireSession();
if (token) {
  const welcomeMessage = sessionStorage.getItem('welcome_message');
  if (welcomeMessage) {
    mostrarMensaje(document.getElementById('dashboard-msg'), welcomeMessage, 'success');
    sessionStorage.removeItem('welcome_message');
  }
  cargarResumen(token);
  document.getElementById('btn-logout')?.addEventListener('click', async (event) => {
    event.preventDefault();
    try { await logoutRequest(token); } finally { clearSession(); window.location.replace('./login.html'); }
  });
}
