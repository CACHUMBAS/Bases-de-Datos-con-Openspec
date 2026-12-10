// Lógica de la aplicación Comandas Local-First con sincronización HTTP (MockAPI)

const STORAGE_KEY = 'comandas_local_first_v1';
const API_URL = 'https://6b1ace229db001fe3a89ecc9.mockapi.io/comandas';
const ESTADOS_VALIDOS = ['Pendiente', 'En preparación', 'Servida'];

const ESTADOS_CLASS = {
  Pendiente: 'estado-pendiente',
  'En preparación': 'estado-preparacion',
  Servida: 'estado-servida',
};

const state = {
  comandas: [],
  isSyncing: false,
};

/**
 * Genera un identificador temporal único para comandas creadas offline.
 */
function createLocalId() {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Normaliza un registro de comanda recibido desde la API remota o localStorage.
 */
function normalizeComanda(raw, fallbackId) {
  const id =
    raw?.id !== undefined && raw?.id !== null && String(raw.id).trim() !== ''
      ? String(raw.id).trim()
      : String(fallbackId);
  const estado = ESTADOS_VALIDOS.includes(raw?.estado) ? raw.estado : 'Pendiente';
  const sincronizado = Boolean(raw?.sincronizado);

  let pendienteAccion = null;
  if (!sincronizado) {
    if (raw?.pendienteAccion === 'POST' || raw?.pendienteAccion === 'PUT') {
      pendienteAccion = raw.pendienteAccion;
    } else {
      pendienteAccion = id.startsWith('local-') ? 'POST' : 'PUT';
    }
  }

  return {
    id,
    mesa: typeof raw?.mesa === 'string' ? raw.mesa.trim() : '',
    plato: typeof raw?.plato === 'string' ? raw.plato.trim() : '',
    estado,
    sincronizado,
    pendienteAccion,
  };
}

/**
 * Lee las comandas desde localStorage. Devuelve null si nunca se inicializó.
 */
function readStoredComandas() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .map((item, idx) => normalizeComanda(item, `local-migrated-${idx + 1}`))
      .filter((item) => item.mesa && item.plato);
  } catch (error) {
    console.warn('No se pudo leer localStorage; se usará lista vacía.', error);
    return [];
  }
}

/**
 * Persiste de forma síncrona el arreglo completo de comandas en localStorage.
 */
function saveComandas(comandas) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(comandas));
}

/**
 * Muestra un aviso contextual en el banner superior de la aplicación.
 */
function showBanner(message, type = 'info') {
  const banner = document.getElementById('status-banner');
  if (!banner) return;

  banner.textContent = message;
  banner.className = `status-banner is-${type}`;
  banner.hidden = false;
}

/**
 * Oculta el banner superior cuando ya no aplica.
 */
function hideBanner() {
  const banner = document.getElementById('status-banner');
  if (!banner) return;

  banner.hidden = true;
  banner.textContent = '';
}

/**
 * Carga la semilla desde API_URL únicamente en la primera visita.
 */
async function loadInitialComandas() {
  const stored = readStoredComandas();
  if (stored !== null) {
    return stored;
  }

  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error('Formato inválido recibido desde la API');
    }

    const seeded = data
      .map((item, idx) => normalizeComanda(item, idx + 1))
      .filter((item) => item.mesa && item.plato);

    saveComandas(seeded);
    return seeded;
  } catch (error) {
    console.error('Error al cargar los datos iniciales desde API_URL:', error);
    showBanner(
      'No se pudieron cargar los datos iniciales desde el servidor remoto. Puedes seguir creando comandas en modo local y sincronizarlas cuando vuelva la conexión.',
      'error'
    );
    return [];
  }
}

/**
 * Construye de forma segura la tarjeta DOM de una comanda.
 */
