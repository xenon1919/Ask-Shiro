import Link from "next/link";
import "./landing.css";

export default function LandingPage() {
  return (
    <div className="landing">
      <nav className="nav">
        <span className="navBrand">Ask Shiro</span>
        <Link href="/app" className="navCta">
          Open App
        </Link>
      </nav>

      <section className="hero">
        <span className="heroEyebrow">OpenUI Buildathon · Ask Shiro Track</span>
        <h1 className="heroTitle">The answer is the interface.</h1>
        <p className="heroSubtitle">
          Ask your life inbox what needs you today, and get back cards you can tap: reply, pay,
          sign, decide. Not a chat window with a few components dropped in.
        </p>
        <Link href="/app" className="heroCta" id="hero-cta">
          Open Ask Shiro →
        </Link>
      </section>

      <div className="mockWrap">
        <div className="mockFrame">
          <div className="mockBar">
            <span className="mockDot" />
            <span className="mockDot" />
            <span className="mockDot" />
          </div>
          <div className="mockBody">
            <span className="mockUserBubble">What needs me today?</span>
            <div className="mockHeading">Your inbox today</div>
            <div className="mockSub">4 items need your attention.</div>
            <div className="cardGrid">
              <div className="card">
                <span className="tag tagEmail">Email</span>
                <div className="cardTitle">Dinner Friday?</div>
                <div className="cardMeta">From Priya Shah</div>
                <span className="cardBtn">Send: &apos;Yes, Friday at 7...&apos;</span>
              </div>
              <div className="card">
                <span className="tag tagBill">Bill</span>
                <div className="cardTitle">Electric bill — $142.50</div>
                <div className="cardMeta">From City Power &amp; Light</div>
                <span className="cardBtn">Pay $142.50 now</span>
              </div>
              <div className="card">
                <span className="tag tagSign">Signature</span>
                <div className="cardTitle">Lease renewal</div>
                <div className="cardMeta">From Maple Court Apartments</div>
                <span className="cardBtn">Review and sign</span>
              </div>
              <div className="card">
                <span className="tag tagInvite">Invite</span>
                <div className="cardTitle">Design sync</div>
                <div className="cardMeta">Fri, Dec 20 · 3:00 PM</div>
                <span className="cardBtn">Accept</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="features">
        <div className="feature">
          <div className="featureIcon">💬</div>
          <div className="featureTitle">Ask in plain language</div>
          <div className="featureBody">
            &quot;What needs me today?&quot; or &quot;Quiet at night, but let Mum through&quot; —
            Shiro understands the request, not just the keywords.
          </div>
        </div>
        <div className="feature">
          <div className="featureIcon">🗂️</div>
          <div className="featureTitle">The right screen, every time</div>
          <div className="featureBody">
            An email gets reply buttons. A bill gets a pay button. A contract gets a signature
            flow. Each answer is purpose-built for the moment.
          </div>
        </div>
        <div className="feature">
          <div className="featureIcon">⚡</div>
          <div className="featureTitle">Tap through, don&apos;t type through</div>
          <div className="featureBody">
            Actions run for real — replies send, bills get marked paid, settings apply
            immediately, already set the way you asked.
          </div>
        </div>
      </section>

      <footer className="footer">Built on OpenUI · Ask Shiro</footer>
    </div>
  );
}
