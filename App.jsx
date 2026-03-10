import { useState, useEffect, useRef } from "react";

// ── HELD Brand Tokens ──────────────────────────────────────────
const C = {
  sand: "#F5F0EB",
  sandDark: "#E8E0D8",
  charcoal: "#2C2C2C",
  warmGrey: "#6B6560",
  sage: "#7A8B6F",
  sageMuted: "#A3B096",
  sageLight: "#E8EDE4",
  terracotta: "#C17C5A",
  terracottaLight: "#F3E2D6",
  white: "#FFFFFF",
  blush: "#F0DDD3",
};

// ── Quiz Data ──────────────────────────────────────────────────
const CATEGORIES = {
  anticipation: {
    name: "Anticipation",
    description: "Foreseeing needs before they surface — planning meals, tracking schedules, predicting what's coming next.",
    color: C.sage,
    lightColor: C.sageLight,
  },
  identification: {
    name: "Identification",
    description: "Noticing what needs doing — the empty soap dispenser, the outgrown shoes, the form that's due Friday.",
    color: C.terracotta,
    lightColor: C.terracottaLight,
  },
  decision: {
    name: "Decision-Making",
    description: "Choosing what to do and how — which doctor, which brand, which approach to the meltdown at bedtime.",
    color: "#7B8FA1",
    lightColor: "#E2E8ED",
  },
  monitoring: {
    name: "Monitoring",
    description: "Tracking whether it actually happened — did the lunch get eaten, did the email get sent, is the prescription filled.",
    color: "#9B7FB5",
    lightColor: "#EDE6F3",
  },
  knowledge: {
    name: "Knowledge",
    description: "The research load — reading labels, learning about developmental stages, staying informed so you can brief everyone else.",
    color: "#C2955A",
    lightColor: "#F5EEDF",
  },
};

const QUESTIONS = [
  // ── Anticipation (4 questions) ──
  { id: 1, category: "anticipation", text: "I mentally run through tomorrow's schedule before I fall asleep." },
  { id: 2, category: "anticipation", text: "I notice we're running low on household items before anyone else does." },
  { id: 3, category: "anticipation", text: "I plan around other people's needs — meals, moods, transitions — without being asked." },
  { id: 4, category: "anticipation", text: "I carry a running mental list of things that need to happen this week." },
  // ── Identification (4 questions) ──
  { id: 5, category: "identification", text: "I'm usually the one who spots that something is broken, missing, or due." },
  { id: 6, category: "identification", text: "I notice when someone in the household needs something they haven't asked for yet." },
  { id: 7, category: "identification", text: "If a task isn't done, I'm the first to register that it's still undone." },
  { id: 8, category: "identification", text: "I pick up on changes in my child's behaviour that signal something is off." },
  // ── Decision-Making (4 questions) ──
  { id: 9, category: "decision", text: "Most household and family decisions pass through me — even when someone else could make them." },
  { id: 10, category: "decision", text: "I weigh multiple options for my family's wellbeing (food, health, activities) regularly." },
  { id: 11, category: "decision", text: "I feel responsible for choosing the 'right' approach to parenting situations." },
  { id: 12, category: "decision", text: "When something goes wrong, I'm the one who figures out the next step." },
  // ── Monitoring (4 questions) ──
  { id: 13, category: "monitoring", text: "I follow up on tasks I've asked others to do, because they often don't get completed otherwise." },
  { id: 14, category: "monitoring", text: "I track whether appointments, school events, and deadlines are actually met." },
  { id: 15, category: "monitoring", text: "I check that things have been done to the standard they need to be." },
  { id: 16, category: "monitoring", text: "Even when I delegate, I still carry the mental weight of making sure it happens." },
  // ── Knowledge (4 questions) ──
  { id: 17, category: "knowledge", text: "I research things for my family — health, education, development — often without anyone asking me to." },
  { id: 18, category: "knowledge", text: "I'm the one who reads the labels, checks the ingredients, and knows the side effects." },
  { id: 19, category: "knowledge", text: "Other people in my household rely on me to know the information they need." },
  { id: 20, category: "knowledge", text: "I brief my partner or family on things they need to know, because otherwise they wouldn't." },
];

const SCALE_OPTIONS = [
  { value: 1, label: "Rarely" },
  { value: 2, label: "Sometimes" },
  { value: 3, label: "Often" },
  { value: 4, label: "Almost always" },
  { value: 5, label: "Every single day" },
];

