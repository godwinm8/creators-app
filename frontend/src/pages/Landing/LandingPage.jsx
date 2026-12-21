
import "./LandingPage.css";

function LandingPage({ onOpenAuth }) {
  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="landing-logo" />

        <nav className="landing-nav">
          <span>Nav 1</span>
          <span>Nav 2</span>
          <span>Nav 3</span>
          <span>Nav 4</span>
        </nav>

        <div className="landing-actions">
          <button
            className="sign-in-link"
            onClick={onOpenAuth}
          >
            Sign In
          </button>

          <button
            className="join-button"
            onClick={onOpenAuth}
          >
            Join as a Creator
          </button>
        </div>
      </header>

      <main className="landing-hero">
        <p className="hero-eyebrow">
          PLACEHOLDER EYEBROW TEXT
        </p>

        <h1>
          Lo-Fi Dummy Headline Goes
          <br />
          Here
        </h1>

        <p className="hero-description">
          Placeholder supporting copy for the dummy landing page. This
          <br className="desktop-break" />
          text stands in for real messaging until content is finalized.
        </p>

        <div className="hero-buttons">
          <button
            className="get-started-button"
            
          >
            Get Started
          </button>

          <button className="learn-more-button">
            Learn More
          </button>
        </div>

        <div className="hero-image-placeholder">
          IMAGE PLACEHOLDER
        </div>
      </main>
    </div>
  );
}

export default LandingPage;
