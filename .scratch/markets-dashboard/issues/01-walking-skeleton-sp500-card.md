# 01 — Walking skeleton: `/markets` with live S&P card

**What to build:** A visitor can open `/markets` from the main nav and see a light-themed dashboard page with one card: S&P 500 current level and YTD return, live from Yahoo Finance, with an as-of timestamp. Data is fetched server-side through the new metric registry → injectable fetch layer → dashboard assembly seam, cached for 1 hour and refetched only on visit. Introduces the test setup (Vitest) with seam tests.

**Blocked by:** None — can start immediately.

**Status:** ready-for-agent

- [ ] `/markets` route exists, registered in site route/nav constants; header shows it active
- [ ] Page follows site page conventions (metadata title, light theme, body theme, per-page styles)
- [ ] Metric registry exists with one S&P entry (source binding, stat definitions, formatting)
- [ ] Single assembly function returns the full dashboard view model; page only renders it
- [ ] All upstream calls go through an injectable fetch layer
- [ ] S&P level + YTD return computed from prior year-end close, shown with as-of date
- [ ] 1-hour visit-triggered cache (ISR semantics) — no background jobs
- [ ] Vitest runs via npm script; seam tests cover YTD math and model shape with stubbed HTTP
