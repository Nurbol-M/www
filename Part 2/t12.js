const RESOURCES_KEY = 'study_catalog_resources_v1';
const CATEGORY_FILTER_KEY = 'study_catalog_selected_category_v1';
const ALL_CATEGORIES = 'ALL';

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
];

function isValidResource(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    item.id.trim().length > 0 &&
    typeof item.title === 'string' &&
    item.title.trim().length > 0 &&
    typeof item.category === 'string' &&
    typeof item.url === 'string'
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
      console.warn('В localStorage ожидался массив записей; использованы начальные данные.');
      return structuredClone(fallback);
    }

    return parsed.filter(isValidResource);
  } catch (error) {
    console.warn('Не удалось прочитать localStorage, интерфейс продолжит работу:', error);
    return structuredClone(fallback);
  }
}

function saveResources(items) {
  try {
    localStorage.setItem(RESOURCES_KEY, JSON.stringify(items));
    return true;
  } catch (error) {
    console.warn('Не удалось сохранить записи в localStorage:', error);
    return false;
  }
}

function loadSelectedCategory() {
  try {
    const saved = sessionStorage.getItem(CATEGORY_FILTER_KEY);
    if (saved === null || saved.trim() === '') {
      return ALL_CATEGORIES;
    }
    return saved;
  } catch (error) {
    console.warn('Не удалось прочитать sessionStorage:', error);
    return ALL_CATEGORIES;
  }
}

function saveSelectedCategory(category) {
  try {
    sessionStorage.setItem(CATEGORY_FILTER_KEY, category);
    return true;
  } catch (error) {
    console.warn('Не удалось сохранить категорию в sessionStorage:', error);
    return false;
  }
}

function clearAppStorage() {
  try {
    localStorage.removeItem(RESOURCES_KEY);
    sessionStorage.removeItem(CATEGORY_FILTER_KEY);
    return true;
  } catch (error) {
    console.warn('Не удалось очистить ключи приложения:', error);
    return false;
  }
}

function isSafeUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const formEl = document.querySelector('#resource-form');
const titleInput = document.querySelector('#title-input');
const categoryInput = document.querySelector('#category-input');
const urlInput = document.querySelector('#url-input');
const filterSelect = document.querySelector('#category-filter');
const errorEl = document.querySelector('#form-error');
const listEl = document.querySelector('#resource-list');
const resetBtn = document.querySelector('#reset-storage-btn');

let resources = loadResources();
let selectedCategory = loadSelectedCategory();

function syncCategoryOptions(items) {
  const categories = [...new Set(items.map((item) => item.category))];

  if (selectedCategory !== ALL_CATEGORIES && !categories.includes(selectedCategory)) {
    selectedCategory = ALL_CATEGORIES;
    saveSelectedCategory(selectedCategory);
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

  filterSelect.replaceChildren(allOption, ...options);
  filterSelect.value = selectedCategory;
}

function renderList(items) {
  const visibleItems =
    selectedCategory === ALL_CATEGORIES
      ? items
      : items.filter((item) => item.category === selectedCategory);

  if (visibleItems.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'Записей в этой категории пока нет.';
    listEl.replaceChildren(empty);
    return;
  }

  const fragment = document.createDocumentFragment();

  for (const item of visibleItems) {
    const li = document.createElement('li');
    li.dataset.id = item.id;

    const text = document.createElement('span');
    text.textContent = `${item.title} (${item.category}) `;

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.dataset.action = 'delete';
    deleteBtn.textContent = 'Удалить';

    li.append(text, deleteBtn);
    fragment.append(li);
  }

  listEl.replaceChildren(fragment);
}

filterSelect.addEventListener('change', () => {
  selectedCategory = filterSelect.value;
  saveSelectedCategory(selectedCategory);
  renderList(resources);
});

formEl.addEventListener('submit', (event) => {
  event.preventDefault();
  errorEl.textContent = '';

  const title = titleInput.value.trim();
  const category = categoryInput.value.trim();
  const url = urlInput.value.trim();

  if (!title || !category || !isSafeUrl(url)) {
    errorEl.textContent = 'Заполните название, категорию и корректный URL (http/https).';
    return;
  }

  const newItem = {
    id: `res-${Date.now()}`,
    title,
    category,
    url,
    free: true,
    duration: 0,
  };

  resources = [...resources, newItem];
  saveResources(resources);
  syncCategoryOptions(resources);
  renderList(resources);
  formEl.reset();
});

listEl.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action="delete"]');
  if (!button) return;

  const li = button.closest('li[data-id]');
  if (!li) return;

  resources = resources.filter((item) => item.id !== li.dataset.id);
  saveResources(resources);
  syncCategoryOptions(resources);
  renderList(resources);
});

resetBtn.addEventListener('click', () => {
  clearAppStorage();
  errorEl.textContent = '';
  resources = loadResources();
  selectedCategory = loadSelectedCategory();
  syncCategoryOptions(resources);
  renderList(resources);
});

syncCategoryOptions(resources);
renderList(resources);
