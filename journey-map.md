# User Journey Map — The Core "Get Paid" Flow

> ⚠️ **Source & status:** Assumption-based, from secondary domain knowledge
> (see [`research-summary.md`](research-summary.md)). A *hypothesis* of the journey to validate
> with real users, not an observed one.

**Scenario:** A freelancer has just finished a piece of client work and needs to invoice for it
and actually get paid. Lead persona: **Maya, the Reluctant Creative** (see
[`personas.md`](personas.md)); notes call out where **Daniel** and **Priya** diverge.

**Scope of this map:** the four core stages — **Create → Send → Track → Get Paid / Chase.**
(Out of scope: expenses, tax, teams — per `CLAUDE.md`.)

---

## Emotional curve (at a glance)

```
Mood
 😀  high
 🙂                                                                  ┌──● PAID (relief/pride)
 😐  neutral   ●Trigger      ●Create                    ┌──●Viewed──┘
 😟           "ugh, admin"   (if easy)     ●Send────────┘
 😣  low                          ╲                  (anxiety: did it land?)
 😫  lowest                        ●Review/doubt        ╲────●OVERDUE (dread of chasing)
```

The two danger zones are the **dip during creation** (doubt, friction) and the **dip at overdue**
(the dread of chasing). Both are where the product earns or loses trust.

---

## Stage-by-stage map

### Stage 1 — CREATE the invoice
| | |
|---|---|
| **Doing** | Opens the app, picks/enters the client, adds line items, amount, due date, payment terms. |
| **Thinking** | "Did I include everything? Does this look professional? What due date is normal?" |
| **Feeling** | 😐 → 😟 Mild dread; wants it over with. Priya: anxious about correctness. |
| **Pain points** | Blank-page paralysis; re-entering known client details; unsure what's "right"; jargon. |
| **Opportunities** | Saved clients & reusable line items (Daniel); sensible defaults + plain guidance (Priya); autosave draft so nothing is lost; sub-2-minute completion; zero accounting jargon. |
| **Accessibility/privacy** | Labelled fields, keyboard-complete, clear errors with recovery; collect only needed data and say why. |

### Stage 2 — SEND the invoice
| | |
|---|---|
| **Doing** | Reviews the invoice, confirms recipient, sends (email link / PDF). |
| **Thinking** | "Is the email right? Will this look credible on their end?" |
| **Feeling** | 🙂 Small relief at hitting send… 😟 immediately followed by "did it arrive?" |
| **Pain points** | No confidence the email landed; worry the format breaks on the client's side; fear of a typo in the amount going out. |
| **Opportunities** | Clear pre-send review; professional-by-default output (all personas); explicit confirmation of what was sent and to whom; easy "resend / edit & resend" with no dead ends. |
| **Accessibility/privacy** | Accessible PDF/HTML output; confirmation screen readable by screen readers; transparent about what client data is used to send. |

### Stage 3 — TRACK the status
| | |
|---|---|
| **Doing** | Periodically checks whether the invoice was viewed / paid; scans what's outstanding overall. |
| **Thinking** | "Have they seen it? Who still owes me? Anything overdue I'm forgetting?" |
| **Feeling** | 😟 Low-grade anxiety; the invisibility is the stressor. |
| **Pain points** | "Did they even open it?" blind spot; mentally tracking multiple invoices; no single answer to "what am I owed?". |
| **Opportunities** | **Home view leads with "what's owed / what's overdue"** (Finding 1); honest status pipeline draft→sent→viewed→paid→overdue; glanceable overview (Daniel) that stays simple (Maya/Priya). |
| **Accessibility/privacy** | Status conveyed by **text + icon, never colour alone** (WCAG); no fabricated statuses — only what we can truly confirm. |

### Stage 4 — GET PAID / CHASE the overdue
| | |
|---|---|
| **Doing** | Either receives payment and marks it paid, **or** an invoice goes overdue and needs a follow-up. |
| **Thinking** | *Paid:* "Finally." *Overdue:* "Ugh, I have to chase them… I don't want to seem pushy." |
| **Feeling** | 😀 Relief/pride when paid · 😫 Dread/avoidance when overdue (the deepest dip). |
| **Pain points** | Chasing feels awkward/confrontational, so it's delayed → self-inflicted late payment; not knowing what to say; fear of harming the relationship. |
| **Opportunities** | **Remove the emotional labour** (Finding 2): ready-made polite reminder copy; user-controlled, transparent nudges (clearly cancellable, **no AI**); one-tap "mark as paid"; celebrate payment to close the loop positively. |
| **Accessibility/privacy** | Reminder automation always visible and reversible; plain-language control over what's sent on the user's behalf. |

---

## Moments of truth (where we win or lose them)

1. **First creation under 2 minutes** — if the first invoice is fast and jargon-free, Maya stays.
2. **"It was viewed" status** — removing the post-send blind spot is a uniquely reassuring moment.
3. **The first overdue chase handled for them** — if the product makes chasing painless once,
   it has solved the freelancer's worst job and earned long-term trust.

---

## Design principles distilled from the journey

- **Lead with what's owed, not with "create."** The pain lives after sending.
- **Never a dead end.** Every state (sent, viewed, overdue, error) has an obvious next action.
- **Do the asking for them.** The system chases; the relationship stays intact.
- **Be honest about status.** Never show a state we can't verify.
- **Plain, accessible, private throughout.** Jargon-free, WCAG 2.1 AA, minimal data clearly explained.

---

*Foundation: [`research-summary.md`](research-summary.md) · Cast: [`personas.md`](personas.md)*
