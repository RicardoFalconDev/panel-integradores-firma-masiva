// ═══════════════════════════════════════════════════════════════════════
// Panel de Gestión FID by Lakaut — Lógica de Aplicación
// ═══════════════════════════════════════════════════════════════════════

// ─────────────────────────────────────────────────────────────────────
// DATOS DE DEMOSTRACIÓN
// ─────────────────────────────────────────────────────────────────────

const demoData = {
  usuarios: [
    {
      id: 1,
      nombre: 'Isaac',
      apellido: 'Meneses',
      email: 'isacris23@gmail.com',
      auth: 'Email',
      rol: 'Administrador',
      fechaInvitacion: '2026-07-17 14:32:15',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
    },
    {
      id: 2,
      nombre: 'María',
      apellido: 'González',
      email: 'maria.gonzalez@empresa.com',
      auth: 'Email',
      rol: 'Colaborador',
      fechaInvitacion: '2026-07-17 13:58:00',
      avatar: 'https://randomuser.me/api/portraits/women/1.jpg'
    },
    {
      id: 3,
      nombre: 'Carlos',
      apellido: 'López',
      email: 'carlos.lopez@empresa.com',
      auth: 'Email',
      rol: 'Colaborador',
      fechaInvitacion: '2026-07-16 18:21:00',
      avatar: 'https://randomuser.me/api/portraits/men/5.jpg'
    },
    {
      id: 4,
      nombre: 'Ana',
      apellido: 'Rodríguez',
      email: 'ana.rodriguez@empresa.com',
      auth: 'Email',
      rol: 'Administrador',
      fechaInvitacion: '2026-07-12 16:45:00',
      avatar: 'https://randomuser.me/api/portraits/women/8.jpg'
    }
  ],

  currentUser: {
    id: 1,
    nombre: 'Isaac',
    apellido: 'Meneses',
    cuil: '20-96081435-2',
    email: 'isacris23@gmail.com',
    rol: 'Administrador',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    metodoAutenticacion: 'email', // 'sms' | 'email'
    telefonos: [
      { id: 1, numero: '+54 9 11 4455-6677', principal: true },
      { id: 2, numero: '+54 9 11 2233-4499', principal: false }
    ]
  },

  firmasIndividuales: [
    {
      id: 1,
      fecha: '2026-07-20 14:32:15',
      documento: 'Contrato_001.pdf',
      estado: 'firmado',
      certificado: 'CN=Isaac Meneses',
      hash: '3a7b2c8f...',
      hashCompleto: '3a7b2c8f9d1e4f6a8b2c5d7e9f1a3b5c7d9e1f3a5b7c9d1e3f5a7b9c1d3e5f7a'
    },
    {
      id: 2,
      fecha: '2026-07-20 13:45:20',
      documento: 'Factura_2026_001.pdf',
      estado: 'firmado',
      certificado: 'CN=María González',
      hash: '5d9e4a1c...',
      hashCompleto: '5d9e4a1c3b8f6d2e4a7c9b1d3f5e7a9c1b3d5f7e9a1c3b5d7f9e1a3c5b7d9f1e'
    },
    {
      id: 3,
      fecha: '2026-07-20 12:15:45',
      documento: 'Acuerdo_confidencialidad.pdf',
      estado: 'pendiente',
      certificado: 'CN=Carlos López',
      hash: '7f2b6c8a...',
      hashCompleto: '7f2b6c8a1d3e5f7a9b1c3d5e7f9a1b3c5d7e9f1a3b5c7d9e1f3a5b7c9d1e3f5a'
    },
    {
      id: 4,
      fecha: '2026-07-19 16:20:10',
      documento: 'Poder_notarial.pdf',
      estado: 'error',
      certificado: 'CN=Isaac Meneses',
      hash: '9c3d7e1f...',
      hashCompleto: '9c3d7e1f2a4b6c8d1e3f5a7b9c1d3e5f7a9b1c3d5e7f9a1b3c5d7e9f1a3b5c7d'
    },
    {
      id: 5,
      fecha: '2026-07-19 15:10:30',
      documento: 'Testamento.pdf',
      estado: 'firmado',
      certificado: 'CN=Ana Rodríguez',
      hash: '2e4a8b5c...',
      hashCompleto: '2e4a8b5c7d9f1a3b5c7d9e1f3a5b7c9d1e3f5a7b9c1d3e5f7a9b1c3d5e7f9a1b'
    }
  ],

  // Lotes de firma masiva. La firma ocurre por API; el panel solo los muestra.
  // Los documentos de cada lote se generan al abrir el detalle (ver js/firma-masiva.js).
  firmasMasivas: [
    {
      id: 'LOTE-2026-001',
      fecha: '2026-03-17 14:32',
      total: 100,
      certificado: 'Maria Gonzalez',
      enProceso: true,
      erroresPorMotivo: []
    },
    {
      id: 'LOTE-2026-002',
      fecha: '2026-03-17 13:58',
      total: 200,
      certificado: 'Juan Perez',
      erroresPorMotivo: [{ codigo: 'CREDIT_STATE_MISMATCH', cantidad: 12 }, { codigo: 'CERTIFICATE_EXPIRED', cantidad: 6 }, { codigo: 'UNSUPPORTED_DOCUMENT_FORMAT', cantidad: 4 }, { codigo: 'SIGNER_CONNECTION_ERROR', cantidad: 2 }]
    },
    {
      id: 'LOTE-2026-003',
      fecha: '2026-03-16 18:21',
      total: 500,
      certificado: 'Laura Martinez',
      erroresPorMotivo: []
    },
    {
      id: 'LOTE-2026-004',
      fecha: '2026-03-12 16:45',
      total: 30,
      certificado: 'Carlos Ramirez',
      erroresPorMotivo: [{ codigo: 'CERTIFICATE_EXPIRED', cantidad: 30 }]
    },
    {
      id: 'LOTE-2026-005',
      fecha: '2026-03-10 09:12',
      total: 30,
      certificado: 'Ana Jimenez',
      erroresPorMotivo: []
    },
    {
      id: 'LOTE-2026-006',
      fecha: '2026-03-16 18:21',
      total: 100,
      certificado: 'Claudia Vega',
      erroresPorMotivo: []
    },
    {
      id: 'LOTE-2026-007',
      fecha: '2026-03-12 16:45',
      total: 300,
      certificado: 'Ricardo Torres',
      erroresPorMotivo: []
    },
    {
      id: 'LOTE-2026-008',
      fecha: '2026-03-10 09:12',
      total: 200,
      certificado: 'Patricia Ortiz',
      erroresPorMotivo: []
    },
    {
      id: 'LOTE-2026-009',
      fecha: '2026-03-10 03:12',
      total: 300,
      certificado: 'Jorge Ruiz',
      erroresPorMotivo: []
    }
  ],

  certificados: [
    {
      id: 1,
      nombre: 'Isaac Cristian Meneses',
      cuil: '20-96081435-2',
      emision: '15/07/2026',
      vencimiento: '15/07/2028',
      pinRevocacion: 'A3F9-K2M8-XZ01-QW7R',
      nroSerie: 'CERT-2026-001',
      estado: 'activo'
    },
    {
      id: 2,
      nombre: 'María González',
      cuil: '27-34567890-1',
      emision: '10/06/2026',
      vencimiento: '10/06/2028',
      pinRevocacion: 'B7L2-P9T4-YH35-VC8N',
      nroSerie: 'CERT-2026-002',
      estado: 'revocado'
    },
    {
      id: 3,
      nombre: 'Carlos López',
      cuil: '20-30123456-7',
      emision: '10/07/2026',
      vencimiento: '10/07/2028',
      pinRevocacion: 'D1Q6-R5W0-JK92-ES4X',
      nroSerie: 'CERT-2026-003',
      estado: 'activo'
    },
    {
      id: 4,
      nombre: 'Ana Rodríguez',
      cuil: '27-28901234-5',
      emision: '20/08/2023',
      vencimiento: '20/08/2025',
      pinRevocacion: 'F8N3-M7C1-UT60-BL9Y',
      nroSerie: 'CERT-2026-004',
      estado: 'vencido'
    }
  ],

  actividad: [
    {
      id: 1,
      usuario: 'Isaac Meneses',
      fecha: '2026-07-21 09:30:15',
      ip: '192.168.1.100',
      origen: 'Chrome - Windows',
      dispositivo: 'Desktop'
    },
    {
      id: 2,
      usuario: 'María González',
      fecha: '2026-07-21 09:25:42',
      ip: '192.168.1.105',
      origen: 'Safari - iOS',
      dispositivo: 'iPhone 13'
    },
    {
      id: 3,
      usuario: 'Carlos López',
      fecha: '2026-07-21 09:10:20',
      ip: '192.168.1.110',
      origen: 'Firefox - Windows',
      dispositivo: 'Desktop'
    },
    {
      id: 4,
      usuario: 'Ana Rodríguez',
      fecha: '2026-07-21 08:45:30',
      ip: '192.168.1.115',
      origen: 'Chrome - macOS',
      dispositivo: 'MacBook Pro'
    },
    {
      id: 5,
      usuario: 'Isaac Meneses',
      fecha: '2026-07-20 18:20:10',
      ip: '192.168.1.100',
      origen: 'Chrome - Windows',
      dispositivo: 'Desktop'
    },
    {
      id: 6,
      usuario: 'María González',
      fecha: '2026-07-20 17:35:45',
      ip: '192.168.1.105',
      origen: 'Safari - macOS',
      dispositivo: 'iPad Air'
    }
  ]
};

