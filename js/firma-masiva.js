// ═══════════════════════════════════════════════════════════════════════
// Firma masiva — visualizador de lotes
//
// La firma se hace por API, por fuera del panel. Acá solo se muestra el
// resultado: una vista general (lista de lotes) y una vista en detalle
// (resumen, errores por motivo y documentos de un lote). Sin acciones de
// reintento ni de borrado.
//
// Depende de js/app.js: demoData, calendarState, applyColumnConfig y
// showSection (que llama a showFirmaMasivaLista al entrar a la sección).
// ═══════════════════════════════════════════════════════════════════════

const FM_PAGE_SIZE = 10;

const fmEstadoLote = {
  completada: { label: 'Firmado', badge: 'success' },
  'con-errores': { label: 'Error en firmas', badge: 'error' }
};

const fmState = {
  lista: { page: 1, rango: null },
  detalle: { lote: null, docs: [], page: 1, busqueda: '', estado: '', motivo: '' }
};

// ─── Utilidades ──────────────────────────────────────────────────────

const fmPad = (n, len = 2) => String(n).padStart(len, '0');

function fmEscape(value) {
  return String(value).replace(/[&<>"']/g, ch => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

function fmSlug(text) {
  return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-');
}

// 'YYYY-MM-DD HH:mm' → Date local
function fmParseFecha(iso) {
  const [d, t] = iso.split(' ');
  const [y, m, day] = d.split('-').map(Number);
  const [hh, mm] = t.split(':').map(Number);
  return new Date(y, m - 1, day, hh, mm, 0);
}

function fmFormatDia(date) {
  return `${fmPad(date.getDate())}/${fmPad(date.getMonth() + 1)}/${String(date.getFullYear()).slice(-2)}`;
}

function fmFormatFecha(date, conSegundos = false) {
  const hora = `${fmPad(date.getHours())}:${fmPad(date.getMinutes())}${conSegundos ? ':' + fmPad(date.getSeconds()) : ''}`;
  return `${fmFormatDia(date)} · ${hora}`;
}

function fmTotalErrores(lote) {
  return lote.erroresPorMotivo.reduce((sum, e) => sum + e.cantidad, 0);
}

function fmEstadoDe(lote) {
  return fmTotalErrores(lote) > 0 ? 'con-errores' : 'completada';
}

function fmFormatNumero(n) {
  return n.toLocaleString('es-AR');
}

// Un filtro oculto desde "Filtros" del engranaje no debe seguir filtrando.
function fmFiltroActivo(selectEl) {
  const item = selectEl.closest('.toolbar-filter-item');
  return selectEl.value && !(item && item.style.display === 'none');
}

// ─── Paginación (mismo markup que .pagination-v2) ────────────────────

function fmPaginas(page, pages) {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const set = new Set([1, 2, pages - 1, pages, page - 1, page, page + 1]);
  const nums = [...set].filter(n => n >= 1 && n <= pages).sort((a, b) => a - b);
  const out = [];
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] === 2) out.push(n - 1);
    else if (i > 0 && n - nums[i - 1] > 2) out.push('…');
    out.push(n);
  });
  return out;
}

