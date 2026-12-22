# 06 — Resilience: last-good cache + fail-soft + Stooq fallback

**What to build:** The dashboard never breaks when a source does. Every successful source response is persisted to a small last-good JSON file cache; on fetch failure the metric renders the cached value clearly flagged stale with its as-of timestamp. One source failing leaves all other cards intact. S&P quotes gain a keyless Stooq CSV fallback if Yahoo fails.

**Blocked by:** 03 — FRED source + Treasuries card.

**Status:** ready-for-agent

- [ ] Last-good response persisted per source; location configurable (temp dir in tests)
- [ ] Fetch failure + last-good present → stale value shown with stale flag + as-of date
- [ ] Fetch failure + no last-good → metric-level empty/error state; page and other cards fine
- [ ] Yahoo failure falls through to Stooq for S&P price series
- [ ] Seam tests cover: outage w/ cache, outage w/o cache, partial outage isolation, fallback path