// ─────────────────────────────────────────────────────────────────────
// ESTADO DE LA APLICACIÓN
// ─────────────────────────────────────────────────────────────────────

let appState = {
  currentSection: 'firmas',
  currentTab: 'firmas-individual',
  currentPage: 1,
  itemsPerPage: 10,
  filters: {},
  visibleColumns: {}
};

// ─────────────────────────────────────────────────────────────────────
// NAVEGACIÓN ENTRE SECCIONES
// ─────────────────────────────────────────────────────────────────────

function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item[data-section]');

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const section = item.dataset.section;

      // Actualizar nav-item activo
      navItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      // Mostrar sección correspondiente
      showSection(section);
      appState.currentSection = section;
      history.replaceState(null, '', `#${section}`);
    });
  });
}

function showSection(sectionId) {
  // Ocultar todas las secciones
  document.querySelectorAll('.section').forEach(section => {
    section.classList.remove('active');
  });

  // Mostrar sección solicitada
  const section = document.getElementById(`section-${sectionId}`);
  if (section) {
    section.classList.add('active');

    // Poblar tabla si es necesario
    if (sectionId === 'firmas') {
      populateFiremosTable();
    } else if (sectionId === 'firma-masiva') {
      showFirmaMasivaLista();
    } else if (sectionId === 'certificados') {
      populateCertificadosTable();
    } else if (sectionId === 'usuarios') {
      populateUsuariosTable();
    } else if (sectionId === 'actividad') {
      populateActividadTable();
    } else if (sectionId === 'perfil') {
      populatePerfil();
    }
  }
}

// ─────────────────────────────────────────────────────────────────────
// TABS
// ─────────────────────────────────────────────────────────────────────

function initTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.dataset.tab;

      // Actualizar tab activo
      btn.parentElement.querySelectorAll('.tab-btn').forEach(b => {
        b.classList.remove('active');
      });
      btn.classList.add('active');

      // Mostrar contenido de tab
      btn.parentElement.parentElement.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
      });
      document.getElementById(`tab-${tabId}`).classList.add('active');

      // Poblar tabla del nuevo tab
      appState.currentTab = tabId;
      if (tabId === 'firmas-individual') {
        populateFiremosTable();
      }
    });
  });
}

// ─────────────────────────────────────────────────────────────────────
// POBLACIÓN DE TABLAS
// ─────────────────────────────────────────────────────────────────────

function populateFiremosTable() {
  const tbody = document.querySelector('#tab-firmas-individual .data-table tbody');
  if (!tbody) return;

  tbody.innerHTML = '';
  const data = demoData.firmasIndividuales;

  const estadoFirmaLabels = {
    firmado: 'Firmado',
    pendiente: 'Por firmar',
    error: 'Error en firma'
  };

  data.forEach(item => {
    const row = document.createElement('tr');

    const estadoBadgeClass = item.estado === 'firmado' ? 'success' : item.estado === 'error' ? 'error' : 'warning';

    row.innerHTML = `
      <td data-col="documento">${item.documento}</td>
      <td data-col="fecha">${item.fecha}</td>
      <td data-col="certificado">${item.certificado}</td>
      <td data-col="estado"><span class="badge ${estadoBadgeClass}">${estadoFirmaLabels[item.estado]}</span></td>
      <td data-col="acciones">
        <div class="table-actions">
          <button class="btn-action-pill" onclick="showFirmaDetalle(${item.id})">Mostrar detalles</button>
        </div>
      </td>
    `;

    row.dataset.estado = item.estado;
    row.dataset.certificado = nameToSlug(item.certificado);
    row.dataset.filterText = item.documento.toLowerCase();

    tbody.appendChild(row);
  });

  applyColumnConfig('firmas-individual');
  applyToolbarFilters(document.getElementById('tab-firmas-individual'));
}

// Muestra solo los primeros caracteres de un código sensible (ej. PIN de
// revocación) y oculta el resto con bullets, para no exponerlo completo.
function maskSensitiveCode(code, visibleChars = 12) {
  if (!code || code.length <= visibleChars) return code;
  return code.slice(0, visibleChars) + '…';
}

function fallbackCopyToClipboard(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
  } catch (error) {
    // Si tampoco funciona el método de respaldo, no hay más alternativas sin permisos.
  }
  document.body.removeChild(textarea);
}

function copySensitiveCode(code, btn) {
  const showCopiedFeedback = () => {
    const icon = btn.querySelector('.icon');
    const original = icon.textContent;
    icon.textContent = 'check';
    setTimeout(() => { icon.textContent = original; }, 1500);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(showCopiedFeedback).catch(() => {
      fallbackCopyToClipboard(code);
      showCopiedFeedback();
    });
  } else {
    fallbackCopyToClipboard(code);
    showCopiedFeedback();
  }
}

