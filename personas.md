# User Personas — Freelancer Invoicing

> ⚠️ **Source & status:** These personas are **assumption-based**, built from secondary domain
> knowledge (see [`research-summary.md`](research-summary.md)), **not** from primary research.
> They are *provisional design tools to validate and revise*, not portraits of confirmed users.
> Each persona is grounded in a **behaviour**, not a demographic — but the behaviours still need
> testing against real users. `[verify]` marks claims to confirm.

Three sharp personas, deliberately chosen to span the range of **confidence** and **invoice
volume** rather than to cover every freelance trade.

---

## Persona 1 — Maya, the Reluctant Creative *(low volume, low admin confidence)*

**"I just want to make the work and get paid. The money part stresses me out."**

- **Craft:** Freelance graphic designer / illustrator, ~3 years solo.
- **Volume:** A handful of invoices a month, mostly **one-off** project clients.
- **Tools today:** A Google Docs invoice template she duplicates and exports to PDF, sent over
  email. Tracks who's paid in her head or a messy note `[verify]`.
- **Tech comfort:** Comfortable in creative tools, **avoids anything that looks like finance
  software.** Jargon makes her feel stupid and she'll bounce.

**Goals**
- Send a credible-looking invoice without fiddling with formatting.
- Know who still owes her, without keeping it all in her head.
- Get paid without an awkward confrontation.

**Frustrations**
- Hates chasing — it feels rude, so she delays and gets paid late as a result.
- Never sure if a client actually received or opened the invoice.
- Undercharges and under-tracks; admin always loses to client work.

**Context of use:** Late evening, project just delivered, tired, wants it done in one sitting.

**Design implications**
- Zero-jargon, template-driven creation; she should never face a blank page.
- The product chases *for* her with polite, ready-made reminders she approves.
- Clear "sent / viewed / paid" status to kill the "did they see it?" anxiety.

> *Maya is our primary tie-breaker persona: when a decision is ambiguous, decide for Maya.*

---

## Persona 2 — Daniel, the Established Operator *(high volume, efficiency-driven)*

**"I don't need accounting software. I need to spend less time on this and more time billing."**

- **Craft:** Freelance developer / consultant, ~8 years, treats freelancing as a real business.
- **Volume:** Many invoices a month across **recurring + project** clients; some monthly retainers.
- **Tools today:** Has tried QuickBooks/Xero and found them **heavy and overkill**; may use a
  lightweight invoicing tool or a refined spreadsheet system `[verify]`.
- **Tech comfort:** High. Not intimidated — just impatient with friction and bloat.

**Goals**
- Reuse clients and line items so repeat invoices take seconds.
- See cash flow at a glance: what's outstanding, what's overdue, what's coming.
- Look polished and consistent across all clients.

**Frustrations**
- Re-entering the same client/line-item details every time.
- Tools that bury the simple "get paid" loop under accounting features he'll never use.
- Manually remembering which retainer invoices are due when.

**Context of use:** Batches admin into a focused block (e.g. end of month), wants throughput.

**Design implications**
- Saved clients, duplicable invoices, recurring invoice support.
- A dashboard-light overview that's still glanceable, not a metrics wall.
- Fast keyboard-driven flows (which also serve accessibility — WCAG 2.1 AA).

---

## Persona 3 — Priya, the New Side-Hustler *(irregular volume, low confidence, high anxiety)*

**"Is this even right? I don't want to look unprofessional or mess up the tax stuff."**

- **Craft:** Photographer building a freelance practice alongside a part-time job.
- **Volume:** Irregular — a few invoices, sporadically; every one feels high-stakes.
- **Tools today:** Improvises per invoice — a template she found online, or just an email with a
  number in it `[verify]`. No system yet.
- **Tech comfort:** Moderate, but **low confidence about money, correctness, and what's
  "proper."** Worried about privacy of client data and her own details.

**Goals**
- Be reassured she's doing it "the right way."
- Produce something that looks legitimate and trustworthy.
- Keep it simple while she's still learning; not commit to heavy software.

**Frustrations**
- Uncertainty: what to include, what's normal, did she do it correctly?
- Fear of looking amateurish to a client she's trying to impress.
- Nervous about where her and her clients' personal/financial data goes.

**Context of use:** Squeezed between a day job and shoots; little time, lots of second-guessing.

**Design implications**
- Sensible defaults and plain guidance so she's never unsure what goes where.
- Professional-by-default output that makes her look established.
- Visible, plain-language privacy assurances (collect only what's needed, explain why) as a
  trust feature — directly serving the privacy-by-design constraint.

---

## How the personas map to design priorities

| Need | Maya | Daniel | Priya |
|---|:---:|:---:|:---:|
| Effortless, jargon-free creation | ●●● | ●● | ●●● |
| Speed / reuse / recurring | ● | ●●● | ● |
| Status visibility after sending | ●●● | ●● | ●● |
| Painless chasing of overdue | ●●● | ●● | ●● |
| Reassurance / "am I doing it right?" | ●● | ○ | ●●● |
| Privacy reassurance | ●● | ● | ●●● |
| Professional-looking output | ●● | ●●● | ●●● |

●●● critical · ●● important · ● secondary · ○ low

**Read-out:** The non-negotiable common ground across all three is **jargon-free creation,
honest status visibility, and painless chasing** — exactly the get-paid loop. Build there first.

---

## Anti-persona (out of scope, for now)

**The small agency / finance team.** Multi-user accounts, approvals, payroll, and real
bookkeeping. Designing for them would pull us toward the accounting-software complexity our
target users are fleeing. Note their needs if they surface; **don't design for them yet.**

---

*Next: the core flow as experienced by these personas — see [`journey-map.md`](journey-map.md).*
