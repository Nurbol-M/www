/* =========================================================
 * 1. СЛОЙ ДАННЫХ И ХРАНИЛИЩА (без обращения к DOM)
 * ========================================================= */
const RESOURCES_KEY = 'study_catalog_resources_v1';
const FILTERS_KEY = 'study_catalog_filters_v1';
const ALL_CATEGORIES = 'ALL';

const DEFAULT_FILTERS = {
  query: '',
  category: ALL_CATEGORIES,
  sort: 'title-asc',
};

const DEFAULT_RESOURCES = [
  {
    id: 'html-basics',
    title: 'Структура HTML-документа',
    category: 'HTML',
    url: 'https://example.com',
    free: true,
    duration: 30,
  },
  {
    id: 'semantic-html',
    title: 'Семантика и формы',
    category: 'HTML',
    url: 'https://example.com',
    free: true,
    duration: 45,
  },
  {
    id: 'css-grid',
    title: 'CSS Grid и адаптивность',
    category: 'CSS',
    url: 'https://example.com',
    free: false,
    duration: 50,
  },
  {
    id: 'js-arrays',
    title: 'Массивы JavaScript',
    category: 'JavaScript',
    url: 'https://example.com',
    free: true,
    duration: 40,
  },
  {
    id: 'js-async',
    title: 'Асинхронный JavaScript',
    category: 'JavaScript',
    url: 'https://example.com',
    free: false,
    duration: 60,
  },
  {
    id: 'react-ui',
    title: 'React-компоненты',
    category: 'React',
    url: 'https://example.com',
    free: true,
    duration: 55,
  },
];

function createResourceId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `res-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

function normalizeQuery(value) {
  return String(value ?? '').trim().toLowerCase();
}

function isSafeUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function normalizeUrl(value) {
  const parsed = new URL(value.trim());
  const cleanPath =
    parsed.pathname.length > 1 ? parsed.pathname.replace(/\/+$/, '') : parsed.pathname;
  return `${parsed.protocol}//${parsed.host.toLowerCase()}${cleanPath}${parsed.search}`;
}

function isValidResource(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    item.id.trim().length > 0 &&
    typeof item.title === 'string' &&
    item.title.trim().length > 0 &&
    typeof item.category === 'string' &&
    item.category.trim().length > 0 &&
    typeof item.url === 'string' &&
    isSafeUrl(item.url) &&
    typeof item.free === 'boolean' &&
    typeof item.duration === 'number' &&
    Number.isInteger(item.duration) &&
    item.duration > 0
  );
}

function loadResources(fallback = DEFAULT_RESOURCES) {
  try {
    const raw = localStorage.getItem(RESOURCES_KEY);
    if (raw === null || raw.trim() === '') {
      return structuredClone(fallback);
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      console.warn('В localStorage ожидался массив ресурсов; загружен исходный список.');
      return structuredClone(fallback);
    }

    return parsed.filter(isValidResource);
  } catch (error) {
    console.warn('Повреждённый JSON в localStorage; загружен исходный список:', error);
    return structuredClone(fallback);
  }
}

function saveResources(items) {
  try {
    localStorage.setItem(RESOURCES_KEY, JSON.stringify(items));
    return true;
  } catch (error) {
    console.warn('Не удалось сохранить ресурсы:', error);
    return false;
  }
}

function loadFilters() {
  try {
    const raw = sessionStorage.getItem(FILTERS_KEY);
    if (raw === null || raw.trim() === '') {
      return { ...DEFAULT_FILTERS };
    }

    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object') {
      return { ...DEFAULT_FILTERS };
    }

    const allowedSorts = ['title-asc', 'title-desc', 'duration-asc'];
    return {
      query: typeof parsed.query === 'string' ? parsed.query : '',
      category:
        typeof parsed.category === 'string' && parsed.category.trim() !== ''
          ? parsed.category
          : ALL_CATEGORIES,
      sort: allowedSorts.includes(parsed.sort) ? parsed.sort : 'title-asc',
    };
  } catch (error) {
    console.warn('Не удалось прочитать фильтры из sessionStorage:', error);
    return { ...DEFAULT_FILTERS };
  }
}

function saveFilters(nextFilters) {
  try {
    sessionStorage.setItem(FILTERS_KEY, JSON.stringify(nextFilters));
    return true;
  } catch (error) {
    console.warn('Не удалось сохранить фильтры в sessionStorage:', error);
    return false;
  }
}

function clearAppStorage() {
  try {
    localStorage.removeItem(RESOURCES_KEY);
    sessionStorage.removeItem(FILTERS_KEY);
    return true;
  } catch (error) {
    console.warn('Не удалось очистить ключи приложения:', error);
    return false;
  }
}

