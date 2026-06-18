# Research Summary — Freelancer Invoicing

> ⚠️ **Source & status:** This synthesis is built from **secondary / domain knowledge** about
> how freelancers invoice (widely reported industry patterns), **not** from primary research with
> our own users. Treat every finding below as an **assumption to validate**, not a confirmed fact.
> Figures are directional ranges from publicly reported studies and are flagged `[verify]`.
> Replace with primary data before making irreversible product bets.

---

## 1. The problem in one line

Freelancers are experts at their craft and reluctant administrators. Invoicing sits at the
collision point of those two truths: it's the step that actually gets them paid, but it competes
with billable work, triggers anxiety, and is poorly served by tools built for accountants.

---

## 2. The five forces shaping invoicing behaviour

### Finding 1 — Getting paid late is the defining pain, not creating the invoice
Late and non-payment is the most consistently reported stressor for freelancers; a large share
report being paid late at least sometimes, and many have written off unpaid work entirely `[verify]`.
The emotional weight isn't the document — it's the **waiting and the uncertainty** afterward.

- **So we should:** make *tracking and chasing* a first-class part of the product, not an
  afterthought bolted onto invoice creation. The home screen should answer "who owes me money
  right now?" before it offers "create a new invoice."

### Finding 2 — Chasing payment is emotionally uncomfortable
Freelancers routinely delay following up on overdue invoices because it feels awkward,
confrontational, or "unprofessional" to chase a client they want to keep `[verify]`. The result
is *self-inflicted* late payment — the money is owed, but the freelancer won't ask.

- **So we should:** remove the emotional labour. Pre-written, polite, professional reminder
  copy and gentle automation (clearly user-controlled, **no AI**) let the *system* do the asking
  so the relationship stays intact.

### Finding 3 — Accounting software is overkill and intimidating
Full bookkeeping tools (the QuickBooks/Xero tier) are widely seen by solo freelancers as
expensive, jargon-heavy, and built for businesses with a finance function. Many freelancers
fall back to **Word/Google Docs templates, manual PDFs, or spreadsheets** precisely to avoid
that complexity `[verify]`.

- **So we should:** win on *focus and plainness*. Do the get-paid loop extremely well, use zero
  accounting jargon, and never expose features that imply "you need to be an accountant."

### Finding 4 — Invoicing happens in stolen moments, between client work
Admin is squeezed into the edges of the day — late at night, on the last day of a project,
right after finishing deliverables. The freelancer is tired, context-switching, and wants to be
done `[verify]`.

- **So we should:** optimise for **speed and resumability**. Reuse saved clients and past line
  items, autosave drafts, and make a complete invoice creatable in well under a couple of minutes.
  Never lose work to a closed tab.

### Finding 5 — "Did they even see it?" — status invisibility breeds anxiety
After sending, freelancers often have no idea whether the email landed, was opened, or is sitting
unread. That blind spot drives both anxiety and premature/awkward follow-ups `[verify]`.

- **So we should:** give clear, honest invoice **status** (draft → sent → viewed → paid → overdue),
  and never fake a status we can't actually confirm. Visibility is the trust feature.

---

## 3. Cross-cutting tensions

- **Professional vs. personal.** Freelancers want invoices that look credible and established,
  yet the business *is* one person. The tone must be professional without pretending to be a
  big company.
- **Automation vs. control.** They want chasing handled for them, but fear an automated message
  going out at the wrong moment to a sensitive client. Automation must be **transparent and
  reversible** — always visible, always cancellable.
- **Simplicity vs. growth.** Today they have a handful of clients; some are growing. Keep the
  core dead-simple while not boxing in the freelancer who adds recurring clients.

---

## 4. What this means for design (actionable insights)

| # | Insight (finding) | So we should (implication) |
|---|---|---|
| 1 | The pain is getting paid, not making the invoice | Lead with a "what's owed / what's overdue" view, not a create button |
| 2 | Chasing is emotionally hard | Provide ready-made polite reminders + user-controlled nudges; remove the awkwardness |
| 3 | Accounting tools feel like overkill | Radically focused scope, zero jargon, plain-language everything |
| 4 | Invoicing is done tired, in stolen moments | Saved clients/items, autosaved drafts, sub-2-minute creation, no lost work |
| 5 | Post-send status is invisible | Honest status pipeline (draft→sent→viewed→paid→overdue); never fake status |
| 6 | Invoices carry sensitive financial data | Privacy by design: collect only what's needed, explain storage plainly, make it a trust signal |
| 7 | Users span ability and confidence levels | WCAG 2.1 AA throughout; status never by colour alone; full keyboard + screen-reader support |

---

## 5. Constraints carried from `CLAUDE.md`

- **Web app only** — responsive, browser-first.
- **WCAG 2.1 AA** — accessibility is a requirement, not polish.
- **Privacy by design** — invoices hold names, addresses, amounts, sometimes tax IDs.
- **No AI** — every solution must be deterministic and explainable.

---

## 6. Open questions for primary research

These are the gaps that secondary knowledge **cannot** close — prioritise them in real studies:

1. How do *our* target freelancers currently invoice, tool by tool, step by step?
2. What's the real distribution of one-off vs. recurring clients per freelancer?
3. Where exactly does follow-up break down — when do they give up chasing, and why?
4. What payment methods do their clients actually use / expect?
5. How much do they trust automated reminders sent on their behalf?
6. What does "looks professional" concretely mean to them on an invoice?
7. What accessibility needs exist in the actual user base (vision, motor, cognitive)?

---

*Next artefacts: see [`personas.md`](personas.md) and [`journey-map.md`](journey-map.md).*
