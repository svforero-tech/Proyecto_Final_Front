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
  let region = document.getElementById('toast-region');
  if (!region) {
    region = document.createElement('div');
    region.id = 'toast-region';
    region.className = 'toast-region';
    region.setAttribute('aria-live', 'polite');
    region.setAttribute('role', 'status');
    document.body.appendChild(region);
  }
  region.replaceChildren();
  const message = document.createElement('div');
  message.className = `msg msg--${tipo}`;
  message.textContent = texto;
  region.appendChild(message);
  window.setTimeout(() => {
    if (!message.isConnected) return;
    message.classList.add('is-leaving');
    window.setTimeout(() => {
      if (message.isConnected) message.remove();
    }, 450);
  }, 3600);
}

export function renderBadgeEstado(estado = '') {
  const limpio = String(estado).toLowerCase().replace(/[^a-z0-9_-]/g, '');
  return `<span class="badge badge--${limpio}">${escapeHtml(estado)}</span>`;
}
