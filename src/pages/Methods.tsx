import { api, type SavedResult, type User } from '../api';
import type { Page } from '../App';
import type { MethodInfo } from '../../shared/types';

interface Props {
  methods: MethodInfo[];
  results: SavedResult[];
  user: User | null;
  go: (page: Page) => void;
  onChanged: () => void;
  onError: (message: string) => void;
}

export default function Methods({ methods, results, user, go, onChanged, onError }: Props) {
  async function remove(method: MethodInfo) {
    if (!window.confirm(`Видалити методику «${method.title}» разом із результатами?`)) return;
    try {
      const response = await fetch(`/api/methods/${encodeURIComponent(method.id)}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Не вдалося видалити методику');
      onChanged();
    } catch (e) {
      onError((e as Error).message);
    }
  }

  return (
    <>
      <div className="actions" style={{ marginBottom: 16 }}>
        {user ? (
          <button type="button" className="btn btn-primary" onClick={() => go({ name: 'create' })}>+ Створити методику</button>
        ) : (
          <p className="card-text">Увійдіть, щоб створювати власні методики.</p>
        )}
      </div>
      <div className="cards-grid">
        {methods.map((method) => {
          const done = results.some((r) => r.methodId === method.id);
          return (
            <article className="card" key={method.id}>
              <h2>{method.title}</h2>
              <p className="card-text">{method.description}</p>
              {method.custom && (
                <p className="card-text">
                  <small>{method.mine ? `Ваша методика (${method.isPublic ? 'видна всім' : 'лише для вас'})` : 'Створена користувачем, не перевірена фахівцем'}</small>
                </p>
              )}
              <p className="card-text">{done ? 'Результат збережено' : 'Немає збереженого результату'}</p>
              <div className="actions">
                <button type="button" className="btn btn-primary" onClick={() => go({ name: 'quiz', method })}>
                  {done ? 'Відкрити' : 'Обрати методику'}
                </button>
                {method.canDelete && <button type="button" className="btn" onClick={() => remove(method)}>Видалити</button>}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
