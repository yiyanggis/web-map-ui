import "../styles/game-card.css";

export default function GameCard({ game }) {
  const { name, url, cover, description, id } = game;
  return (
    <article className="game-card" id={id}>
      <div className="cover" aria-hidden="true">
        <img src={cover} alt="" />
        {game.characters?.map(src => <img key={src} className="character" src={src} alt="" />)}
      </div>
      <div className="card-copy">
        <h3>{name}</h3>
        <p>{description}</p>
        {url ? (
          <a className="play" href={url} aria-label={"Play " + name}>
            Play now <span aria-hidden="true">&rarr;</span>
          </a>
        ) : <span className="soon">Coming soon</span>}
      </div>
    </article>
  );
}