function fmRenderPaginacion(el, { page, total, onPage }) {
  const pages = Math.max(1, Math.ceil(total / FM_PAGE_SIZE));
  const desde = total ? (page - 1) * FM_PAGE_SIZE + 1 : 0;
  const hasta = Math.min(page * FM_PAGE_SIZE, total);
  const info = total
    ? `${fmFormatNumero(desde)}-${fmFormatNumero(hasta)} de ${fmFormatNumero(total)} resultados`
    : '0 resultados';

  let controles = '';
  if (pages > 1) {
    const nav = (target, icon, label, disabled) =>
      `<button type="button" class="page-nav-btn" data-page="${target}" aria-label="${label}" ${disabled ? 'disabled' : ''}><span class="icon">${icon}</span></button>`;
    const nums = fmPaginas(page, pages).map(n => n === '…'
      ? '<span class="pagination-dots">…</span>'
      : `<button type="button" class="page-num-btn${n === page ? ' active' : ''}" data-page="${n}" ${n === page ? 'aria-current="page"' : ''}>${n}</button>`
    ).join('');
    controles = `
      <div class="pagination-controls">
        ${nav(1, 'keyboard_double_arrow_left', 'Primera página', page === 1)}
        ${nav(page - 1, 'chevron_left', 'Página anterior', page === 1)}
        ${nums}
        ${nav(page + 1, 'chevron_right', 'Página siguiente', page === pages)}
        ${nav(pages, 'keyboard_double_arrow_right', 'Última página', page === pages)}
      </div>`;
  }

  el.innerHTML = `<span class="pagination-info">${info}</span>${controles}`;
  el.onclick = event => {
    const btn = event.target.closest('[data-page]');
    if (btn && !btn.disabled) onPage(Number(btn.dataset.page));
  };
}

// ═══════════════════════════════════════════════════════════════════════
// VISTA GENERAL
// ═══════════════════════════════════════════════════════════════════════

function fmLotesFiltrados() {
  const busqueda = document.getElementById('fm-lista-buscar').value.trim().toLowerCase();
  const estadoSel = document.getElementById('fm-lista-estado');
  const certSel = document.getElementById('fm-lista-certificado');
  const rango = fmState.lista.rango;

  return demoData.firmasMasivas.filter(lote => {
    if (busqueda && !lote.id.toLowerCase().includes(busqueda)) return false;
    if (fmFiltroActivo(estadoSel) && fmEstadoDe(lote) !== estadoSel.value) return false;
    if (fmFiltroActivo(certSel) && fmSlug(lote.certificado) !== certSel.value) return false;

    if (rango) {
      const f = fmParseFecha(lote.fecha);
      const dia = new Date(f.getFullYear(), f.getMonth(), f.getDate());
      if (rango.desde && dia < rango.desde) return false;
      if (rango.hasta && dia > rango.hasta) return false;
    }
    return true;
  });
}

function fmRenderLista() {
  const tbody = document.querySelector('#fm-lista-tabla tbody');
  const filtrados = fmLotesFiltrados();
  const pages = Math.max(1, Math.ceil(filtrados.length / FM_PAGE_SIZE));
  fmState.lista.page = Math.min(fmState.lista.page, pages);
  const pagina = filtrados.slice((fmState.lista.page - 1) * FM_PAGE_SIZE, fmState.lista.page * FM_PAGE_SIZE);

  tbody.innerHTML = pagina.map(lote => {
    const estado = fmEstadoDe(lote);
    return `
      <tr data-lote="${fmEscape(lote.id)}">
        <td data-col="lote">${fmEscape(lote.id)}</td>
        <td data-col="fecha">${fmFormatFecha(fmParseFecha(lote.fecha))}</td>
        <td data-col="total" class="col-center">${fmFormatNumero(lote.total)}</td>
        <td data-col="certificado">${fmEscape(lote.certificado)}</td>
        <td data-col="estado" class="col-center"><span class="badge ${fmEstadoLote[estado].badge}">${fmEstadoLote[estado].label}</span></td>
        <td data-col="acciones" class="col-center">
          <button type="button" class="fm-row-btn" aria-label="Ver el detalle de ${fmEscape(lote.id)}">
            <span class="icon" aria-hidden="true">chevron_right</span>
          </button>
        </td>
      </tr>`;
  }).join('');

  applyColumnConfig('firmas-masiva');
  document.getElementById('fm-lista-vacio').hidden = filtrados.length > 0;
  fmRenderPaginacion(document.getElementById('fm-lista-paginacion'), {
    page: fmState.lista.page,
    total: filtrados.length,
    onPage: page => { fmState.lista.page = page; fmRenderLista(); }
  });
}

