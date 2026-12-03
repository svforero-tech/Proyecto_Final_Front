import { crearSeguimientoRequest, listarSeguimientosPorIncapacidadRequest, listarSeguimientosRequest } from './services/seguimiento_service.js';
import { getToken, requireSession } from './services/session.js';
import { escapeHtml, mostrarMensaje } from './components/ui_components.js';

const form = document.getElementById('form-seguimiento');
const filtrosForm = document.getElementById('form-filtros-seguimiento');
const container = document.getElementById('lista-seguimientos');
const message = document.getElementById('seguimiento-msg');

export async function cargarSeguimientos(filtros = {}) {
  try {
    const response = filtros.incapacidad_id && !filtros.estado
      ? await listarSeguimientosPorIncapacidadRequest(getToken(), filtros.incapacidad_id)
      : await listarSeguimientosRequest(getToken(), filtros);
    if (response.status !== 200 || !response.data.ok) throw new Error(response.data.mensaje || 'No fue posible cargar el seguimiento.');
    const registros = Array.isArray(response.data.data) ? response.data.data : [];
    container.replaceChildren();
    if (!registros.length) { container.innerHTML = '<p>No hay registros de seguimiento.</p>'; return registros; }
    for (const seg of registros) {
      const card = document.createElement('article'); card.className = 'seguimiento-item';
      card.innerHTML = `<strong>Incapacidad #${escapeHtml(seg.incapacidad_id)}</strong> — <span>${escapeHtml(seg.estado)}</span><small> (${escapeHtml(seg.fecha)})</small><p>${escapeHtml(seg.comentario)}</p><small>Responsable: ${escapeHtml(seg.usuario_responsable)}</small>`;
      container.appendChild(card);
    }
    return registros;
  } catch (error) { mostrarMensaje(message, error.message || 'Error de conexión.', 'error'); return []; }
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault(); const data = new FormData(form);
  const payload = { incapacidad_id: Number(data.get('incapacidad_id')), fecha: data.get('fecha') || undefined, estado: data.get('estado'), comentario: String(data.get('comentario') || '').trim() };
  if (!payload.comentario) { mostrarMensaje(message, 'El comentario es obligatorio.', 'error'); return; }
  try {
    const result = await crearSeguimientoRequest(getToken(), payload);
    if ((result.status !== 200 && result.status !== 201) || !result.data.ok) throw new Error(result.data.mensaje || 'No se pudo registrar el seguimiento.');
    mostrarMensaje(message, result.data.mensaje || 'Seguimiento registrado correctamente.'); form.reset(); await cargarSeguimientos({ incapacidad_id: payload.incapacidad_id });
  } catch (error) { mostrarMensaje(message, error.message || 'Error de conexión.', 'error'); }
});

filtrosForm?.addEventListener('submit', (event) => { event.preventDefault(); const data = new FormData(filtrosForm); cargarSeguimientos({ incapacidad_id: data.get('incapacidad_id'), estado: data.get('estado') }); });

const token = await requireSession();
if (token) cargarSeguimientos();
