const userProfile = {
  id: 'u-101',
  name: 'Нурбол',
  preferences: {
    theme: 'light',
    language: 'ru',
    notifications: true
  }
};

function updateTheme(profile, theme) {
  const { preferences, ...restProfile } = profile;

  return {
    ...restProfile,
    preferences: {
      ...preferences,
      theme
    }
  };
}

// Вызываем функцию для создания обновлённого профиля
const updatedProfile = updateTheme(userProfile, 'dark');

// 1. Проверяем, что исходная тема не изменилась
console.log('Исходная тема:', userProfile.preferences.theme);     // 'light'
console.log('Новая тема:', updatedProfile.preferences.theme);     // 'dark'

// 2. Проверяем, что изменённые уровни получили новые ссылки в памяти
console.log('Новый объект профиля?:', userProfile !== updatedProfile);                           // true
console.log('Новый объект preferences?:', userProfile.preferences !== updatedProfile.preferences); // true