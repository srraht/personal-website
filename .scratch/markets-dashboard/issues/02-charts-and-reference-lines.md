# 02 — Charts + reference lines

**What to build:** The S&P card gains a historical line/area chart (Recharts) rendered from API-served history, with a dotted reference line at the trailing 30-year average (window overridable per registry entry). Chart colors use the Okabe-Ito colorblind-safe palette; cards sit in a responsive grid styled in the site's paper/ink/mono language but cleaner, chart-focused.

**Blocked by:** 01 — Walking skeleton.

**Status:** ready-for-agent

- [ ] S&P card shows a historical chart from the same fetched series as the stats
- [ ] Dotted reference line = trailing average; default 30y window, per-metric override in registry
- [ ] Chart palette is Okabe-Ito; series distinguishable without color alone where feasible
- [ ] Responsive card grid: multi-column desktop, single column mobile
- [ ] Seam tests cover trailing-average computation incl. window override
