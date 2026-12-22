# Spec: Markets Dashboard (`/markets`)

Status: ready-for-agent

## Problem Statement

Sarah wants to track the market and the US economy in one place — the handful of numbers she actually cares about (S&P 500, Treasury yields, GDP, CPI, jobs, the Fed) with enough historical context to know whether today's reading is ordinary or striking. Today that means visiting several sites and holding benchmarks in her head. She also wants this to double as a public project on her personal website, linked from the homepage and projects page.

## Solution

A new public `/markets` page on the personal website: a market/economy dashboard that refreshes at most hourly (only when visited), showing six metric groups as cards — each with current stats and a historical chart with a dotted long-run-average reference line — topped by a short AI-written overview comparing current readings to their trailing norms. Metrics are defined in a registry so the list can grow by adding one config entry. Data comes from free sources (FRED, Yahoo Finance, multpl.com) with graceful degradation: a failed fetch shows the last good value with its as-of date, never a broken page.

## User Stories

1. As a site visitor, I want to see the S&P 500's current level and year-to-date return, so that I know where the equity market stands.
2. As a site visitor, I want to see the S&P 500's P/E ratio and earnings growth, so that I can judge valuation, not just price.
3. As a site visitor, I want to see 2-year, 10-year, and 30-year Treasury yields, so that I can read the rate environment.
4. As a site visitor, I want to see the 2s10s spread, so that I can see the yield-curve shape at a glance.
5. As a site visitor, I want to see real GDP growth both QoQ-annualized and YoY, so that I can gauge economic momentum.
6. As a site visitor, I want to see headline CPI YoY, core CPI YoY, and core CPI MoM, so that I can track inflation.
7. As a site visitor, I want to see the U3 unemployment rate, monthly payroll growth, and wage growth, so that I can read the labor market.
8. As a site visitor, I want to see the federal funds target range, so that I know the Fed's current stance.
9. As a site visitor, I want each metric group presented as a self-contained card (stats row + chart), so that I can scan one topic at a time.
10. As a site visitor, I want a historical chart in each card, so that I can see where we are relative to the past.
11. As a site visitor, I want a dotted reference line on charts showing the trailing long-run average, so that I can tell normal from unusual without prior knowledge.
12. As a site visitor, I want a short (≤100-word) overview at the top comparing current readings to their long-run norms, so that I get the state of the economy in one paragraph.
13. As a site visitor, I want each stat to show its as-of date/time, so that I know how fresh the data is.
14. As a site visitor, I want stale-but-labeled data instead of an error when a source is down, so that the page is always useful.
15. As a site visitor, I want the page to load fast from a server-side cache, so that I'm not waiting on six upstream APIs.
16. As a site visitor, I want the dashboard to be colorblind-friendly, so that chart series are distinguishable regardless of color vision.
17. As a site visitor, I want the page to work on mobile, so that I can check it from my phone.
18. As a site visitor, I want the dashboard to share the site's visual language but cleaner, so that charts are the focus and it still feels like part of the site.
19. As a site visitor, I want to reach the dashboard from the main nav, the homepage work section, and the projects page, so that it's discoverable as a project.
20. As the site owner, I want each metric defined by one registry entry (source, stats, chart, reference-line window, formatting), so that adding a new asset requires no new components.
21. As the site owner, I want the trailing-average window (default 30y) overridable per metric, so that norms reflect the appropriate regime per series.
22. As the site owner, I want data fetched only when someone visits (with a 1-hour cache), so that no background jobs run when nobody is looking.
23. As the site owner, I want the last good response persisted to a small file cache, so that upstream outages degrade to stale data rather than gaps.
24. As the site owner, I want each source to fail independently, so that one broken scrape doesn't take down the other cards.
25. As the site owner, I want the AI overview generated at most once per cache refresh with a templated-text fallback, so that cost is bounded and the strip never breaks the page.
26. As the site owner, I want API keys kept server-side in env vars, so that nothing sensitive ships to the client.
27. As the site owner, I want the site to remain deployable to a persistent Node host later without rework, so that going public is a non-event.

## Implementation Decisions

