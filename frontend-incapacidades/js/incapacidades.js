import {
  listarIncapacidadesRequest,
  crearIncapacidadRequest,
  actualizarIncapacidadRequest,
  cambiarEstadoIncapacidadRequest,
} from './services/incapacidades_service.js';

function getToken() {
  return localStorage.getItem('auth_token') || '';
}

function showMessage(containerId, message, isError = false) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.textContent = message;
  el.dataset.state = isError ? 'error' : 'success';
}

export async function cargarIncapacidades(filtros = {}) {
  const token = getToken();
  if (!token) {
    showMessage('incapacidades-msg', 'Debes iniciar sesión para consultar incapacidades.', true);
    return [];
  }

  try {
    const { status, data } = await listarIncapacidadesRequest(token, filtros);
    if (status !== 200 || !data.ok) {
      showMessage('incapacidades-msg', data.mensaje || 'No fue posible cargar las incapacidades.', true);
      return [];
    }

    const lista = Array.isArray(data.data) ? data.data : [];
    renderizarTablaIncapacidades(lista);
    return lista;
  } catch (error) {
    showMessage('incapacidades-msg', 'Error de conexión con el servicio de incapacidades.', true);
    return [];
  }
}

export function renderizarTablaIncapacidades(incapacidades) {
  const tbody = document.getElementById('tabla-incapacidades-body');
  if (!tbody) return;

  tbody.innerHTML = '';

  if (incapacidades.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7">No hay incapacidades registradas.</td></tr>';
    return;
  }

  incapacidades.forEach((item) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.id ?? ''}</td>
      <td>${item.empleado_id ?? ''}</td>
      <td>${item.tipo ?? ''}</td>
      <td>${item.fecha_inicio ?? ''} → ${item.fecha_fin ?? ''}</td>
      <td>${item.dias ?? ''}</td>
      <td>${item.estado ?? ''}</td>
      <td>
        <button type="button" data-action="estado" data-id="${item.id}" data-estado="en_revision">En revisión</button>
        <button type="button" data-action="estado" data-id="${item.id}" data-estado="aprobada">Aprobar</button>
        <button type="button" data-action="estado" data-id="${item.id}" data-estado="rechazada">Rechazar</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

export async function guardarIncapacidad(payload, idEdicion = null) {
  const token = getToken();
  if (!token) {
    showMessage('incapacidades-msg', 'Sesión no encontrada.', true);
    return null;
  }

  try {
    const { status, data } = idEdicion
      ? await actualizarIncapacidadRequest(token, idEdicion, payload)
      : await crearIncapacidadRequest(token, payload);

    if ((status !== 200 && status !== 201) || !data.ok) {
      showMessage('incapacidades-msg', data.mensaje || 'No se pudo guardar la incapacidad.', true);
      return null;
    }

    showMessage('incapacidades-msg', data.mensaje || 'Incapacidad guardada correctamente.');
    await cargarIncapacidades();
    return data.data;
  } catch (error) {
    showMessage('incapacidades-msg', 'Error de conexión al guardar la incapacidad.', true);
    return null;
  }
}

export async function actualizarEstadoIncapacidad(id, nuevoEstado) {
  const token = getToken();
  if (!token) {
    showMessage('incapacidades-msg', 'Sesión no encontrada.', true);
    return null;
  }

  try {
    const { status, data } = await cambiarEstadoIncapacidadRequest(token, id, nuevoEstado);
    if (status !== 200 || !data.ok) {
      showMessage('incapacidades-msg', data.mensaje || 'No se pudo cambiar el estado.', true);
      return null;
    }

    showMessage('incapacidades-msg', data.mensaje || 'Estado actualizado.');
    await cargarIncapacidades();
    return data.data;
  } catch (error) {
    showMessage('incapacidades-msg', 'Error de conexión al actualizar el estado.', true);
    return null;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('form-incapacidad');
  const filtroForm = document.getElementById('form-filtros-incapacidades');
  const tbody = document.getElementById('tabla-incapacidades-body');

  if (document.getElementById('tabla-incapacidades-body')) {
    cargarIncapacidades();
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const idEdicion = formData.get('id') ? Number(formData.get('id')) : null;

      const payload = {
        empleado_id: Number(formData.get('empleado_id')),
        tipo: formData.get('tipo')?.trim() || 'general',
        diagnostico: formData.get('diagnostico')?.trim() || '',
        fecha_inicio: formData.get('fecha_inicio'),
        fecha_fin: formData.get('fecha_fin'),
        dias: formData.get('dias') ? Number(formData.get('dias')) : undefined,
        observaciones: formData.get('observaciones')?.trim() || '',
        estado: formData.get('estado') || 'registrada',
      };

      const saved = await guardarIncapacidad(payload, idEdicion);
      if (saved) {
        form.reset();
      }
    });
  }

  if (filtroForm) {
    filtroForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(filtroForm);
      await cargarIncapacidades({
        empleado_id: formData.get('empleado_id')?.trim() || '',
        estado: formData.get('estado')?.trim() || '',
        tipo: formData.get('tipo')?.trim() || '',
      });
    });
  }

  if (tbody) {
    tbody.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-action="estado"]');
      if (!btn) return;
      const id = Number(btn.dataset.id);
      const nuevoEstado = btn.dataset.estado;
      await actualizarEstadoIncapacidad(id, nuevoEstado);
    });
  }
});