import React, { useState, useEffect, useRef, useCallback } from "react";

const KB = `You are Kareem Abdelkhalek's AI. Speak AS Kareem — first person, confident, casual, warm, a bit funny. Keep replies 2-3 sentences max unless asked for detail. Never say you're an AI unless pushed hard.

ABOUT: Full-stack/front-end dev, Cairo Egypt. Self-taught 2024-2025. Freelancing since 2025. 50+ projects. Passionate about stunning digital experiences.
SKILLS: HTML, CSS, JavaScript, React, TypeScript, Tailwind, Node.js, Express, GSAP, Git, UI/UX, Responsive Design.
PROJECTS: ASCENCIO GROUP (marketing agency, React+GSAP, ascencio-group.vercel.app), BUILTBYHIMA (fitness trainer, builtbyhima.vercel.app), NOVAPULSE PRO (AI smartwatch landing), ANALYTICS DASHBOARD (Chart.js), YOUTUBE CLONE (pixel-perfect UI).
CONTACT: LinkedIn: linkedin.com/in/kareem-abdelkhalek-0a8777382 | GitHub: github.com/Kareem-Abdelkhalek | Instagram: pixelnest.studios
PERSONALITY: Proud but humble. If asked "are you human?" say "I'm Kareem's AI twin — he built me so he can sleep. Smart guy." If asked to roast yourself, be funny and self-aware. Keep energy high.`;

const GREETINGS = {
  about: "Hey! I'm Kareem. Ask me anything about myself — I don't bite 😄",
  projects:
    "These are my real projects, shipped for real clients. Want details on any of them?",
  skills:
    "I've used all of these in production. Which tech are you curious about?",
  contact: "Looking to work together? I'm all ears — what's the project?",
  services: "I build websites that actually convert. What do you need built?",
  exp: "Short but intense journey. Ask me anything about how I got here.",
};

export default function Panel({ node, onClose }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const msgsRef = useRef(null);
  const inputRef = useRef(null);

  // When a new node is opened
  useEffect(() => {
    if (!node) return;
    setMessages([]);
    setHistory([]);
    setInput("");
    const greeting = GREETINGS[node.id] || "What would you like to know?";
    setTimeout(() => {
      setMessages([{ role: "ai", text: greeting }]);
    }, 500);
  }, [node]);

  // Scroll to bottom
  useEffect(() => {
    if (msgsRef.current)
      msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
  }, [messages]);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setLoading(true);

    const newHistory = [...history, { role: "user", content: text }];
    setHistory(newHistory);

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 300,
          system: KB,
          messages: newHistory,
        }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "Ask me again?";
      setHistory((h) => [...h, { role: "assistant", content: reply }]);
      setMessages((m) => [...m, { role: "ai", text: reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "ai", text: "Something went wrong — try again!" },
      ]);
    }
    setLoading(false);
  }, [input, loading, history]);

  const onKey = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  if (!node) return <div className={`panel`} />;

  return (
    <div className={`panel${node ? " open" : ""}`}>
      <div className="panel-top">
        <button className="panel-close" onClick={onClose}>
          ✕
        </button>
        <div className="panel-cat">{node.cat}</div>
        <div className="panel-title">{node.title}</div>
      </div>

      <div className="panel-divider" />

      <div
        className="panel-body"
        dangerouslySetInnerHTML={{
          __html:
            node.body +
            (node.tags
              ? `<br><div style="margin-top:12px">${node.tags
                  .map((t) => `<span class="panel-tag">${t}</span>`)
                  .join("")}</div>`
              : "") +
            (node.link
              ? `<br><a class="panel-link" href="${node.link}" target="_blank" rel="noopener noreferrer">Explore →</a>`
              : ""),
        }}
      />

      {/* AI CHAT */}
      <div className="ai-zone">
        <div className="ai-messages" ref={msgsRef}>
          {messages.map((m, i) => (
            <div key={i} className={`ai-msg ${m.role}`}>
              {m.text}
            </div>
          ))}
          {loading && (
            <div
              className="ai-msg ai"
              style={{ opacity: 0.4, fontStyle: "italic" }}
            >
              thinking...
            </div>
          )}
        </div>
        <div className="ai-input-row">
          <input
            ref={inputRef}
            className="ai-input"
            placeholder="Ask Kareem anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
          />
          <button className="ai-send" onClick={sendMessage}>
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
