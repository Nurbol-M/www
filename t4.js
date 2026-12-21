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

// 1. filter — только бесплатные ресурсы (поле item.free)
const freeResources = resources.filter((item) => item.free);

// 2. map — список названий всех ресурсов
const resourceTitles = resources.map((item) => item.title);

// 3. find — поиск записи по строковому id с проверкой отсутствующего id
function findResourceById(items, targetId) {
  const found = items.find((item) => item.id === targetId);
  if (!found) {
    return `Ресурс с id="${targetId}" не найден`;
  }
  return found;
}

const existingResource = findResourceById(resources, 'js-arrays');
const missingResource = findResourceById(resources, 'vue-basics');

// 4. reduce — подсчёт количества ресурсов по каждой категории
const categoryCounts = resources.reduce((acc, item) => {
  acc[item.category] = (acc[item.category] || 0) + 1;
  return acc;
}, {});

// Проверка результатов
console.log('1. Бесплатные ресурсы:', freeResources);
console.log('2. Список названий:', resourceTitles);
console.log('3. Поиск существующего id ("js-arrays"):', existingResource);
console.log('4. Поиск отсутствующего id ("vue-basics"):', missingResource);
console.log('5. Количество по категориям:', categoryCounts);
console.log('6. Исходный массив не изменён (длина):', resources.length);