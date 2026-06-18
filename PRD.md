# PRD — Freelancer Invoicing Web App

**Status:** Draft v0.1 · **Date:** 2026-06-18 · **Owner:** (you)
**Foundations:** [`research-summary.md`](research-summary.md) · [`personas.md`](personas.md) · [`journey-map.md`](journey-map.md) · [`CLAUDE.md`](CLAUDE.md)

> ⚠️ **Evidence note:** Personas and insights here are **assumption-based** (secondary research,
> not yet validated). Success-metric *targets* below are placeholders marked `[target TBD]` —
> set real baselines/targets once primary research and early usage data exist. Per `CLAUDE.md`:
> evidence over assumption; never present assumptions as confirmed facts.

---

## 1. Problem statement

Independent freelancers are experts at their craft and reluctant administrators. Getting paid —
not creating the invoice — is their real pain. After sending an invoice they face an anxious blind
spot ("did they even see it?"), and when payment is late they avoid chasing because it feels
awkward, which causes **self-inflicted late payment**. The existing options fail them at both ends:
full accounting software (QuickBooks/Xero tier) is expensive, jargon-heavy, and built for businesses
with a finance function, while the DIY fallback (Word/Google Docs templates, manual PDFs,
spreadsheets) offers no tracking, no status visibility, and no help chasing.

**The gap:** there is no calm, focused, jargon-free web tool that owns the *entire get-paid loop* —
create → send → track → get paid/chase — for a non-technical solo freelancer.

---

## 2. Goals & success metrics

### Product goals
1. Make creating and sending a professional invoice effortless and fast.
2. Eliminate the post-send blind spot with honest, real status visibility.
3. Remove the emotional labour of chasing overdue invoices.
4. Do all of the above without accounting jargon, without AI, accessibly, and privately.

### Non-goals (v1)
Expense tracking, tax filing/calculation, full bookkeeping, multi-user/team accounts, payroll,
accounting-software integrations, native mobile apps. *(Carried from `CLAUDE.md` scope.)*

### Success metrics

| Goal | Metric | Target |
|---|---|---|
| Effortless creation | Median time to create + send first invoice | **< 2 min** `[target TBD]` |
| Effortless creation | % of new users who send ≥1 invoice in first session (activation) | `[target TBD]` |
| Status visibility | % of sent invoices whose status is checked at least once | `[target TBD]` |
| Painless chasing | % of overdue invoices where a reminder is sent (vs. ignored) | `[target TBD]` |
| Faster payment | Median days-to-payment vs. user's self-reported prior baseline | **Reduce** `[target TBD]` |
| Retention | % of users invoicing again within 30 days | `[target TBD]` |
| Trust/quality | Task success rate for create→send→mark-paid in usability tests | **≥ 90%** `[target TBD]` |
| Accessibility | Automated + manual WCAG 2.1 AA audit | **0 AA violations** |

