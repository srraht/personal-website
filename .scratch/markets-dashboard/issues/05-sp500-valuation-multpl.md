# 05 — S&P valuation stats (multpl scrape)

**What to build:** The S&P card additionally shows P/E ratio and earnings growth, sourced by scraping multpl.com's HTML tables (no free API exists for these). The scrape is the most fragile source and must fail at metric level only.

**Blocked by:** 01 — Walking skeleton.

**Status:** ready-for-agent

- [ ] multpl fetcher parses P/E and earnings-growth values with as-of dates
- [ ] Values appear as stats on the S&P card
- [ ] Malformed/changed HTML → those stats degrade gracefully; card and page still render
- [ ] Seam tests: canned HTML → parsed values; mangled HTML → metric-level failure, no crash
