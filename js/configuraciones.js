// ═══════════════════════════════════════════════════════════════════════
// CONFIGURACIONES — integración técnica con Lakaut
// Pantalla informativa con unas pocas acciones de demostración.
// ═══════════════════════════════════════════════════════════════════════

const cfgCredenciales = [
  { tipo: 'SDK API', identificador: '17/03/26 · 14:32', creada: '17/03/26 · 14:32', estado: 'revocada' },
  { tipo: 'Nexus', identificador: '17/03/26 · 13:58', creada: '17/03/26 · 13:58', estado: 'activa' }
];

function cfgRenderCredenciales() {
  document.getElementById('cfg-credenciales').innerHTML = cfgCredenciales.map((c, i) => `
    <tr>
      <td>${c.tipo}</td>
      <td>${c.identificador}</td>
      <td>${c.creada}</td>
      <td class="col-center"><span class="badge ${c.estado === 'activa' ? 'success' : 'error'}">${c.estado === 'activa' ? 'Activo' : 'Revocada'}</span></td>
      <td class="col-center">${c.estado === 'activa' ? `
        <div class="cfg-row-actions">
          <button type="button" class="cfg-mini-btn" data-rotar="${i}">Rotar</button>
          <button type="button" class="cfg-mini-btn" data-revocar="${i}"><span class="icon" aria-hidden="true">delete</span>Revocar</button>
        </div>` : ''}</td>
    </tr>`).join('');
}

// Cada línea tiene que ser un origen HTTPS completo.
function cfgOrigenesValidos(texto) {
  const lineas = texto.split('\n').map(l => l.trim()).filter(Boolean);
  return lineas.length > 0 && lineas.every(l => {
    try { return new URL(l).protocol === 'https:'; } catch (e) { return false; }
  });
}

function cfgUrlValida(valor) {
  try { return new URL(valor).protocol === 'https:'; } catch (e) { return false; }
}

function initConfiguraciones() {
  if (!document.getElementById('section-configuraciones')) return;

  cfgRenderCredenciales();

  const origenes = document.getElementById('cfg-origenes');
  const errorOrigenes = document.getElementById('cfg-origenes-error');
  const webhook = document.getElementById('cfg-webhook');
  const errorWebhook = document.getElementById('cfg-webhook-error');
  const estadoWebhook = document.getElementById('cfg-webhook-estado');

  const validarOrigenes = () => {
    const ok = cfgOrigenesValidos(origenes.value);
    errorOrigenes.hidden = ok;
    origenes.classList.toggle('invalid', !ok);
    return ok;
  };
  origenes.addEventListener('input', validarOrigenes);
  // El aviso rojo se ve desde el principio, como en el diseño; el borde solo al tocar el campo.
  origenes.classList.remove('invalid');

  webhook.addEventListener('input', () => {
    errorWebhook.hidden = true;
    webhook.classList.remove('invalid');
  });

  document.getElementById('cfg-guardar').addEventListener('click', () => {
    const origenesOk = validarOrigenes();
    const hayWebhook = webhook.value.trim() !== '';
    const webhookOk = !hayWebhook || cfgUrlValida(webhook.value.trim());
    errorWebhook.hidden = webhookOk;
    webhook.classList.toggle('invalid', !webhookOk);
    if (!origenesOk || !webhookOk) return;

    estadoWebhook.textContent = hayWebhook ? 'Configurado' : 'No configurado';
    estadoWebhook.className = `badge ${hayWebhook ? 'success' : 'neutral'} cfg-badge-sm`;
    showToast('Configuración guardada', 'Guardamos los dominios permitidos y el webhook de tu integración.');
  });

  document.getElementById('cfg-copiar-id').addEventListener('click', event => {
    const texto = document.getElementById('cfg-integrator-id').textContent;
    const etiqueta = event.currentTarget.querySelector('span:last-child');
    const listo = () => { etiqueta.textContent = 'Copiado'; setTimeout(() => { etiqueta.textContent = 'Copiar'; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(listo).catch(() => { fallbackCopyToClipboard(texto); listo(); });
    } else {
      fallbackCopyToClipboard(texto);
      listo();
    }
  });

  document.getElementById('cfg-consultar').addEventListener('click', () => {
    const input = document.getElementById('cfg-event-id');
    if (!input.value.trim()) { input.focus(); return; }
    showToast('Consulta enviada', 'Te mostramos el estado de la entrega apenas Lakaut responda.');
  });

  document.querySelectorAll('[data-credencial]').forEach(btn => {
    btn.addEventListener('click', () => {
      cfgCredenciales.unshift({
        tipo: btn.dataset.credencial,
        identificador: cfgAhora(),
        creada: cfgAhora(),
        estado: 'activa'
      });
      cfgRenderCredenciales();
      showToast('Credencial generada', `Creamos una nueva credencial para ${btn.dataset.credencial}.`);
    });
  });

  document.getElementById('cfg-credenciales').addEventListener('click', event => {
    const rotar = event.target.closest('[data-rotar]');
    const revocar = event.target.closest('[data-revocar]');
    if (rotar) {
      const c = cfgCredenciales[Number(rotar.dataset.rotar)];
      c.identificador = c.creada = cfgAhora();
      cfgRenderCredenciales();
      showToast('Credencial rotada', `Generamos un identificador nuevo para ${c.tipo}.`);
    } else if (revocar) {
      const c = cfgCredenciales[Number(revocar.dataset.revocar)];
      c.estado = 'revocada';
      cfgRenderCredenciales();
      showToast('Credencial revocada', `${c.tipo} ya no se puede usar.`);
    }
  });
}

function cfgAhora() {
  const d = new Date();
  const dd = n => String(n).padStart(2, '0');
  return `${dd(d.getDate())}/${dd(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)} · ${dd(d.getHours())}:${dd(d.getMinutes())}`;
}

document.addEventListener('DOMContentLoaded', initConfiguraciones);