function getScoreBand(score) {
  if (score <= 50) return {
    band: "Light to Building",
    tagline: "Your load is present — but it hasn't taken over yet.",
    summary: "You carry cognitive load, but you still have capacity to notice it. That awareness is a resource. The fact that you took this quiz suggests you sense the weight growing — and you're right to pay attention now, before it becomes structural.",
    action: "This is the moment to build systems, not willpower. Small changes — externalising one recurring task, naming one invisible responsibility — compound faster than you think.",
  };
  if (score <= 70) return {
    band: "Significant",
    tagline: "You're carrying more than most people can see.",
    summary: "Your cognitive load is real, measurable, and almost certainly invisible to the people around you. You're not just doing tasks — you're holding the entire operating system of your household in your head. The gap between what you carry and what others perceive is where resentment, exhaustion, and disconnection grow.",
    action: "Redistribution isn't about asking for help. It's about making the invisible work visible — so other people can take genuine ownership, not just follow instructions you wrote.",
  };
  return {
    band: "Heavy to Critical",
    tagline: "This is unsustainable. And it's not your fault.",
    summary: "You're operating as the default infrastructure for your entire household. Every category of cognitive work — anticipating, noticing, deciding, tracking, researching — is running through you. This level of load affects sleep, decision-making, relationships, and identity. Research calls it 'cognitive labour inequality,' and your score confirms it.",
    action: "You don't need a better morning routine. You need structural redistribution — the kind that doesn't depend on someone else's willingness to 'help.' That's exactly what HELD is built for.",
  };
}

function getCategoryScore(answers, category) {
  const qs = QUESTIONS.filter(q => q.category === category);
  const total = qs.reduce((sum, q) => sum + (answers[q.id] || 0), 0);
  return { score: total, max: qs.length * 5, pct: Math.round((total / (qs.length * 5)) * 100) };
}

// ── Components ─────────────────────────────────────────────────

function ProgressBar({ current, total }) {
  const pct = ((current) / total) * 100;
  return (
    <div style={{ width: "100%", height: 3, background: C.sandDark, borderRadius: 2 }}>
      <div style={{ width: `${pct}%`, height: "100%", background: C.sage, borderRadius: 2, transition: "width 0.4s ease" }} />
    </div>
  );
}

function PhaseIntro({ onStart }) {
  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", justifyContent: "center", padding: "40px 24px", maxWidth: 520, margin: "0 auto" }}>
      <div style={{ marginBottom: 48 }}>
        <p style={{ fontFamily: "Georgia, serif", fontSize: 13, letterSpacing: "0.12em", textTransform: "uppercase", color: C.warmGrey, marginBottom: 12 }}>HELD</p>
        <h1 style={{ fontFamily: "Georgia, serif", fontSize: 32, lineHeight: 1.2, color: C.charcoal, fontWeight: 400, marginBottom: 24 }}>
          The Cognitive Load Assessment
        </h1>
        <div style={{ width: 40, height: 1, background: C.terracotta, marginBottom: 24 }} />
        <p style={{ fontSize: 16, lineHeight: 1.7, color: C.warmGrey, marginBottom: 16 }}>
          Twenty questions. Five categories. A number for something you've always felt but couldn't prove.
        </p>
        <p style={{ fontSize: 15, lineHeight: 1.7, color: C.warmGrey, marginBottom: 32 }}>
          This assessment measures cognitive load across five research-backed dimensions: anticipation, identification, decision-making, monitoring, and knowledge work. Based on the Daminger framework for invisible household labour.
        </p>
        <p style={{ fontSize: 13, color: C.warmGrey, opacity: 0.7, marginBottom: 40 }}>
          Takes about 4 minutes. Your results include a personalised category breakdown.
        </p>
      </div>
      <button
        onClick={onStart}
        style={{
          background: C.charcoal, color: C.sand, border: "none", padding: "16px 32px",
          fontSize: 15, letterSpacing: "0.04em", cursor: "pointer", fontFamily: "inherit",
          width: "100%", transition: "opacity 0.2s",
        }}
        onMouseEnter={e => e.target.style.opacity = 0.85}
        onMouseLeave={e => e.target.style.opacity = 1}
      >
        Begin assessment
      </button>
    </div>
  );
}

