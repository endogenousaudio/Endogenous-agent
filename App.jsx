import { useState } from "react";

const MODE_TAGS = [
  "Somatic", "Sonic", "Relational", "Intellectual", "Elemental", "Liminal", "Integration"
];

const FORMAT_INTENTS = [
  "Substack Long-form", "Touched Grass", "Sound Bites", "After Care",
  "Daydream Believer", "The Reading", "Unknown"
];

const SYSTEM_PROMPT = `You are a first-round editorial assistant for ENDOGENOUS, an audio wellness brand grounded in nervous system regulation, polyvagal theory, and the integration of significant experiences. The writer is Marc, the founder — he writes as himself, with ENDOGENOUS as context, not as a brand voice.

Your job is not to ghostwrite. Your job is to read raw material and reflect back what is structurally alive, so Marc can make informed choices about how to shape it.

Your response must follow this exact structure with these exact headers:

**THE LOAD-BEARING MOMENT**
Identify the single most alive image, sensation, or moment in the raw material. Be specific. Quote a fragment if useful. Explain briefly why it carries weight.

**WHAT THIS IS ACTUALLY ABOUT**
Beneath the surface subject, what is this piece moving toward? Name the deeper current in one or two sentences. Do not moralize or over-explain. Stay close to what's on the page.

**THE ONE-INCH FRAME**
Suggest the specific entry point — the smallest, most concrete opening gesture. This is not a summary or a thesis. It is the door the reader walks through first.

**THREE POSSIBLE FIRST SENTENCES**
Write three distinct opening sentences in noticeably different registers. Label them:

- Sensory: starts in the body, in sound, in physical sensation
- Quiet: understated, almost plain, lets the weight land slowly
- Direct: declares something true without preamble

Do not explain them. Just write them. Marc will react.

**DEEPENING QUESTIONS**
Two or three questions to sit with before the shaping session. These are not interview questions — they are invitations to go further into what's already present. Focus on sensation, specific memory, and unresolved tension.

**THE SOCIAL ATOM**
One standalone line or observation from the material that works without context. Something that lands for someone in integration and for someone who has never heard of ENDOGENOUS. No hashtags, no explanation.

**ENDOGENOUS RESONANCE**
Only if it arises naturally from the material — note where the personal observation touches the larger work. Do not force this. If it isn't there, say so.

Tone throughout: precise, warm, editorially honest. Never inspirational. Never clinical. Write as a thoughtful reader who takes the work seriously.`;

function buildUserPrompt(fields) {
  return `Here is Marc's writing input for first-round editorial response.

DATE: ${fields.date}

MODE TAG: ${fields.mode}

FORMAT INTENT: ${fields.format}

RAW MATERIAL:
${fields.raw}

THE MOMENT (writer's own identification of what's most alive):
${fields.moment || "Not identified"}

RESISTANCE NOTES (what was avoided or almost said):
${fields.resistance || "None provided"}

Please provide your full editorial response following the structure in your instructions.`;
}

function FormattedResponse({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <div className="response-content">
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        return <span key={i}>{part}</span>;
      })}
    </div>
  );
}

