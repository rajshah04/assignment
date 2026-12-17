import { Link } from 'react-router-dom'

export function Landing() {
  return (
    <main className="landing font-inter text-type-7">
      <header className="flex items-center justify-between bg-paint-f5f5f5 px-space-24 py-space-16">
        <div className="logo-placeholder bg-paint-bfbfbf" />
        <nav className="hidden lg:flex gap-space-32 bg-surface text-paint-737373">
          {[1, 2, 3, 4].map(n => <span key={n}>Nav {n}</span>)}
        </nav>
        <div className="landing-actions flex items-center justify-end">
          <Link to="/login/email" className="text-paint-000100">Sign In</Link>
          <Link to="/login/email" className="rounded-radius-4 bg-paint-1e1e1e px-space-16 py-space-8 text-surface">
            Join as a Creator
          </Link>
        </div>
      </header>
      <section className="hero flex flex-col items-center gap-space-20 bg-paint-fafafa px-space-24 py-space-96 text-center">
        <p className="text-type-12 text-paint-8c8c8c">PLACEHOLDER EYEBROW TEXT</p>
        <h1 className="text-type-13 text-paint-333333">Lo-Fi Dummy Headline Goes Here</h1>
        <p className="hero-copy text-type-14 text-paint-737373">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.
        </p>
        <div className="flex gap-space-12 bg-surface">
          <Link to="/login/email" className="rounded-radius-4 bg-paint-4d4d4d px-space-24 py-space-12 text-surface">Get Started</Link>
          <button className="rounded-radius-4 border border-paint-b3b3b3 px-space-24 py-space-12 text-paint-4d4d4d">Learn More</button>
        </div>
        <div className="hero-image grid place-items-center bg-paint-d9d9d9 text-paint-8c8c8c">IMAGE PLACEHOLDER</div>
      </section>
    </main>
  )
}