function searchResources(items, query) {
  const normalized = normalizeQuery(query);
  if (normalized === '') return items;
  return items.filter((item) => normalizeQuery(item.title).includes(normalized));
}

function filterByCategory(items, category) {
  if (category === ALL_CATEGORIES) return items;
  return items.filter((item) => item.category === category);
}

function sortResources(items, sortMode) {
  const copy = [...items];
  if (sortMode === 'title-desc') {
    return copy.sort((a, b) => b.title.localeCompare(a.title, 'ru'));
  }
  if (sortMode === 'duration-asc') {
    return copy.sort((a, b) => a.duration - b.duration);
  }
  return copy.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
}

function getVisibleResources(items, currentFilters) {
  return sortResources(
    filterByCategory(searchResources(items, currentFilters.query), currentFilters.category),
    currentFilters.sort
  );
}

function isDuplicateResource(items, title, url, excludeId = null) {
  const normTitle = normalizeQuery(title);
  const normUrl = normalizeUrl(url);
  return items.some(
    (item) =>
      item.id !== excludeId &&
      normalizeQuery(item.title) === normTitle &&
      normalizeUrl(item.url) === normUrl
  );
}

function validateResourceInput(raw) {
  const title = raw.title.trim();
  const category = raw.category.trim();
  const url = raw.url.trim();
  const durationText = raw.duration.trim();
  const duration = Number(durationText);

  if (!title || !category || !isSafeUrl(url)) {
    return {
      ok: false,
      error: 'Укажите название, категорию и корректный URL (http/https).',
    };
  }

  if (durationText === '' || !Number.isInteger(duration) || duration <= 0) {
    return {
      ok: false,
      error: 'Длительность должна быть целым числом минут больше 0.',
    };
  }

  return {
    ok: true,
    value: {
      title,
      category,
      url,
      duration,
      free: Boolean(raw.free),
    },
  };
}

function upsertResource(items, data, editingId) {
  if (editingId !== null) {
    return items.map((item) => (item.id === editingId ? { ...item, ...data } : item));
  }
  return [...items, { id: createResourceId(), ...data }];
}

function removeResourceById(items, targetId) {
  return items.filter((item) => item.id !== targetId);
}

/* =========================================================
 * 2. СЛОЙ ОТОБРАЖЕНИЯ (DOM и форматирование)
 * ========================================================= */
const elements = {
  form: document.querySelector('#resource-form'),
  titleInput: document.querySelector('#title-input'),
  categoryInput: document.querySelector('#category-input'),
  urlInput: document.querySelector('#url-input'),
  durationInput: document.querySelector('#duration-input'),
  freeInput: document.querySelector('#free-input'),
  submitBtn: document.querySelector('#submit-btn'),
  cancelEditBtn: document.querySelector('#cancel-edit-btn'),
  error: document.querySelector('#form-error'),
  resetAppBtn: document.querySelector('#reset-app-btn'),
  searchInput: document.querySelector('#search-input'),
  categorySelect: document.querySelector('#category-filter'),
  sortSelect: document.querySelector('#sort-select'),
  resetFiltersBtn: document.querySelector('#reset-filters-btn'),
  counter: document.querySelector('#visible-counter'),
  list: document.querySelector('#resource-list'),
};

function formatResourceCaption(item) {
  const accessLabel = item.free ? 'Бесплатно' : 'Платно';
  return `${item.title} — ${item.category} · ${item.duration} мин · ${accessLabel}`;
}

function fillFormForEdit(item) {
  elements.titleInput.value = item.title;
  elements.categoryInput.value = item.category;
  elements.urlInput.value = item.url;
  elements.durationInput.value = String(item.duration);
  elements.freeInput.checked = item.free;
  elements.submitBtn.textContent = 'Сохранить изменения';
  elements.cancelEditBtn.hidden = false;
  elements.error.textContent = '';
  elements.titleInput.focus();
}

function resetFormUI() {
  elements.form.reset();
  elements.freeInput.checked = true;
  elements.submitBtn.textContent = 'Добавить ресурс';
  elements.cancelEditBtn.hidden = true;
}

function renderFilterControls(items, currentFilters) {
  const categories = [...new Set(items.map((item) => item.category))].sort((a, b) =>
    a.localeCompare(b, 'ru')
  );

  const allOption = document.createElement('option');
  allOption.value = ALL_CATEGORIES;
  allOption.textContent = 'Все категории';

  const options = categories.map((category) => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    return option;
  });

  elements.categorySelect.replaceChildren(allOption, ...options);
  elements.categorySelect.value = currentFilters.category;
  elements.searchInput.value = currentFilters.query;
  elements.sortSelect.value = currentFilters.sort;
}

function renderCatalog(items, currentFilters) {
  renderFilterControls(items, currentFilters);

  const visible = getVisibleResources(items, currentFilters);