**Guardrail metrics (don't regress):** unintended/erroneous reminders sent; invoices lost to a
closed tab (should be ~0 via autosave); support contacts about "I'm confused / where's my data."

---

## 3. Target personas

Full detail in [`personas.md`](personas.md). Summary:

| Persona | One-liner | What v1 must nail for them |
|---|---|---|
| **Maya — Reluctant Creative** *(primary / tie-breaker)* | Low volume, low admin confidence; dreads the money part | Jargon-free template creation, honest status, painless chasing |
| **Daniel — Established Operator** | High volume, recurring clients, efficiency-driven; finds accounting tools overkill | Saved clients/items, duplicate & recurring invoices, glanceable overview |
| **Priya — New Side-Hustler** | Irregular volume, anxious about "doing it right" and privacy | Sensible defaults + plain guidance, professional output, visible privacy assurances |

> **Tie-breaker rule (`CLAUDE.md`):** when a decision is ambiguous, decide for **Maya** — the
> non-technical, time-poor solo freelancer who just wants to get paid and move on.

---

## 4. Functional requirements

Priority: **P0** = required for v1 launch · **P1** = fast-follow · **P2** = later.
Each requirement is testable. IDs are stable references for design/QA.

### 4.1 Account & onboarding
- **FR-1.1 (P0) — Guest-first start.** A user can create and preview an invoice without an account;
  account creation is required only before *sending* (so we can deliver and track it). No account
  wall blocks early exploration. *(Mirrors `CLAUDE.md` guest-first principle.)*
- **FR-1.2 (P0) — Lightweight sign-up.** Email-based sign-up only; no business/finance details
  required up front. Ask for sender details (name, optional business name, address, payment
  details) inline the first time they're needed, and remember them.
- **FR-1.3 (P1) — Sender profile.** User can edit saved sender details, logo, and default payment
  instructions/terms in one settings area.

### 4.2 Client management
- **FR-2.1 (P0) — Save clients.** Creating an invoice for a new client saves that client (name,
  email, billing address, optional notes) for reuse.
- **FR-2.2 (P0) — Reuse clients.** When creating an invoice, the user can select a saved client and
  have all known details auto-fill. (Serves Daniel's speed; removes Maya's re-entry pain.)
- **FR-2.3 (P1) — Edit/delete clients.** User can update or remove a saved client; existing invoices
  retain the details as sent (historical integrity).

### 4.3 Invoice creation
- **FR-3.1 (P0) — Create from a template, never a blank page.** New invoice opens pre-structured
  with sensible defaults (auto invoice number, today's issue date, a default due date based on
  default terms, e.g. Net 14/Net 30 — user-changeable).
- **FR-3.2 (P0) — Line items.** Add/edit/remove line items with description, quantity, unit price;
  line and invoice totals calculate automatically.
- **FR-3.3 (P0) — Taxes & discounts.** Optional tax (rate or flat) and discount per invoice, shown
  transparently in the total. *(Calculation only — no tax filing.)*
- **FR-3.4 (P0) — Currency.** Per-invoice currency selection; user-level default.
- **FR-3.5 (P0) — Notes / payment instructions.** Free-text field for payment details and a thank-you
  note; defaults pulled from sender profile.
- **FR-3.6 (P0) — Autosave drafts.** Work is autosaved continuously; closing the tab never loses an
  invoice. A "Drafts" list lets users resume. *(Directly addresses "stolen moments" finding.)*
- **FR-3.7 (P0) — Live preview.** User sees a professional, accurate preview of the final invoice
  while editing.
- **FR-3.8 (P1) — Duplicate invoice.** Create a new invoice from any past one in one action. (Daniel.)
- **FR-3.9 (P1) — Reusable line items.** Save/recall frequently used line items.
- **FR-3.10 (P0) — Plain-language guidance.** Inline, jargon-free helper text for unfamiliar fields
  (e.g. what "due date / payment terms" mean), dismissible. (Priya's "am I doing it right?")

### 4.4 Sending
- **FR-4.1 (P0) — Pre-send review.** A clear confirmation step shows exactly what will be sent and to
  whom before sending; user can go back and edit. No accidental sends.
- **FR-4.2 (P0) — Send by email.** Send the invoice to the client's email with a hosted view link
  and/or an attached/downloadable PDF. Confirmation of what was sent and to which address.
- **FR-4.3 (P0) — Professional, accessible output.** The generated invoice (PDF + hosted view) is
  clean, credible by default, and accessible (readable structure, real text not flattened images).
- **FR-4.4 (P0) — Resend / edit & resend.** User can resend, or edit and resend, with no dead-end
  states; the invoice history records each send.
- **FR-4.5 (P1) — Download / share link.** User can download the PDF or copy a shareable view link
  to deliver manually if they prefer.

### 4.5 Tracking & status
- **FR-5.1 (P0) — Honest status pipeline.** Each invoice has a single clear status:
  **Draft → Sent → Viewed → Paid → Overdue.** Statuses reflect only what we can truly confirm;
  **never fabricate a status.** *(Core trust rule from `CLAUDE.md`/research.)*
- **FR-5.2 (P0) — "Viewed" detection.** Mark an invoice "Viewed" when the client opens the hosted
  view link. If viewing cannot be reliably confirmed (e.g. PDF-only delivery), the status stays
  "Sent" rather than claiming "Viewed."
- **FR-5.3 (P0) — Overdue logic.** An unpaid invoice automatically becomes "Overdue" the day after
  its due date.
- **FR-5.4 (P0) — "What's owed" home view.** The default landing view leads with outstanding and
  overdue amounts and a list of who owes what — **not** a "create invoice" prompt. *(Finding 1.)*
- **FR-5.5 (P0) — Status not by colour alone.** Every status is conveyed by text + icon as well as
  colour (WCAG). *(Non-negotiable accessibility rule.)*
- **FR-5.6 (P1) — Filter & sort.** Filter/sort invoices by status, client, due date, amount.

### 4.6 Getting paid & chasing
- **FR-6.1 (P0) — Mark as paid.** One-action "mark as paid" (with optional payment date/amount for
  partials in P1); moves the invoice to Paid and updates the owed totals.
- **FR-6.2 (P0) — Ready-made reminders.** Pre-written, polite, professional reminder messages the
  user can send for overdue (and optionally upcoming-due) invoices in one action — removing the
  "what do I even say?" burden. *(Finding 2; copy is templated, **not AI-generated**.)*
- **FR-6.3 (P1) — User-controlled automated reminders.** Optional scheduled reminders (e.g. on
  due date, +7 days overdue). Automation is **transparent and reversible**: always visible, shows
  what will be sent and when, and is cancellable before it goes out. Off by default; opt-in per
  invoice or as a default. *(Honours automation-vs-control tension.)*
- **FR-6.4 (P0) — Positive close.** When an invoice is marked paid, give clear, affirming
  confirmation (close the loop on a positive note). *(Moment of truth.)*

### 4.7 Recurring invoices *(Daniel)*
- **FR-7.1 (P1) — Recurring schedule.** Set an invoice to repeat (e.g. monthly) for a saved client;
  the system creates the next invoice as a **draft for review** by default rather than auto-sending,
  keeping the user in control. (Auto-send is an explicit opt-in, P2.)

### 4.8 Error handling & recovery (cross-cutting)
- **FR-8.1 (P0) — No dead ends.** Every error (failed send, invalid email, network loss) shows a
  plain-language message and a clear recovery action. *(`CLAUDE.md`: no dead-end states.)*
- **FR-8.2 (P0) — Safe edits.** Editing a sent invoice prompts the user and records that a revised
  version was issued, preserving what the client originally received.

### 4.9 Privacy & data (cross-cutting)
- **FR-9.1 (P0) — Data minimisation.** Collect only data needed for the current step; nothing
  speculative. *(Privacy by design.)*
- **FR-9.2 (P0) — Plain-language transparency.** Tell the user, in plain words, what is stored and
  why (sender details, client details, invoice records), accessible at the point of entry.
- **FR-9.3 (P1) — User data control.** User can export and delete their data and their saved
  clients' data.

---

## 5. Non-functional requirements

- **NFR-1 — Platform.** Web app only; responsive, browser-first. *(No native app.)*
- **NFR-2 — Accessibility.** WCAG 2.1 AA across all flows: keyboard-complete, visible focus,
  semantic structure + labels, sufficient contrast, status never by colour alone, accessible forms
  with clear errors. Target **0 AA violations**.
- **NFR-3 — No AI.** No AI-generated content, suggestions, categorisation, or assistants anywhere.
  All logic is deterministic and explainable. *(Hard constraint.)*
- **NFR-4 — Privacy & security.** Sensitive financial/personal data handled per data-minimisation
  and transparency principles; secure storage and transport. *(Specific compliance regime — e.g.
  GDPR — `[verify]` with legal scope.)*
- **NFR-5 — Plain language.** No accounting jargon anywhere in the UI; readable by a non-technical
  solo freelancer.
- **NFR-6 — Performance/reliability.** Fast load and save; autosave must never lose user work.

---

## 6. Core user flow (v1 happy path)

```
Land on "What's owed" view
   └─ New invoice → pick/save client → add line items (autototals) → set due date/terms
        → live preview → PRE-SEND REVIEW → send (email + view link)
            → status: Sent → (client opens) → Viewed → [paid?] ──yes──► Mark Paid ► positive close
                                                            └──overdue──► one-tap polite reminder ► Paid
```
Every branch has a next action; no dead ends. Target: create→send in **under 2 minutes**.

---

## 7. Open questions / dependencies

1. **Payments:** Does v1 collect payment *in-app* (e.g. a pay-now link via a processor) or only
   *track* payment marked manually? This materially changes scope and "days-to-payment." `[decision needed]`
2. **"Viewed" mechanism** and its privacy implications need a concrete, honest technical approach.
3. **Compliance regime** (GDPR / other) to confirm for NFR-4.
4. **Success-metric baselines** require primary research + early usage data to set real targets.
5. Real persona validation to replace the assumption-based foundation.

---

*This PRD is intentionally scoped to the get-paid loop. Resist adding accounting features before
that loop is excellent — see "What to avoid" in [`CLAUDE.md`](CLAUDE.md).*
