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
    url: 'https://example.com/html',
    free: true,
    duration: 30,
  },
  {
    id: 'semantic-html',
    title: 'Семантика и формы',
    category: 'HTML',
    url: 'https://example.com/forms',
    free: true,
    duration: 45,
  },
  {
    id: 'css-grid',
    title: 'CSS Grid и адаптивность',
    category: 'CSS',
    url: 'https://example.com/grid',
    free: false,
    duration: 50,
  },
  {
    id: 'js-arrays',
    title: 'Массивы JavaScript',
    category: 'JavaScript',
    url: 'https://example.com/arrays',
    free: true,
    duration: 40,
  },
  {
    id: 'js-async',
    title: 'Асинхронный JavaScript',
    category: 'JavaScript',
    url: 'https://example.com/async',
    free: false,
    duration: 60,
  },
  {
    id: 'react-ui',
    title: 'React-компоненты',
    category: 'React',
    url: 'https://example.com/react',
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
    Number.isFinite(item.duration) &&
    item.duration >= 0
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
  if (normalized === '') {
    return items;
  }
  return items.filter((item) => normalizeQuery(item.title).includes(normalized));
}

function filterByCategory(items, category) {
  if (category === ALL_CATEGORIES) {
    return items;
  }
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
  const searched = searchResources(items, currentFilters.query);
  const categorized = filterByCategory(searched, currentFilters.category);
  return sortResources(categorized, currentFilters.sort);
}

function formatResourceCaption(item) {
  const accessLabel = item.free ? 'Бесплатно' : 'Платно';
  return `${item.title} — ${item.category} · ${item.duration} мин · ${accessLabel}`;
}

function isDuplicateResource(items, title, url) {
  const normTitle = normalizeQuery(title);
  const normUrl = url.trim().toLowerCase();
  return items.some(
    (item) =>
      normalizeQuery(item.title) === normTitle &&
      item.url.trim().toLowerCase() === normUrl
  );
}

const formEl = document.querySelector('#resource-form');
const titleInput = document.querySelector('#title-input');
const categoryInput = document.querySelector('#category-input');
const urlInput = document.querySelector('#url-input');
const durationInput = document.querySelector('#duration-input');
const freeInput = document.querySelector('#free-input');
const errorEl = document.querySelector('#form-error');
const resetAppBtn = document.querySelector('#reset-app-btn');

const searchInput = document.querySelector('#search-input');
const categorySelect = document.querySelector('#category-filter');
const sortSelect = document.querySelector('#sort-select');
const resetFiltersBtn = document.querySelector('#reset-filters-btn');

const counterEl = document.querySelector('#visible-counter');
const listEl = document.querySelector('#resource-list');

let resources = loadResources();
let filters = loadFilters();

function syncControls() {
  const categories = [...new Set(resources.map((item) => item.category))].sort((a, b) =>
    a.localeCompare(b, 'ru')
  );

  if (filters.category !== ALL_CATEGORIES && !categories.includes(filters.category)) {
    filters = { ...filters, category: ALL_CATEGORIES };
    saveFilters(filters);
  }

  const allOption = document.createElement('option');
  allOption.value = ALL_CATEGORIES;
  allOption.textContent = 'Все категории';

  const options = categories.map((category) => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    return option;
  });

  categorySelect.replaceChildren(allOption, ...options);
  categorySelect.value = filters.category;
  searchInput.value = filters.query;
  sortSelect.value = filters.sort;
}

function render() {
  syncControls();

  const visible = getVisibleResources(resources, filters);
  counterEl.textContent = `Показано: ${visible.length} из ${resources.length}`;

  if (visible.length === 0) {
    const empty = document.createElement('p');
    empty.textContent =
      resources.length === 0
        ? 'Каталог пуст. Добавьте первый учебный ресурс.'
        : 'По текущим фильтрам ничего не найдено. Измените запрос или сбросьте фильтры.';
    listEl.replaceChildren(empty);
    return;
  }

  const fragment = document.createDocumentFragment();

  for (const item of visible) {
    const li = document.createElement('li');
    li.dataset.id = item.id;

    const link = document.createElement('a');
    link.href = item.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = formatResourceCaption(item);

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.dataset.action = 'delete';
    deleteBtn.textContent = 'Удалить';

    li.append(link, ' ', deleteBtn);
    fragment.append(li);
  }

  listEl.replaceChildren(fragment);
}

formEl.addEventListener('submit', (event) => {
  event.preventDefault();
  errorEl.textContent = '';

  const title = titleInput.value.trim();
  const category = categoryInput.value.trim();
  const url = urlInput.value.trim();
  const duration = Number(durationInput.value);
  const free = freeInput.checked;

  if (
    !title ||
    !category ||
    !isSafeUrl(url) ||
    !Number.isFinite(duration) ||
    duration <= 0
  ) {
    errorEl.textContent =
      'Укажите название, категорию, корректный URL (http/https) и длительность больше 0.';
    return;
  }

  if (isDuplicateResource(resources, title, url)) {
    errorEl.textContent = 'Такой ресурс с этим названием и URL уже есть в каталоге.';
    return;
  }

  const newResource = {
    id: createResourceId(),
    title,
    category,
    url,
    free,
    duration,
  };

  resources = [...resources, newResource];
  saveResources(resources);
  formEl.reset();
  freeInput.checked = true;
  render();
});

searchInput.addEventListener('input', () => {
  filters = { ...filters, query: searchInput.value };
  saveFilters(filters);
  render();
});

categorySelect.addEventListener('change', () => {
  filters = { ...filters, category: categorySelect.value };