- New top-level route `/markets`, registered in the site's route/nav constants so the header picks it up; also linked from a homepage "work" row (its rows already carry an href) and from a projects-page card (project cards need a link field added — currently they have none).
- **Registry-driven metrics**: a metric registry module where each entry declares key, label, data source binding, stat definitions, chart series/type, reference-line window, and formatting. The six launch groups (S&P 500, Treasuries, GDP, CPI, Jobs, Fed) are the initial entries; extending the dashboard = adding entries.
- **Data sources** (all free):
  - FRED API (single free key, env var) for Treasuries (DGS2, DGS10, DGS30, T10Y2Y), GDP (A191RL1Q225SBEA QoQ-annualized, A191RO1Q156NBEA YoY), CPI (CPIAUCSL / CPILFESL using FRED's `units` param for YoY/MoM transforms server-side), jobs (UNRATE; PAYEMS with `units=chg`; CES0500000003 with `units=pc1`), and fed funds target (DFEDTARU/DFEDTARL).
  - `yahoo-finance2` npm (chart endpoint) for S&P 500 level and history; YTD computed from prior year-end close. Stooq CSV as keyless fallback.
  - multpl.com HTML-table scrape for S&P P/E and earnings growth (no free API exists); treated as the most fragile source and built to fail soft.
- **No market database**: charts render from API-served history; nothing is snapshotted or backfilled. The existing SQLite stays blog-only.
- **Caching**: visit-triggered revalidation with a 1-hour TTL (Next.js ISR semantics — first visitor after expiry triggers refetch, others get cached render). Additionally a "last good response" JSON file cache per source; on fetch failure the metric renders the cached value flagged stale with its as-of timestamp.
- **Primary seam**: one server-side assembly function — registry in, fully computed dashboard view model out (per-metric current values, changes, chart series, trailing-average reference values, staleness metadata, overview text). The page component only renders this model. All fetching goes through an injectable fetch layer so the network edge can be stubbed.
- **Derived values** computed at assembly: YTD return, trailing-N-year averages (default 30y, per-metric override), staleness flags. FRED-side transforms (YoY/MoM/change) use FRED's `units` parameter rather than local computation where available.
- **Charts**: Recharts. Line/area charts per card plus dotted reference lines. Okabe-Ito colorblind-safe palette. No pan/zoom interactivity in v1.
- **AI overview**: on cache refresh, current stats + trailing norms are sent to the Claude API (Haiku model) to produce a ≤100-word neutral overview comparing now vs norm; result cached alongside the data. Key in server env; on failure, fall back to deterministic templated text built from the same inputs. Never called client-side.
- **Design**: light theme, the site's existing paper/ink/mono token language, but cleaner and more whitespace-forward than other pages so charts dominate. Per-page CSS module, `data-theme="light"`, BodyTheme, standard page boilerplate (metadata from nav constants, sticky header with active key).
- Runs locally for now; architecture must keep working unchanged on a persistent Node host later (no dependency on serverless-incompatible patterns beyond what the site already has).

## Testing Decisions

- Good tests here assert **external behavior at the assembly seam**: given canned upstream HTTP responses, the returned dashboard model has the right computed stats (YTD math, 2s10s, YoY/MoM values passed through, trailing-30y averages, formatting inputs), correct staleness flags, and per-metric isolation (one source erroring yields a stale/fallback entry for that metric only, with the rest intact). No tests of internal helpers or rendering internals.
- Network edge stubbed at the injectable fetch layer — fake FRED/Yahoo/multpl/Claude payloads, not mocked internals. Last-good file-cache behavior tested against a temp directory.
- The repo has no test setup today; this feature introduces one (Vitest as the runner). UI/chart rendering stays untested, matching the site's existing zero-UI-test posture.
- Overview generation tested for: prompt-input assembly correctness and templated fallback when the model call fails (model call itself stubbed).

## Out of Scope

- Opinions/commentary section and blog integration (posts `subtitle` field, finance tagging, dashboard feed) — explicitly deferred.
- Deployment/hosting setup.
- News feed.
- Side-column "mental benchmark" annotations (replaced by chart reference lines).
- Interactive/pannable charts (lightweight-charts) — possible later addition for the S&P panel.
- Any auth/gating — the page is fully public.
- Historical data persistence / snapshot accumulation.

## Further Notes

- The metric list is expected to evolve; the registry is the contract for that.
- Yahoo's API is unofficial (no stability guarantee) and multpl is a scrape — both are accepted risks, mitigated by fail-soft rendering and the Stooq fallback for the S&P.
- FRED key: free instant signup, 120 req/min limit — far above this dashboard's ~12 series/hour worst case.
- Reference lines are computed from fetched history (trailing window), not hardcoded values.
- Grilling session (this conversation) is the source of all decisions above; seams confirmed by Sarah.