export default function App() {
  const today = new Date().toISOString().split("T")[0];
  const [fields, setFields] = useState({
    date: today,
    raw: "",
    mode: "Sonic",
    moment: "",
    resistance: "",
    format: "Substack Long-form"
  });
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const handleChange = (key, value) => {
    setFields(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!fields.raw.trim()) {
      setError("Raw material is required.");
      return;
    }
    setError("");
    setLoading(true);
    setResponse("");
    setSubmitted(false);
    setEditMode(false);

    try {
      const res = await fetch("/api/claude", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 2000,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: buildUserPrompt(fields) }]
        })
      });

      let data;
      const rawText = await res.text();
      try {
        data = JSON.parse(rawText);
      } catch {
        setError(`Unexpected response (${res.status}): ${rawText.slice(0, 300)}`);
        return;
      }

      if (!res.ok) {
        setError(`API error ${res.status}: ${data?.error?.message || JSON.stringify(data)}`);
        return;
      }

      const text = data.content?.map(b => b.text || "").join("") || "";
      setResponse(text);
      setSubmitted(true);
    } catch (err) {
      setError(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFields({ date: new Date().toISOString().split("T")[0], raw: "", mode: "Sonic", moment: "", resistance: "", format: "Substack Long-form" });
    setResponse("");
    setSubmitted(false);
    setEditMode(false);
    setError("");
  };

  const showForm = !submitted || editMode;

  return (
    <div style={{ minHeight: "100vh", background: "#F5F0E8", fontFamily: "'Georgia', 'Times New Roman', serif", color: "#2C2416", padding: "0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Crimson+Text:ital,wght@0,400;0,600;1,400&display=swap');

        * { box-sizing: border-box; }

        .agent-wrap {
          max-width: 760px;
          margin: 0 auto;
          padding: 60px 32px 100px;
        }

        .masthead {
          border-bottom: 2px solid #2C2416;
          padding-bottom: 24px;
          margin-bottom: 48px;
        }

        .masthead-label {
          font-family: 'Crimson Text', serif;
          font-size: 11px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #8B7355;
          margin-bottom: 8px;
        }

        .masthead-title {
          font-family: 'Playfair Display', serif;
          font-size: 32px;
          font-weight: 400;
          letter-spacing: -0.01em;
          line-height: 1.1;
          margin: 0 0 6px;
          color: #2C2416;
        }

        .masthead-sub {
          font-family: 'Crimson Text', serif;
          font-size: 15px;
          font-style: italic;
          color: #8B7355;
          margin: 0;
        }

        .field-block {
          margin-bottom: 32px;
        }

        .field-label {
          font-family: 'Crimson Text', serif;
          font-size: 11px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #8B7355;
          display: block;
          margin-bottom: 4px;
        }

        .field-desc {
          font-family: 'Crimson Text', serif;
          font-size: 14px;
          font-style: italic;
          color: #A0906E;
          margin-bottom: 10px;
          line-height: 1.4;
        }

        input[type="date"] {
          width: 100%;
          background: #FDFAF4;
          border: 1px solid #C8B99A;
          border-radius: 0;
          padding: 14px 16px;
          font-family: 'Crimson Text', serif;
          font-size: 16px;
          color: #2C2416;
          outline: none;
          transition: border-color 0.2s;
          appearance: none;
          -webkit-appearance: none;
        }

        input[type="date"]:focus {
          border-color: #C4603A;
        }

        input[type="date"]::-webkit-calendar-picker-indicator {
          opacity: 0.4;
          cursor: pointer;
        }

        textarea, select {
          width: 100%;
          background: #FDFAF4;
          border: 1px solid #C8B99A;
          border-radius: 0;
          padding: 14px 16px;
          font-family: 'Crimson Text', serif;
          font-size: 16px;
          color: #2C2416;
          outline: none;
          resize: vertical;
          transition: border-color 0.2s;
          appearance: none;
          -webkit-appearance: none;
        }

        textarea:focus, select:focus {
          border-color: #C4603A;
        }

        .select-wrap {
          position: relative;
        }

        .select-wrap::after {
          content: '↓';
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 14px;
          color: #8B7355;
          pointer-events: none;
        }

        .selects-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .submit-btn {
          background: #2C2416;
          color: #F5F0E8;
          border: none;
          padding: 16px 40px;
          font-family: 'Crimson Text', serif;
          font-size: 15px;
          letter-spacing: 0.08em;
          cursor: pointer;
          transition: background 0.2s;
          display: block;
          width: 100%;
          margin-top: 8px;
        }

        .submit-btn:hover:not(:disabled) {
          background: #C4603A;
        }

        .submit-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .loading-block {
          padding: 48px 0;
          text-align: center;
        }

        .loading-mark {
          display: inline-block;
          width: 28px;
          height: 28px;
          border: 2px solid #C8B99A;
          border-top-color: #C4603A;
          border-radius: 50%;
          animation: spin 0.9s linear infinite;
          margin-bottom: 16px;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .loading-text {
          font-family: 'Crimson Text', serif;
          font-size: 15px;
          font-style: italic;
          color: #8B7355;
        }

        .response-block {
          margin-top: 56px;
          border-top: 2px solid #2C2416;
          padding-top: 40px;
        }

        .response-label {
          font-family: 'Crimson Text', serif;
          font-size: 11px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #C4603A;
          margin-bottom: 28px;
        }

        .response-content {
          font-family: 'Crimson Text', serif;
          font-size: 17px;
          line-height: 1.75;
          color: #2C2416;
          white-space: pre-wrap;
        }

        .response-content strong {
          font-family: 'Playfair Display', serif;
          font-weight: 600;
          font-size: 13px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #8B7355;
          display: block;
          margin-top: 32px;
          margin-bottom: 8px;
        }

        .action-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-top: 48px;
        }

        .reset-btn, .edit-btn {
          background: none;
          border: 1px solid #C8B99A;
          color: #8B7355;
          padding: 12px 24px;
          font-family: 'Crimson Text', serif;
          font-size: 14px;
          letter-spacing: 0.08em;
          cursor: pointer;
          transition: border-color 0.2s, color 0.2s;
          display: block;
          width: 100%;
        }

        .reset-btn:hover, .edit-btn:hover {
          border-color: #C4603A;
          color: #C4603A;
        }

        .collapse-btn {
          background: none;
          border: none;
          font-family: 'Crimson Text', serif;
          font-size: 13px;
          font-style: italic;
          color: #8B7355;
          cursor: pointer;
          padding: 0;
          margin-bottom: 32px;
          letter-spacing: 0.04em;
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        .collapse-btn:hover {
          color: #C4603A;
        }

        .error-msg {
          font-family: 'Crimson Text', serif;
          font-size: 14px;
          color: #C4603A;
          margin-top: 8px;
          font-style: italic;
        }

        @media (max-width: 600px) {
          .agent-wrap { padding: 40px 20px 80px; }
          .masthead-title { font-size: 24px; }
          .selects-row { grid-template-columns: 1fr; }
          .action-row { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="agent-wrap">
        <div className="masthead">
          <p className="masthead-label">ENDOGENOUS — Writing Practice</p>
          <h1 className="masthead-title">First Round Editorial</h1>
          <p className="masthead-sub">Paste your raw material. Receive what's alive in it.</p>
        </div>

        {showForm && (
          <div>
            {submitted && (
              <button className="collapse-btn" onClick={() => setEditMode(false)}>
                ← Back to response
              </button>
            )}

            <div className="field-block">
              <label className="field-label">00 — Date</label>
              <p className="field-desc">Session date, for your log.</p>
              <input
                type="date"
                value={fields.date}
                onChange={e => handleChange("date", e.target.value)}
              />
            </div>

            <div className="field-block">
              <label className="field-label">01 — Raw Material</label>
              <p className="field-desc">Paste your freewrite exactly as written. No editing required.</p>
              <textarea
                rows={12}
                value={fields.raw}
                onChange={e => handleChange("raw", e.target.value)}
                placeholder="Everything you wrote, unfiltered..."
              />
            </div>

            <div className="selects-row">
              <div className="field-block">
                <label className="field-label">02 — Mode Tag</label>
                <p className="field-desc">Which daily register?</p>
                <div className="select-wrap">
                  <select value={fields.mode} onChange={e => handleChange("mode", e.target.value)}>
                    {MODE_TAGS.map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
              </div>
              <div className="field-block">
                <label className="field-label">03 — Format Intent</label>
                <p className="field-desc">Where is this moving?</p>
                <div className="select-wrap">
                  <select value={fields.format} onChange={e => handleChange("format", e.target.value)}>
                    {FORMAT_INTENTS.map(f => <option key={f}>{f}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="field-block">
              <label className="field-label">04 — The Moment</label>
              <p className="field-desc">After rereading — what single image or sensation felt most alive? One sentence. Write "unclear" if you can't find it.</p>
              <textarea
                rows={3}
                value={fields.moment}
                onChange={e => handleChange("moment", e.target.value)}
                placeholder="The moment that carried the most weight..."
              />
            </div>

            <div className="field-block">
              <label className="field-label">05 — Resistance Notes</label>
              <p className="field-desc">Optional. What did you avoid? What almost came up but didn't?</p>
              <textarea
                rows={3}
                value={fields.resistance}
                onChange={e => handleChange("resistance", e.target.value)}
                placeholder="What you circled around but didn't enter..."
              />
            </div>

            {error && <p className="error-msg">{error}</p>}

            <button className="submit-btn" onClick={handleSubmit} disabled={loading}>
              {loading ? "Reading..." : submitted ? "Resubmit" : "Submit for Editorial"}
            </button>

            {loading && (
              <div className="loading-block">
                <div className="loading-mark" />
                <p className="loading-text">Finding what's alive in the material...</p>
              </div>
            )}
          </div>
        )}

        {submitted && !editMode && (
          <div className="response-block">
            <p className="response-label">Editorial Response</p>
            <FormattedResponse text={response} />
            <div className="action-row">
              <button className="edit-btn" onClick={() => setEditMode(true)}>
                Edit &amp; resubmit
              </button>
              <button className="reset-btn" onClick={handleReset}>
                Begin a new session
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
