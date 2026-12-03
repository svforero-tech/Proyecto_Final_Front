import { authHeaders, getToken } from './session.js';

const INCAPACIDADES_BASE_URL = 'http://127.0.0.1:8003/api/incapacidades';

async function readResponse(response) {
  const data = await response.json().catch(() => ({ ok: false, mensaje: 'Respuesta no válida del servidor.' }));
  return { status: response.status, data };
}

export async function listarIncapacidadesRequest(token = getToken(), filtros = {}) {
  const params = new URLSearchParams();
  for (const key of ['empleado_id', 'estado', 'tipo', 'fecha']) if (filtros[key]) params.set(key, filtros[key]);
  const query = params.toString() ? `?${params.toString()}` : '';
  return readResponse(await fetch(`${INCAPACIDADES_BASE_URL}${query}`, { headers: authHeaders(token) }));
}

export async function crearIncapacidadRequest(token, payload) {
  return readResponse(await fetch(INCAPACIDADES_BASE_URL, { method: 'POST', headers: authHeaders(token, true), body: JSON.stringify(payload) }));
}

export async function actualizarIncapacidadRequest(token, id, payload) {
  return readResponse(await fetch(`${INCAPACIDADES_BASE_URL}/${id}`, { method: 'PUT', headers: authHeaders(token, true), body: JSON.stringify(payload) }));
}

export async function cambiarEstadoIncapacidadRequest(token, id, estado) {
  return readResponse(await fetch(`${INCAPACIDADES_BASE_URL}/${id}/estado`, { method: 'PATCH', headers: authHeaders(token, true), body: JSON.stringify({ estado }) }));
}

export async function finalizarIncapacidadRequest(token, id) {
  return readResponse(await fetch(`${INCAPACIDADES_BASE_URL}/${id}/finalizar`, { method: 'PATCH', headers: authHeaders(token, true) }));
}
