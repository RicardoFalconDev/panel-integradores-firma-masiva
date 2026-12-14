// ═══════════════════════════════════════════════════════════════════════
// Firma masiva — visualizador de lotes
//
// La firma se hace por API, por fuera del panel. Acá solo se muestra el
// resultado: una vista general (lista de lotes) y una vista en detalle
// (datos del lote y sus documentos). Sin acciones de reintento ni de borrado.
//
// Depende de js/app.js (demoData, calendarState, applyColumnConfig y
// showSection, que llama a showFirmaMasivaLista al entrar a la sección) y de
// js/firma-masiva-iconos.js.
// ═══════════════════════════════════════════════════════════════════════

const FM_PAGE_SIZE = 10;

// Estado de un lote. "En proceso" no se puede abrir: todavía no terminó.
const fmEstadoLote = {
  'en-proceso': { label: 'En proceso', badge: 'neutral' },
  completada: { label: 'Firmado', badge: 'success' },
  parcial: { label: 'Firmado parcialmente', badge: 'warning' },
  'con-errores': { label: 'Error en firmas', badge: 'error' }
};

// Errores que informa la API de firma, con el mensaje que se le muestra a la persona.
const FM_ERRORES = {
  CREDIT_STATE_MISMATCH: 'Inconsistencia interna en el estado del crédito de firma.',
  CERTIFICATE_EXPIRED: 'El certificado del firmante está vencido.',
  UNSUPPORTED_DOCUMENT_FORMAT: 'El formato del documento no es compatible.',
  SIGNER_CONNECTION_ERROR: 'No se pudo conectar con el firmante.'
};

// Columnas posibles de la tabla de documentos y del CSV. Las primeras cuatro se ven por defecto.
const FM_COLUMNAS = [
  { key: 'customId', label: 'Custom ID', valor: doc => doc.customId },
  { key: 'nombre', label: 'Nombre del documento', valor: doc => doc.nombre },
  { key: 'fecha', label: 'Fecha de firma', valor: doc => (doc.fecha ? fmFormatFecha(doc.fecha, true) : '—') },
  { key: 'estado', label: 'Estado', valor: doc => (doc.estado === 'firmado' ? 'Firmado' : 'Error en firma'), centrada: true },
  { key: 'lote', label: 'Lote', valor: (doc, lote) => lote.id },
  { key: 'hash', label: 'Hash', valor: doc => doc.hash, clase: 'fm-cell-hash' },
  { key: 'certificado', label: 'Certificado usado', valor: (doc, lote) => lote.certificado },
  { key: 'cuit', label: 'CUIT/CUIL', valor: (doc, lote) => fmFirmante(lote).cuit },
  { key: 'serie', label: 'Nº de serie', valor: (doc, lote) => fmFirmante(lote).serie },
  { key: 'vigencia', label: 'Vigencia del certificado', valor: (doc, lote) => fmFirmante(lote).vigencia },
  { key: 'ubicacion', label: 'Ubicación', valor: () => 'CABA, Argentina' },
  { key: 'dispositivo', label: 'Dispositivo', valor: () => 'Google Pixel' }
];

// Anchos de las columnas por defecto (como en el diseño); las demás se ajustan a su contenido.
const FM_ANCHOS = { customId: 150, nombre: 300, fecha: 200, estado: 160 };

