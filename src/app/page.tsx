import { HomeShareCard, HomeStageBreakdown, HomeStageDiamonds } from "@/components/home/home-stage-art";

export default function HomePage() {
  return (
    <main className="page shell home-page">
      <div className="home-hero-band">
        <section className="home-entry">
          <section className="home-intro">
            <div className="home-board">
              <div className="home-col home-col-feel">
                <div className="home-intro-copy home-feel">
                  <h1 className="display">Show How You Feel</h1>
                  <p className="lede">
                    When a score isn't enough, capture that feeling your unique visualized take on games and share it with everyone.
                  </p>
                </div>
                <HomeStageBreakdown />
                <div className="home-intro-copy home-share">
                  <h1 className="display">Share Your Take</h1>
                  <p className="lede">
                    Share any of your reviews with anyone and let them know how you felt about the things you care about overall and in part.
                  </p>
                </div>
              </div>
              <div className="home-col home-col-dive">
                <HomeStageDiamonds />
                <div className="home-intro-copy home-dive">
                  <h1 className="display">Dive Into The Details</h1>
                  <p className="lede">
                    Breakdown your review into the parts that matter most to you.
                  </p>
                  <p className="lede">
                    Whether that's gameplay, story, music or impact, resonance, satisfaction, or more, your take deserves more than a score.
                  </p>
                </div>
                <HomeShareCard />
              </div>
            </div>
            <div className="home-cta">
              <div className="home-actions">
                <a className="btn btn-primary" href="/review/new?type=game">
                  <i className="home-action-icon" data-icon="gamepad" aria-hidden="true" />
                  Review a Game
                </a>
                <a className="btn btn-primary" href="/review/new?type=movie">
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
          </section>
        </section>
      </div>
    </main>
  );
}
