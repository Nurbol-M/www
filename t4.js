const resources = Array.of(
  { id: 1, title: 'MDN Web Docs', category: 'Документация', isFree: true },
  { id: 2, title: 'Frontend Masters', category: 'Курсы', isFree: false },
  { id: 3, title: 'JavaScript.info', category: 'Учебник', isFree: true },
  { id: 4, title: 'CSS-Tricks', category: 'Документация', isFree: true },
  { id: 5, title: 'Hexlet', category: 'Курсы', isFree: false }
);

// 1. filter — получаем только бесплатные ресурсы (возвращает новый массив объектов)
const freeResources = resources.filter((item) => item.isFree);

// 2. map — получаем только список названий (возвращает новый массив строк)
const resourceTitles = resources.map((item) => item.title);

// 3. find — ищем одну запись по id (возвращает объект или undefined)
function findResourceById(items, targetId) {
  const found = items.find((item) => item.id === targetId);
  if (!found) {
    return `Ресурс с id=${targetId} не найден`;
  }
  return found;
}

const existingResource = findResourceById(resources, 3);
const missingResource = findResourceById(resources, 999);

// 4. reduce — считаем количество ресурсов в каждой категории (возвращает объект-счётчик)
const categoryCounts = resources.reduce((acc, item) => {
  acc[item.category] = (acc[item.category] || 0) + 1;
  return acc;
}, {});

// Вывод результатов
console.log('1. Бесплатные ресурсы:', freeResources);
console.log('2. Список названий:', resourceTitles);
console.log('3. Поиск существующего id (3):', existingResource);
console.log('4. Поиск отсутствующего id (999):', missingResource);
console.log('5. Количество по категориям:', categoryCounts);
console.log('6. Исходный массив не изменён (длина):', resources.length);