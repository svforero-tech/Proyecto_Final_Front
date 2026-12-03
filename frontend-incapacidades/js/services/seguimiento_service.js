import { authHeaders, getToken } from './session.js';

const SEGUIMIENTO_BASE_URL = 'http://127.0.0.1:8004/api/seguimientos';
async function readResponse(response) { const data = await response.json().catch(() => ({ ok: false, mensaje: 'Respuesta no válida del servidor.' })); return { status: response.status, data }; }

export async function listarSeguimientosRequest(token = getToken(), filtros = {}) {
  const params = new URLSearchParams();
  if (filtros.incapacidad_id) params.set('incapacidad_id', filtros.incapacidad_id);
  if (filtros.estado) params.set('estado', filtros.estado);
  const query = params.toString() ? `?${params.toString()}` : '';
  return readResponse(await fetch(`${SEGUIMIENTO_BASE_URL}${query}`, { headers: authHeaders(token) }));
}

export async function listarSeguimientosPorIncapacidadRequest(token, incapacidadId) {
  return readResponse(await fetch(`${SEGUIMIENTO_BASE_URL}/incapacidad/${incapacidadId}`, { headers: authHeaders(token) }));
}

export async function crearSeguimientoRequest(token, payload) {
  return readResponse(await fetch(SEGUIMIENTO_BASE_URL, { method: 'POST', headers: authHeaders(token, true), body: JSON.stringify(payload) }));
}