function populateCertificadosTable() {
  const tbody = document.querySelector('#section-certificados .data-table tbody');
  if (!tbody) return;

  tbody.innerHTML = '';
  const data = demoData.certificados;

  const estadoCertLabels = {
    activo: 'Activo',
    revocado: 'Revocado',
    vencido: 'Vencido'
  };

  data.forEach(item => {
    const row = document.createElement('tr');

    const estadoBadgeClass = item.estado === 'activo' ? 'success' : item.estado === 'revocado' ? 'error' : 'warning';

    row.innerHTML = `
      <td data-col="nombre">${item.nombre}</td>
      <td data-col="cuil">${item.cuil}</td>
      <td data-col="vencimiento">${item.vencimiento}</td>
      <td data-col="emision">${item.emision}</td>
      <td data-col="pin">
        <div class="pin-cell">
          <span class="pin-masked">${maskSensitiveCode(item.pinRevocacion)}</span>
          <button type="button" class="icon-copy-btn" aria-label="Copiar PIN de revocación" onclick="copySensitiveCode('${item.pinRevocacion}', this)">
            <span class="icon">content_copy</span>
          </button>
        </div>
      </td>
      <td data-col="serie">${item.nroSerie}</td>
      <td data-col="estado"><span class="badge ${estadoBadgeClass}">${estadoCertLabels[item.estado]}</span></td>
      <td data-col="acciones">
        <div class="table-actions">
          <button class="btn-action-menu" aria-label="Más acciones para ${item.nombre}" onclick="showCertMenu(event, ${item.id})">
            <span class="icon">more_vert</span>
          </button>
        </div>
      </td>
    `;

    row.dataset.estado = item.estado;
    row.dataset.filterText = `${item.nombre} ${item.cuil} ${item.nroSerie}`.toLowerCase();

    tbody.appendChild(row);
  });

  applyColumnConfig('certificados');
  applyToolbarFilters(document.getElementById('section-certificados'));
}

function populateUsuariosTable() {
  const tbody = document.querySelector('#section-usuarios .data-table tbody');
  if (!tbody) return;

  tbody.innerHTML = '';
  const data = demoData.usuarios;

  data.forEach(item => {
    const row = document.createElement('tr');

    row.innerHTML = `
      <td data-col="nombre">${item.nombre} ${item.apellido}</td>
      <td data-col="email">${item.email}</td>
      <td data-col="invitacion">${item.fechaInvitacion}</td>
      <td data-col="rol">${item.rol}</td>
      <td data-col="acciones">
        <div class="table-actions">
          <button class="btn-action-menu" aria-label="Más acciones para ${item.nombre} ${item.apellido}" onclick="showUserMenu(event, ${item.id})">
            <span class="icon">more_vert</span>
          </button>
        </div>
      </td>
    `;

    tbody.appendChild(row);
  });
}

function populatePerfil() {
  const u = demoData.currentUser;

  document.getElementById('perfil-avatar').src = u.avatar;
  document.getElementById('perfil-avatar').alt = `${u.nombre} ${u.apellido}`;
  document.getElementById('perfil-nombre-completo').textContent = `${u.nombre} ${u.apellido}`;
  document.getElementById('perfil-email-header').textContent = u.email;
  document.getElementById('perfil-rol-badge').textContent = u.rol;

  document.getElementById('perfil-cuil').textContent = u.cuil;
  document.getElementById('perfil-email').textContent = u.email;
  document.getElementById('perfil-rol').textContent = u.rol;

  const principal = u.telefonos.find(t => t.principal);
  document.getElementById('perfil-telefono-principal').textContent = principal ? principal.numero : '—';

  document.getElementById('perfil-2fa-sms').checked = u.metodoAutenticacion === 'sms';
  document.getElementById('perfil-2fa-email').checked = u.metodoAutenticacion === 'email';

  document.getElementById('perfil-phone-list').innerHTML = u.telefonos.map(t => `
    <div class="phone-row" data-phone-id="${t.id}">
      <span class="phone-row-number">${t.numero}</span>
      ${t.principal ? '<span class="role-badge">Predeterminado</span>' : ''}
      <button type="button" class="btn-action-menu" aria-label="Más acciones para ${t.numero}" onclick="showPhoneMenu(event, ${t.id})">
        <span class="icon">more_vert</span>
      </button>
    </div>
  `).join('');
}

function populateActividadTable() {
  const tbody = document.querySelector('#section-actividad .data-table tbody');
  if (!tbody) return;

  tbody.innerHTML = '';
  const data = demoData.actividad;

  data.forEach(item => {
    const row = document.createElement('tr');

    row.innerHTML = `
      <td data-col="usuario">${item.usuario}</td>
      <td data-col="fecha">${item.fecha}</td>
      <td data-col="ip">${item.ip}</td>
      <td data-col="origen">${item.origen}</td>
      <td data-col="dispositivo">${item.dispositivo}</td>
      <td data-col="acciones">
        <div class="table-actions">
          <button class="btn-action-pill" onclick="showActividadDetalle(${item.id})">Mostrar detalles</button>
        </div>
      </td>
    `;

    row.dataset.usuario = nameToSlug(item.usuario);
    row.dataset.filterText = item.usuario.toLowerCase();

    tbody.appendChild(row);
  });

  applyToolbarFilters(document.getElementById('section-actividad'));
}

// ─────────────────────────────────────────────────────────────────────
// PANTALLAS DE DETALLE
// ─────────────────────────────────────────────────────────────────────

function showFirmaDetalle(id) {
  const item = demoData.firmasIndividuales.find(f => f.id === id);
  if (!item) return;

  const estadoFirmaLabels = { firmado: 'Firmado', pendiente: 'Por firmar', error: 'Error en firma' };
  const estadoBadgeClass = item.estado === 'firmado' ? 'success' : item.estado === 'error' ? 'error' : 'warning';

  document.getElementById('firma-detalle-body').innerHTML = `
    <div class="profile-field">
      <label>Documento</label>
      <p>${item.documento}</p>
    </div>
    <div class="profile-field">
      <label>Estado</label>
      <p><span class="badge ${estadoBadgeClass}">${estadoFirmaLabels[item.estado]}</span></p>
    </div>
    <div class="profile-field">
      <label>Fecha y hora de firma</label>
      <p>${item.fecha}</p>
    </div>
    <div class="profile-field">
      <label>Certificado usado</label>
      <p>${item.certificado}</p>
    </div>
    <div class="profile-field">
      <label>Hash del documento</label>
      <p class="hash-value">${item.hashCompleto}</p>
    </div>
  `;

  document.getElementById('modal-firma-detalle').style.display = 'flex';
}

function showCertificadoDetalle(id) {
  const item = demoData.certificados.find(c => c.id === id);
  if (!item) return;

  const estadoCertLabels = { activo: 'Activo', revocado: 'Revocado', vencido: 'Vencido' };
  const estadoBadgeClass = item.estado === 'activo' ? 'success' : item.estado === 'revocado' ? 'error' : 'warning';

  document.getElementById('certificado-detalle-body').innerHTML = `
    <div class="profile-field">
      <label>Estado</label>
      <p><span class="badge ${estadoBadgeClass}">${estadoCertLabels[item.estado]}</span></p>
    </div>
    <div class="profile-field">
      <label>Nombre</label>
      <p>${item.nombre}</p>
    </div>
    <div class="profile-field">
      <label>CUIL</label>
      <p>${item.cuil}</p>
    </div>
    <div class="profile-field">
      <label>Vencimiento</label>
      <p>${item.vencimiento}</p>
    </div>
    <div class="profile-field">
      <label>Emisión</label>
      <p>${item.emision}</p>
    </div>
    <div class="profile-field">
      <label>PIN de revocación</label>
      <p class="pin-cell">
        <span class="pin-masked">${maskSensitiveCode(item.pinRevocacion)}</span>
        <button type="button" class="icon-copy-btn" aria-label="Copiar PIN de revocación" onclick="copySensitiveCode('${item.pinRevocacion}', this)">
          <span class="icon">content_copy</span>
        </button>
      </p>
    </div>
    <div class="profile-field">
      <label>Nro de serie</label>
      <p>${item.nroSerie}</p>
    </div>
  `;

  document.getElementById('modal-certificado-detalle').style.display = 'flex';
}

