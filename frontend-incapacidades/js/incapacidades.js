import {
  actualizarIncapacidadRequest, cambiarEstadoIncapacidadRequest, crearIncapacidadRequest,
  finalizarIncapacidadRequest, listarIncapacidadesRequest,
} from './services/incapacidades_service.js';
import { getToken, requireSession } from './services/session.js';
import { escapeHtml, mostrarMensaje } from './components/ui_components.js';

const form = document.getElementById('form-incapacidad');
const filtrosForm = document.getElementById('form-filtros-incapacidades');
const tbody = document.getElementById('tabla-incapacidades-body');
const message = document.getElementById('incapacidades-msg');

function payloadFromForm() {
  const data = new FormData(form);
  return {
    empleado_id: Number(data.get('empleado_id')),
    tipo: data.get('tipo'),
    diagnostico_general: String(data.get('diagnostico_general') || '').trim(),
    entidad_medica: String(data.get('entidad_medica') || '').trim(),
    fecha_inicio: data.get('fecha_inicio'),
    fecha_fin: data.get('fecha_fin'),
    observaciones: String(data.get('observaciones') || '').trim(),
    estado: data.get('estado') || 'registrada',
  };
}

export async function cargarIncapacidades(filtros = {}) {
  try {
    const { status, data } = await listarIncapacidadesRequest(getToken(), filtros);
    if (status !== 200 || !data.ok) throw new Error(data.mensaje || 'No fue posible cargar las incapacidades.');
    const items = Array.isArray(data.data) ? data.data : [];
    tbody.replaceChildren();
    if (!items.length) { tbody.innerHTML = '<tr><td colspan="8">No hay incapacidades registradas.</td></tr>'; return items; }
    for (const item of items) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${escapeHtml(item.id)}</td><td>${escapeHtml(item.empleado_id)}</td><td>${escapeHtml(item.tipo)}</td><td>${escapeHtml(item.fecha_inicio)} → ${escapeHtml(item.fecha_fin)}</td><td>${escapeHtml(item.dias_incapacidad)}</td><td>${escapeHtml(item.entidad_medica)}</td><td>${escapeHtml(item.estado)}</td><td>
        <button type="button" data-action="editar" data-id="${escapeHtml(item.id)}">Editar</button>
        <button type="button" data-action="estado" data-id="${escapeHtml(item.id)}" data-estado="aprobada">Aprobar</button>
        <button type="button" data-action="finalizar" data-id="${escapeHtml(item.id)}">Finalizar</button>
      </td>`;
      tbody.appendChild(tr);
    }
    return items;
  } catch (error) { mostrarMensaje(message, error.message || 'Error de conexión.', 'error'); return []; }
}

async function editarDesdeRegistro(id) {
  const item = (await cargarIncapacidades()).find((registro) => Number(registro.id) === id);
  if (!item) return;
  for (const [name, value] of Object.entries({ ...item, diagnostico_general: item.diagnostico_general || '' })) {
    if (form.elements[name]) form.elements[name].value = value ?? '';
  }
  form.elements.id.value = item.id;
  form.querySelector('button[type="submit"]').textContent = 'Actualizar incapacidad';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = payloadFromForm();
  if (payload.fecha_fin < payload.fecha_inicio) { mostrarMensaje(message, 'La fecha final no puede ser anterior a la fecha inicial.', 'error'); return; }
  try {
    const id = Number(form.elements.id.value || 0);
    const result = id ? await actualizarIncapacidadRequest(getToken(), id, payload) : await crearIncapacidadRequest(getToken(), payload);
    if ((result.status !== 200 && result.status !== 201) || !result.data.ok) throw new Error(result.data.mensaje || 'No se pudo guardar la incapacidad.');
    mostrarMensaje(message, result.data.mensaje || 'Incapacidad guardada correctamente.');
    form.reset(); form.elements.id.value = ''; form.querySelector('button[type="submit"]').textContent = 'Guardar incapacidad';
    await cargarIncapacidades();
  } catch (error) { mostrarMensaje(message, error.message || 'Error de conexión.', 'error'); }
});

filtrosForm?.addEventListener('submit', (event) => {
  event.preventDefault(); const data = new FormData(filtrosForm);
  cargarIncapacidades({ empleado_id: data.get('empleado_id'), estado: data.get('estado'), tipo: data.get('tipo'), fecha: data.get('fecha') });
});

tbody?.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]'); if (!button) return;
  const id = Number(button.dataset.id);
  try {
    const result = button.dataset.action === 'editar'
      ? (await editarDesdeRegistro(id), null)
      : button.dataset.action === 'finalizar'
        ? await finalizarIncapacidadRequest(getToken(), id)
        : await cambiarEstadoIncapacidadRequest(getToken(), id, button.dataset.estado);
    if (result && (result.status !== 200 || !result.data.ok)) throw new Error(result.data.mensaje || 'No se pudo actualizar.');
    if (result) { mostrarMensaje(message, result.data.mensaje || 'Incapacidad actualizada.'); await cargarIncapacidades(); }
  } catch (error) { mostrarMensaje(message, error.message || 'Error de conexión.', 'error'); }
});

const token = await requireSession();
if (token) cargarIncapacidades();
