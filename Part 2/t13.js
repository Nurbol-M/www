const NOTES_STORAGE_KEY = 'study_notes_crud_v1';

function createNoteId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `note-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

function isValidNote(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    item.id.trim().length > 0 &&
    typeof item.text === 'string' &&
    item.text.trim().length > 0
  );
}

function loadNotes() {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (raw === null || raw.trim() === '') {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      console.warn('В localStorage ожидался массив заметок.');
      return [];
    }

    return parsed.filter(isValidNote);
  } catch (error) {
    console.warn('Не удалось прочитать заметки из localStorage:', error);
    return [];
  }
}

function saveNotes(items) {
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch (error) {
    console.warn('Не удалось сохранить заметки в localStorage:', error);
    return false;
  }
}

function clearNotesStorage() {
  try {
    localStorage.removeItem(NOTES_STORAGE_KEY);
    return true;
  } catch (error) {
    console.warn('Не удалось очистить ключ заметок:', error);
    return false;
  }
}

const formEl = document.querySelector('#note-form');
const inputEl = document.querySelector('#note-input');
const submitBtn = document.querySelector('#submit-btn');
const cancelEditBtn = document.querySelector('#cancel-edit-btn');
const clearBtn = document.querySelector('#clear-notes-btn');
const errorEl = document.querySelector('#form-error');
const listEl = document.querySelector('#notes-list');

let notes = loadNotes();
let editingId = null;

function resetEditMode() {
  editingId = null;
  submitBtn.textContent = 'Добавить';
  cancelEditBtn.hidden = true;
  formEl.reset();
}

function render() {
  if (notes.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'Заметок пока нет. Добавьте первую запись.';
    listEl.replaceChildren(empty);
    return;
  }

  const fragment = document.createDocumentFragment();

  for (const note of notes) {
    const li = document.createElement('li');
    li.dataset.id = note.id;

    const textSpan = document.createElement('span');
    textSpan.textContent = `${note.text} `;

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.dataset.action = 'edit';
    editBtn.textContent = 'Изменить';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.dataset.action = 'delete';
    deleteBtn.textContent = 'Удалить';

    li.append(textSpan, editBtn, deleteBtn);
    fragment.append(li);
  }

  listEl.replaceChildren(fragment);
}

formEl.addEventListener('submit', (event) => {
  event.preventDefault();
  errorEl.textContent = '';

  const text = inputEl.value.trim();
  if (text === '') {
    errorEl.textContent = 'Введите текст заметки — пустую запись сохранить нельзя.';
    inputEl.focus();
    return;
  }

  if (editingId !== null) {
    notes = notes.map((note) =>
      note.id === editingId ? { ...note, text } : note
    );
    saveNotes(notes);
    resetEditMode();
    render();
    return;
  }

  const newNote = {
    id: createNoteId(),
    text,
  };

  notes = [...notes, newNote];
  saveNotes(notes);
  formEl.reset();
  render();
});

cancelEditBtn.addEventListener('click', () => {
  errorEl.textContent = '';
  resetEditMode();
});

listEl.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button || !listEl.contains(button)) return;

  const li = button.closest('li[data-id]');
  if (!li) return;

  const targetId = li.dataset.id;
  const action = button.dataset.action;

  if (action === 'edit') {
    const currentNote = notes.find((note) => note.id === targetId);
    if (!currentNote) return;

    editingId = currentNote.id;
    inputEl.value = currentNote.text;
    submitBtn.textContent = 'Сохранить';
    cancelEditBtn.hidden = false;
    errorEl.textContent = '';
    inputEl.focus();
    return;
  }

  if (action === 'delete') {
    notes = notes.filter((note) => note.id !== targetId);
    if (editingId === targetId) {
      resetEditMode();
    }
    saveNotes(notes);
    render();
  }
});

clearBtn.addEventListener('click', () => {
  clearNotesStorage();
  notes = [];
  errorEl.textContent = '';
  resetEditMode();
  render();
});

render();
