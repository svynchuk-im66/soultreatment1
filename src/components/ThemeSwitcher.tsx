import { useEffect, useState, type ChangeEvent } from 'react';

const THEMES = [
  ['rose', 'Сакура'],
  ['plum', 'Оксамит'],
  ['mint', 'Морський бриз'],
  ['amber', 'Осінь'],
];

interface CustomTheme {
  color: string;
  image: string;
}

const DEFAULT_CUSTOM: CustomTheme = { color: '#7c3aed', image: '' };

function loadCustom(key: string): CustomTheme {
  try {
    return { ...DEFAULT_CUSTOM, ...JSON.parse(localStorage.getItem(key) ?? '{}') };
  } catch {
    return DEFAULT_CUSTOM;
  }
}

/** Зменшує картинку, щоб вона вмістилася в пам'ять браузера */
async function shrinkImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.75);
}

export default function ThemeSwitcher({ userEmail }: { userEmail?: string }) {
  const storageKey = `custom-theme:${userEmail ?? ''}`;
  const [theme, setTheme] = useState(() => localStorage.getItem('portrait-theme') ?? 'rose');
  const [custom, setCustom] = useState(() => loadCustom(storageKey));
  const [message, setMessage] = useState('');

  // Власна тема діє лише для тих, хто увійшов
  const active = theme === 'custom' && !userEmail ? 'rose' : theme;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', active);

    const variables: Record<string, string> = {
      '--accent-solid': custom.color,
      '--accent-gradient': `linear-gradient(135deg, ${custom.color}, ${custom.color}cc)`,
      '--accent-shadow': `0 6px 18px ${custom.color}55`,
      '--border-accent': `${custom.color}73`,
      '--option-hover-border': `${custom.color}99`,
      '--option-hover-bg': `${custom.color}26`,
      '--icon-badge-bg': `${custom.color}26`,
      ...(custom.image ? { '--bg-image': `url("${custom.image}")` } : {}),
    };

    if (active === 'custom') {
      Object.entries(variables).forEach(([name, value]) => root.style.setProperty(name, value));
    }
    return () => Object.keys(variables).forEach((name) => root.style.removeProperty(name));
  }, [active, custom]);

  function choose(id: string) {
    setTheme(id);
    localStorage.setItem('portrait-theme', id);
  }

  function update(next: CustomTheme) {
    setCustom(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setMessage('');
    } catch {
      setMessage('Не вдалося зберегти тему в браузері');
    }
  }

  async function pickImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      update({ ...custom, image: await shrinkImage(file) });
    } catch {
      setMessage('Не вдалося відкрити це зображення');
    }
  }

  const themes = userEmail ? [...THEMES, ['custom', 'Персоналізувати']] : THEMES;

  return (
    <footer className="theme-footer">
      <div className="theme-footer-inner">
        <span className="theme-label">Тема</span>
        <div className="theme-switcher" role="group" aria-label="Вибір теми">
          {themes.map(([id, label]) => (
            <button key={id} type="button" className={`theme-chip ${active === id ? 'active' : ''}`} onClick={() => choose(id)}>
              {label}
            </button>
          ))}
        </div>
        {active === 'custom' && (
          <div className="custom-theme">
            <label>
              Колір <input type="color" value={custom.color} onChange={(e) => update({ ...custom, color: e.target.value })} />
            </label>
            <label className="theme-chip">
              Свій фон
              <input type="file" accept="image/*" hidden onChange={pickImage} />
            </label>
            <button type="button" className="theme-chip" onClick={() => update(DEFAULT_CUSTOM)}>Скинути</button>
            {message && <span role="alert">{message}</span>}
          </div>
        )}
      </div>
    </footer>
  );
}
