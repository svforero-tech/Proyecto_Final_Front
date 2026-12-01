import {
  listarSeguimientosRequest,
  listarSeguimientosPorIncapacidadRequest,
  crearSeguimientoRequest,
} from './services/seguimiento_service.js';

function getToken() {
  return localStorage.getItem('auth_token') || '';
}

function showMessage(containerId, message, isError = false) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.textContent = message;
  el.dataset.state = isError ? 'error' : 'success';
}

export async function cargarSeguimientos(filtros = {}) {
  const token = getToken();
  if (!token) {
    showMessage('seguimiento-msg', 'Debes iniciar sesión para ver el seguimiento.', true);
    return [];
  }

  try {
    const response = filtros.incapacidad_id && !filtros.estado_seguimiento
      ? await listarSeguimientosPorIncapacidadRequest(token, filtros.incapacidad_id)
      : await listarSeguimientosRequest(token, filtros);

    const { status, data } = response;
    if (status !== 200 || !data.ok) {
      showMessage('seguimiento-msg', data.mensaje || 'No fue posible cargar el seguimiento.', true);
      return [];
    }

    const registros = Array.isArray(data.data) ? data.data : [];
    renderizarListaSeguimientos(registros);
    return registros;
  } catch (error) {
    showMessage('seguimiento-msg', 'Error de conexión con el servicio de seguimiento.', true);
    return [];
  }
}

export function renderizarListaSeguimientos(seguimientos) {
  const contenedor = document.getElementById('lista-seguimientos');
  if (!contenedor) return;

  contenedor.innerHTML = '';

  if (seguimientos.length === 0) {
    contenedor.innerHTML = '<p>No hay registros de seguimiento para mostrar.</p>';
    return;
  }

  seguimientos.forEach((seg) => {
    const card = document.createElement('article');
    card.className = 'seguimiento-item';
    card.innerHTML = `
      <div>
        <strong>Incapacidad #${seg.incapacidad_id ?? ''}</strong> —
        <span>${seg.estado_seguimiento ?? ''}</span>
        <small>(${seg.fecha_seguimiento ?? ''})</small>
      </div>
      <p>${seg.descripcion ?? ''}</p>
    `;
    contenedor.appendChild(card);
  });
}

export async function registrarSeguimiento(payload) {
  const token = getToken();
  if (!token) {
    showMessage('seguimiento-msg', 'Sesión no encontrada.', true);
    return null;
  }

  try {
    const { status, data } = await crearSeguimientoRequest(token, payload);
    if ((status !== 200 && status !== 201) || !data.ok) {
      showMessage('seguimiento-msg', data.mensaje || 'No se pudo registrar el seguimiento.', true);
      return null;
    }

    showMessage('seguimiento-msg', data.mensaje || 'Seguimiento registrado correctamente.');
    await cargarSeguimientos({ incapacidad_id: payload.incapacidad_id });
    return data.data;
  } catch (error) {
    showMessage('seguimiento-msg', 'Error de conexión al registrar el seguimiento.', true);
    return null;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('form-seguimiento');
  const filtroForm = document.getElementById('form-filtros-seguimiento');

  if (document.getElementById('lista-seguimientos')) {
    cargarSeguimientos();
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const incapacidadId = Number(formData.get('incapacidad_id'));

      const payload = {
        incapacidad_id: incapacidadId,
        fecha_seguimiento: formData.get('fecha_seguimiento') || undefined,
        estado_seguimiento: formData.get('estado_seguimiento') || 'en_revision',
        descripcion: formData.get('descripcion')?.trim() || '',
      };

      const creado = await registrarSeguimiento(payload);
      if (creado) {
        form.reset();
        const inputIncapacidad = form.querySelector('[name="incapacidad_id"]');
        if (inputIncapacidad && incapacidadId) {
          inputIncapacidad.value = incapacidadId;
        }
      }
    });
  }

  if (filtroForm) {
    filtroForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(filtroForm);
      await cargarSeguimientos({
        incapacidad_id: formData.get('incapacidad_id')?.trim() || '',
        estado_seguimiento: formData.get('estado_seguimiento')?.trim() || '',
      });
    });
  }
});