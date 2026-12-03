export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function mostrarMensaje(container, texto, tipo = 'success') {
  if (!container) return;
  container.replaceChildren();
  const message = document.createElement('div');
  message.className = `msg msg--${tipo}`;
  message.textContent = texto;
  container.appendChild(message);
}

export function renderBadgeEstado(estado = '') {
  const limpio = String(estado).toLowerCase().replace(/[^a-z0-9_-]/g, '');
  return `<span class="badge badge--${limpio}">${escapeHtml(estado)}</span>`;
}
