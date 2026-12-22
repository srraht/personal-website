# 03 — FRED source + Treasuries card

**What to build:** A second card: US Treasuries — 2y, 10y, 30y yields and the 2s10s spread — with a yields chart, powered by a new FRED fetcher (free API key from env, FRED's `units` parameter for server-side transforms). Demoable as two cards from two independent sources.

**Blocked by:** 01 — Walking skeleton; 02 — Charts + reference lines.

**Status:** ready-for-agent

- [ ] FRED fetcher reads key from env; missing key yields a clear metric-level error, not a crash
- [ ] Treasuries registry entry: DGS2/DGS10/DGS30 stats + T10Y2Y spread, yields chart w/ ref line
- [ ] Stats show as-of dates (FRED posts EOD next business day)
- [ ] Seam tests: canned FRED payloads → expected stats and chart series
