export function initMenu(onStart) {
  // Контейнер меню (на весь экран поверх canvas)
  const overlay = document.createElement('div');
  overlay.id = 'game-menu';
  Object.assign(overlay.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '100',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'radial-gradient(circle at center, #2d2118 0%, #140f0b 100%)',
    color: '#f5efe6',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    transition: 'opacity 0.45s ease',
    userSelect: 'none'
  });

  // --- Экран главного меню ---
  const mainScreen = document.createElement('div');
  Object.assign(mainScreen.style, {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '28px',
    textAlign: 'center',
    padding: '20px'
  });

  const title = document.createElement('h1');
  title.textContent = 'Ants Empery World';
  Object.assign(title.style, {
    fontSize: 'clamp(32px, 6vw, 56px)',
    letterSpacing: '2px',
    margin: '0',
    color: '#f4c27a',
    textShadow: '0 4px 18px rgba(0, 0, 0, 0.7)'
  });

  const playBtn = document.createElement('button');
  playBtn.textContent = 'Играть';
  Object.assign(playBtn.style, {
    padding: '14px 48px',
    fontSize: '20px',
    fontWeight: '600',
    color: '#1a120b',
    background: 'linear-gradient(180deg, #f4c27a 0%, #d48c3b 100%)',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    boxShadow: '0 6px 20px rgba(212, 140, 59, 0.35)',
    transition: 'transform 0.15s ease, filter 0.15s ease'
  });

  playBtn.addEventListener('pointerenter', () => {
    playBtn.style.filter = 'brightness(1.08)';
  });
  playBtn.addEventListener('pointerleave', () => {
    playBtn.style.filter = 'none';
    playBtn.style.transform = 'scale(1)';
  });
  playBtn.addEventListener('pointerdown', () => {
    playBtn.style.transform = 'scale(0.96)';
  });

  mainScreen.append(title, playBtn);

  // --- Экран загрузки ---
  const loadingScreen = document.createElement('div');
  Object.assign(loadingScreen.style, {
    display: 'none',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '14px',
    width: 'min(360px, 85vw)'
  });

  const loadingTitle = document.createElement('div');
  loadingTitle.textContent = 'Загрузка мира...';
  Object.assign(loadingTitle.style, {
    fontSize: '20px',
    color: '#f4c27a',
    letterSpacing: '1px'
  });

  const barBg = document.createElement('div');
  Object.assign(barBg.style, {
    width: '100%',
    height: '12px',
    background: 'rgba(255, 255, 255, 0.12)',
    borderRadius: '999px',
    overflow: 'hidden',
    border: '1px solid rgba(255, 255, 255, 0.15)'
  });

  const barFill = document.createElement('div');
  Object.assign(barFill.style, {
    width: '0%',
    height: '100%',
    background: 'linear-gradient(90deg, #d48c3b, #f4c27a)',
    borderRadius: '999px',
    transition: 'width 0.25s ease'
  });
  barBg.appendChild(barFill);

  const statusText = document.createElement('div');
  statusText.textContent = 'Подготовка...';
  Object.assign(statusText.style, {
    fontSize: '13px',
    color: 'rgba(245, 239, 230, 0.75)',
    textAlign: 'center',
    minHeight: '18px'
  });

  loadingScreen.append(loadingTitle, barBg, statusText);
  overlay.append(mainScreen, loadingScreen);
  document.body.appendChild(overlay);

  // Пошаговая загрузка файлов и сохранений
  async function runLoading() {
    mainScreen.style.display = 'none';
    loadingScreen.style.display = 'flex';

    // Сюда будем добавлять новые файлы игры по мере их создания
    const steps = [
      { label: 'Проверка сохранений...', action: loadSaveData },
      { label: 'Загрузка ресурсов игры...', action: () => delay(250) },
      { label: 'Инициализация ядра...', action: () => delay(250) },
      { label: 'Подготовка муравейника...', action: () => delay(300) }
    ];

    let saveData = null;

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      statusText.textContent = step.label;
      const result = await step.action();
      if (i === 0) saveData = result;

      const progress = Math.round(((i + 1) / steps.length) * 100);
      barFill.style.width = `${progress}%`;
    }

    statusText.textContent = saveData ? 'Сохранение найдено!' : 'Запуск новой колонии...';
    await delay(350);

    // Плавное закрытие меню и старт игры
    overlay.style.opacity = '0';
    setTimeout(() => {
      overlay.remove();
      if (typeof onStart === 'function') onStart(saveData);
    }, 450);
  }

  playBtn.addEventListener('click', () => {
    // Попытка включить полноэкранный режим и горизонтальную ориентацию
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
      if (screen.orientation?.lock) {
        screen.orientation.lock('landscape').catch(() => {});
      }
    } catch (_) {}

    runLoading();
  });
}

// Заглушка проверки сохранения (заработает, когда добавим систему сохранений)
async function loadSaveData() {
  await delay(300);
  try {
    const raw = localStorage.getItem('ants_empery_world_save');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
