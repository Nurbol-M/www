const initialResources = Array.of(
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
);

let state = {
  items: initialResources.map((item) => ({ ...item, favorite: false })),
  nextId: 1
};

function isSafeHttpUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function validateResourceInput(rawInput) {
  const title = rawInput.title.trim();
  const category = rawInput.category.trim();
  const url = rawInput.url.trim();

  if (title === '') {
    return { ok: false, error: 'Введите название ресурса.' };
  }

  if (category === '') {
    return { ok: false, error: 'Укажите категорию ресурса.' };
  }

  if (!isSafeHttpUrl(url)) {
    return { ok: false, error: 'Введите корректный URL, начинающийся с https:// или http://.' };
  }

  return {
    ok: true,
    value: { title, category, url }
  };
}

function addResource(currentState, validData) {
  const newItem = {
    id: `custom-${currentState.nextId}`,
    title: validData.title,
    category: validData.category,
    url: validData.url,
    free: true,
    duration: 0,
    favorite: false
  };

  return {
    ...currentState,
    items: currentState.items.concat(newItem),
    nextId: currentState.nextId + 1
  };
}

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
  const durationText = resource.duration > 0 ? ` · ${resource.duration} мин` : '';
  meta.textContent = `${resource.category}${durationText} · ${access}`;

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

const form = document.querySelector('#resource-form');
const titleInput = document.querySelector('#input-title');
const categoryInput = document.querySelector('#input-category');
const urlInput = document.querySelector('#input-url');
const errorEl = document.querySelector('#form-error');
const listContainer = document.querySelector('#resources-list');
const statsContainer = document.querySelector('#stats');

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const check = validateResourceInput({
    title: titleInput.value,
    category: categoryInput.value,
    url: urlInput.value
  });

  if (!check.ok) {
    errorEl.textContent = check.error;
    return;
  }

  errorEl.textContent = '';
  state = addResource(state, check.value);
  renderApp(state, listContainer, statsContainer);
  form.reset();
});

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

  if (action === 'toggle-favorite') {
    state = toggleFavoriteById(state, targetId);
    renderApp(state, listContainer, statsContainer);
  } else if (action === 'delete') {
    state = removeResourceById(state, targetId);
    renderApp(state, listContainer, statsContainer);
  }
});

renderApp(state, listContainer, statsContainer);
