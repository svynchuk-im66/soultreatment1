import { useState } from 'react';
import type { Page } from '../App';

const PSYCH_FACTS = [
  {
    text: "Ефект Зейгарник: наш мозок набагато краще пам'ятає незавершені справи та перервані розмови, ніж повністю виконані задачі.",
    source: 'Когнітивна психологія',
  },
  {
    text: 'Навіть 20 хвилин споглядання природи помітно знижують рівень кортизолу — гормону стресу — без жодних додаткових вправ.',
    source: 'Нейробіологія та стрес-менеджмент',
  },
  {
    text: 'Ефект прожектора: люди схильні переоцінювати те, наскільки сильно навколишні помічають їхні дрібні помилки чи хвилювання.',
    source: 'Соціальна психологія',
  },
  {
    text: 'Записування тривожних думок на папір перед сном допомагає розвантажити робочу памʼять і швидше заснути.',
    source: 'Поведінкова психологія',
  },
  {
    text: 'Дзеркальні нейрони дозволяють нам буквально «зчитувати» емоційний стан співрозмовника через міміку, темп мовлення та інтонацію.',
    source: 'Нейропсихологія спілкування',
  },
];

export default function Home({ go }: { go: (page: Page) => void }) {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * PSYCH_FACTS.length));
  const fact = PSYCH_FACTS[index];

  return (
    <section className="main-screen">
      <article className="glass-block fact-card">
        <div className="fact-header">
          <span className="badge">Чи знаєте Ви?</span>
          <button type="button" className="btn-ghost btn-xs" onClick={() => setIndex((index + 1) % PSYCH_FACTS.length)}>
            Інший факт ↻
          </button>
        </div>
        <p className="fact-text">{fact.text}</p>
        <span className="fact-source">Розділ: {fact.source}</span>
      </article>
      <section className="glass-block methods-cta">
        <div className="methods-cta-head">
          <div>
            <h2>Психологічні методики</h2>
            <p className="subtitle">Перейдіть до переліку методик.</p>
          </div>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => go({ name: 'methods' })}>
          Перейти до методик →
        </button>
      </section>
    </section>
  );
}
