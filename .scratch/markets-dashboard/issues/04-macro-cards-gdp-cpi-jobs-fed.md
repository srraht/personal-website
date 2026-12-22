# 04 — Macro cards: GDP, CPI, Jobs, Fed

**What to build:** The remaining four cards as pure registry entries on the existing FRED fetcher — proving "add a metric = add an entry." GDP (QoQ-annualized + YoY), CPI (headline YoY, core YoY, core MoM), Jobs (U3, payroll change, wage growth YoY), Fed (funds target range). Full six-card grid live.

**Blocked by:** 03 — FRED source + Treasuries card.

**Status:** ready-for-agent

- [ ] Four new registry entries, zero new components or fetchers
- [ ] GDP: A191RL1Q225SBEA (QoQ ann.) + A191RO1Q156NBEA (YoY), chart w/ ref line
- [ ] CPI: CPIAUCSL YoY, CPILFESL YoY + MoM via FRED `units` transforms, chart w/ ref line
- [ ] Jobs: UNRATE, PAYEMS monthly change, CES0500000003 YoY, chart w/ ref line
- [ ] Fed: DFEDTARU/DFEDTARL rendered as a target range
- [ ] Seam tests per entry from canned payloads
