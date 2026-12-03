import { authHeaders, getToken } from './session.js';

const EMPLEADOS_BASE_URL = 'http://127.0.0.1:8002/api/empleados';

async function readResponse(response) {
  const data = await response.json().catch(() => ({ ok: false, mensaje: 'Respuesta no válida del servidor.' }));
  return { status: response.status, data };
}

export async function listarEmpleadosRequest(token = getToken(), filtros = {}) {
  const params = new URLSearchParams();
  if (filtros.documento) params.set('documento', filtros.documento);
  if (filtros.area) params.set('area', filtros.area);
  if (filtros.estado) params.set('estado', filtros.estado);
  const query = params.toString() ? `?${params.toString()}` : '';
  return readResponse(await fetch(`${EMPLEADOS_BASE_URL}${query}`, {
    headers: authHeaders(token),
  }));
}

export async function crearEmpleadoRequest(payload, token = getToken()) {
  return readResponse(await fetch(EMPLEADOS_BASE_URL, {
    method: 'POST', headers: authHeaders(token, true), body: JSON.stringify(payload),
  }));
}

export async function actualizarEmpleadoRequest(id, payload, token = getToken()) {
  return readResponse(await fetch(`${EMPLEADOS_BASE_URL}/${id}`, {
    method: 'PUT', headers: authHeaders(token, true), body: JSON.stringify(payload),
  }));
}

export async function cambiarEstadoEmpleadoRequest(id, estado, token = getToken()) {
  return readResponse(await fetch(`${EMPLEADOS_BASE_URL}/${id}/estado`, {
    method: 'PATCH', headers: authHeaders(token, true), body: JSON.stringify({ estado }),
  }));
}
