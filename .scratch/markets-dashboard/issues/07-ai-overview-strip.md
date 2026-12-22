# 07 — AI overview strip

**What to build:** A short strip at the top of the dashboard: a ≤100-word neutral overview comparing current readings to their trailing norms, written by the Claude API (Haiku), regenerated only when the hourly data cache refreshes and cached alongside it. If the model call fails, deterministic templated text built from the same inputs renders instead. API key server-side only.

**Blocked by:** 04 — Macro cards.

**Status:** ready-for-agent

- [ ] Overview appears above the card grid; ≤100 words; compares current vs trailing averages
- [ ] Generated at most once per cache refresh; cached with the dashboard model
- [ ] Claude API called server-side with Haiku; key from env; never exposed to client
- [ ] Model-call failure → templated fallback text; strip never breaks the page
- [ ] Seam tests: prompt-input assembly from the dashboard model; fallback path with stubbed call