function createComandaCard(comanda) {
  const estadoClass = ESTADOS_CLASS[comanda.estado] || 'estado-pendiente';

  const card = document.createElement('article');
  card.className = `comanda-card ${estadoClass}`;
  card.dataset.comandaId = comanda.id;

  const info = document.createElement('div');
  info.className = 'comanda-info';

  const topRow = document.createElement('div');
  topRow.className = 'comanda-top';

  const mesaSpan = document.createElement('span');
  mesaSpan.className = 'comanda-mesa';
  mesaSpan.textContent = comanda.mesa;

  const estadoBadge = document.createElement('span');
  estadoBadge.className = `badge-estado ${estadoClass}`;
  estadoBadge.textContent = comanda.estado;

  topRow.append(mesaSpan, estadoBadge);

  if (!comanda.sincronizado) {
    const syncBadge = document.createElement('span');
    syncBadge.className = 'badge-sync-pending';
    syncBadge.textContent = 'Pendiente de sincronizar';
    topRow.append(syncBadge);
  }

  const platoHeading = document.createElement('h3');
  platoHeading.className = 'comanda-plato';
  platoHeading.textContent = comanda.plato;

  info.append(topRow, platoHeading);

  const controls = document.createElement('div');
  controls.className = 'comanda-controls';

  const selectId = `estado-${comanda.id}`;
  const label = document.createElement('label');
  label.htmlFor = selectId;
  label.textContent = 'Estado:';

  const select = document.createElement('select');
  select.id = selectId;
  select.className = 'estado-select';
  select.dataset.comandaId = comanda.id;

  ESTADOS_VALIDOS.forEach((estadoOption) => {
    const option = document.createElement('option');
    option.value = estadoOption;
    option.textContent = estadoOption;
    option.selected = estadoOption === comanda.estado;
    select.append(option);
  });

  controls.append(label, select);
  card.append(info, controls);
  return card;
}

/**
 * Renderiza el listado completo de comandas, contadores y resumen de sincronización.
 */
function renderComandas() {
  const listEl = document.getElementById('comandas-list');
  const emptyEl = document.getElementById('empty-state');
  const totalEl = document.getElementById('total-count');
  const syncSummaryEl = document.getElementById('sync-summary');

  const total = state.comandas.length;
  const pendingCount = state.comandas.filter((item) => !item.sincronizado).length;

  if (totalEl) {
    totalEl.textContent = total === 1 ? '1 comanda' : `${total} comandas`;
  }

  if (syncSummaryEl) {
    syncSummaryEl.textContent =
      pendingCount === 1
        ? '1 pendiente de sincronizar'
        : `${pendingCount} pendientes de sincronizar`;
    syncSummaryEl.classList.toggle('has-pending', pendingCount > 0);
  }

  if (emptyEl) {
    emptyEl.hidden = total > 0;
  }

  if (!listEl) return;

  const fragment = document.createDocumentFragment();
  state.comandas.forEach((comanda) => {
    fragment.append(createComandaCard(comanda));
  });
  listEl.replaceChildren(fragment);
}

/**
 * Muestra u oculta el mensaje de error de validación del formulario.
 */
function setFormError(message) {
  const errorEl = document.getElementById('form-error');
  if (!errorEl) return;

  if (!message) {
    errorEl.hidden = true;
    errorEl.textContent = '';
    return;
  }
  errorEl.textContent = message;
  errorEl.hidden = false;
}

/**
 * Maneja el alta de una nueva comanda desde el formulario.
 */
function handleFormSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const mesaInput = document.getElementById('mesa-input');
  const platoInput = document.getElementById('plato-input');

  const mesa = mesaInput ? mesaInput.value.trim() : '';
  const plato = platoInput ? platoInput.value.trim() : '';

  if (!mesa || !plato) {
    setFormError('Por favor, completa los campos Mesa y Plato antes de añadir la comanda.');
    if (!mesa && mesaInput) {
      mesaInput.focus();
    } else if (!plato && platoInput) {
      platoInput.focus();
    }
    return;
  }

  setFormError('');
  hideBanner();

  const nuevaComanda = {
    id: createLocalId(),
    mesa,
    plato,
    estado: 'Pendiente',
    sincronizado: false,
    pendienteAccion: 'POST',
  };

  state.comandas.push(nuevaComanda);
  saveComandas(state.comandas);
  renderComandas();

  form.reset();
  if (mesaInput) {
    mesaInput.focus();
  }
}

/**
 * Maneja cambios libres de estado en cualquier comanda del listado.
 */
