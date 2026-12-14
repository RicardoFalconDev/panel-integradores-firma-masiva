# Panel de Gestión FID by Lakaut

Prototipo navegable del panel de gestión de FID (Firma Digital) by Lakaut en HTML + CSS + JS vanilla, sin frameworks.

## 🎯 Características

### Módulos Implementados

1. **Firmas**
   - Tabla con firmas 1 a 1
   - Columnas: Fecha/Hora, Documento, Estado, Certificado, Hash

2. **Firma masiva** (item propio del menú, sección `firma-masiva`)
   - Es un **visualizador**: la firma se hace por API, fuera del panel. No hay acciones de reintento ni de borrado
   - Vista general: tabla de lotes (Nombre del lote, Fecha de creación, Cantidad de documentos, Certificado, Estado, Acciones) con búsqueda, rango de fechas, filtros de Estado y Certificado, columnas configurables y paginación. El estado del lote es "En proceso" (gris, todavía no se puede abrir), "Firmado" (verde) si no hubo errores, "Firmado parcialmente" (amarillo) si se firmó al menos un documento y otros fallaron, y "Error en firmas" (rojo) solo si no se pudo firmar ninguno
   - Vista en detalle (al tocar una fila o el chevron): card del lote con título, estado y botón "Exportar CSV", y debajo seis datos con ícono (fechas de creación y finalización, certificado, cantidad de documentos, firmados y con errores); tabla de documentos con búsqueda, filtro de Estado, engranaje para configurar columnas (mostrar/ocultar y reordenar; hay columnas extra como Lote, Hash, CUIT/CUIL o Dispositivo) y paginación; cada fila tiene "Mostrar detalles"
   - Modales del detalle: "Configurar columnas", "Exportar CSV" (elegís las columnas y descarga el CSV del lote) y "Detalle de firma" (si el documento falló, muestra el código de error y su mensaje)
   - Los filtros de Estado usan un menú desplegable propio (`fmSelectPersonalizado`); tocar la opción elegida otra vez quita el filtro
   - Diseño: Figma, página "Firma masiva" (Section "Firma masiva"). Las tablas, la barra y la paginación de esta sección tienen estilos propios en `firma-masiva.css` para coincidir con el handoff
   - Archivos: `assets/css/firma-masiva.css`, `js/firma-masiva.js`, `js/firma-masiva-iconos.js` (íconos exportados de Figma). Los datos de demo están en `demoData.firmasMasivas` (`js/app.js`); los documentos de cada lote se generan al abrir el detalle

3. **Emisión de Certificados**
   - Tabla con persona, resultado (éxito/fallo), ID del certificado
   - Motivo de fallo y tags de alerta
   - Estados con badges de color

4. **Administración de Usuarios**
   - Tabla: Nombre, Apellido, Email, Método de Autenticación, Rol
   - Modal para invitar usuarios (rol: Admin o Colaborador)
   - Menú de acciones (⋯) por usuario

5. **Seguridad y Actividad**
   - Logs de inicio de sesión
   - Columnas: Usuario, Fecha/Hora, IP, Origen, Dispositivo

6. **Mi Perfil**
   - Tarjeta de perfil con avatar
   - Información básica (CUIL, email, método de autenticación)
   - Lista de permisos asignados

7. **Personalización** (sección `branding` en el código)
   - Personalización del SDK (el header de la vista previa no lleva logo, solo el botón de cerrar): color principal, tipografía y redondeado de botones (la personalización del logo SVG está oculta por ahora: se reactiva con `LOGO_ENABLED` en `js/branding.js`)
   - Vista previa en vivo con 7 pantallas (Inicio, Código, Correo, Validando, Firmando, Éxito, Error) en móvil (360×720) y escritorio (600×720). El SDK se dibuja a tamaño real y se escala con `transform` para caber en la columna, así conserva siempre su proporción
   - Ilustraciones del SDK (onboarding, SMS, correo) como vectores inline (sprite SVG en `index.html`) pintados por CSS con la escala accent: color pleno `--accent-9` y variante suave `--accent-8`
   - La animación de validación facial (Lottie) también se pinta por CSS: sus azules se clasifican con las clases `lt-primary` (100%) y `lt-primary-50` (50%); los tonos de marca son siempre el color principal con un porcentaje de opacidad, sin colores nuevos
   - Colores semánticos (éxito verde, error rojo) y links no cambian con la marca; animaciones (Lottie) e imagen de error en `assets/sdk/`
   - Validación de contraste WCAG 2.0 AA (mínimo 4.5:1) antes de guardar
   - Archivos: `assets/css/branding.css`, `js/branding.js` (guarda en `localStorage`)

