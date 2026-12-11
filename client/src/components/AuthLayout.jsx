import { Link } from 'react-router-dom';

export default function AuthLayout({ eyebrow, heading, description, children, footer }) {
  return (
    <main className="auth-page">
      <section className="auth-panel">
        <aside className="auth-story">
          <Link className="auth-brand" to="/">MARKETPLACE<span>.</span></Link>

          <div className="auth-story-copy">
            <span className="auth-eyebrow">{eyebrow}</span>
            <h1>{heading}</h1>
            <p>{description}</p>
          </div>

          <div className="auth-art" aria-hidden="true">
            <div className="auth-art-sun" />
            <div className="auth-art-card auth-art-card-back">
              <span className="auth-art-card-label">little details</span>
              <div className="auth-art-vase"><i /></div>
              <div className="auth-art-stem auth-art-stem-one" />
              <div className="auth-art-stem auth-art-stem-two" />
            </div>
            <div className="auth-art-card auth-art-card-front">
              <span className="auth-art-card-label">made to be loved</span>
              <div className="auth-art-orbit"><span>✳</span></div>
              <div className="auth-art-product">
                <i />
                <b />
              </div>
              <span className="auth-art-price">$24.00</span>
            </div>
            <span className="auth-art-spark auth-art-spark-one">✳</span>
            <span className="auth-art-spark auth-art-spark-two">✦</span>
            <span className="auth-art-caption">A marketplace for the things that feel like you.</span>
          </div>

          <div className="auth-story-note"><span>01</span> Thoughtfully chosen. Happily found.</div>
        </aside>

        <section className="auth-form-panel">
          <div className="auth-form-inner">
            <span className="auth-mobile-brand">MARKETPLACE<span>.</span></span>
            {children}
            {footer}
          </div>
        </section>
      </section>
    </main>
  );
}
