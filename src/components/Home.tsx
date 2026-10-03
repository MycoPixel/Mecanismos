import type { ReactionModule, Lang } from '../engine/types';
import { tr } from '../i18n/strings';

interface HomeProps {
  reactions: ReactionModule[];
  onSelect: (key: string) => void;
  lang: Lang;
}

export function Home({ reactions, onSelect, lang }: HomeProps) {
  return (
    <div>
      <h1 className="home-title">{tr('homeTitle', lang)}</h1>
      <p className="home-sub">{tr('homeSub', lang)}</p>

      <div className="home-grid">
        {reactions.map((r) => (
          <button key={r.key} className="reaction-card" onClick={() => onSelect(r.key)}>
            <h3 dangerouslySetInnerHTML={{ __html: r.title[lang] }} />
            <p className="card-eq" dangerouslySetInnerHTML={{ __html: r.equation[lang] }} />
            <p className="summary">{r.summary[lang]}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
