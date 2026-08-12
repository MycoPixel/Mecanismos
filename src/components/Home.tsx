import type { ReactionModule } from '../engine/types';

interface HomeProps {
  reactions: ReactionModule[];
  onSelect: (key: string) => void;
}

export function Home({ reactions, onSelect }: HomeProps) {
  return (
    <div>
      <h1 className="home-title">Elige un mecanismo</h1>
      <p className="home-sub">Animaciones paso a paso de flechas de electrones, con diagrama de energía sincronizado.</p>

      <div className="home-grid">
        {reactions.map((r) => (
          <button key={r.key} className="reaction-card" onClick={() => onSelect(r.key)}>
            <h3 dangerouslySetInnerHTML={{ __html: r.title }} />
            <p className="card-eq" dangerouslySetInnerHTML={{ __html: r.equation }} />
            <p className="summary">{r.summary}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
