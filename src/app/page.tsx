import { HomeEnjoymentGraph, HomeStageArt } from "@/components/home/home-stage-art";

const heroHref = "/games/castlevania-belmont-s-curse";

export default function HomePage() {
  return (
    <main className="page shell home-page">
      <div className="home-hero-band">
        <section className="home-entry">
          <a className="home-hero-link" href={heroHref}>
            <img
              src="/home/castlevania-belmonts-curse.jpg"
              alt="A review of Castlevania: Belmont's Curse."
              width={2160}
              height={2850}
            />
          </a>
          <section className="home-intro">
            <HomeStageArt />
            <div className="home-intro-copy home-feel">
              <h1 className="display">Show How You Feel</h1>
              <p className="lede">
                When a score isn't enough, capture that feeling your unique visualized take on games and share it with everyone.
              </p>
            </div>
            <div className="home-cta">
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
              </p>
            </div>
            <div className="home-intro-copy home-dive">
              <h1 className="display">Dive Into The Details</h1>
              <p className="lede">
                Breakdown your review into the parts that matter most to you.
              </p>
              <p className="lede">
                Whether that's gameplay, story, music or impact, resonance, satisfaction, or more, your take deserves more than a score.
              </p>
            </div>
            <HomeEnjoymentGraph />
          </section>
          
        </section>
      </div>
    </main>
  );
}