function showFirmaMasivaLista() {
  document.getElementById('firma-masiva-detalle').hidden = true;
  document.getElementById('firma-masiva-lista').hidden = false;
  fmRenderLista();
}

function fmInitLista() {
  const certSel = document.getElementById('fm-lista-certificado');
  const certificados = [...new Set(demoData.firmasMasivas.map(l => l.certificado))].sort((a, b) => a.localeCompare(b, 'es'));
  certSel.insertAdjacentHTML('beforeend', certificados.map(c =>
    `<option value="${fmSlug(c)}">${fmEscape(c)}</option>`).join(''));

  const refrescar = () => { fmState.lista.page = 1; fmRenderLista(); };
  document.getElementById('fm-lista-buscar').addEventListener('input', refrescar);
  document.getElementById('fm-lista-estado').addEventListener('change', refrescar);
  certSel.addEventListener('change', refrescar);

  // El selector de fechas lo maneja app.js; acá se toma el rango al aceptar.
  const wrap = document.querySelector('#firma-masiva-lista .toolbar-daterange-wrap');
  wrap.querySelector('[data-daterange-apply]').addEventListener('click', () => {
    const { start, end } = calendarState['firmas-masiva'].range;
    const dia = d => d && new Date(d.getFullYear(), d.getMonth(), d.getDate());
    if (!start) {
      fmState.lista.rango = null;
    } else {
      const a = dia(start);
      const b = end ? dia(end) : null;
      fmState.lista.rango = b
        ? { desde: a <= b ? a : b, hasta: a <= b ? b : a }
        : { desde: a, hasta: null };
    }
    refrescar();
  });

  // Toda la fila abre el detalle; el botón es el control accesible.
  document.querySelector('#fm-lista-tabla tbody').addEventListener('click', event => {
    const row = event.target.closest('tr[data-lote]');
    if (row) fmAbrirDetalle(row.dataset.lote);
  });
}

// ═══════════════════════════════════════════════════════════════════════
// VISTA EN DETALLE
// ═══════════════════════════════════════════════════════════════════════

