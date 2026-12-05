import { GoogleLogin } from '@react-oauth/google';
import { api, type User } from '../api';
import type { Page } from '../App';

interface Props {
  user: User | null;
  hasGoogle: boolean;
  page: Page;
  go: (page: Page) => void;
  onUser: (user: User | null) => void;
  onError: (message: string) => void;
}

export default function Header({ user, hasGoogle, page, go, onUser, onError }: Props) {
  async function login(credential?: string) {
    try {
      const data = await api<{ user: User }>('/api/auth/google', { credential });
      onError('');
      onUser(data.user);
    } catch (e) {
      onError((e as Error).message);
    }
  }

  async function logout() {
    await api('/api/auth/logout', {});
    onUser(null);
    go({ name: 'home' });
  }

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <button type="button" className="brand" onClick={() => go({ name: 'home' })}>
            <span className="brand-dot" />
            <span className="brand-name">SoulTreatment</span>
          </button>
          <div className="auth-actions">
            {user ? (
              <>
                <span>{user.name}</span>
                <button type="button" className="btn-ghost" onClick={logout}>Вийти</button>
              </>
            ) : hasGoogle ? (
              <GoogleLogin text="continue_with" onSuccess={(r) => login(r.credential)} onError={() => onError('Не вдалося увійти через Google')} />
            ) : (
              <span>Вхід не налаштовано</span>
            )}
          </div>
        </div>
      </header>
      <nav className="subnav" aria-label="Навігація">
        <div className="subnav-inner">
          <button type="button" className={`nav-link ${page.name === 'home' ? 'active' : ''}`} onClick={() => go({ name: 'home' })}>Головна</button>
          <button type="button" className={`nav-link ${page.name !== 'home' ? 'active' : ''}`} onClick={() => go({ name: 'methods' })}>Методики</button>
        </div>
      </nav>
    </>
  );
}