function handleEstadoChange(event) {
  const select = event.target.closest('.estado-select');
  if (!select) return;

  const comandaId = select.dataset.comandaId;
  const nuevoEstado = select.value;
  if (!ESTADOS_VALIDOS.includes(nuevoEstado)) return;

  const target = state.comandas.find((item) => item.id === comandaId);
  if (!target || target.estado === nuevoEstado) return;

  target.estado = nuevoEstado;
  target.sincronizado = false;
  target.pendienteAccion = target.pendienteAccion === 'POST' ? 'POST' : 'PUT';

  hideBanner();
  saveComandas(state.comandas);
  renderComandas();
}

/**
 * Envía una comanda pendiente al servidor remoto usando POST o PUT.
 */
async function syncSingleComanda(comanda) {
  const isPost = comanda.pendienteAccion === 'POST' || comanda.id.startsWith('local-');
  const url = isPost ? API_URL : `${API_URL}/${encodeURIComponent(comanda.id)}`;
  const method = isPost ? 'POST' : 'PUT';

  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mesa: comanda.mesa,
      plato: comanda.plato,
      estado: comanda.estado,
      sincronizado: true,
    }),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const saved = await response.json();
  const remoteId =
    saved?.id !== undefined && saved?.id !== null && String(saved.id).trim() !== ''
      ? String(saved.id).trim()
      : comanda.id;

  return {
    ...comanda,
    id: remoteId,
    sincronizado: true,
    pendienteAccion: null,
  };
}

/**
 * Sincroniza con API_URL las comandas pendientes y maneja errores de red.
 */
async function handleSincronizar() {
  if (state.isSyncing) return;

  const pendingCount = state.comandas.filter((item) => !item.sincronizado).length;
  if (pendingCount === 0) {
    showBanner('Todas las comandas ya están sincronizadas.', 'info');
    return;
  }

  const syncBtn = document.getElementById('sync-btn');
  state.isSyncing = true;
  if (syncBtn) {
    syncBtn.disabled = true;
    syncBtn.textContent = 'Sincronizando...';
  }

  let syncedCount = 0;
  let failedCount = 0;

  try {
    for (let i = 0; i < state.comandas.length; i += 1) {
      const current = state.comandas[i];
      if (current.sincronizado) continue;

      try {
        const updated = await syncSingleComanda(current);
        state.comandas[i] = updated;
        saveComandas(state.comandas);
        renderComandas();
        syncedCount += 1;
      } catch (error) {
        console.error(`Error sincronizando la comanda ${current.id}:`, error);
        failedCount += 1;
      }
    }
  } finally {
    state.isSyncing = false;
    if (syncBtn) {
      syncBtn.disabled = false;
      syncBtn.textContent = 'Sincronizar';
    }
  }

  if (failedCount === 0) {
    showBanner(
      `Sincronización completada: ${syncedCount} ${syncedCount === 1 ? 'comanda sincronizada' : 'comandas sincronizadas'} con el servidor.`,
      'success'
    );
  } else if (syncedCount > 0) {
    showBanner(
      `Sincronización parcial: ${syncedCount} sincronizada(s) y ${failedCount} pendiente(s) por fallo de red o servidor. Tus cambios locales siguen guardados.`,
      'error'
    );
  } else {
    showBanner(
      'No se pudo conectar con el servidor para sincronizar. Tus cambios locales permanecen guardados como pendientes.',
      'error'
    );
  }
}

/**
 * Inicializa eventos e hidrata el estado inicial al cargar el DOM.
 */
async function initApp() {
  const form = document.getElementById('comanda-form');
  const listEl = document.getElementById('comandas-list');
  const syncBtn = document.getElementById('sync-btn');
  const mesaInput = document.getElementById('mesa-input');
  const platoInput = document.getElementById('plato-input');

  if (form) {
    form.addEventListener('submit', handleFormSubmit);
  }
  if (mesaInput) {
    mesaInput.addEventListener('input', () => setFormError(''));
  }
  if (platoInput) {
    platoInput.addEventListener('input', () => setFormError(''));
  }
  if (listEl) {
    listEl.addEventListener('change', handleEstadoChange);
  }
  if (syncBtn) {
    syncBtn.addEventListener('click', handleSincronizar);
  }

  state.comandas = await loadInitialComandas();
  renderComandas();
}

document.addEventListener('DOMContentLoaded', initApp);
