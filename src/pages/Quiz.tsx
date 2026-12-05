import { useState, type FormEvent } from 'react';
import { api, type SavedResult, type User } from '../api';
import type { Page } from '../App';
import type { AnswerValue, MethodInfo } from '../../shared/types';

interface Props {
  method: MethodInfo;
  user: User | null;
  saved?: SavedResult;
  onSaved: (result: SavedResult) => void;
  go: (page: Page) => void;
}

export default function Quiz({ method, user, saved, onSaved, go }: Props) {
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>(saved?.answers ?? {});
  const [result, setResult] = useState<SavedResult | undefined>(saved);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function choose(id: number, value: AnswerValue) {
    setAnswers({ ...answers, [id]: value });
    setResult(undefined);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      // Увійшов: результат зберігається і отримує ШІ-огляд. Гість: лише підрахунок.
      const data = await api<{ result: SavedResult }>(user ? '/api/results' : '/api/evaluate', { methodId: method.id, answers });
      setResult(data.result);
      if (user) onSaved(data.result);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const aiText = loading
    ? 'Зачекайте…'
    : result?.aiReview || (user ? 'ШІ-огляд поки недоступний. Спробуйте ще раз.' : 'Увійдіть через Google і натисніть «Завершити тест», щоб отримати ШІ-огляд.');

  return (
    <section className="quiz-screen">
      <div className="actions">
        <button type="button" className="btn" onClick={() => go({ name: 'methods' })}>← До вибору методик</button>
      </div>
      <h2>{method.title}</h2>
      <form className="quiz-form" onSubmit={submit}>
        <fieldset disabled={loading} style={{ border: 0, padding: 0, margin: 0 }}>
          <div className="questions-list">
            {method.questions.map((q) => (
              <div className="question-card" key={q.id}>
                <p className="question-title">{q.id}. {q.text}</p>
                <div className="scale-options">
                  {q.options.map((option) => (
                    <label className="scale-option" key={String(option.value)}>
                      <input type="radio" name={`q-${q.id}`} required checked={answers[q.id] === option.value} onChange={() => choose(q.id, option.value)} />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="actions">
            <button type="submit" className="btn btn-primary">Завершити тест</button>
            <button type="button" className="btn" onClick={() => { setAnswers({}); setResult(undefined); }}>Очистити</button>
          </div>
        </fieldset>
      </form>
      {loading && <p className="card">{user ? 'ШІ аналізує відповіді, це може тривати кілька хвилин…' : 'Рахуємо результат…'}</p>}
      {error && <p className="card" role="alert">{error}</p>}
      {result && (
        <section className="results" aria-live="polite">
          <p className="score-summary">{result.summary}</p>
          <div className="cards-grid">
            <article className="card">
              <h2>Ваш результат</h2>
              <p className="card-text" style={{ whiteSpace: 'pre-line' }}>{result.portrait}</p>
            </article>
            <article className="card card-muted">
              <h2>ШІ-інтерпретація</h2>
              <p className="card-text" style={{ whiteSpace: 'pre-line' }}>{aiText}</p>
              <p className="card-text"><small>ШІ може помилятися. Це не діагноз і не заміна консультації фахівця.</small></p>
            </article>
          </div>
        </section>
      )}
    </section>
  );
}