const fmState = {
  lista: { page: 1, rango: null },
  detalle: { lote: null, docs: [], page: 1, busqueda: '', estado: '' },
  columnas: FM_COLUMNAS.map((col, i) => ({ key: col.key, visible: i < 4 }))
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

// En proceso: todavía se está firmando. Firmado: sin errores. Firmado parcialmente: se firmó al menos
// un documento y otros fallaron. Error en firmas: no se pudo firmar ninguno.
function fmEstadoDe(lote) {
  if (lote.enProceso) return 'en-proceso';
  const errores = fmTotalErrores(lote);
  if (errores === 0) return 'completada';
  return errores >= lote.total ? 'con-errores' : 'parcial';
}

function fmFormatNumero(n) {
  return n.toLocaleString('es-AR');
}

// Un filtro oculto desde "Filtros" del engranaje no debe seguir filtrando.
function fmFiltroActivo(selectEl) {
  const item = selectEl.closest('.toolbar-filter-item');
  return selectEl.value && !(item && item.style.display === 'none');
}

function fmIcono(nombre) {
  return `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="${FM_ICONOS[nombre]}" fill="currentColor"/></svg>`;
}

// ─── Selector desplegable propio (el menú del diseño; el <select> queda oculto y guarda el valor) ───

function fmSelectPersonalizado(select) {
  const wrap = document.createElement('div');
  wrap.className = 'fm-select';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'toolbar-pill toolbar-select fm-select-btn';
  btn.setAttribute('aria-haspopup', 'listbox');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', select.getAttribute('aria-label'));

  const menu = document.createElement('ul');
  menu.className = 'fm-select-menu';
  menu.setAttribute('role', 'listbox');
  menu.hidden = true;

  const placeholder = select.options[0].textContent;
  const opciones = [...select.options].slice(1);
  menu.innerHTML = opciones.map(op =>
    `<li role="option" tabindex="-1" data-value="${fmEscape(op.value)}">${fmEscape(op.textContent)}</li>`).join('');

  const sync = () => {
    const actual = opciones.find(op => op.value === select.value);
    btn.textContent = actual ? actual.textContent : placeholder;
    menu.querySelectorAll('li').forEach(li => li.setAttribute('aria-selected', String(li.dataset.value === select.value)));
  };
  const cerrar = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  const abrir = () => {
    document.querySelectorAll('.fm-select-menu').forEach(m => { m.hidden = true; });
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
  };

  btn.addEventListener('click', event => {
    event.stopPropagation();
    if (menu.hidden) abrir(); else cerrar();
  });
  menu.addEventListener('click', event => {
    const li = event.target.closest('li');
    if (!li) return;
    // Tocar la opción elegida otra vez quita el filtro.
    select.value = select.value === li.dataset.value ? '' : li.dataset.value;
    sync();
    cerrar();
    select.dispatchEvent(new Event('change', { bubbles: true }));
    btn.focus();
  });
  wrap.addEventListener('keydown', event => {
    if (event.key === 'Escape') { cerrar(); btn.focus(); }
  });
  document.addEventListener('click', event => { if (!wrap.contains(event.target)) cerrar(); });

  select.parentNode.insertBefore(wrap, select);
  wrap.append(btn, menu, select);
  select.hidden = true;
  select._fmSync = sync;
  sync();
}

// ─── Paginación (mismo markup que .pagination-v2) ────────────────────

function fmPaginas(page, pages) {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, '...', pages];
  if (page >= pages - 3) return [1, '...', pages - 3, pages - 2, pages - 1, pages];
  return [1, '...', page - 1, page, page + 1, '...', pages];
}