let currentCertMenuId = null;

function showCertMenu(event, certId) {
  event.preventDefault();
  const modal = document.getElementById('modal-cert-menu');
  const content = modal ? modal.querySelector('.modal-content') : null;
  if (modal && content) {
    currentCertMenuId = certId;

    const item = demoData.certificados.find(c => c.id === certId);
    const revokeBtn = modal.querySelector('[data-action="revocar-certificado"]');
    revokeBtn.style.display = item && item.estado === 'activo' ? 'flex' : 'none';

    const rect = event.target.closest('button').getBoundingClientRect();
    modal.style.display = 'flex';
    modal.style.justifyContent = 'flex-start';
    modal.style.alignItems = 'flex-start';
    content.style.position = 'fixed';
    content.style.top = rect.bottom + 8 + 'px';
    content.style.left = rect.left - 180 + 'px';
    content.style.margin = '0';
  }
}

let currentPhoneMenuId = null;

function showPhoneMenu(event, phoneId) {
  event.preventDefault();
  const modal = document.getElementById('modal-phone-menu');
  const content = modal ? modal.querySelector('.modal-content') : null;
  if (modal && content) {
    currentPhoneMenuId = phoneId;

    const phone = demoData.currentUser.telefonos.find(t => t.id === phoneId);
    const setDefaultBtn = modal.querySelector('[data-action="usar-predeterminado"]');
    setDefaultBtn.style.display = phone && phone.principal ? 'none' : 'flex';

    const rect = event.target.closest('button').getBoundingClientRect();
    modal.style.display = 'flex';
    modal.style.justifyContent = 'flex-start';
    modal.style.alignItems = 'flex-start';
    content.style.position = 'fixed';
    content.style.top = rect.bottom + 8 + 'px';
    content.style.left = rect.left - 200 + 'px';
    content.style.margin = '0';
  }
}

function openRevokeCertModal(certId) {
  const item = demoData.certificados.find(c => c.id === certId);
  if (!item) return;

  document.getElementById('revoke-cert-message').textContent =
    `¿Revocar el certificado de ${item.nombre} (${item.nroSerie})? No vas a poder deshacer esta acción.`;

  const overlay = document.getElementById('modal-revoke-cert');
  overlay.dataset.certId = certId;
  overlay.classList.add('visible');
}

function initCertActionModals() {
  document.querySelectorAll('#modal-cert-menu .action-item').forEach(item => {
    item.addEventListener('click', () => {
      document.getElementById('modal-cert-menu').style.display = 'none';
      if (item.dataset.action === 'mostrar-detalles') {
        showCertificadoDetalle(currentCertMenuId);
      } else if (item.dataset.action === 'revocar-certificado') {
        openRevokeCertModal(currentCertMenuId);
      }
    });
  });

  const revokeOverlay = document.getElementById('modal-revoke-cert');
  const closeRevokeModal = () => revokeOverlay.classList.remove('visible');

  document.getElementById('btn-cancel-revoke-cert').addEventListener('click', closeRevokeModal);
  document.getElementById('btn-close-revoke-cert').addEventListener('click', closeRevokeModal);
  revokeOverlay.addEventListener('click', event => {
    if (event.target === revokeOverlay) closeRevokeModal();
  });

  document.getElementById('btn-confirm-revoke-cert').addEventListener('click', () => {
    const certId = parseInt(revokeOverlay.dataset.certId, 10);
    const item = demoData.certificados.find(c => c.id === certId);
    if (item) item.estado = 'revocado';
    populateCertificadosTable();
    closeRevokeModal();
  });
}

function openEditPhoneModal() {
  const principal = demoData.currentUser.telefonos.find(t => t.principal);
  document.getElementById('edit-phone-input').value = principal ? principal.numero : '';
  document.getElementById('modal-edit-phone').style.display = 'flex';
}

function openAddPhoneModal() {
  document.getElementById('add-phone-input').value = '';
  document.getElementById('modal-add-phone').style.display = 'flex';
}

function openDeletePhoneModal(phoneId) {
  const phones = demoData.currentUser.telefonos;
  if (phones.length <= 1) {
    alert('Debe existir al menos un número de teléfono.');
    return;
  }

  const phone = phones.find(t => t.id === phoneId);
  if (!phone) return;

  document.getElementById('delete-phone-message').textContent =
    `¿Eliminar el número ${phone.numero}? No vas a poder deshacer esta acción.`;

  const overlay = document.getElementById('modal-delete-phone');
  overlay.dataset.phoneId = phoneId;
  overlay.classList.add('visible');
}

function initPerfil() {
  document.getElementById('form-edit-phone').addEventListener('submit', event => {
    event.preventDefault();
    const principal = demoData.currentUser.telefonos.find(t => t.principal);
    if (principal) principal.numero = document.getElementById('edit-phone-input').value;
    populatePerfil();
    document.getElementById('modal-edit-phone').style.display = 'none';
  });

  document.getElementById('perfil-2fa-sms').addEventListener('change', () => {
    demoData.currentUser.metodoAutenticacion = 'sms';
  });
  document.getElementById('perfil-2fa-email').addEventListener('change', () => {
    demoData.currentUser.metodoAutenticacion = 'email';
  });

  document.getElementById('btn-add-phone').addEventListener('click', openAddPhoneModal);

  document.getElementById('form-add-phone').addEventListener('submit', event => {
    event.preventDefault();
    const numero = document.getElementById('add-phone-input').value;
    const nextId = Math.max(0, ...demoData.currentUser.telefonos.map(t => t.id)) + 1;
    demoData.currentUser.telefonos.push({ id: nextId, numero, principal: false });
    populatePerfil();
    document.getElementById('modal-add-phone').style.display = 'none';
  });

  document.querySelectorAll('#modal-phone-menu .action-item').forEach(item => {
    item.addEventListener('click', () => {
      document.getElementById('modal-phone-menu').style.display = 'none';
      const phoneId = currentPhoneMenuId;
      if (item.dataset.action === 'usar-predeterminado') {
        demoData.currentUser.telefonos.forEach(t => { t.principal = (t.id === phoneId); });
        populatePerfil();
      } else if (item.dataset.action === 'eliminar-telefono') {
        openDeletePhoneModal(phoneId);
      }
    });
  });

  const deletePhoneOverlay = document.getElementById('modal-delete-phone');
  const closeDeletePhoneModal = () => deletePhoneOverlay.classList.remove('visible');

  document.getElementById('btn-cancel-delete-phone').addEventListener('click', closeDeletePhoneModal);
  document.getElementById('btn-close-delete-phone').addEventListener('click', closeDeletePhoneModal);
  deletePhoneOverlay.addEventListener('click', event => {
    if (event.target === deletePhoneOverlay) closeDeletePhoneModal();
  });

  document.getElementById('btn-confirm-delete-phone').addEventListener('click', () => {
    const phoneId = parseInt(deletePhoneOverlay.dataset.phoneId, 10);
    const deleted = demoData.currentUser.telefonos.find(t => t.id === phoneId);
    demoData.currentUser.telefonos = demoData.currentUser.telefonos.filter(t => t.id !== phoneId);
    if (deleted && deleted.principal && demoData.currentUser.telefonos.length) {
      demoData.currentUser.telefonos[0].principal = true;
    }
    populatePerfil();
    closeDeletePhoneModal();
  });
}

