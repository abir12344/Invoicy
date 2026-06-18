# CLAUDE.md

## What this is

A **UX research and synthesis** project for a **web app that helps freelancers send and
track invoices** — without forcing them into full accounting software.

> **Core promise:** Get paid for the work you've done, with the least admin possible.
> Create an invoice, send it, and always know who owes you what — no accountant, no jargon.

This phase is **research, not a build**. The primary deliverable is **synthesised insight**:
personas, user stories, and actionable recommendations grounded in the research. Any prototype
work is secondary and only in service of validating an insight.

## Research goal

> Synthesise research data into **personas**, **user stories**, and **actionable insights**
> that tell us how to design invoicing that fits how freelancers actually work.

Everything we produce should ladder up to a design or product decision. Avoid insight that
is true but unactionable.

## Who we're designing for

**Independent freelancers** — designers, writers, developers, consultants, photographers,
tradespeople, and similar one-person operations.

Assume by default:

- **Non-technical.** They are experts in their craft, not in finance or software. No accounting
  vocabulary (no "accounts receivable", "reconciliation", "aging report") in the UI.
- **Time-poor and context-switching.** They do invoicing *between* client work, often late,
  often on the day a project ends or a payment is overdue. Admin competes with billable hours.
- **Solo.** No finance team, no assistant. They are the salesperson, the worker, and the
  bookkeeper at once.
- **Cash-flow sensitive.** Late payments hurt them directly and personally. "Who owes me money
  right now?" is the question that matters most.

When a decision is ambiguous, decide for the **non-technical, time-poor solo freelancer who
just wants to get paid and move on.**

## Scope of the first exploration

The end-to-end "get paid" loop, kept deliberately narrow:

1. **Create** an invoice quickly (client, line items, amount, due date).
2. **Send** it to a client.
3. **Track** its status — draft, sent, viewed, paid, overdue.
4. **Know what's owed** at a glance, and chase what's overdue.

In scope as research surface: reminders/nudges for overdue invoices, recurring invoices,
saved clients, and simple status visibility.

**Out of scope for now** (note if research surfaces them, but don't design them yet): expense
tracking, tax filing, full bookkeeping, multi-user/team accounts, payroll, accounting-software
integrations, mobile-native apps.

## Hard constraints (treat as non-negotiable)

- **Web app only.** No native mobile app. Design responsively, but the target is the browser.
- **WCAG compliant (target WCAG 2.1 AA).** Accessibility is a requirement, not a polish step:
  - Sufficient colour contrast; never use colour alone to convey status (paid/overdue must also
    have text/icon).
  - Full keyboard operability; visible focus states; logical tab order.
  - Proper semantic structure, labels, and ARIA where needed; works with screen readers.
  - Forms have clear labels, error messages, and recovery paths.
- **Data privacy by design.** Invoices contain personal and financial data (names, addresses,
  amounts, sometimes tax IDs). Collect only what's needed, be explicit about what's stored and
  why, and make data handling understandable to a non-technical user. Treat privacy as a trust
  feature, not fine print.
- **No AI capabilities.** No AI-generated content, suggestions, auto-categorisation, or
  assistants anywhere in the product. Solutions must work through clear, deterministic design.

## Research deliverables (what "done" looks like)

1. **Personas** — grounded in the research, not invented. Each persona ties to real behaviours,
   goals, frustrations, and the context in which they invoice. Prefer 2–3 sharp personas over
   many shallow ones.
2. **User stories** — in the form *"As a [persona], I want to [goal], so that [outcome]."*
   Each should be traceable to a persona and a research finding, and be specific enough to
   design against.
3. **Actionable insights** — each insight pairs a **finding** with a **"so we should…"**
   design/product implication. An insight without an implication is just an observation.

## Working principles

- **Evidence over assumption.** Tie claims back to the data. When something is an assumption or
  a gap, label it as such rather than presenting it as a finding.
- **Synthesise, don't just summarise.** Look for patterns, tensions, and surprises across the
  data — not a restatement of what each source said.
- **Actionable or it doesn't ship.** Every persona trait and insight should change a design
  decision. If it wouldn't, cut it.
- **Plain language.** Write for the freelancer, not for accountants or designers. The same
  no-jargon bar that applies to the UI applies to our artefacts.
- **One focused direction at a time.** Don't sprawl across features; go deep on the get-paid loop.

## Tone of the product (informs personas & stories)

Calm, reassuring, plain-spoken, respectful of the user's time. Like a **dependable assistant
who handles the boring part of getting paid** — not enterprise finance software, and not a
playful toy. Every screen should answer one question clearly: *what do I need to do to get paid?*

## What to avoid

- Accounting-software complexity, dashboards dense with metrics, or finance jargon.
- Personas that are demographic stereotypes with no behavioural grounding.
- Insights that restate the obvious or can't be acted on.
- Designing out-of-scope features (expenses, tax, teams) before the core loop is solid.
- Anything that relies on AI, or that treats accessibility/privacy as optional.

## Repo notes

- Not a git repository.
- This folder is a **separate exploration**. The parent directory holds unrelated work —
  the **Hungry** beauty-booking exploration (`../HungrApp.jsx`, `../CLAUDE.md`) and other
  personal files. Those are **not** part of this project; don't edit them as part of this work.
