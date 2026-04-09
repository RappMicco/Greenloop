import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import screen0 from "../assets/screenshots/screen0.png";
import screen1 from "../assets/screenshots/screen1.png";
import screen2 from "../assets/screenshots/screen2.png";
import screen3 from "../assets/screenshots/screen3.png";
import "./LandingPage.css";

const SCREENS = [
  { src: screen0, label: "Everything in One Place",         narration: "Your requests, map, and billing — right when you open the app." },
  { src: screen2, label: "Request a Pickup in Minutes",     narration: "Pick your waste type, set a schedule, and you're done." },
  { src: screen1, label: "Always Know What's Happening",    narration: "See the status of every request at a glance, in real-time." },
  { src: screen3, label: "Be Recognized for Going Green",   narration: "Earn points for each successful pickup and climb the ranks." },
];

const PHASE_THRESHOLDS = [0, 0.22, 0.48, 0.72];

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function lerp(a, b, t)  { return a + (b - a) * t; }
function ease(t)         { return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; }

const LandingPage = () => {
  const navigate = useNavigate();

  const navRef        = useRef(null);
  const particlesRef  = useRef(null);
  const demoSecRef    = useRef(null);
  const device3dRef   = useRef(null);
  const glareRef      = useRef(null);
  const demoBgRef     = useRef(null);
  const progFillRef   = useRef(null);
  const labelRef      = useRef(null);
  const narrationRef  = useRef(null);
  const scrImgRefs    = useRef([]);
  const currentPhase  = useRef(-1);

  /* ── Body / html setup ── */
  useEffect(() => {
    const prevBg      = document.body.style.background;
    const prevColor   = document.body.style.color;
    const prevOverflow = document.documentElement.style.overflowX;
    const prevScroll  = document.documentElement.style.scrollBehavior;
    document.body.style.background       = "#0d1a10";
    document.body.style.color            = "#ffffff";
    document.documentElement.style.overflowX     = "hidden";
    document.documentElement.style.scrollBehavior = "smooth";
    return () => {
      document.body.style.background       = prevBg;
      document.body.style.color            = prevColor;
      document.documentElement.style.overflowX     = prevOverflow;
      document.documentElement.style.scrollBehavior = prevScroll;
    };
  }, []);

  /* ── Nav scroll + hide-on-scroll-down ── */
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      nav.classList.toggle("scrolled", y > 40);
      if (y > lastY && y > 80) {
        nav.classList.add("nav-hidden");
      } else {
        nav.classList.remove("nav-hidden");
      }
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ── Particles ── */
  useEffect(() => {
    const pc = particlesRef.current;
    if (!pc) return;
    for (let i = 0; i < 22; i++) {
      const p = document.createElement("div");
      p.className = "particle";
      const size = Math.random() * 4 + 2;
      p.style.cssText = `
        width:${size}px; height:${size}px;
        left:${Math.random() * 100}%;
        bottom:${Math.random() * 40}%;
        --dx:${(Math.random() - 0.5) * 80}px;
        animation-duration:${Math.random() * 6 + 4}s;
        animation-delay:${Math.random() * -10}s;
      `;
      pc.appendChild(p);
    }
    return () => { pc.innerHTML = ""; };
  }, []);

  /* ── 3D Scroll Demo ── */
  useEffect(() => {
    const demoSec  = demoSecRef.current;
    const device   = device3dRef.current;
    const glare    = glareRef.current;
    const demoBg   = demoBgRef.current;
    const progFill = progFillRef.current;
    const label    = labelRef.current;
    const narration = narrationRef.current;
    const imgs     = scrImgRefs.current;
    if (!demoSec || !device) return;

    function switchScreen(ph) {
      imgs.forEach((img, i) => {
        if (!img) return;
        if (i === ph) {
          img.style.opacity   = "1";
          img.style.transform = "translateX(0)";
        } else {
          img.style.opacity   = "0";
          img.style.transform = i < ph ? "translateX(-18px)" : "translateX(18px)";
        }
      });
    }

    function updateDemo() {
      const rect        = demoSec.getBoundingClientRect();
      const totalScroll = demoSec.offsetHeight - window.innerHeight;
      const scrolled    = -rect.top;
      const raw         = clamp(scrolled / totalScroll, 0, 1);
      const p           = ease(raw);

      progFill.style.height = (raw * 100) + "%";

      device.style.transform = "";
      device.style.opacity   = "1";
      if (glare) glare.style.opacity = "0";

      const gAlpha = lerp(0.18, 0.36, p);
      demoBg.style.background = `radial-gradient(ellipse 90% 80% at 50% 60%, rgba(31,111,74,${gAlpha}) 0%, transparent 65%)`;

      let ph = 0;
      for (let i = 0; i < PHASE_THRESHOLDS.length; i++) {
        if (raw >= PHASE_THRESHOLDS[i]) ph = i;
      }

      if (ph !== currentPhase.current) {
        currentPhase.current = ph;
        if (label) {
          label.classList.remove("show");
          setTimeout(() => {
            label.textContent = SCREENS[ph].label;
            label.classList.add("show");
            if (narration) narration.textContent = SCREENS[ph].narration;
          }, 150);
        }
        switchScreen(ph);
      }
    }

    window.addEventListener("scroll", updateDemo, { passive: true });
    updateDemo();
    return () => window.removeEventListener("scroll", updateDemo);
  }, []);

  /* ── Reveal animations ── */
  useEffect(() => {
    const reveals = document.querySelectorAll(".lp-page .reveal");
    const ro = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); }),
      { threshold: 0.12 }
    );
    reveals.forEach((r) => ro.observe(r));
    return () => ro.disconnect();
  }, []);

  /* ── Counter animations ── */
  useEffect(() => {
    function animCount(el) {
      const target = +el.dataset.t;
      const step   = target / (1800 / 16);
      let cur = 0;
      const t = setInterval(() => {
        cur = Math.min(cur + step, target);
        el.textContent = Math.floor(cur).toLocaleString();
        if (cur >= target) clearInterval(t);
      }, 16);
    }
    const co = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.querySelectorAll(".count").forEach(animCount);
          co.unobserve(e.target);
        }
      }),
      { threshold: 0.3 }
    );
    document.querySelectorAll(".lp-page .num-grid").forEach((g) => co.observe(g));
    return () => co.disconnect();
  }, []);

  /* ── Features scroll story ── */
  useEffect(() => {
    const section = document.getElementById("features-section");
    if (!section) return;
    const steps  = document.querySelectorAll(".lp-page .feat-step");
    const panels = document.querySelectorAll(".lp-page .fvs-panel");
    const dots   = document.querySelectorAll(".lp-page .fvs-dot");
    const NUM    = steps.length;
    let activeFeat = 0;

    function setFeatActive(idx) {
      if (idx === activeFeat) return;
      activeFeat = idx;
      steps.forEach((s, i)  => s.classList.toggle("feat-step--active", i === idx));
      panels.forEach((p, i) => p.classList.toggle("fvs-panel--active", i === idx));
      dots.forEach((d, i)   => d.classList.toggle("fvs-dot--on", i === idx));
    }

    function updateFeats() {
      const rect    = section.getBoundingClientRect();
      const totalH  = section.offsetHeight - window.innerHeight;
      const scrolled = -rect.top;
      const raw     = Math.max(0, Math.min(1, scrolled / totalH));
      const idx     = Math.min(NUM - 1, Math.floor(raw * NUM));
      setFeatActive(idx);
    }

    window.addEventListener("scroll", updateFeats, { passive: true });
    updateFeats();
    steps[0]?.classList.add("feat-step--active");
    panels[0]?.classList.add("fvs-panel--active");
    dots[0]?.classList.add("fvs-dot--on");
    return () => window.removeEventListener("scroll", updateFeats);
  }, []);

  return (
    <div className="lp-page">

      {/* ── NAV ── */}
      <nav ref={navRef} id="nav">
        <a href="#" className="nav-logo">
          <div className="nav-logo-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/>
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
            </svg>
          </div>
          <span className="nav-logo-text">Green<span>Loop</span></span>
        </a>
        <div className="nav-links">
          <a href="#how">How it works</a>
          <a href="#coverage">Coverage</a>
          <a href="#testimonials">Reviews</a>
        </div>
        <button className="nav-cta" onClick={() => navigate("/admin-register")}>Partner with Us</button>
      </nav>

      {/* ── HERO ── */}
      <div className="hero">
        <div className="hero-bg-grid"></div>
        <div className="hero-bg-glow"></div>
        <div className="hero-bg-orb2"></div>
        <div className="hero-bg-orb3"></div>
        <div className="hero-badge">
          <div className="hero-badge-dot"></div>
          Now live · 28 Barangays in Sison, Pangasinan
        </div>
        <h1>Waste less.<br /><span className="g">Live greener.</span><br /><span className="d">Together.</span></h1>
        <p className="hero-sub">GreenLoop makes waste management effortless — schedule pickups, track requests live, and help build a cleaner community. Available to residents for just <strong>₱200/month</strong>.</p>
        <div className="hero-actions">
          <button className="btn-primary" onClick={() => navigate("/login")}>Sign In →</button>
          <a href="#demo" className="btn-ghost">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            See it in action
          </a>
        </div>
        <div className="scroll-hint">
          <span>Scroll to explore</span>
          <div className="scroll-arrow"></div>
        </div>
      </div>

      {/* ── 3D SCROLL DEMO ── */}
      <div className="demo-section" id="demo" ref={demoSecRef}>
        <div className="demo-sticky" id="demoSticky">

          <div className="demo-bg" ref={demoBgRef}></div>
          <div className="demo-bg-particles" ref={particlesRef}></div>

          <div className="demo-progress-track">
            <div className="demo-progress-fill" ref={progFillRef} style={{ height: "0%" }}></div>
          </div>

          <div className="demo-label-wrap">
            <div className="demo-label show" ref={labelRef}>{SCREENS[0].label}</div>
            <div
              ref={narrationRef}
              style={{ fontSize: "15px", color: "rgba(255,255,255,0.65)", marginTop: "8px", transition: "opacity 0.5s" }}
            >
              {SCREENS[0].narration}
            </div>
          </div>

          {/* Device */}
          <div className="device-wrap" ref={device3dRef} style={{ opacity: 1 }}>
            <div className="device-chrome">
              <div className="dc-bar">
                <div className="dc-dot"></div><div className="dc-dot"></div><div className="dc-dot"></div>
                <div className="dc-url">app.greenloop.ph/dashboard</div>
              </div>
              <div className="dc-screen" style={{ padding: 0, overflow: "hidden", position: "relative", display: "block", aspectRatio: "16/9", height: "auto" }}>
                <div className="dc-glare" ref={glareRef}></div>
                {SCREENS.map((screen, i) => (
                  <img
                    key={i}
                    ref={(el) => (scrImgRefs.current[i] = el)}
                    src={screen.src}
                    alt={screen.label}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "left top",
                      opacity: i === 0 ? 1 : 0,
                      transform: i === 0 ? "translateX(0)" : "translateX(18px)",
                      transition: "opacity 0.4s ease, transform 0.4s ease",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>


        </div>
      </div>

      {/* ── TICKER ── */}
      <div className="ticker-wrap">
        <div className="ticker">
          {["12,400+ Pickups Completed", "28 Barangays Covered", "4.8 Tons Waste Diverted", "4.9★ Average Rating", "3,200+ Active Residents", "99.2% Uptime"].map((item, i) => (
            <span key={i}>
              <span className="ticker-item">◆ {item}</span>
              <span className="ticker-item" style={{ opacity: 0.4 }}>·</span>
            </span>
          ))}
          {["12,400+ Pickups Completed", "28 Barangays Covered", "4.8 Tons Waste Diverted", "4.9★ Average Rating", "3,200+ Active Residents", "99.2% Uptime"].map((item, i) => (
            <span key={`b${i}`}>
              <span className="ticker-item">◆ {item}</span>
              <span className="ticker-item" style={{ opacity: 0.4 }}>·</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── NUMBERS ── */}
      <div className="num-section">
        <div className="num-inner">
          <div className="num-grid reveal">
            <div className="num-cell"><div className="num-val"><span className="count" data-t="12400">0</span><sup>+</sup></div><div className="num-lbl">Pickups completed</div></div>
            <div className="num-cell"><div className="num-val"><span className="count" data-t="28">0</span></div><div className="num-lbl">Barangays served</div></div>
            <div className="num-cell"><div className="num-val"><span className="count" data-t="4800">0</span><sup>kg</sup></div><div className="num-lbl">Waste diverted</div></div>
            <div className="num-cell"><div className="num-val"><span className="count" data-t="3200">0</span><sup>+</sup></div><div className="num-lbl">Active residents</div></div>
          </div>
        </div>
      </div>

      {/* ── HOW IT WORKS ── */}
      <section id="how">
        <div className="reveal">
          <div className="sec-label">How it works</div>
          <h2 className="sec-h">Simple as <span className="i">three steps</span></h2>
          <p className="sec-p">Getting started with GreenLoop takes under two minutes. No paperwork, no queuing.</p>
        </div>
        <div className="steps">
          <div className="step reveal" data-n="01" style={{ transitionDelay: ".05s" }}>
            <div className="step-icon"><svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>
            <div className="step-t">Create Your Account</div>
            <p className="step-d">Register as a resident using your address in Sison, Pangasinan. Verification is instant at just ₱200/month.</p>
          </div>
          <div className="step reveal" data-n="02" style={{ transitionDelay: ".1s" }}>
            <div className="step-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg></div>
            <div className="step-t">Schedule a Pickup</div>
            <p className="step-d">Choose your waste type, pick a date, and confirm your address. Our team gets notified instantly.</p>
          </div>
          <div className="step reveal" data-n="03" style={{ transitionDelay: ".15s" }}>
            <div className="step-icon"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg></div>
            <div className="step-t">Track &amp; Confirm</div>
            <p className="step-d">Watch your pickup truck in real-time on your dashboard map. Get notified the moment it's completed.</p>
          </div>
        </div>
      </section>

      {/* ── MISSION & VISION ── */}
      <section className="mv-section">
        <div className="mv-inner">
          <div className="mv-card reveal" style={{ transitionDelay: ".05s" }}>
            <div className="mv-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3FAE6A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
            <div className="mv-tag">Our Mission</div>
            <p className="mv-text">To transform how communities manage waste — by making collection smarter, systems more transparent, and every citizen part of the solution.</p>
          </div>
          <div className="mv-card reveal" style={{ transitionDelay: ".12s" }}>
            <div className="mv-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3FAE6A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </div>
            <div className="mv-tag">Our Vision</div>
            <p className="mv-text">A world where waste is no longer a problem — but a managed system — where every household, collector, and local government works together in a seamless, data-driven loop.</p>
          </div>
        </div>
      </section>

      {/* ── FEATURES SCROLL STORY ── */}
      <div id="features-section" className="features-section-wrapper">
        <div className="feat-scroll-wrap" id="featScrollWrap">

          <div className="feat-scroll-left" id="featScrollLeft">
            <div className="feat-scroll-header">
              <div className="sec-label">Features</div>
              <h2 className="sec-h">Everything you need,<br /><span className="i">nothing you don't</span></h2>
            </div>
            <div className="feat-steps" id="featSteps">
              {[
                { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>, title: "Real-Time Pickup Tracking", desc: "Watch your garbage truck move live on an interactive map. Know exactly when it'll arrive — no more waiting by the gate all morning." },
                { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>, title: "Scheduled Pickups", desc: "Set recurring weekly or bi-weekly pickups so you never have to manually request. GreenLoop handles it automatically." },
                { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>, title: "Request History", desc: "Every pickup request, status, and date — all in one place. Filter by waste type, date, or status in seconds." },
              ].map((feat, i) => (
                <div key={i} className={`feat-step${i === 0 ? " feat-step--active" : ""}`} data-fi={i}>
                  <div className="fs-connector">
                    <div className="fs-dot"></div>
                    {i < 3 && <div className="fs-line"></div>}
                  </div>
                  <div className="fs-body">
                    <div className="fs-icon">{feat.icon}</div>
                    <div className="fs-title">{feat.title}</div>
                    <div className="fs-desc">{feat.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="feat-scroll-right">
            <div className="feat-vis-sticky" id="featVisSticky">

              {/* Visual 0: Live map tracking */}
              <div className="fvs-panel fvs-panel--active" id="fvs-0">
                <div className="fvs-label">Live Tracker</div>
                <div className="fvs-map">
                  <div className="fvs-map-grid"></div>
                  <svg className="fvs-map-svg" viewBox="0 0 300 200" fill="none">
                    <path d="M 40 160 Q 80 140 120 120 Q 160 100 190 90 Q 220 80 250 70" stroke="rgba(63,174,106,0.3)" strokeWidth="2" strokeDasharray="5 4"/>
                    <circle cx="250" cy="70" r="6" fill="#3FAE6A" opacity="0.3"/>
                    <circle cx="250" cy="70" r="10" fill="none" stroke="#3FAE6A" strokeWidth="1.5" opacity="0.4">
                      <animate attributeName="r" values="6;18;6" dur="2s" repeatCount="indefinite"/>
                      <animate attributeName="opacity" values="0.4;0;0.4" dur="2s" repeatCount="indefinite"/>
                    </circle>
                    <circle cx="250" cy="70" r="5" fill="#3FAE6A"/>
                    <circle cx="40" cy="160" r="5" fill="#F2C94C"/>
                    <circle cx="40" cy="160" r="9" fill="none" stroke="#F2C94C" strokeWidth="1.5" opacity="0.5"/>
                  </svg>
                  <div className="fvs-truck" id="fvsTruck">🚛</div>
                  <div className="fvs-map-label fvs-label-home">📍 Your home</div>
                  <div className="fvs-map-label fvs-label-depot">🏭 Depot</div>
                </div>
                <div className="fvs-info-row">
                  <div className="fvs-info-chip fvs-chip--green">✓ En Route</div>
                  <div className="fvs-info-text">Arriving in <strong>~12 mins</strong> · 3 stops away</div>
                </div>
              </div>

              {/* Visual 1: Schedule calendar */}
              <div className="fvs-panel" id="fvs-1">
                <div className="fvs-label">Pickup Schedule</div>
                <div className="fvs-cal">
                  <div className="fvs-cal-header">
                    <span>April 2026</span>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <span className="fvs-cal-nav">‹</span>
                      <span className="fvs-cal-nav">›</span>
                    </div>
                  </div>
                  <div className="fvs-cal-days">
                    {["Su","Mo","Tu","We","Th","Fr","Sa"].map(d => <span key={d}>{d}</span>)}
                  </div>
                  <div className="fvs-cal-grid">
                    <span className="fvs-day fvs-day--empty"></span>
                    {[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30].map(d => (
                      <span key={d} className={`fvs-day${[1,7,14,21,28].includes(d) ? " fvs-day--pickup" : ""}`}>{d}</span>
                    ))}
                  </div>
                  <div className="fvs-cal-legend">
                    <span className="fvs-leg-dot" style={{ background: "#3FAE6A" }}></span> Scheduled pickup
                  </div>
                </div>
                <div className="fvs-info-row">
                  <div className="fvs-info-chip fvs-chip--yellow">♻ Weekly</div>
                  <div className="fvs-info-text"><strong>4 pickups</strong> this month · auto-scheduled</div>
                </div>
              </div>

              {/* Visual 2: Request history */}
              <div className="fvs-panel" id="fvs-2">
                <div className="fvs-label">Request History</div>
                <div className="fvs-history">
                  <div className="fvs-hist-filters">
                    <span className="fvs-filter fvs-filter--on">All</span>
                    <span className="fvs-filter">Completed</span>
                    <span className="fvs-filter">Cancelled</span>
                  </div>
                  {[
                    { title: "General Waste", sub: "Apr 1, 2026 · Household", status: "Assigned", type: "assigned" },
                    { title: "General Waste", sub: "— · Household",           status: "Assigned", type: "assigned" },
                    { title: "Organic Waste", sub: "Mar 28, 2026 · Household", status: "Cancelled", type: "cancelled" },
                    { title: "General Waste", sub: "Mar 30, 2026 · Household", status: "Cancelled", type: "cancelled" },
                  ].map((row, i) => (
                    <div key={i} className="fvs-hist-row fvs-hist-row--in" style={{ animationDelay: `${i * 0.08}s` }}>
                      <div className="fvs-hist-ic" style={{ background: row.type === "assigned" ? "rgba(63,174,106,0.12)" : "rgba(192,57,43,0.1)" }}>
                        {row.type === "assigned"
                          ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3FAE6A" strokeWidth="2" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                          : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#c0392b" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                        }
                      </div>
                      <div className="fvs-hist-info">
                        <div className="fvs-hist-title">{row.title}</div>
                        <div className="fvs-hist-sub">{row.sub}</div>
                      </div>
                      <div className={`fvs-hist-badge fvs-badge--${row.type}`}>{row.status}</div>
                    </div>
                  ))}
                </div>
                <div className="fvs-info-row">
                  <div className="fvs-info-chip fvs-chip--green">4 requests</div>
                  <div className="fvs-info-text">Filtered &amp; sorted <strong>instantly</strong></div>
                </div>
              </div>

              <div className="fvs-dots">
                {[0,1,2].map(i => (
                  <div key={i} className={`fvs-dot${i === 0 ? " fvs-dot--on" : ""}`} data-fi={i}></div>
                ))}
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* ── COVERAGE ── */}
      <div className="cov-section" id="coverage">
        <div className="cov-inner">
          <div className="cov-top reveal">
            <div>
              <div className="sec-label">Coverage</div>
              <h2 className="sec-h">Serving <span className="i">28 Barangays</span><br />across Sison</h2>
            </div>
            <p style={{ fontSize: "15px", color: "rgba(255,255,255,0.5)", maxWidth: "300px", textAlign: "right", lineHeight: "1.6" }}>
              Every barangay gets equal, reliable service. Expanding to more municipalities in 2026.
            </p>
          </div>
          <div className="brgy-grid reveal">
            {[
              "Alibeng","Artacho","Asan Norte","Asan Sur","Bail","Bantay Insik","Bantay Panganiban","Biyabid","Calunetan","Camangaan","Cauringan","Dumalhog","Esperanza","Inmalog","Kabilaoan","Labayug","Paldit","Poblacion Norte","Poblacion Sur","Sagunto","San Alejandro","San Andres","San Isidro","San Pablo","San Pedro","San Roque","Tagamusing","Tombod",
            ].map((name, i) => (
              <div key={i} className="brgy">
                <div className="brgy-n">{String(i + 1).padStart(2, "0")}</div>
                <div className="brgy-l">Bgy. {name}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── TESTIMONIALS ── */}
      <section id="testimonials">
        <div className="reveal">
          <div className="sec-label">Testimonials</div>
          <h2 className="sec-h">Trusted by <span className="i">LGUs &amp; residents</span></h2>
          <p className="sec-p">Hear from the people and local governments making GreenLoop work every day.</p>
        </div>

        <div className="testi-group-label reveal">LGU Partners</div>
        <div className="testi-grid reveal">
          {[
            { initials: "LN", bg: "linear-gradient(135deg,#1a56db,#3b82f6)", name: "Engr. Liza Mae Navarro", role: "MENRO · LGU Sison, Pangasinan", quote: "GreenLoop has improved how we manage waste collection in Sison. With better visibility and tracking, our team can respond faster and operate more efficiently. It's a meaningful step toward a cleaner municipality." },
            { initials: "AV", bg: "linear-gradient(135deg,#1F6F4A,#3FAE6A)", name: "Mr. Adrian Velasco",      role: "MPDC · LGU Rosario, La Union",  quote: "What makes GreenLoop stand out is its data-driven approach. We can monitor requests, track performance, and make informed decisions. It brings structure and accountability to our waste management system." },
            { initials: "CR", bg: "linear-gradient(135deg,#a07010,#F2C94C)", name: "Ms. Camille Reyes",       role: "SWM Officer · LGU Agoo, La Union", quote: "GreenLoop encourages both efficiency and community participation. It helps us ensure that waste collection is organized, transparent, and aligned with our environmental goals.", textColor: "#0d1a10" },
          ].map((t, i) => (
            <div key={i} className="testi reveal" style={{ transitionDelay: `${0.05 + i * 0.05}s` }}>
              <div className="t-stars">★★★★★</div>
              <p className="t-q">"{t.quote}"</p>
              <div className="t-author">
                <div className="t-av" style={{ background: t.bg, color: t.textColor || undefined }}>{t.initials}</div>
                <div>
                  <div className="t-name">{t.name}</div>
                  <div className="t-role">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="testi-group-label reveal" style={{ marginTop: "60px" }}>Residents</div>
        <div className="testi-grid testi-grid--5 reveal">
          {[
            { initials: "JS", bg: "linear-gradient(135deg,#1F6F4A,#3FAE6A)", name: "Jasmine Santos",        role: "Rosario, La Union",   quote: "GreenLoop makes it so easy to request pickups. I used to worry about missing collection days, but now everything is scheduled and tracked. It really makes daily life more convenient." },
            { initials: "MR", bg: "linear-gradient(135deg,#153B2A,#1F6F4A)", name: "Mark Anthony Ramos",    role: "Sison, Pangasinan",   quote: "As a parent, I want a clean environment for my family. GreenLoop helps ensure our waste is collected properly and on time. It's simple, reliable, and very helpful." },
            { initials: "CV", bg: "linear-gradient(135deg,#1a56db,#3b82f6)", name: "Carla Mae Villanueva",  role: "Agoo, La Union",      quote: "I like how easy it is to use. Even for students like me, it's very straightforward. It also makes me more aware of how I manage my waste." },
            { initials: "EG", bg: "linear-gradient(135deg,#a07010,#F2C94C)", name: "Mrs. Elena Gutierrez",  role: "Sison, Pangasinan",   quote: "Running a small store means dealing with waste daily. GreenLoop helps me manage it better and keeps my surroundings clean. It's very practical for business owners.", textColor: "#0d1a10" },
            { initials: "CB", bg: "linear-gradient(135deg,#5c3d8f,#9b59b6)", name: "Lola Carmen Bautista",  role: "Sison, Pangasinan",   quote: "Hindi na ako nahihirapan mag-follow up ng basura. Madali na lang gamitin ang GreenLoop, at natutulungan pa kami na maging mas malinis ang aming lugar." },
          ].map((t, i) => (
            <div key={i} className="testi reveal" style={{ transitionDelay: `${0.05 + i * 0.05}s` }}>
              <div className="t-stars">★★★★★</div>
              <p className="t-q">"{t.quote}"</p>
              <div className="t-author">
                <div className="t-av" style={{ background: t.bg, color: t.textColor || undefined }}>{t.initials}</div>
                <div>
                  <div className="t-name">{t.name}</div>
                  <div className="t-role">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <div className="cta-wrap">
        <div className="cta-box reveal">
          <h2>Is your LGU ready<br /><span className="i">to join the loop?</span></h2>
          <p>Bring GreenLoop to your municipality. Give your residents a smarter, more transparent waste management system — and give your team the tools to manage it efficiently.</p>
          <div className="cta-btns">
            <button className="btn-cta" onClick={() => navigate("/admin-register")}>Register Your LGU →</button>
            <a href="#how" className="btn-cta-o">Learn more</a>
          </div>
        </div>
      </div>

      {/* ── FOOTER ── */}
      <footer>
        <div className="f-logo">
          <div className="f-logo-ic">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/>
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
            </svg>
          </div>
          <span className="f-logo-t">Green<span>Loop</span></span>
        </div>
        <div className="f-copy">© 2026 GreenLoop. Sison, Pangasinan.</div>
      </footer>

    </div>
  );
};

export default LandingPage;