function showActividadDetalle(id) {
  const item = demoData.actividad.find(a => a.id === id);
  if (!item) return;

  document.getElementById('actividad-detalle-body').innerHTML = `
    <div class="profile-field">
      <label>Usuario</label>
      <p>${item.usuario}</p>
    </div>
    <div class="profile-field">
      <label>Fecha y hora</label>
      <p>${item.fecha}</p>
    </div>
    <div class="profile-field">
      <label>IP</label>
      <p>${item.ip}</p>
    </div>
    <div class="profile-field">
      <label>Origen</label>
      <p>${item.origen}</p>
    </div>
    <div class="profile-field">
      <label>Dispositivo</label>
      <p>${item.dispositivo}</p>
    </div>
  `;

  document.getElementById('modal-actividad-detalle').style.display = 'flex';
}

// ─────────────────────────────────────────────────────────────────────
// FILTROS
// ─────────────────────────────────────────────────────────────────────

// Convierte un nombre completo (o "CN=Nombre Apellido") al value usado
// en los selects de Certificado/Usuario, para poder filtrar las filas.
function nameToSlug(name) {
  const lower = name.toLowerCase();
  if (lower.includes('isaac')) return 'isaac';
  if (lower.includes('maría') || lower.includes('maria')) return 'maria';
  if (lower.includes('carlos')) return 'carlos';
  if (lower.includes('ana')) return 'ana';
  return '';
}

// Aplica los filtros del toolbar (buscador + selects) mostrando/ocultando
// filas ya renderizadas. Cada fila se etiqueta al poblar la tabla con
// data-attributes (data-filter-text, data-estado, data-certificado, etc.)
// que acá se comparan contra los controles del toolbar.
function applyToolbarFilters(containerEl) {
  if (!containerEl) return;

  const searchInput = containerEl.querySelector('.toolbar-search input');
  const term = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const selects = containerEl.querySelectorAll('.toolbar-select[data-filter-attr]');

  containerEl.querySelectorAll('.data-table tbody tr').forEach(row => {
    let visible = !term || (row.dataset.filterText || '').includes(term);

    selects.forEach(select => {
      if (!visible || !select.value) return;
      const attr = select.dataset.filterAttr;
      if (row.dataset[attr] !== select.value) visible = false;
    });

    row.style.display = visible ? '' : 'none';
  });
}

function initToolbarFilters(containerEl) {
  if (!containerEl) return;

  const searchInput = containerEl.querySelector('.toolbar-search input');
  if (searchInput) {
    searchInput.addEventListener('input', () => applyToolbarFilters(containerEl));
  }

  containerEl.querySelectorAll('.toolbar-select[data-filter-attr]').forEach(select => {
    select.addEventListener('change', () => applyToolbarFilters(containerEl));
  });
}

function initFilters() {
  // Los filtros quedan siempre visibles; este botón solo limpia los valores cargados.
  const clearBtns = document.querySelectorAll('.btn-clear-filters');
  clearBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filtersPanel = btn.closest('.table-toolbar').parentElement.querySelector('.filters-panel');
      if (filtersPanel) {
        filtersPanel.querySelectorAll('.filter-input').forEach(input => {
          input.value = '';
        });
      }
    });
  });
}

// ─────────────────────────────────────────────────────────────────────
// SELECTOR DE RANGO DE FECHAS (calendario doble, tipo Figma)
// ─────────────────────────────────────────────────────────────────────

const shortMonthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const fullMonthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

const calendarState = {};

function populateCalendarSelectors(panelEl) {
  const yearSelect = panelEl.querySelector('.calendar-year-select');
  const monthSelect = panelEl.querySelector('.calendar-month-select');
  if (yearSelect.options.length === 0) {
    const currentYear = new Date().getFullYear();
    for (let year = currentYear - 3; year <= currentYear + 3; year++) {
      yearSelect.add(new Option(year, year));
    }
  }
  if (monthSelect.options.length === 0) {
    fullMonthNames.forEach((name, index) => monthSelect.add(new Option(name, index)));
  }
}

// Selecciona una fecha dentro del rango compartido (independiente del panel
// donde se hizo clic): el 1er clic fija "desde" y reinicia "hasta"; el 2do
// clic fija "hasta"; si ya había un rango completo, el siguiente clic
// reinicia la selección. Esto permite elegir un rango dentro del mismo mes,
// clickeando dos días del mismo panel.
function selectCalendarDate(instanceId, date) {
  const range = calendarState[instanceId].range;

  if (!range.start || (range.start && range.end)) {
    range.start = date;
    range.end = null;
  } else {
    range.end = date;
  }

  renderCalendarPanel(instanceId, 'start');
  renderCalendarPanel(instanceId, 'end');
}

function renderCalendarPanel(instanceId, panelKey) {
  const wrapEl = document.querySelector(`.toolbar-daterange-wrap[data-instance="${instanceId}"]`);
  const panelEl = wrapEl.querySelector(`.calendar-panel[data-panel="${panelKey}"]`);
  const display = calendarState[instanceId].display[panelKey];
  const range = calendarState[instanceId].range;
  const yearSelect = panelEl.querySelector('.calendar-year-select');
  const monthSelect = panelEl.querySelector('.calendar-month-select');
  const grid = panelEl.querySelector('.calendar-grid');

  yearSelect.value = display.year;
  monthSelect.value = display.month;

  const startWeekday = new Date(display.year, display.month, 1).getDay();
  grid.innerHTML = '';

  let rangeStartTime = null;
  let rangeEndTime = null;
  if (range.start && range.end) {
    rangeStartTime = Math.min(range.start.getTime(), range.end.getTime());
    rangeEndTime = Math.max(range.start.getTime(), range.end.getTime());
  }

  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(display.year, display.month, i - startWeekday + 1);
    const isCurrentMonth = cellDate.getMonth() === display.month;
    const cellTime = cellDate.getTime();
    const isSelected = isCurrentMonth
      && ((range.start && cellTime === range.start.getTime()) || (range.end && cellTime === range.end.getTime()));
    const isInRange = isCurrentMonth && !isSelected && rangeStartTime !== null
      && cellTime > rangeStartTime && cellTime < rangeEndTime;

    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'calendar-day'
      + (isCurrentMonth ? '' : ' calendar-day-muted')
      + (isInRange ? ' calendar-day-in-range' : '')
      + (isSelected ? ' calendar-day-selected' : '');
    cell.textContent = cellDate.getDate();
    cell.addEventListener('click', () => selectCalendarDate(instanceId, cellDate));
    grid.appendChild(cell);
  }
}

function initCalendarPanel(instanceId, panelKey, panelEl) {
  populateCalendarSelectors(panelEl);
  renderCalendarPanel(instanceId, panelKey);

  panelEl.querySelector('.calendar-year-select').addEventListener('change', event => {
    calendarState[instanceId].display[panelKey].year = parseInt(event.target.value, 10);
    renderCalendarPanel(instanceId, panelKey);
  });

  panelEl.querySelector('.calendar-month-select').addEventListener('change', event => {
    calendarState[instanceId].display[panelKey].month = parseInt(event.target.value, 10);
    renderCalendarPanel(instanceId, panelKey);
  });
}