function fmRenderPaginacion(el, { page, total, onPage }) {
  const pages = Math.max(1, Math.ceil(total / FM_PAGE_SIZE));
  const desde = total ? (page - 1) * FM_PAGE_SIZE + 1 : 0;
  const hasta = Math.min(page * FM_PAGE_SIZE, total);
  const info = total
    ? `${fmFormatNumero(desde)}-${fmFormatNumero(hasta)} de ${fmFormatNumero(total)} resultados`
    : '0 resultados';

  const nav = (target, icon, label, disabled) =>
    `<button type="button" class="page-nav-btn" data-page="${target}" aria-label="${label}" ${disabled ? 'disabled' : ''}><span class="icon">${icon}</span></button>`;
  const nums = fmPaginas(page, pages).map(n => n === '...'
    ? '<span class="pagination-dots">...</span>'
    : `<button type="button" class="page-num-btn${n === page ? ' active' : ''}" data-page="${n}" ${n === page ? 'aria-current="page"' : ''}>${n}</button>`
  ).join('');
  const controles = `
      <div class="pagination-controls">
        ${nav(1, 'keyboard_double_arrow_left', 'Primera página', page === 1)}
        ${nav(page - 1, 'chevron_left', 'Página anterior', page === 1)}
        ${nums}
        ${nav(page + 1, 'chevron_right', 'Página siguiente', page === pages)}
        ${nav(pages, 'keyboard_double_arrow_right', 'Última página', page === pages)}
      </div>`;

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
    const abrible = estado !== 'en-proceso';
    return `
      <tr${abrible ? ` data-lote="${fmEscape(lote.id)}"` : ''}>
        <td data-col="lote">${fmEscape(lote.id)}</td>
        <td data-col="fecha">${fmFormatFecha(fmParseFecha(lote.fecha))}</td>
        <td data-col="total" class="col-center">${fmFormatNumero(lote.total)}</td>
        <td data-col="certificado">${fmEscape(lote.certificado)}</td>
        <td data-col="estado" class="col-center"><span class="badge ${fmEstadoLote[estado].badge}">${fmEstadoLote[estado].label}</span></td>
        <td data-col="acciones" class="col-center">${abrible ? `
          <button type="button" class="fm-row-btn" aria-label="Ver el detalle de ${fmEscape(lote.id)}">
            <span class="icon" aria-hidden="true">chevron_right</span>
          </button>` : ''}
        </td>
      </tr>`;
  }).join('');

  applyColumnConfig('firmas-masiva');
  document.getElementById('fm-lista-vacio').hidden = filtrados.length > 0;
  document.getElementById('fm-lista-paginacion').hidden = filtrados.length === 0;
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

  document.querySelectorAll('#firma-masiva-lista select.toolbar-select').forEach(fmSelectPersonalizado);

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

  // Toda la fila abre el detalle (menos los lotes en proceso); el botón es el control accesible.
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

// Datos del certificado con el que se firmó el lote (en producción vendrían de la API).
function fmFirmante(lote) {
  if (lote._firmante) return lote._firmante;
  const rnd = fmRandom(lote.id + ':firmante');
  const digitos = n => Array.from({ length: n }, () => Math.floor(rnd() * 10)).join('');
  const inicio = fmParseFecha(lote.fecha);
  lote._firmante = {
    cuit: `${rnd() < 0.5 ? 20 : 27}-${digitos(8)}-${digitos(1)}`,
    serie: Array.from({ length: 15 }, () => '0123456789abcdefghijklmnopqrstuvwxyz'[Math.floor(rnd() * 36)]).join(''),
    vigencia: `${fmPad(inicio.getDate())}/${fmPad(inicio.getMonth() + 1)}/${inicio.getFullYear() + 2}`
  };
  return lote._firmante;
}

// En producción estos documentos vendrían de la API; acá se generan para la demo.
function fmGenerarDocumentos(lote) {
  if (lote._docs) return lote._docs;

  const rnd = fmRandom(lote.id);
  const tipos = ['Contrato de locación', 'Recibo de haberes', 'Acuerdo de confidencialidad', 'Factura de servicios',
    'Poder general', 'Acta de asamblea', 'Pagaré', 'Constancia de empleo'];
  const loteNum = lote.id.split('-').pop();
  const inicio = fmParseFecha(lote.fecha).getTime();

  const codigos = lote.erroresPorMotivo.flatMap(e => Array(e.cantidad).fill(e.codigo));
  const conError = new Map();
  codigos.forEach(codigo => {
    let idx;
    do { idx = Math.floor(rnd() * lote.total); } while (conError.has(idx));
    conError.set(idx, codigo);
  });

  lote._docs = Array.from({ length: lote.total }, (_, i) => {
    const codigo = conError.get(i) || '';
    return {
      customId: `DOC-${loteNum}-${fmPad(i + 1, 4)}`,
      nombre: `${tipos[Math.floor(rnd() * tipos.length)]}_${fmPad(i + 1, 3)}.pdf`,
      estado: codigo ? 'error' : 'firmado',
      codigo,
      mensaje: codigo ? FM_ERRORES[codigo] : '',
      hash: Array.from({ length: 64 }, () => '0123456789abcdef'[Math.floor(rnd() * 16)]).join(''),
      fecha: codigo ? null : new Date(inicio + i * 2000)
    };
  });
  return lote._docs;
}

