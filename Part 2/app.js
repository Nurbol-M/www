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

function createResourceCard(resource) {
  const card = document.createElement('article');
  card.className = 'resource-card';
  card.dataset.id = resource.id;

  const title = document.createElement('h2');
  title.textContent = resource.title;

  const meta = document.createElement('p');
  const access = resource.free ? 'бесплатно' : 'платно';
  meta.textContent = `${resource.category} · ${resource.duration} мин · ${access}`;

  const link = document.createElement('a');
  link.href = resource.url;
  link.textContent = 'Открыть материал';

  card.append(title, meta, link);
  return card;
}

function renderResources(items, container) {
  if (!container) {
    throw new Error('Ошибка: контейнер для рендера не найден.');
  }

  container.replaceChildren();

  if (!Array.isArray(items) || items.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'empty-state';
    emptyMessage.textContent = 'Ресурсы не найдены.';
    container.append(emptyMessage);
    return;
  }

  const cards = items.map(createResourceCard);
  container.append(...cards);
}

const listContainer = document.querySelector('#resources-list');

// 1. Первичный рендер (6 карточек)
renderResources(resources, listContainer);
console.log('После 1-го рендера (карточек):', listContainer.querySelectorAll('.resource-card').length);

// 2. Повторный рендер (заменяет список, а не дублирует — снова 6 карточек)
renderResources(resources, listContainer);
console.log('После 2-го рендера (карточек):', listContainer.querySelectorAll('.resource-card').length);

// 3. Проверка пустого списка (0 карточек и 1 сообщение пустого состояния)
renderResources(Array.of(), listContainer);
console.log('После пустого рендера (карточек):', listContainer.querySelectorAll('.resource-card').length);
console.log('Текст пустого состояния:', listContainer.textContent);

// 4. Возвращаем полный список на экран
renderResources(resources, listContainer);