function initDateRangePicker(wrapEl) {
  const instanceId = wrapEl.dataset.instance;
  const btn = wrapEl.querySelector('[data-daterange-trigger]');
  const popover = wrapEl.querySelector('[data-daterange-popover]');
  if (!btn || !popover) return;

  const label = wrapEl.querySelector('.date-range-label');
  const today = new Date();
  const nextMonthDate = new Date(today.getFullYear(), today.getMonth() + 1, 1);
  calendarState[instanceId] = {
    display: {
      start: { year: today.getFullYear(), month: today.getMonth() },
      end: { year: nextMonthDate.getFullYear(), month: nextMonthDate.getMonth() }
    },
    range: { start: null, end: null }
  };

  initCalendarPanel(instanceId, 'start', wrapEl.querySelector('.calendar-panel[data-panel="start"]'));
  initCalendarPanel(instanceId, 'end', wrapEl.querySelector('.calendar-panel[data-panel="end"]'));

  btn.addEventListener('click', event => {
    event.stopPropagation();
    const isHidden = popover.style.display === 'none' || !popover.style.display;
    if (isHidden) {
      const rect = btn.getBoundingClientRect();
      popover.style.top = rect.bottom + 8 + 'px';
      popover.style.left = rect.left + 'px';
      popover.style.display = 'flex';
    } else {
      popover.style.display = 'none';
    }
  });

  popover.addEventListener('click', event => event.stopPropagation());

  document.addEventListener('click', () => {
    popover.style.display = 'none';
  });

  wrapEl.querySelector('[data-daterange-swap]').addEventListener('click', () => {
    const display = calendarState[instanceId].display;
    const temp = { ...display.start };
    display.start = { ...display.end };
    display.end = temp;
    renderCalendarPanel(instanceId, 'start');
    renderCalendarPanel(instanceId, 'end');
  });

  wrapEl.querySelector('[data-daterange-apply]').addEventListener('click', () => {
    const { start, end } = calendarState[instanceId].range;
    const rangeStart = start && end ? (start.getTime() <= end.getTime() ? start : end) : start;
    const rangeEnd = start && end ? (start.getTime() <= end.getTime() ? end : start) : null;

    if (rangeStart && rangeEnd) {
      label.textContent = `${shortMonthNames[rangeStart.getMonth()]} ${String(rangeStart.getDate()).padStart(2, '0')} - ${shortMonthNames[rangeEnd.getMonth()]} ${String(rangeEnd.getDate()).padStart(2, '0')}`;
    } else if (rangeStart) {
      label.textContent = `Desde ${shortMonthNames[rangeStart.getMonth()]} ${String(rangeStart.getDate()).padStart(2, '0')}`;
    } else {
      label.textContent = instanceId === 'firmas-masiva' ? 'Seleccionar fecha' : 'Seleccionar fechas';
    }
    popover.style.display = 'none';
  });

  wrapEl.querySelector('[data-daterange-cancel]').addEventListener('click', () => {
    popover.style.display = 'none';
  });
}

// ─────────────────────────────────────────────────────────────────────
// CONFIGURACIÓN DE FILTROS (elegir qué filtros preestablecidos mostrar)
// ─────────────────────────────────────────────────────────────────────

const filterConfigs = {
  'firmas-individual': [
    { key: 'estado', label: 'Estado', visible: true },
    { key: 'certificado', label: 'Certificado', visible: true }
  ],
  'firmas-masiva': [
    { key: 'estado', label: 'Estado', visible: true },
    { key: 'certificado', label: 'Certificado', visible: true }
  ],
  certificados: [
    { key: 'estado', label: 'Estado', visible: true }
  ]
};

const filterPanelSelectors = {
  'firmas-individual': '#tab-firmas-individual .toolbar-group',
  'firmas-masiva': '#firma-masiva-lista .toolbar-group',
  certificados: '#section-certificados .toolbar-group'
};

let currentFilterConfigTable = null;

function applyFilterConfig(tableKey) {
  const config = filterConfigs[tableKey];
  const panel = document.querySelector(filterPanelSelectors[tableKey]);
  if (!config || !panel) return;

  config.forEach(filter => {
    const item = panel.querySelector(`[data-filter-key="${filter.key}"]`);
    if (item) item.style.display = filter.visible ? '' : 'none';
  });
}

function openFilterConfig(tableKey) {
  currentFilterConfigTable = tableKey;
  const config = filterConfigs[tableKey];
  const list = document.getElementById('filters-config-list');

  list.innerHTML = config.map(filter => `
    <div class="column-item" data-key="${filter.key}">
      <input type="checkbox" id="filter-cfg-${tableKey}-${filter.key}" ${filter.visible ? 'checked' : ''}>
      <label for="filter-cfg-${tableKey}-${filter.key}">${filter.label}</label>
    </div>
  `).join('');

  document.getElementById('modal-filters-config').style.display = 'flex';
}

function saveFilterConfig() {
  if (!currentFilterConfigTable) return;

  const items = document.querySelectorAll('#filters-config-list .column-item');
  const previousConfig = filterConfigs[currentFilterConfigTable];

  filterConfigs[currentFilterConfigTable] = Array.from(items).map(item => {
    const key = item.dataset.key;
    const checkbox = item.querySelector('input[type="checkbox"]');
    const original = previousConfig.find(filter => filter.key === key);
    return { ...original, visible: checkbox.checked };
  });

  applyFilterConfig(currentFilterConfigTable);
  document.getElementById('modal-filters-config').style.display = 'none';
}

function initFiltersConfig() {
  document.querySelectorAll('.btn-filters-config').forEach(btn => {
    btn.addEventListener('click', () => openFilterConfig(btn.dataset.table));
  });

  document.getElementById('btn-save-filters-config').addEventListener('click', saveFilterConfig);
}

// ─────────────────────────────────────────────────────────────────────
// MENÚ DE OPCIONES DEL TOOLBAR (⚙ → Filtros / Columnas)
// ─────────────────────────────────────────────────────────────────────

function initToolbarOptionsMenu(wrapEl) {
  const tableKey = wrapEl.dataset.instance;
  const btn = wrapEl.querySelector('[data-gear-trigger]');
  const menu = wrapEl.querySelector('[data-gear-menu]');
  if (!btn || !menu) return;

  btn.addEventListener('click', event => {
    event.stopPropagation();
    const isHidden = menu.style.display === 'none' || !menu.style.display;
    if (isHidden) {
      const rect = btn.getBoundingClientRect();
      menu.style.top = rect.bottom + 8 + 'px';
      menu.style.right = (window.innerWidth - rect.right) + 'px';
      menu.style.left = 'auto';
      menu.style.display = 'block';
    } else {
      menu.style.display = 'none';
    }
  });

  menu.addEventListener('click', event => event.stopPropagation());

  document.addEventListener('click', () => {
    menu.style.display = 'none';
  });

  menu.querySelector('[data-action="filtros"]').addEventListener('click', () => {
    menu.style.display = 'none';
    openFilterConfig(tableKey);
  });

  menu.querySelector('[data-action="columnas"]').addEventListener('click', () => {
    menu.style.display = 'none';
    openColumnConfig(tableKey);
  });
}

// ─────────────────────────────────────────────────────────────────────
// COLUMNAS CONFIGURABLES (mostrar/ocultar y reordenar)
// ─────────────────────────────────────────────────────────────────────