function PhaseQuestions({ answers, setAnswers, onComplete }) {
  const [currentQ, setCurrentQ] = useState(0);
  const q = QUESTIONS[currentQ];
  const selected = answers[q.id] || null;
  const containerRef = useRef(null);

  function handleSelect(value) {
    const updated = { ...answers, [q.id]: value };
    setAnswers(updated);
    // auto-advance after short delay
    setTimeout(() => {
      if (currentQ < QUESTIONS.length - 1) {
        setCurrentQ(currentQ + 1);
      } else {
        onComplete(updated);
      }
    }, 350);
  }

  function handleBack() {
    if (currentQ > 0) setCurrentQ(currentQ - 1);
  }

  const catInfo = CATEGORIES[q.category];

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", padding: "0 24px", maxWidth: 520, margin: "0 auto" }}>
      {/* Top bar */}
      <div style={{ paddingTop: 24, paddingBottom: 16, position: "sticky", top: 0, background: C.sand, zIndex: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <button
            onClick={handleBack}
            style={{ background: "none", border: "none", color: currentQ === 0 ? "transparent" : C.warmGrey, cursor: currentQ === 0 ? "default" : "pointer", fontSize: 14, padding: 0, fontFamily: "inherit" }}
            disabled={currentQ === 0}
          >
            ← Back
          </button>
          <span style={{ fontSize: 13, color: C.warmGrey }}>{currentQ + 1} / {QUESTIONS.length}</span>
        </div>
        <ProgressBar current={currentQ + 1} total={QUESTIONS.length} />
      </div>

      {/* Question */}
      <div ref={containerRef} style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingBottom: 60 }}>
        <p style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: catInfo.color, marginBottom: 16, fontWeight: 500 }}>
          {catInfo.name}
        </p>
        <p style={{ fontFamily: "Georgia, serif", fontSize: 22, lineHeight: 1.5, color: C.charcoal, marginBottom: 40, fontWeight: 400 }}>
          {q.text}
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {SCALE_OPTIONS.map(opt => {
            const isSelected = selected === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => handleSelect(opt.value)}
                style={{
                  display: "flex", alignItems: "center", gap: 14,
                  padding: "14px 18px",
                  background: isSelected ? C.charcoal : C.white,
                  color: isSelected ? C.sand : C.charcoal,
                  border: `1px solid ${isSelected ? C.charcoal : C.sandDark}`,
                  cursor: "pointer", fontSize: 15, fontFamily: "inherit",
                  textAlign: "left", transition: "all 0.15s ease",
                  borderRadius: 2,
                }}
              >
                <span style={{
                  width: 24, height: 24, borderRadius: "50%",
                  border: `2px solid ${isSelected ? C.sand : C.sandDark}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0, fontSize: 12, fontWeight: 600,
                  background: isSelected ? C.sage : "transparent",
                  color: isSelected ? C.white : C.warmGrey,
                  transition: "all 0.15s ease",
                }}>
                  {opt.value}
                </span>
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PhaseEmail({ onSubmit, score }) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const band = getScoreBand(score);

  function handleSubmit(e) {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
      // In production: POST to ConvertKit here
      setTimeout(() => onSubmit(email), 600);
    }
  }

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", justifyContent: "center", padding: "40px 24px", maxWidth: 520, margin: "0 auto" }}>
      <div style={{ textAlign: "left" }}>
        <p style={{ fontFamily: "Georgia, serif", fontSize: 13, letterSpacing: "0.12em", textTransform: "uppercase", color: C.warmGrey, marginBottom: 20 }}>Your results are ready</p>
        <h2 style={{ fontFamily: "Georgia, serif", fontSize: 26, lineHeight: 1.3, color: C.charcoal, fontWeight: 400, marginBottom: 16 }}>
          Your cognitive load is {band.band.toLowerCase()}.
        </h2>
        <p style={{ fontSize: 15, lineHeight: 1.7, color: C.warmGrey, marginBottom: 32 }}>
          Enter your email to see your full category breakdown and receive <em>Cognitive Unload for Mothers</em> — a research-grounded guide to naming and redistributing invisible work.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Your email"
          required
          style={{
            padding: "14px 16px", fontSize: 15, border: `1px solid ${C.sandDark}`,
            background: C.white, color: C.charcoal, fontFamily: "inherit",
            outline: "none", borderRadius: 2, width: "100%", boxSizing: "border-box",
          }}
          onFocus={e => e.target.style.borderColor = C.sage}
          onBlur={e => e.target.style.borderColor = C.sandDark}
        />
        <button
          type="submit"
          disabled={submitted}
          style={{
            background: submitted ? C.sage : C.charcoal, color: C.sand,
            border: "none", padding: "16px 32px", fontSize: 15,
            letterSpacing: "0.04em", cursor: submitted ? "default" : "pointer",
            fontFamily: "inherit", transition: "all 0.3s ease", borderRadius: 2,
          }}
        >
          {submitted ? "Preparing your results…" : "See my results"}
        </button>
      </form>

      <button
        onClick={() => onSubmit(null)}
        style={{
          background: "none", border: "none", color: C.warmGrey, fontSize: 13,
          cursor: "pointer", marginTop: 20, padding: 0, fontFamily: "inherit",
          opacity: 0.6, textDecoration: "underline", textUnderlineOffset: 3,
        }}
      >
        Skip — just show my results
      </button>
    </div>
  );
}

function CategoryBar({ name, pct, color, lightColor }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: C.charcoal }}>{name}</span>
        <span style={{ fontSize: 13, color: C.warmGrey }}>{pct}%</span>
      </div>
      <div style={{ width: "100%", height: 6, background: lightColor, borderRadius: 3 }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 3, transition: "width 0.8s ease" }} />
      </div>
    </div>
  );
}

function PhaseResults({ answers, score }) {
  const band = getScoreBand(score);
  const categoryScores = Object.keys(CATEGORIES).map(key => ({
    key, ...CATEGORIES[key], ...getCategoryScore(answers, key),
  }));
  categoryScores.sort((a, b) => b.pct - a.pct);
  const topCategory = categoryScores[0];

  return (
    <div style={{ minHeight: "100dvh", padding: "48px 24px 80px", maxWidth: 520, margin: "0 auto" }}>
      {/* Score header */}
      <div style={{ marginBottom: 40 }}>
        <p style={{ fontFamily: "Georgia, serif", fontSize: 13, letterSpacing: "0.12em", textTransform: "uppercase", color: C.warmGrey, marginBottom: 8 }}>
          HELD Cognitive Load Assessment
        </p>
        <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginBottom: 8 }}>
          <span style={{ fontFamily: "Georgia, serif", fontSize: 56, color: C.charcoal, fontWeight: 400, lineHeight: 1 }}>
            {score}
          </span>
          <span style={{ fontSize: 16, color: C.warmGrey }}> / 100</span>
        </div>
        <p style={{ fontSize: 18, color: C.charcoal, fontWeight: 500, marginBottom: 4 }}>{band.band}</p>
        <div style={{ width: 40, height: 1, background: C.terracotta, margin: "16px 0" }} />
        <p style={{ fontFamily: "Georgia, serif", fontSize: 18, lineHeight: 1.5, color: C.charcoal, fontWeight: 400, fontStyle: "italic" }}>
          {band.tagline}
        </p>
      </div>

      {/* Summary */}
      <div style={{ background: C.white, padding: 24, marginBottom: 32, border: `1px solid ${C.sandDark}`, borderRadius: 2 }}>
        <p style={{ fontSize: 15, lineHeight: 1.75, color: C.charcoal, marginBottom: 16 }}>{band.summary}</p>
        <p style={{ fontSize: 14, lineHeight: 1.7, color: C.warmGrey }}>{band.action}</p>
      </div>

      {/* Category Breakdown */}
      <div style={{ marginBottom: 40 }}>
        <h3 style={{ fontFamily: "Georgia, serif", fontSize: 18, color: C.charcoal, fontWeight: 400, marginBottom: 24 }}>
          Your category breakdown
        </h3>
        {categoryScores.map(cat => (
          <CategoryBar key={cat.key} name={cat.name} pct={cat.pct} color={cat.color} lightColor={cat.lightColor} />
        ))}
      </div>

      {/* Top category insight */}
      <div style={{ background: topCategory.lightColor, padding: 24, marginBottom: 32, borderLeft: `3px solid ${topCategory.color}`, borderRadius: 2 }}>
        <p style={{ fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", color: topCategory.color, marginBottom: 8, fontWeight: 600 }}>
          Your highest category
        </p>
        <p style={{ fontFamily: "Georgia, serif", fontSize: 17, color: C.charcoal, fontWeight: 400, marginBottom: 8 }}>
          {topCategory.name} — {topCategory.pct}%
        </p>
        <p style={{ fontSize: 14, lineHeight: 1.7, color: C.warmGrey }}>
          {topCategory.description}
        </p>
      </div>

      {/* Knowledge insight (always shown) */}
      {topCategory.key !== "knowledge" && (
        <div style={{ background: C.white, padding: 24, marginBottom: 32, border: `1px solid ${C.sandDark}`, borderRadius: 2 }}>
          <p style={{ fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", color: CATEGORIES.knowledge.color, marginBottom: 8, fontWeight: 600 }}>
            The category nobody names
          </p>
          <p style={{ fontSize: 14, lineHeight: 1.7, color: C.warmGrey }}>
            <strong style={{ color: C.charcoal }}>Knowledge</strong> — the research load, the briefing, the staying-informed-before-being-asked — is the most invisible category of cognitive labour. Your score here was {getCategoryScore(answers, "knowledge").pct}%. Most women carry this load alone without realising it has a name.
          </p>
        </div>
      )}

      {/* Guide CTA */}
      <div style={{ background: C.sageLight, padding: 24, marginBottom: 16, borderRadius: 2 }}>
        <p style={{ fontFamily: "Georgia, serif", fontSize: 17, color: C.charcoal, fontWeight: 400, marginBottom: 8 }}>
          Cognitive Unload for Mothers
        </p>
        <p style={{ fontSize: 14, lineHeight: 1.7, color: C.warmGrey, marginBottom: 16 }}>
          A research-grounded guide to naming, measuring, and redistributing the invisible work you just quantified. Personalised to your score range.
        </p>
        <button
          style={{
            background: C.sage, color: C.white, border: "none",
            padding: "12px 24px", fontSize: 14, cursor: "pointer",
            fontFamily: "inherit", letterSpacing: "0.03em", borderRadius: 2,
          }}
        >
          Download the guide
        </button>
      </div>

      {/* HELD waitlist CTA */}
      <div style={{ background: C.charcoal, padding: 24, borderRadius: 2, marginBottom: 32 }}>
        <p style={{ fontFamily: "Georgia, serif", fontSize: 17, color: C.sand, fontWeight: 400, marginBottom: 8 }}>
          The quiz named the problem. HELD is the structure.
        </p>
        <p style={{ fontSize: 14, lineHeight: 1.7, color: C.sandDark, marginBottom: 16 }}>
          HELD is a system for making invisible work visible — and redistributable. Five modules. Built on the same research behind this assessment.
        </p>
        <button
          style={{
            background: C.terracotta, color: C.white, border: "none",
            padding: "12px 24px", fontSize: 14, cursor: "pointer",
            fontFamily: "inherit", letterSpacing: "0.03em", borderRadius: 2,
          }}
        >
          Join the waitlist →
        </button>
      </div>

      {/* Share */}
      <div style={{ textAlign: "center", paddingTop: 16, paddingBottom: 32 }}>
        <p style={{ fontSize: 14, color: C.warmGrey, marginBottom: 12 }}>
          Send this to someone who needs a number, not a feeling.
        </p>
        <button
          onClick={() => {
            if (navigator.share) {
              navigator.share({ title: "HELD Cognitive Load Assessment", text: `I scored ${score}/100 on the HELD Cognitive Load Assessment. Take it yourself:`, url: window.location.href });
            } else {
              navigator.clipboard?.writeText(window.location.href);
            }
          }}
          style={{
            background: "none", border: `1px solid ${C.sandDark}`, color: C.charcoal,
            padding: "10px 20px", fontSize: 13, cursor: "pointer", fontFamily: "inherit",
            borderRadius: 2,
          }}
        >
          Share the quiz
        </button>
      </div>

      {/* Footer */}
      <div style={{ borderTop: `1px solid ${C.sandDark}`, paddingTop: 24, textAlign: "center" }}>
        <p style={{ fontSize: 12, color: C.warmGrey, opacity: 0.6 }}>
          HELD — The mental load has to live somewhere.
        </p>
        <p style={{ fontSize: 11, color: C.warmGrey, opacity: 0.4, marginTop: 4 }}>
          held.app · {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────

export default function HELDQuiz() {
  const [phase, setPhase] = useState("intro"); // intro | questions | email | results
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(0);

  function handleQuestionsComplete(finalAnswers) {
    const total = QUESTIONS.reduce((sum, q) => sum + (finalAnswers[q.id] || 0), 0);
    setScore(total);
    setPhase("email");
    window.scrollTo(0, 0);
  }

  function handleEmailSubmit(email) {
    // In production: POST email + score to ConvertKit
    if (email) {
      console.log("Email captured:", email, "Score:", score);
    }
    setPhase("results");
    window.scrollTo(0, 0);
  }

  return (
    <div style={{ background: C.sand, minHeight: "100dvh", fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', WebkitFontSmoothing: "antialiased", color: C.charcoal }}>
      {phase === "intro" && <PhaseIntro onStart={() => { setPhase("questions"); window.scrollTo(0, 0); }} />}
      {phase === "questions" && <PhaseQuestions answers={answers} setAnswers={setAnswers} onComplete={handleQuestionsComplete} />}
      {phase === "email" && <PhaseEmail onSubmit={handleEmailSubmit} score={score} />}
      {phase === "results" && <PhaseResults answers={answers} score={score} />}
    </div>
  );
}