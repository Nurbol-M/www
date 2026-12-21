const resources = [
  {
    id: 'html-basics',
    title: 'Структура HTML-документа',
    category: 'HTML',
    url: 'https://example.com',
    free: true,
    duration: 30
  },
  {
    id: 'semantic-html',
    title: 'Семантика и формы',
    category: 'HTML',
    url: 'https://example.com',
    free: true,
    duration: 45
  },
  {
    id: 'css-grid',
    title: 'CSS Grid и адаптивность',
    category: 'CSS',
    url: 'https://example.com',
    free: false,
    duration: 50
  },
  {
    id: 'js-arrays',
    title: 'Массивы JavaScript',
    category: 'JavaScript',
    url: 'https://example.com',
    free: true,
    duration: 40
  },
  {
    id: 'js-async',
    title: 'Асинхронный JavaScript',
    category: 'JavaScript',
    url: 'https://example.com',
    free: false,
    duration: 60
  },
  {
    id: 'react-ui',
    title: 'React-компоненты',
    category: 'React',
    url: 'https://example.com',
    free: true,
    duration: 55
  }
];

function normalizeQuery(query) {
  if (typeof query !== 'string') {
    return '';
  }
  return query.trim().toLowerCase();
}

function searchResources(items, query) {
  const normalized = normalizeQuery(query);

  if (normalized === '') {
    return items.slice();
  }

  return items.filter((item) => {
    const titleMatch = normalizeQuery(item.title).includes(normalized);
    const categoryMatch = normalizeQuery(item.category).includes(normalized);
    return titleMatch || categoryMatch;
  });
}

// Самопроверка по условиям задачи
console.log('1. Запрос " react ":', searchResources(resources, ' react '));
console.log('2. Запрос "CSS":', searchResources(resources, 'CSS'));
console.log('3. Несуществующий запрос "python":', searchResources(resources, 'python'));
console.log('4. Пустой запрос "   ":', searchResources(resources, '   ').length);
console.log('5. Исходные названия не изменились:', resources.map((item) => item.title));