### Componentes Transversales

- **Filtros**: Panel de filtros por columna (expandible)
- **Columnas Configurables**: Modal para mostrar/ocultar columnas
- **Paginación**: Navegación por páginas
- **Badges de Estado**: Colores para éxito (verde), error (rojo), advertencia (amarillo), info (azul)
- **Sidebar de Navegación**: Acceso a todas las secciones
- **Modales**: Invitar usuario, configurar columnas, acciones de usuario

## 🎨 Diseño

### Stack de Tecnologías

- **HTML5**: Semántico, accesible
- **CSS3 vanilla**: Sin preprocesadores
- **JavaScript vanilla**: Sin frameworks ni librerías
- **Iconos**: Material Symbols Outlined (Google Fonts)
- **Tipografía**: Inter + Open Sans (Google Fonts)

### Sistema de Diseño

Reutiliza tokens y componentes CSS del proyecto "Flujo Jurídica Renovado":

```
Color primario: #2A39D0 (--blue)
Texto oscuro: #0b0c0e
Texto principal: #3b3a45
Texto secundario: #6c757d
Fondos: #fcfcfd (página), #f0f2f4 (sidebar)
```

### Archivos CSS

- `tokens.css`: Variables de color y espaciado
- `base.css`: Reset global, tipografía
- `buttons.css`: Variantes de botones (primary, outline, ghost, etc.)
- `inputs.css`: Inputs, selects, form groups
- `header.css`: Estilos del header
- `panel.css`: Estilos específicos del panel (tablas, sidebar, etc.)
- `firma-masiva.css`: Look del handoff compartido (clase `.hf`: encabezado, tarjeta, barra de herramientas, tabla de 62 px, paginación y modales `.fm-modal`). Lo usan Firmas, Firma masiva, Certificados, Equipo y Actividad.
- `configuraciones.css`: Pantalla de Configuraciones (integración técnica con Lakaut).

### Pantallas alineadas con el handoff de Figma (Portal Integradores)

- **Firmas**: Exportar CSV en el encabezado, columnas Custom ID / documento / fecha / nombre / CUIL-CUIT / certificado / estado, scroll horizontal propio.
- **Certificados**: Custom ID, nombre, CUIL/CUIT, emisión, vencimiento, tipo y estado (Activo, Por vencer, Vencido, Revocado); "Mostrar detalles" abre el modal de detalle.
- **Equipo**: estado Activo / Pendiente / Por firmar, menú ⋮ con Cambiar rol y Eliminar usuario, aviso de éxito al invitar o cambiar el rol.
- **Actividad**: usuario, fecha y hora, IP, origen y dispositivo.
- **Configuraciones**: datos de la integración, conexión con Lakaut (dominios y webhook con validación), recorridos, operación de entregas y credenciales técnicas (generar, rotar, revocar).
- El contenido se centra con un ancho máximo de 1440 px en pantallas grandes.

## 📊 Datos de Demostración

### Usuario Principal

- **Nombre**: Isaac Cristian Meneses
- **Email**: isacris23@gmail.com
- **CUIL**: 20-96081435-2
- **Avatar**: https://randomuser.me/api/portraits/men/32.jpg

### Usuarios Adicionales

- María González (Colaborador)
- Carlos López (Colaborador)
- Ana Rodríguez (Administrador)

## 🚀 Cómo Ejecutar

### Servidor Local

El proyecto incluye un servidor HTTP (http-server) configurado en `.claude/launch.json`:

```bash
# Con Claude Code CLI:
claude preview panel-dev

# O manualmente con http-server:
npx http-server . -p 8000

# O con Python:
python3 -m http.server 8000
```

Luego abre: `http://localhost:8000`

### Archivos Principales

