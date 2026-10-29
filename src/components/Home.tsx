import { useState, useMemo } from 'react';
import type { ReactionModule, ReactionCategory, Lang } from '../engine/types';
import { tr } from '../i18n/strings';

interface HomeProps {
  reactions: ReactionModule[];
  onSelect: (key: string) => void;
  lang: Lang;
}

const CATEGORY_NAMES: Record<ReactionCategory, { en: string; es: string }> = {
  substitution: { en: 'Substitution', es: 'Sustitución' },
  elimination: { en: 'Elimination', es: 'Eliminación' },
  addition: { en: 'Addition', es: 'Adición' },
  carbonyl: { en: 'Carbonyl & Enolates', es: 'Carbonilo y Enolatos' },
  aromatic: { en: 'Aromatic', es: 'Aromáticas' },
  pericyclic: { en: 'Pericyclic', es: 'Pericíclicas' },
  radical: { en: 'Radical', es: 'Radicalaria' },
};

export function Home({ reactions, onSelect, lang }: HomeProps) {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<ReactionCategory | 'all'>('all');

  const filteredReactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reactions.filter((r) => {
      if (selectedCat !== 'all' && r.category !== selectedCat) return false;
      if (!q) return true;
      const titleMatch = r.title[lang].toLowerCase().includes(q) || r.title.en.toLowerCase().includes(q) || r.title.es.toLowerCase().includes(q);
      const summaryMatch = r.summary[lang].toLowerCase().includes(q) || r.summary.en.toLowerCase().includes(q) || r.summary.es.toLowerCase().includes(q);
      const eqMatch = r.equation[lang].toLowerCase().includes(q);
      const keyMatch = r.key.toLowerCase().includes(q);
      return titleMatch || summaryMatch || eqMatch || keyMatch;
    });
  }, [reactions, search, selectedCat, lang]);

  const categories: (ReactionCategory | 'all')[] = [
    'all',
    'substitution',
    'elimination',
    'addition',
    'carbonyl',
    'aromatic',
    'pericyclic',
    'radical',
  ];

  return (
    <div>
      <h1 className="home-title">{tr('homeTitle', lang)}</h1>
      <p className="home-sub">{tr('homeSub', lang)}</p>

      <div className="home-search-bar">
        <input
          type="text"
          className="search-input"
          placeholder={tr('searchPlaceholder', lang)}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button className="search-clear-btn" onClick={() => setSearch('')}>
            ✕
          </button>
        )}
      </div>

      <div className="category-filter-row" role="tablist">
        {categories.map((cat) => {
          const label = cat === 'all' ? tr('allCategories', lang) : CATEGORY_NAMES[cat][lang];
          const count = cat === 'all' ? reactions.length : reactions.filter((r) => r.category === cat).length;
          return (
            <button
              key={cat}
              className={`cat-pill ${selectedCat === cat ? 'active' : ''}`}
              onClick={() => setSelectedCat(cat)}
            >
              {label} <span className="cat-count">({count})</span>
            </button>
          );
        })}
      </div>

      {filteredReactions.length === 0 ? (
        <div className="no-results-box">
          <p>{tr('noResults', lang)}</p>
          <button className="action" onClick={() => { setSearch(''); setSelectedCat('all'); }}>
            {lang === 'es' ? 'Mostrar todas' : 'Show all'}
          </button>
        </div>
      ) : (
        <div className="home-grid">
          {filteredReactions.map((r) => {
            const catName = r.category ? CATEGORY_NAMES[r.category][lang] : null;

            return (
              <button key={r.key} className="reaction-card" onClick={() => onSelect(r.key)}>
                <div className="card-top-tags">
                  {catName && <span className="card-cat-badge">{catName}</span>}
                  {r.quiz && r.quiz.length > 0 && <span className="card-quiz-badge">🎯 Quiz</span>}
                </div>
                <h3 dangerouslySetInnerHTML={{ __html: r.title[lang] }} />
                <p className="card-eq" dangerouslySetInnerHTML={{ __html: r.equation[lang] }} />
                <p className="summary">{r.summary[lang]}</p>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
