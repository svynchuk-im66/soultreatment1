import type { SavedResult } from '../api';
import type { Page } from '../App';
import type { MethodInfo } from '../../shared/types';

interface Props {
  methods: MethodInfo[];
  results: SavedResult[];
  go: (page: Page) => void;
}

export default function Methods({ methods, results, go }: Props) {
  return (
    <div className="cards-grid">
      {methods.map((method) => {
        const done = results.some((r) => r.methodId === method.id);
        return (
          <article className="card" key={method.id}>
            <h2>{method.title}</h2>
            <p className="card-text">{method.description}</p>
            <p className="card-text">{done ? 'Результат збережено' : 'Немає збереженого результату'}</p>
            <div className="actions">
              <button type="button" className="btn btn-primary" onClick={() => go({ name: 'quiz', method })}>
                {done ? 'Відкрити' : 'Обрати методику'}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