const columnConfigs = {
  'firmas-individual': [
    { key: 'documento', label: 'Nombre del documento', visible: true },
    { key: 'fecha', label: 'Fecha de firma', visible: true },
    { key: 'certificado', label: 'Certificado', visible: true },
    { key: 'estado', label: 'Estado', visible: true }
  ],
  'firmas-masiva': [
    { key: 'lote', label: 'Nombre del lote', visible: true },
    { key: 'fecha', label: 'Fecha de creación', visible: true },
    { key: 'total', label: 'Cantidad de documentos', visible: true },
    { key: 'certificado', label: 'Certificado', visible: true },
    { key: 'estado', label: 'Estado', visible: true }
  ],
  certificados: [
    { key: 'nombre', label: 'Nombre', visible: true },
    { key: 'cuil', label: 'CUIL', visible: true },
    { key: 'vencimiento', label: 'Vencimiento', visible: true },
    { key: 'emision', label: 'Emisión', visible: true },
    { key: 'pin', label: 'PIN de revocación', visible: true },
    { key: 'serie', label: 'Nro de serie', visible: true },
    { key: 'estado', label: 'Estado', visible: true }
  ]
};

const columnConfigTableSelectors = {
  'firmas-individual': '#tab-firmas-individual .data-table',
  'firmas-masiva': '#fm-lista-tabla',
  certificados: '#section-certificados .data-table'
};

let currentColumnConfigTable = null;

// Reordena y muestra/oculta las columnas de la tabla real según el
// config guardado. "Acciones" queda siempre fija al final.
function applyColumnConfig(tableKey) {
  const config = columnConfigs[tableKey];
  const table = document.querySelector(columnConfigTableSelectors[tableKey]);
  if (!config || !table) return;

  const headerRow = table.querySelector('thead tr');
  const bodyRows = table.querySelectorAll('tbody tr');

  const reorderRow = row => {
    config.forEach(col => {
      const cell = row.querySelector(`[data-col="${col.key}"]`);
      if (cell) {
        cell.style.display = col.visible ? '' : 'none';
        row.appendChild(cell);
      }
    });
    const acciones = row.querySelector('[data-col="acciones"]');
    if (acciones) row.appendChild(acciones);
  };

  reorderRow(headerRow);
  bodyRows.forEach(reorderRow);
}

function openColumnConfig(tableKey) {
  currentColumnConfigTable = tableKey;
  const config = columnConfigs[tableKey];
  const list = document.getElementById('columns-config-list');

  list.innerHTML = config.map(col => `
    <div class="column-item" draggable="true" data-key="${col.key}">
      <span class="icon drag-handle">drag_indicator</span>
      <input type="checkbox" id="col-${tableKey}-${col.key}" ${col.visible ? 'checked' : ''}>
      <label for="col-${tableKey}-${col.key}">${col.label}</label>
    </div>
  `).join('');

  initColumnDragAndDrop(list);
  document.getElementById('modal-columns').style.display = 'flex';
}

function initColumnDragAndDrop(list) {
  let draggedItem = null;

  list.querySelectorAll('.column-item').forEach(item => {
    item.addEventListener('dragstart', () => {
      draggedItem = item;
      setTimeout(() => item.classList.add('dragging'), 0);
    });

    item.addEventListener('dragend', () => {
      item.classList.remove('dragging');
      draggedItem = null;
    });

    item.addEventListener('dragover', event => {
      event.preventDefault();
      if (!draggedItem || draggedItem === item) return;
      const rect = item.getBoundingClientRect();
      const isAfter = event.clientY > rect.top + rect.height / 2;
      list.insertBefore(draggedItem, isAfter ? item.nextSibling : item);
    });
  });
}

function saveColumnConfig() {
  if (!currentColumnConfigTable) return;

  const items = document.querySelectorAll('#columns-config-list .column-item');
  const previousConfig = columnConfigs[currentColumnConfigTable];

  columnConfigs[currentColumnConfigTable] = Array.from(items).map(item => {
    const key = item.dataset.key;
    const checkbox = item.querySelector('input[type="checkbox"]');
    const original = previousConfig.find(col => col.key === key);
    return { ...original, visible: checkbox.checked };
  });

  applyColumnConfig(currentColumnConfigTable);
  document.getElementById('modal-columns').style.display = 'none';
}

function initColumnConfig() {
  document.querySelectorAll('.btn-column-config').forEach(btn => {
    btn.addEventListener('click', () => openColumnConfig(btn.dataset.table));
  });

  document.getElementById('btn-save-columns').addEventListener('click', saveColumnConfig);
}

// ─────────────────────────────────────────────────────────────────────
// MODALES
// ─────────────────────────────────────────────────────────────────────

function initModals() {
  // Cerrar modales con botón close
  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const modal = btn.closest('.modal');
      if (modal) {
        modal.style.display = 'none';
      }
    });
  });

  // Cerrar modal al hacer clic fuera
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.style.display = 'none';
      }
    });
  });

  // Botón invitar usuario
  const btnInvite = document.getElementById('btn-invite-user');
  if (btnInvite) {
    btnInvite.addEventListener('click', () => {
      const modal = document.getElementById('modal-invite');
      if (modal) {
        modal.style.display = 'flex';
      }
    });
  }

  // Form invitar usuario
  const formInvite = document.getElementById('form-invite-user');
  if (formInvite) {
    formInvite.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Usuario invitado correctamente');
      document.getElementById('modal-invite').style.display = 'none';
      formInvite.reset();
    });
  }
}

let currentUserMenuId = null;

function showUserMenu(event, userId) {
  event.preventDefault();
  const modal = document.getElementById('modal-user-menu');
  const content = modal ? modal.querySelector('.modal-content') : null;
  if (modal && content) {
    currentUserMenuId = userId;

    // El overlay cubre toda la pantalla (para poder cerrar al hacer clic afuera);
    // solo el menú se posiciona cerca del botón que lo abrió.
    const rect = event.target.closest('button').getBoundingClientRect();
    modal.style.display = 'flex';
    modal.style.justifyContent = 'flex-start';
    modal.style.alignItems = 'flex-start';
    content.style.position = 'fixed';
    content.style.top = rect.bottom + 8 + 'px';
    content.style.left = rect.left - 200 + 'px';
    content.style.margin = '0';
  }
}

// ─────────────────────────────────────────────────────────────────────
// MODALES DE ACCIONES DE USUARIO (Editar datos / Cambiar rol / Eliminar)
// ─────────────────────────────────────────────────────────────────────

function openEditUserModal(userId) {
  const user = demoData.usuarios.find(u => u.id === userId);
  if (!user) return;

  document.getElementById('edit-user-nombre').value = user.nombre;
  document.getElementById('edit-user-apellido').value = user.apellido;
  document.getElementById('edit-user-email').value = user.email;

  const modal = document.getElementById('modal-edit-user');
  modal.dataset.userId = userId;
  modal.style.display = 'flex';
}

function openChangeRoleModal(userId) {
  const user = demoData.usuarios.find(u => u.id === userId);
  if (!user) return;

  document.getElementById('change-role-select').value = user.rol;

  const modal = document.getElementById('modal-change-role');
  modal.dataset.userId = userId;
  modal.style.display = 'flex';
}

function openDeleteUserModal(userId) {
  const user = demoData.usuarios.find(u => u.id === userId);
  if (!user) return;

  document.getElementById('delete-user-message').textContent =
    `¿Eliminar a ${user.nombre} ${user.apellido} del equipo? No vas a poder deshacer esta acción.`;

  const overlay = document.getElementById('modal-delete-user');
  overlay.dataset.userId = userId;
  overlay.classList.add('visible');
}

