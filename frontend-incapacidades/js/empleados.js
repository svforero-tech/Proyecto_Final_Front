import {
  actualizarEmpleadoRequest,
  cambiarEstadoEmpleadoRequest,
  crearEmpleadoRequest,
  listarEmpleadosRequest,
} from './services/empleados_service.js';
import { getToken, requireSession } from './services/session.js';
import { mostrarMensaje, renderBadgeEstado, escapeHtml } from './components/ui_components.js';

const tbody = document.getElementById('tabla-empleados-body');
const form = document.getElementById('form-empleado');
const filtrosForm = document.getElementById('form-filtros-empleados');
const message = document.getElementById('empleados-msg');

function payloadFromForm() {
  const data = new FormData(form);
  return Object.fromEntries(['nombres', 'apellidos', 'documento', 'correo', 'telefono', 'cargo', 'area', 'fecha_ingreso', 'estado']
    .map((key) => [key, String(data.get(key) || '').trim()]));
}

export async function cargarEmpleados(filtros = {}) {
  if (!tbody) return [];
  try {
    const { status, data } = await listarEmpleadosRequest(getToken(), filtros);
    if (status !== 200 || !data.ok) throw new Error(data.mensaje || 'No se pudieron cargar los empleados.');
    const empleados = Array.isArray(data.data) ? data.data : [];
    tbody.replaceChildren();
    if (!empleados.length) {
      tbody.innerHTML = '<tr><td colspan="7">No hay empleados registrados.</td></tr>';
      return empleados;
    }
    for (const emp of empleados) {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(emp.id ?? '')}</td>
        <td>${escapeHtml(`${emp.nombres ?? ''} ${emp.apellidos ?? ''}`)}</td>
        <td>${escapeHtml(emp.documento ?? '')}</td>
        <td>${escapeHtml(emp.cargo ?? '')}</td>
        <td>${escapeHtml(emp.area ?? '')}</td>
        <td>${renderBadgeEstado(emp.estado)}</td>
        <td>
          <button type="button" data-action="editar" data-id="${escapeHtml(emp.id)}">Editar</button>
          <button type="button" data-action="estado" data-id="${escapeHtml(emp.id)}" data-estado="${emp.estado === 'activo' ? 'inactivo' : 'activo'}">${emp.estado === 'activo' ? 'Inactivar' : 'Activar'}</button>
        </td>`;
      tbody.appendChild(tr);
    }
    return empleados;
  } catch (error) {
    mostrarMensaje(message, error.message || 'Error de conexión con ms-empleados.', 'error');
    return [];
  }
}

async function cargarEmpleadoEnFormulario(id) {
  const { status, data } = await listarEmpleadosRequest(getToken(), { });
  const empleado = status === 200 && data.ok ? (data.data || []).find((item) => Number(item.id) === id) : null;
  if (!empleado) {
    mostrarMensaje(message, 'No fue posible encontrar el empleado.', 'error');
    return;
  }
  for (const [name, value] of Object.entries(empleado)) {
    const input = form.elements[name];
    if (input) input.value = value ?? '';
  }
  form.elements.id.value = empleado.id;
  form.querySelector('button[type="submit"]').textContent = 'Actualizar empleado';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const id = Number(form.elements.id.value || 0);
  const payload = payloadFromForm();
  try {
    const result = id
      ? await actualizarEmpleadoRequest(id, payload)
      : await crearEmpleadoRequest(payload);
    if ((result.status !== 200 && result.status !== 201) || !result.data.ok) throw new Error(result.data.mensaje || 'No se pudo guardar el empleado.');
    mostrarMensaje(message, result.data.mensaje || 'Empleado guardado correctamente.');
    form.reset();
    form.elements.id.value = '';
    form.querySelector('button[type="submit"]').textContent = 'Guardar empleado';
    await cargarEmpleados();
  } catch (error) {
    mostrarMensaje(message, error.message || 'Error de conexión con ms-empleados.', 'error');
  }
});

filtrosForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(filtrosForm);
  cargarEmpleados({ documento: data.get('documento'), area: data.get('area'), estado: data.get('estado') });
});

tbody?.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const id = Number(button.dataset.id);
  if (button.dataset.action === 'editar') return cargarEmpleadoEnFormulario(id);
  try {
    const result = await cambiarEstadoEmpleadoRequest(id, button.dataset.estado);
    if (result.status !== 200 || !result.data.ok) throw new Error(result.data.mensaje || 'No se pudo cambiar el estado.');
    mostrarMensaje(message, result.data.mensaje || 'Estado actualizado.');
    await cargarEmpleados();
  } catch (error) {
    mostrarMensaje(message, error.message || 'Error al cambiar el estado.', 'error');
  }
});

const token = await requireSession();
if (token) cargarEmpleados();