function fmDocsFiltrados() {
  const { docs, busqueda, estado } = fmState.detalle;
  const term = busqueda.trim().toLowerCase();
  return docs.filter(doc => {
    if (term && !doc.nombre.toLowerCase().includes(term) && !doc.customId.toLowerCase().includes(term)) return false;
    if (estado && doc.estado !== estado) return false;
    return true;
  });
}

const fmColumna = key => FM_COLUMNAS.find(col => col.key === key);

// Celda de una columna de la tabla de documentos.
function fmCeldaDoc(col, doc, lote) {
  const valor = fmEscape(col.valor(doc, lote));
  if (col.key === 'estado') {
    return `<td class="col-center"><span class="badge ${doc.estado === 'firmado' ? 'success' : 'error'}">${valor}</span></td>`;
  }
  const clase = col.clase ? ` class="${col.clase}"` : '';
  return `<td${clase}${col.key === 'hash' ? ` title="${valor}"` : ''}>${valor}</td>`;
}

function fmRenderDocumentos() {
  const d = fmState.detalle;
  const filtrados = fmDocsFiltrados();
  const pages = Math.max(1, Math.ceil(filtrados.length / FM_PAGE_SIZE));
  d.page = Math.min(d.page, pages);
  const pagina = filtrados.slice((d.page - 1) * FM_PAGE_SIZE, d.page * FM_PAGE_SIZE);
  const visibles = fmState.columnas.filter(c => c.visible).map(c => fmColumna(c.key));

  document.querySelector('#fm-detalle-tabla thead tr').innerHTML =
    visibles.map(col => `<th${col.centrada ? ' class="col-center"' : ''} style="${FM_ANCHOS[col.key] ? `width:${FM_ANCHOS[col.key]}px` : 'min-width:180px'}">${col.label}</th>`).join('') +
    '<th class="col-center">Acciones</th>';

  document.querySelector('#fm-detalle-tabla tbody').innerHTML = pagina.map(doc => `
    <tr>
      ${visibles.map(col => fmCeldaDoc(col, doc, d.lote)).join('')}
      <td class="col-center">
        <div class="table-actions">
          <button type="button" class="btn-action-pill" data-doc="${fmEscape(doc.customId)}">Mostrar detalles</button>
        </div>
      </td>
    </tr>`).join('');

  const hayResultados = filtrados.length > 0;
  document.getElementById('fm-detalle-tabla').hidden = false;
  document.getElementById('fm-detalle-vacio').hidden = hayResultados;
  document.getElementById('fm-detalle-paginacion').hidden = !hayResultados;
  fmRenderPaginacion(document.getElementById('fm-detalle-paginacion'), {
    page: d.page,
    total: filtrados.length,
    onPage: page => { d.page = page; fmRenderDocumentos(); }
  });
}

function fmRenderResumen(lote) {
  const errores = fmTotalErrores(lote);
  const firmados = lote.total - errores;
  const estado = fmEstadoDe(lote);

  document.getElementById('fm-detalle-titulo').textContent = lote.id;
  const badge = document.getElementById('fm-detalle-estado');
  badge.className = `badge ${fmEstadoLote[estado].badge}`;
  badge.textContent = fmEstadoLote[estado].label;

  // Fin del lote = fecha de la última firma exitosa (si no se firmó ninguna, no hay).
  const firmas = fmGenerarDocumentos(lote).filter(doc => doc.fecha);
  const fin = firmas.length ? firmas[firmas.length - 1].fecha : null;
  // El nombre del lote ya es el título de la card; acá van los demás datos.
  const datos = [
    ['calendario', 'Fecha de creación', fmFormatFecha(fmParseFecha(lote.fecha))],
    ['calendarioOk', 'Fecha de finalización', fin ? fmFormatFecha(fin, true) : '—'],
    ['certificado', 'Certificado', lote.certificado],
    ['documento', 'Cantidad de documentos', fmFormatNumero(lote.total)],
    ['firmados', 'Documentos firmados', fmFormatNumero(firmados)],
    ['errores', 'Documentos con errores', fmFormatNumero(errores)]
  ];
  document.getElementById('fm-detalle-datos').innerHTML = datos.map(([icono, label, value]) => `
    <div class="fm-data-item">
      <span class="fm-data-icon">${fmIcono(icono)}</span>
      <div class="fm-data-text">
        <span class="fm-data-label">${label}</span>
        <span class="fm-data-value">${fmEscape(value)}</span>
      </div>
    </div>`).join('');
}

