const initialResources = Array.of(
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

// Модель состояния: не мутируем initialResources
let state = {
  items: initialResources.map((item) => ({ ...item, favorite: false }))
};

function isSafeHttpUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function createActionButton(action, iconText, labelText, pressed) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.action = action;

  if (typeof pressed === 'boolean') {
    button.setAttribute('aria-pressed', String(pressed));
  }

  const icon = document.createElement('span');
  icon.className = 'btn-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = iconText;

  const label = document.createElement('span');
  label.className = 'btn-label';
  label.textContent = labelText;

  button.append(icon, label);
  return button;
}

function createResourceCard(resource) {
  const card = document.createElement('article');
  card.className = 'resource-card';
  card.dataset.id = resource.id;

  const title = document.createElement('h2');
  title.textContent = resource.title;

  const meta = document.createElement('p');
  const access = resource.free ? 'бесплатно' : 'платно';
  meta.textContent = `${resource.category} · ${resource.duration} мин · ${access}`;

  const controls = document.createElement('div');
  controls.className = 'card-controls';

  const favIcon = resource.favorite ? '★' : '☆';
  const favLabel = resource.favorite ? 'В избранном' : 'В избранное';
  const favButton = createActionButton('toggle-favorite', favIcon, favLabel, resource.favorite);
  const deleteButton = createActionButton('delete', '🗑', 'Удалить');

  controls.append(favButton, deleteButton);
  card.append(title, meta);

  if (isSafeHttpUrl(resource.url)) {
    const link = document.createElement('a');
    link.href = resource.url;
    link.textContent = 'Открыть материал';
    card.append(link);
  }

  card.append(controls);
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

function renderApp(currentState, listEl, statsEl) {
  const favoriteCount = currentState.items.filter((item) => item.favorite).length;
  if (statsEl) {
    statsEl.textContent = `Всего карточек: ${currentState.items.length} · В избранном: ${favoriteCount}`;
  }
  renderResources(currentState.items, listEl);
}

// Чистые функции обновления модели
function toggleFavoriteById(currentState, targetId) {
  return {
    ...currentState,
    items: currentState.items.map((item) =>
      item.id === targetId ? { ...item, favorite: !item.favorite } : item
    )
  };
}

function removeResourceById(currentState, targetId) {
  return {
    ...currentState,
    items: currentState.items.filter((item) => item.id !== targetId)
  };
}

const listContainer = document.querySelector('#resources-list');
const statsContainer = document.querySelector('#stats');

// Один обработчик на весь список (делегирование)
listContainer.addEventListener('click', (event) => {
  const listRoot = event.currentTarget;
  const actionButton = event.target.closest('button[data-action]');

  if (!actionButton || !listRoot.contains(actionButton)) {
    return;
  }

  const card = actionButton.closest('.resource-card');
  if (!card || !listRoot.contains(card)) {
    return;
  }

  const targetId = card.dataset.id;
  const action = actionButton.dataset.action;

  console.log('target:', event.target.tagName, event.target.className);
  console.log('currentTarget:', listRoot.tagName, listRoot.id);

  // Сначала обновляем модель, затем отображение
  if (action === 'toggle-favorite') {
    state = toggleFavoriteById(state, targetId);
    renderApp(state, listContainer, statsContainer);
  } else if (action === 'delete') {
    state = removeResourceById(state, targetId);
    renderApp(state, listContainer, statsContainer);
  }
});

// Первичный рендер
renderApp(state, listContainer, statsContainer);