function initUserActionModals() {
  // Menú (⋯): cada acción cierra el menú y abre su modal correspondiente
  document.querySelectorAll('#modal-user-menu .action-item').forEach(item => {
    item.addEventListener('click', () => {
      document.getElementById('modal-user-menu').style.display = 'none';
      const userId = currentUserMenuId;
      const action = item.dataset.action;
      if (action === 'editar-datos') openEditUserModal(userId);
      else if (action === 'cambiar-rol') openChangeRoleModal(userId);
      else if (action === 'eliminar-usuario') openDeleteUserModal(userId);
    });
  });

  // Editar datos
  document.getElementById('form-edit-user').addEventListener('submit', event => {
    event.preventDefault();
    const modal = document.getElementById('modal-edit-user');
    const user = demoData.usuarios.find(u => u.id === parseInt(modal.dataset.userId, 10));
    if (user) {
      user.nombre = document.getElementById('edit-user-nombre').value;
      user.apellido = document.getElementById('edit-user-apellido').value;
      user.email = document.getElementById('edit-user-email').value;
      populateUsuariosTable();
    }
    modal.style.display = 'none';
  });

  // Cambiar rol
  document.getElementById('form-change-role').addEventListener('submit', event => {
    event.preventDefault();
    const modal = document.getElementById('modal-change-role');
    const user = demoData.usuarios.find(u => u.id === parseInt(modal.dataset.userId, 10));
    if (user) {
      user.rol = document.getElementById('change-role-select').value;
      populateUsuariosTable();
    }
    modal.style.display = 'none';
  });

  // Eliminar usuario
  const deleteOverlay = document.getElementById('modal-delete-user');

  const closeDeleteModal = () => deleteOverlay.classList.remove('visible');

  document.getElementById('btn-cancel-delete-user').addEventListener('click', closeDeleteModal);
  document.getElementById('btn-close-delete-user').addEventListener('click', closeDeleteModal);
  deleteOverlay.addEventListener('click', event => {
    if (event.target === deleteOverlay) closeDeleteModal();
  });

  document.getElementById('btn-confirm-delete-user').addEventListener('click', () => {
    const userId = parseInt(deleteOverlay.dataset.userId, 10);
    demoData.usuarios = demoData.usuarios.filter(u => u.id !== userId);
    populateUsuariosTable();
    closeDeleteModal();
  });
}

// ─────────────────────────────────────────────────────────────────────
// EXPORTAR CSV
// ─────────────────────────────────────────────────────────────────────

const exportTableSelectors = {
  'firmas-individual': '#tab-firmas-individual .data-table'
};

const exportFileNames = {
  'firmas-individual': 'firmas-individuales.csv'
};

function openExportModal(tableKey) {
  const modal = document.getElementById('modal-export-csv');
  modal.dataset.table = tableKey;
  modal.querySelector('input[name="export-scope"][value="todos"]').checked = true;
  document.getElementById('export-date-from').value = '';
  document.getElementById('export-date-to').value = '';

  const config = columnConfigs[tableKey] || [];
  const list = document.getElementById('export-columns-list');
  list.innerHTML = config.map(col => `
    <label class="column-item">
      <input type="checkbox" value="${col.key}" checked>
      <span>${col.label}</span>
    </label>
  `).join('');

  modal.style.display = 'flex';
}

function escapeCsvValue(value) {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadTableAsCsv(tableKey, scope, columnKeys, dateFrom, dateTo) {
  const tableEl = document.querySelector(exportTableSelectors[tableKey]);
  if (!tableEl || columnKeys.length === 0) return;

  const labelByKey = {};
  (columnConfigs[tableKey] || []).forEach(c => { labelByKey[c.key] = c.label; });

  const rows = Array.from(tableEl.querySelectorAll('tbody tr')).filter(row => {
    if (scope === 'filtrado' && row.style.display === 'none') return false;

    if (dateFrom || dateTo) {
      const fechaCell = row.querySelector('td[data-col="fecha"]');
      const rowDate = fechaCell ? fechaCell.textContent.trim().slice(0, 10) : '';
      if (dateFrom && rowDate < dateFrom) return false;
      if (dateTo && rowDate > dateTo) return false;
    }

    return true;
  });

  const headerRow = columnKeys.map(key => labelByKey[key] || key);
  const dataRows = rows.map(row => columnKeys.map(key => {
    const cell = row.querySelector(`td[data-col="${key}"]`);
    return cell ? cell.textContent.trim() : '';
  }));

  const csvContent = [headerRow, ...dataRows]
    .map(row => row.map(escapeCsvValue).join(','))
    .join('\r\n');

  const blob = new Blob(['﻿' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = exportFileNames[tableKey] || 'export.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function initExportCsv() {
  document.querySelectorAll('[data-export-trigger]').forEach(btn => {
    btn.addEventListener('click', () => openExportModal(btn.dataset.table));
  });

  document.getElementById('btn-confirm-export-csv').addEventListener('click', () => {
    const modal = document.getElementById('modal-export-csv');
    const tableKey = modal.dataset.table;
    const scope = modal.querySelector('input[name="export-scope"]:checked').value;
    const dateFrom = document.getElementById('export-date-from').value;
    const dateTo = document.getElementById('export-date-to').value;
    const selectedCols = Array.from(
      modal.querySelectorAll('#export-columns-list input[type="checkbox"]:checked')
    ).map(cb => cb.value);

    downloadTableAsCsv(tableKey, scope, selectedCols, dateFrom, dateTo);
    modal.style.display = 'none';
  });
}

// ─────────────────────────────────────────────────────────────────────
// INICIALIZACIÓN
// ─────────────────────────────────────────────────────────────────────


// ─────────────────────────────────────────────────────────────────────
// HEADER: usuario y menú de la cuenta
// ─────────────────────────────────────────────────────────────────────

function goToSection(sectionId) {
  document.querySelectorAll('.nav-item[data-section]').forEach(i => {
    i.classList.toggle('active', i.dataset.section === sectionId);
  });
  showSection(sectionId);
  appState.currentSection = sectionId;
  history.replaceState(null, '', `#${sectionId}`);
}

function initHeaderUser() {
  const u = demoData.currentUser;
  const avatar = document.getElementById('header-avatar');
  avatar.src = u.avatar;
  avatar.alt = `${u.nombre} ${u.apellido}`;
  document.getElementById('header-user-name').textContent = `${u.nombre} ${u.apellido}`;
  document.getElementById('header-user-email').textContent = u.email;

  const btn = document.getElementById('header-user-btn');
  const menu = document.getElementById('header-user-menu');
  const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = menu.hidden;
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) menu.querySelector('button').focus();
  });
  menu.querySelectorAll('[data-go]').forEach(item => {
    item.addEventListener('click', () => { close(); goToSection(item.dataset.go); });
  });
  document.addEventListener('click', (e) => { if (!menu.hidden && !menu.contains(e.target)) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { close(); btn.focus(); } });
}

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initTabs();
  initFilters();
  initFiltersConfig();
  document.querySelectorAll('.toolbar-gear-wrap').forEach(initToolbarOptionsMenu);
  document.querySelectorAll('.toolbar-daterange-wrap').forEach(initDateRangePicker);
  initToolbarFilters(document.getElementById('tab-firmas-individual'));
  initToolbarFilters(document.getElementById('section-certificados'));
  initToolbarFilters(document.getElementById('section-actividad'));
  initColumnConfig();
  initModals();
  initUserActionModals();
  initCertActionModals();
  initExportCsv();
  initPerfil();

  initHeaderUser();

  // Sección inicial: la del link (#branding, #usuarios…) o Firmas
  const inicial = location.hash.slice(1);
  if (inicial && document.getElementById(`section-${inicial}`)) {
    goToSection(inicial);
  } else {
    showSection('firmas');
  }
  populateFiremosTable();
});
