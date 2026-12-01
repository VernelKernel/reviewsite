const heroHref = "/games/castlevania-belmont-s-curse";

export default function HomePage() {
  return (
    <main className="page shell home-page">
      <div className="home-hero-band">
        <section className="home-entry">
          <section className="home-intro">
            <p className="kicker">Games and movies</p>
            <h1 className="display">Show how you feel.</h1>
            <p className="lede">
              When a score isn't enough, capture that feeling your unique visualized take on games and share it with everyone.
            </p>
            <div className="home-actions">
              <a className="btn btn-primary btn-large" href="/review/new?type=game">
                <i className="home-action-icon" data-icon="gamepad" aria-hidden="true" />
                Review a Game
              </a>
              <a className="btn btn-primary btn-large" href="/review/new?type=movie">
                <i className="home-action-icon" data-icon="clapper" aria-hidden="true" />
                Review a Movie
              </a>
            </div>
            <p className="home-links">
              <a href="/games">
                Browse games <span aria-hidden="true">→</span>
              </a>
              <a href="/movies">
                Browse movies <span aria-hidden="true">→</span>
              </a>
              <a href="/discover">
                Explore by genre <span aria-hidden="true">→</span>
              </a>
            </p>
          </section>
          <a className="home-hero-link" href={heroHref}>
            <img
              src="/home/castlevania-belmonts-curse.jpg"
              alt="A review of Castlevania: Belmont's Curse."
              width={771}
              height={1024}
            />
          </a>
        </section>
      </div>
    </main>
  );
}