function fmAbrirDetalle(id) {
  const lote = demoData.firmasMasivas.find(l => l.id === id);
  if (!lote || fmEstadoDe(lote) === 'en-proceso') return;

  fmState.detalle = { lote, docs: fmGenerarDocumentos(lote), page: 1, busqueda: '', estado: '' };
  document.getElementById('fm-detalle-buscar').value = '';
  fmRenderResumen(lote);
  const estadoFiltro = document.getElementById('fm-detalle-estado-filtro');
  estadoFiltro.value = '';
  estadoFiltro._fmSync();
  fmRenderDocumentos();

  document.getElementById('firma-masiva-lista').hidden = true;
  document.getElementById('firma-masiva-detalle').hidden = false;
  const content = document.querySelector('.panel-content');
  if (content) content.scrollTop = 0;
  document.getElementById('fm-volver').focus({ preventScroll: true });
}

// ─── Modal: detalle de un documento ──────────────────────────────────

function fmMostrarDetalleDocumento(customId) {
  const { lote, docs } = fmState.detalle;
  const doc = docs.find(item => item.customId === customId);
  if (!doc) return;

  const firmado = doc.estado === 'firmado';
  const fecha = doc.fecha ? `${fmFormatFecha(doc.fecha)} h` : '—';
  const firmante = fmFirmante(lote);
  const fila = (label, valor, clase = '') => `
      <div class="fm-doc-row${clase}">
        <dt>${label}</dt>
        <dd>${valor}</dd>
      </div>`;

  let html;
  if (firmado) {
    html = `<dl class="fm-doc-list">
      ${fila('Estado', '<span class="badge success">Firmado</span>')}
      ${fila('Documento', fmEscape(doc.nombre))}
      ${fila('Custom ID', fmEscape(doc.customId))}
      ${fila('Lote', fmEscape(lote.id))}
      ${fila('Fecha y hora de firma', fecha)}
      ${fila('HASH', fmEscape(doc.hash), ' fm-doc-row-hash')}
      ${fila('Tipo de certificado', 'Persona Física')}
      ${fila('Nombre', fmEscape(lote.certificado))}
      ${fila('CUIL/CUIT', fmEscape(firmante.cuit))}
      ${fila('Nº de serie', fmEscape(firmante.serie))}
      ${fila('Vigencia del certificado', fmEscape(firmante.vigencia))}
      ${fila('Ubicación', 'CABA, Argentina')}
      ${fila('Dispositivo', 'Google Pixel')}
    </dl>`;
  } else {
    html = `
    <div class="fm-doc-callout">
      <div class="fm-doc-callout-head">
        <strong>${fmEscape(doc.codigo)}</strong>
        <span class="badge error">Error en firma</span>
      </div>
      <p>${fmEscape(doc.mensaje)}</p>
    </div>
    <dl class="fm-doc-list">
      ${fila('Documento', fmEscape(doc.nombre))}
      ${fila('Custom ID', fmEscape(doc.customId))}
      ${fila('Fecha y hora de firma', fecha)}
      ${fila('Lote', fmEscape(lote.id))}
    </dl>`;
  }

  document.getElementById('fm-documento-body').innerHTML = html;
  document.getElementById('modal-fm-documento').style.display = 'flex';
}

// ─── Modal: configurar columnas ──────────────────────────────────────

// Lista de columnas con casilla. Con `arrastrable` también se pueden reordenar.
function fmListaColumnas(listEl, columnas, { arrastrable, prefijo }) {
  listEl.innerHTML = columnas.map(c => `
    <label class="fm-check-item" ${arrastrable ? 'draggable="true"' : ''} data-key="${c.key}">
      <input type="checkbox" class="fm-check" id="${prefijo}-${c.key}" ${c.visible ? 'checked' : ''}>
      <span class="fm-check-label">${fmColumna(c.key).label}</span>
      ${arrastrable ? '<span class="icon fm-drag-handle" aria-hidden="true">drag_indicator</span>' : ''}
    </label>`).join('');
  if (arrastrable) fmArrastrar(listEl);
}

