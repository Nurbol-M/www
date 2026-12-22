const resources = Array.of(
  {
    id: 'html-basics',
    title: 'Структура HTML-документа',
    category: 'HTML',
    url: 'https://example.com/html',
    free: true,
    duration: 30
  },
  {
    id: 'semantic-html',
    title: 'Семантика и формы',
    category: 'HTML',
    url: 'https://example.com/forms',
    free: true,
    duration: 45
  },
  {
    id: 'css-grid',
    title: 'CSS Grid и адаптивность',
    category: 'CSS',
    url: 'https://example.com/grid',
    free: false,
    duration: 50
  },
  {
    id: 'js-arrays',
    title: 'Массивы JavaScript',
    category: 'JavaScript',
    url: 'https://example.com/arrays',
    free: true,
    duration: 40
  },
  {
    id: 'js-async',
    title: 'Асинхронный JavaScript',
    category: 'JavaScript',
    url: 'https://example.com/async',
    free: false,
    duration: 60
  },
  {
    id: 'react-ui',
    title: 'React-компоненты',
    category: 'React',
    url: 'https://example.com/react',
    free: true,
    duration: 55
  }
);

function normalizeQuery(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().toLowerCase();
}

function searchResources(items, query) {
  const normalized = normalizeQuery(query);

  if (normalized === '') {
    return items.slice();
  }

  return items.filter((item) => {
    const inTitle = normalizeQuery(item.title).includes(normalized);
    const inCategory = normalizeQuery(item.category).includes(normalized);
    return inTitle || inCategory;
  });
}

function filterByCategory(items, category) {
  const normalizedCategory = normalizeQuery(category);

  if (normalizedCategory === '') {
    return items.slice();
  }

  return items.filter(
    (item) => normalizeQuery(item.category) === normalizedCategory
  );
}

function sortByTitle(items) {
  return items.slice().sort((a, b) => a.title.localeCompare(b.title, 'ru'));
}

function formatResourceLabel(resource) {
  const access = resource.free ? 'бесплатно' : 'платно';
  return `${resource.title} (${resource.category}, ${resource.duration} мин, ${access})`;
}

function getFormattedResources(items, options = {}) {
  const { query = '', category = '' } = options;
  const searched = searchResources(items, query);
  const filtered = filterByCategory(searched, category);
  const sorted = sortByTitle(filtered);
  return sorted.map(formatResourceLabel);
}

// Самопроверка
console.log('1. Категория HTML, без поиска:', getFormattedResources(resources, { category: 'HTML' }));
console.log('2. Категория JavaScript + поиск " массив ":', getFormattedResources(resources, { query: ' массив ', category: 'JavaScript' }));
console.log('3. Все ресурсы по алфавиту:', getFormattedResources(resources));
console.log('4. Несуществующая комбинация:', getFormattedResources(resources, { query: 'react', category: 'CSS' }));
console.log('5. Исходный порядок не изменён (первый id):', resources.at(0).id);
console.log('6. Исходный порядок (все id):', resources.map((item) => item.id).join(', '));
