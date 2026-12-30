import type { Navigate } from '../shared/navigation';

export default function HomePage(props: { onNavigate: Navigate }) {
  return (
    <>
      <section class="home-hero" aria-labelledby="home-heading">
        <p class="hero-intro">A home for small browser tools.</p>
        <h1 id="home-heading">Keep track of what matters. Leave the rest behind.</h1>
        <p class="hero-description">Focused utilities, right here in your browser. No server between you and your data.</p>
        <a class="primary-link" href="/tools" onClick={(event) => props.onNavigate(event, '/tools')}>Browse tools</a>
      </section>
      <section class="home-feature" aria-labelledby="feature-heading">
        <div class="section-heading">
          <h2 id="feature-heading">On the bench</h2>
          <span>One tool, more to come</span>
        </div>
        <a class="feature-link" href="/fit" onClick={(event) => props.onNavigate(event, '/fit')}>
          <span class="feature-name">Fit</span>
          <span class="feature-detail">A place for your training progress. Taking shape.</span>
        </a>
      </section>
    </>
  );
}