function fmArrastrar(listEl) {
  let arrastrado = null;
  listEl.querySelectorAll('.fm-check-item').forEach(item => {
    item.addEventListener('dragstart', () => {
      arrastrado = item;
      setTimeout(() => item.classList.add('dragging'), 0);
    });
    item.addEventListener('dragend', () => {
      item.classList.remove('dragging');
      arrastrado = null;
    });
    item.addEventListener('dragover', event => {
      event.preventDefault();
      if (!arrastrado || arrastrado === item) return;
      const rect = item.getBoundingClientRect();
      listEl.insertBefore(arrastrado, event.clientY > rect.top + rect.height / 2 ? item.nextSibling : item);
    });
  });
}

function fmAbrirColumnas() {
  fmListaColumnas(document.getElementById('fm-columnas-lista'), fmState.columnas, { arrastrable: true, prefijo: 'fm-col' });
  document.getElementById('modal-fm-columnas').style.display = 'flex';
}

function fmGuardarColumnas() {
  const items = document.querySelectorAll('#fm-columnas-lista .fm-check-item');
  fmState.columnas = Array.from(items).map(item => ({
    key: item.dataset.key,
    visible: item.querySelector('input').checked
  }));
  document.getElementById('modal-fm-columnas').style.display = 'none';
  fmRenderDocumentos();
}

// ─── Modal: exportar CSV ─────────────────────────────────────────────

function fmAbrirExportar() {
  fmListaColumnas(document.getElementById('fm-exportar-lista'), fmState.columnas, { arrastrable: false, prefijo: 'fm-exp' });
  fmActualizarExportar();
  document.getElementById('modal-fm-exportar').style.display = 'flex';
}

function fmActualizarExportar() {
  const hayAlguna = document.querySelector('#fm-exportar-lista input:checked');
  document.getElementById('fm-exportar-descargar').disabled = !hayAlguna;
}

function fmDescargarCsv() {
  const { lote, docs } = fmState.detalle;
  const keys = [...document.querySelectorAll('#fm-exportar-lista .fm-check-item')]
    .filter(item => item.querySelector('input').checked)
    .map(item => item.dataset.key);
  if (!keys.length) return;

  const columnas = keys.map(fmColumna);
  const celda = texto => `"${String(texto).replace(/"/g, '""')}"`;
  const filas = [columnas.map(col => celda(col.label)).join(',')]
    .concat(docs.map(doc => columnas.map(col => celda(col.valor(doc, lote))).join(',')));

  const blob = new Blob(['﻿' + filas.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `${lote.id}.csv`;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
  document.getElementById('modal-fm-exportar').style.display = 'none';
}

function fmInitDetalle() {
  const d = () => fmState.detalle;
  const estadoSel = document.getElementById('fm-detalle-estado-filtro');
  fmSelectPersonalizado(estadoSel);

  document.getElementById('fm-exportar-icono').setAttribute('d', FM_ICONO_DESCARGA);

  document.querySelector('#fm-detalle-tabla tbody').addEventListener('click', event => {
    const btn = event.target.closest('[data-doc]');
    if (btn) fmMostrarDetalleDocumento(btn.dataset.doc);
  });

  document.getElementById('fm-volver').addEventListener('click', showFirmaMasivaLista);
  document.getElementById('fm-exportar').addEventListener('click', fmAbrirExportar);
  document.getElementById('fm-detalle-columnas').addEventListener('click', fmAbrirColumnas);
  document.getElementById('fm-columnas-guardar').addEventListener('click', fmGuardarColumnas);
  document.getElementById('fm-exportar-lista').addEventListener('change', fmActualizarExportar);
  document.getElementById('fm-exportar-descargar').addEventListener('click', fmDescargarCsv);

  document.getElementById('fm-detalle-buscar').addEventListener('input', event => {
    d().busqueda = event.target.value;
    d().page = 1;
    fmRenderDocumentos();
  });

  estadoSel.addEventListener('change', () => {
    d().estado = estadoSel.value;
    d().page = 1;
    fmRenderDocumentos();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  fmInitLista();
  fmInitDetalle();
});