```
index.html          # HTML principal
assets/
  css/
    tokens.css      # Variables de diseño
    base.css        # Estilos base
    buttons.css     # Componentes de botón
    inputs.css      # Componentes de formulario
    header.css      # Header y layout
    panel.css       # Estilos del panel
    firma-masiva.css # Firma masiva (general y detalle)
  icons/
    logo-fid.svg    # Logo de FID
js/
  app.js            # Lógica de la aplicación
  firma-masiva.js   # Firma masiva: lista de lotes y detalle
  firma-masiva-iconos.js # Firma masiva: íconos del handoff (SVG)
```

## 🎯 Funcionalidades Implementadas

### Navegación

- [x] Sidebar con las secciones (Firmas, Firma masiva, Certificados, Equipo, Actividad, Configuraciones, Personalización, Ayuda)
- [x] Indicador visual de sección activa

### Tablas

- [x] Datos poblados dinámicamente desde JS
- [x] Headers con identificación de columnas
- [x] Badges de estado con colores
- [x] Botones de acción en filas
- [x] Paginación (anterior/siguiente)

### Filtros

- [x] Panel expandible de filtros
- [x] Inputs de fecha, text, select
- [x] Botón "Clear all" (UI lista, lógica pendiente de refinar)

### Modales

- [x] Modal de "Invitar Usuario" (email + rol)
- [x] Modal de "Configurar Columnas"
- [x] Modal de "Acciones de Usuario" (resetear 2FA, editar login, bloquear)
- [x] Cerrar con X o overlay

### Responsive

- [x] Desktop: Sidebar 240px + contenido full
- [x] Mobile (<768px): Sidebar achicado a 64px (solo iconos)
- [x] Tablas: Scroll horizontal en móvil

## 🔒 No Incluido (Según PRD)

- ❌ KYC / Verificación de identidad
- ❌ Reporting / Gráficos Power BI
- ❌ Equipos personalizados (solo Admin/Colaborador)
- ❌ SSO / Integraciones externas

## 📝 Próximos Pasos (Sugerencias)

1. **Backend**: Conectar a API para datos dinámicos
2. **Filtros**: Implementar lógica de filtrado real
3. **Paginación**: Lógica completa de navegación
4. **Columnas**: Guardar preferencias de usuario
5. **Exportación**: Botones para descargar datos (CSV, PDF)
6. **Búsqueda**: Campo de búsqueda global
7. **Animations**: Transiciones suaves entre secciones
8. **Dark Mode**: Toggle para tema oscuro

## 📦 Estructura del Proyecto

```
Panel integradores/
├── index.html
├── README.md
├── .claude/
│   └── launch.json
├── assets/
│   ├── css/
│   │   ├── tokens.css
│   │   ├── base.css
│   │   ├── buttons.css
│   │   ├── inputs.css
│   │   ├── header.css
│   │   ├── panel.css
│   │   ├── firma-masiva.css
│   │   └── configuraciones.css
│   └── icons/
│       └── logo-fid.svg
└── js/
    ├── app.js
    ├── firma-masiva.js
    ├── firma-masiva-iconos.js
    └── configuraciones.js
```

## 🎪 Notas de Diseño

- El color azul primario (#2A39D0) se usa en:
  - Links activos, botones primarios, badges de rol
- Material Symbols Outlined se usa para:
  - Iconos en navegación, botones, inputs (select)
- Tipografía:
  - Headings: Open Sans (600-700 weight)
  - Body text: Inter (400-500 weight)
- Espaciado:
  - Gaps de 8px, 12px, 16px, 24px (múltiplos de 4)
- Border radius:
  - Buttons: 20px (pill-shaped)
  - Cards/inputs: 8-12px
  - Avatar: 50% (circular)

## ✅ Validación Visual

- [x] Colores FID respetados
- [x] Tipografía correcta
- [x] Padding/margin consistente
- [x] Badges legibles y diferenciados
- [x] Botones con hover states
- [x] Responsive en mobile/tablet/desktop
- [x] Accesibilidad básica (labels, alt text)

---

**Última actualización**: 2026-07-21  
**Creado para**: FID by Lakaut  
**Stack**: HTML5 + CSS3 + JavaScript ES6