// Generador pseudoaleatorio con semilla: el mismo lote muestra siempre los mismos documentos.
function fmRandom(seedText) {
  let h = 2166136261;
  for (const ch of seedText) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6D2B79F5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// En producción estos documentos vendrían de la API; acá se generan para la demo.
function fmGenerarDocumentos(lote) {
  if (lote._docs) return lote._docs;

  const rnd = fmRandom(lote.id);
  const tipos = ['Contrato de locación', 'Recibo de haberes', 'Acuerdo de confidencialidad', 'Factura de servicios',
    'Poder general', 'Acta de asamblea', 'Pagaré', 'Constancia de empleo'];
  const loteNum = lote.id.split('-').pop();
  const inicio = fmParseFecha(lote.fecha).getTime();

  const motivos = lote.erroresPorMotivo.flatMap(e => Array(e.cantidad).fill(e.motivo));
  const conError = new Map();
  motivos.forEach(motivo => {
    let idx;
    do { idx = Math.floor(rnd() * lote.total); } while (conError.has(idx));
    conError.set(idx, motivo);
  });

  lote._docs = Array.from({ length: lote.total }, (_, i) => {
    const motivo = conError.get(i) || '';
    return {
      customId: `DOC-${loteNum}-${fmPad(i + 1, 4)}`,
      nombre: `${tipos[Math.floor(rnd() * tipos.length)]}_${fmPad(i + 1, 3)}.pdf`,
      estado: motivo ? 'error' : 'firmado',
      motivo,
      fecha: motivo ? null : new Date(inicio + i * 2000)
    };
  });
  return lote._docs;
}

function fmDocsFiltrados() {
  const { docs, busqueda, estado, motivo } = fmState.detalle;
  const term = busqueda.trim().toLowerCase();
  return docs.filter(doc => {
    if (term && !doc.nombre.toLowerCase().includes(term) && !doc.customId.toLowerCase().includes(term)) return false;
    if (estado && doc.estado !== estado) return false;
    if (motivo && doc.motivo !== motivo) return false;
    return true;
  });
}

function fmRenderDocumentos() {
  const d = fmState.detalle;
  const filtrados = fmDocsFiltrados();
  const pages = Math.max(1, Math.ceil(filtrados.length / FM_PAGE_SIZE));
  d.page = Math.min(d.page, pages);
  const pagina = filtrados.slice((d.page - 1) * FM_PAGE_SIZE, d.page * FM_PAGE_SIZE);

  document.querySelector('#fm-detalle-tabla tbody').innerHTML = pagina.map(doc => `
    <tr>
      <td>${fmEscape(doc.customId)}</td>
      <td>${fmEscape(doc.nombre)}</td>
      <td>${doc.fecha ? fmFormatFecha(doc.fecha, true) : '—'}</td>
      <td class="col-center"><span class="badge ${doc.estado === 'firmado' ? 'success' : 'error'}">${doc.estado === 'firmado' ? 'Firmado' : 'Error en firma'}</span></td>
      <td>${doc.motivo ? fmEscape(doc.motivo) : '—'}</td>
    </tr>`).join('');

  document.getElementById('fm-detalle-vacio').hidden = filtrados.length > 0;
  fmRenderPaginacion(document.getElementById('fm-detalle-paginacion'), {
    page: d.page,
    total: filtrados.length,
    onPage: page => { d.page = page; fmRenderDocumentos(); }
  });
}

function fmRenderResumen(lote) {
  const errores = fmTotalErrores(lote);
  const firmados = lote.total - errores;
  const tasa = Math.round((firmados / lote.total) * 1000) / 10;
  const estado = fmEstadoDe(lote);

  document.getElementById('fm-detalle-titulo').textContent = lote.id;
  const badge = document.getElementById('fm-detalle-estado');
  badge.className = `badge ${fmEstadoLote[estado].badge}`;
  badge.textContent = fmEstadoLote[estado].label;
  document.getElementById('fm-detalle-subtitulo').textContent =
    `Creado el ${fmFormatFecha(fmParseFecha(lote.fecha))} · Certificado: ${lote.certificado}`;

  document.getElementById('fm-detalle-stats').innerHTML = `
    <div class="fm-stat">
      <span class="fm-stat-label">Documentos</span>
      <span class="fm-stat-value">${fmFormatNumero(lote.total)}</span>
    </div>
    <div class="fm-stat">
      <span class="fm-stat-label">Firmados</span>
      <span class="fm-stat-value fm-stat-success">${fmFormatNumero(firmados)}</span>
    </div>
    <div class="fm-stat">
      <span class="fm-stat-label">Con error</span>
      <span class="fm-stat-value${errores ? ' fm-stat-error' : ''}">${fmFormatNumero(errores)}</span>
    </div>
    <div class="fm-stat">
      <span class="fm-stat-label">Firmados sobre el total</span>
      <span class="fm-stat-value">${String(tasa).replace('.', ',')}%</span>
      <div class="fm-bar" role="img" aria-label="${String(tasa).replace('.', ',')}% de los documentos firmados"><span style="width:${tasa}%"></span></div>
    </div>`;

  // Errores por motivo: solo si hay; cada motivo filtra la tabla de abajo.
  const erroresEl = document.getElementById('fm-detalle-errores');
  erroresEl.hidden = errores === 0;
  if (errores) {
    const max = Math.max(...lote.erroresPorMotivo.map(e => e.cantidad));
    const ordenados = [...lote.erroresPorMotivo].sort((a, b) => b.cantidad - a.cantidad);
    erroresEl.innerHTML = `
      <h3 class="fm-errors-title">Errores por motivo</h3>
      <p class="fm-errors-hint">Tocá un motivo para ver solo esos documentos.</p>
      <ul class="fm-errors-list">
        ${ordenados.map(e => `
          <li>
            <button type="button" class="fm-error-row" data-motivo="${fmEscape(e.motivo)}">
              <span class="fm-error-name">${fmEscape(e.motivo)}</span>
              <span class="fm-error-bar"><span style="width:${(e.cantidad / max) * 100}%"></span></span>
              <span class="fm-error-count">${fmFormatNumero(e.cantidad)}</span>
            </button>
          </li>`).join('')}
      </ul>`;
  }

  const motivoSel = document.getElementById('fm-detalle-motivo-filtro');
  motivoSel.innerHTML = '<option value="">Motivo del error</option>' +
    lote.erroresPorMotivo.map(e => `<option value="${fmEscape(e.motivo)}">${fmEscape(e.motivo)}</option>`).join('');
  document.getElementById('fm-detalle-motivo-wrap').hidden = errores === 0;
}

function fmAbrirDetalle(id) {
  const lote = demoData.firmasMasivas.find(l => l.id === id);
  if (!lote) return;

  fmState.detalle = { lote, docs: fmGenerarDocumentos(lote), page: 1, busqueda: '', estado: '', motivo: '' };
  document.getElementById('fm-detalle-buscar').value = '';
  fmRenderResumen(lote);
  document.getElementById('fm-detalle-estado-filtro').value = '';
  document.getElementById('fm-detalle-motivo-filtro').value = '';
  fmRenderDocumentos();

  document.getElementById('firma-masiva-lista').hidden = true;
  document.getElementById('firma-masiva-detalle').hidden = false;
  const content = document.querySelector('.panel-content');
  if (content) content.scrollTop = 0;
  document.getElementById('fm-volver').focus({ preventScroll: true });
}

function fmInitDetalle() {
  const d = () => fmState.detalle;
  const estadoSel = document.getElementById('fm-detalle-estado-filtro');
  const motivoSel = document.getElementById('fm-detalle-motivo-filtro');

  document.getElementById('fm-volver').addEventListener('click', showFirmaMasivaLista);

  document.getElementById('fm-detalle-buscar').addEventListener('input', event => {
    d().busqueda = event.target.value;
    d().page = 1;
    fmRenderDocumentos();
  });

  estadoSel.addEventListener('change', () => {
    d().estado = estadoSel.value;
    // Un motivo solo existe para documentos con error.
    if (d().estado === 'firmado') { d().motivo = ''; motivoSel.value = ''; }
    d().page = 1;
    fmRenderDocumentos();
  });

  motivoSel.addEventListener('change', () => {
    d().motivo = motivoSel.value;
    if (d().motivo) { d().estado = 'error'; estadoSel.value = 'error'; }
    d().page = 1;
    fmRenderDocumentos();
  });

  // Tocar un motivo en el resumen filtra la tabla (tocarlo de nuevo saca el filtro).
  document.getElementById('fm-detalle-errores').addEventListener('click', event => {
    const row = event.target.closest('.fm-error-row');
    if (!row) return;
    const activo = d().motivo === row.dataset.motivo;
    d().motivo = activo ? '' : row.dataset.motivo;
    d().estado = activo ? '' : 'error';
    estadoSel.value = d().estado;
    motivoSel.value = d().motivo;
    d().page = 1;
    fmRenderDocumentos();
    fmMarcarMotivoActivo();
    if (!activo) document.getElementById('fm-detalle-tabla').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Mantener el resumen sincronizado cuando el filtro cambia desde los selects.
  [estadoSel, motivoSel].forEach(sel => sel.addEventListener('change', fmMarcarMotivoActivo));
}

function fmMarcarMotivoActivo() {
  const { motivo } = fmState.detalle;
  document.querySelectorAll('#fm-detalle-errores .fm-error-row').forEach(row => {
    const on = row.dataset.motivo === motivo;
    row.classList.toggle('is-active', on);
    row.setAttribute('aria-pressed', String(on));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  fmInitLista();
  fmInitDetalle();
});
