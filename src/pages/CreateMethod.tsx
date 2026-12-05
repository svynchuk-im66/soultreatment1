import { useState, type FormEvent } from 'react';
import { api } from '../api';

const RESULT_LABELS = ['Текст для низького балу', 'Текст для середнього балу', 'Текст для високого балу'];

export default function CreateMethod({ onDone }: { onDone: () => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState('');
  const [answerType, setAnswerType] = useState('yesno');
  const [results, setResults] = useState(['', '', '']);
  const [isPublic, setPublic] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api('/api/methods', {
        title,
        description,
        questions: questions.split('\n').map((q) => q.trim()).filter(Boolean),
        results,
        answerType,
        isPublic,
      });
      onDone();
    } catch (e) {
      setError((e as Error).message);
      setSaving(false);
    }
  }

  return (
    <form className="card create-form" onSubmit={submit}>
      <h2>Нова методика</h2>
      <label>
        Варіанти відповіді
        <select style={{ font: 'inherit', padding: 10, borderRadius: 10 }} value={answerType} onChange={(e) => setAnswerType(e.target.value)}>
          <option value="yesno">Так / Ні (за «Так» — 1 бал)</option>
          <option value="scale">Шкала від 1 до 5</option>
        </select>
      </label>
      <label>Назва<input required maxLength={150} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
      <label>Опис<input required maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
      <label>
        Запитання (кожне з нового рядка, щонайменше 3)
        <textarea required rows={8} value={questions} onChange={(e) => setQuestions(e.target.value)} />
      </label>
      {RESULT_LABELS.map((label, i) => (
        <label key={label}>
          {label}
          <textarea required rows={3} maxLength={2000} value={results[i]} onChange={(e) => setResults(results.map((r, j) => (j === i ? e.target.value : r)))} />
        </label>
      ))}
      <label className="check">
        <input type="checkbox" checked={isPublic} onChange={(e) => setPublic(e.target.checked)} />
        Показувати всім відвідувачам
      </label>
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Зберігаємо…' : 'Зберегти'}</button>
        <button type="button" className="btn" onClick={onDone}>Скасувати</button>
      </div>
    </form>
  );
}
