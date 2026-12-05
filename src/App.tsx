import { useEffect, useState } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { api, type SavedResult, type User } from './api';
import Header from './components/Header';
import ThemeSwitcher from './components/ThemeSwitcher';
import Home from './pages/Home';
import Methods from './pages/Methods';
import CreateMethod from './pages/CreateMethod';
import Quiz from './pages/Quiz';
import type { MethodInfo } from '../shared/types';

export type Page = { name: 'home' } | { name: 'methods' } | { name: 'create' } | { name: 'quiz'; method: MethodInfo };

export default function App() {
  const [page, setPage] = useState<Page>({ name: 'home' });
  const [clientId, setClientId] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [results, setResults] = useState<SavedResult[]>([]);
  const [methods, setMethods] = useState<MethodInfo[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api<{ googleClientId: string }>('/api/config')
      .then((data) => setClientId(data.googleClientId))
      .catch(() => setError('Сервер недоступний'));
    api<{ user: User }>('/api/me')
      .then((data) => setUser(data.user))
      .catch(() => {});
  }, []);

  function loadMethods() {
    api<{ methods: MethodInfo[] }>('/api/methods')
      .then((data) => setMethods(data.methods))
      .catch(() => setError('Не вдалося завантажити методики'));
  }

  // Після входу чи виходу список доступних методик змінюється
  useEffect(loadMethods, [user]);

  useEffect(() => {
    if (!user) return setResults([]);
    api<{ results: SavedResult[] }>('/api/results')
      .then((data) => setResults(data.results))
      .catch((e: Error) => setError(e.message));
  }, [user]);

  function go(next: Page) {
    setPage(next);
    window.scrollTo({ top: 0 });
  }

  function saveResult(result: SavedResult) {
    setResults((old) => [...old.filter((r) => r.methodId !== result.methodId), result]);
  }

  const content = (
    <>
      <Header user={user} hasGoogle={Boolean(clientId)} page={page} go={go} onUser={setUser} onError={setError} />
      <div className="bg-backdrop" aria-hidden="true" />
      <main className="container">
        <header className="header">
          <h1>Портрет особистості</h1>
          <p className="subtitle">Психологічні факти та діагностичні методики.</p>
        </header>
        {error && <p className="card" role="alert">{error}</p>}
        {page.name === 'home' && <Home go={go} />}
        {page.name === 'methods' && <Methods methods={methods} results={results} user={user} go={go} onChanged={loadMethods} onError={setError} />}
        {page.name === 'create' && user && (
          <CreateMethod onDone={() => { loadMethods(); go({ name: 'methods' }); }} />
        )}
        {page.name === 'quiz' && (
          <Quiz
            key={page.method.id}
            method={page.method}
            user={user}
            saved={results.find((r) => r.methodId === page.method.id)}
            onSaved={saveResult}
            go={go}
          />
        )}
      </main>
      <ThemeSwitcher key={user?.email ?? 'guest'} userEmail={user?.email} />
    </>
  );

  return clientId ? <GoogleOAuthProvider clientId={clientId}>{content}</GoogleOAuthProvider> : content;
}
