# Café App – Usability Audit (Heuristic Evaluation)

**Method:** expert heuristic evaluation against Nielsen's 10 heuristics, by reading the prototype source (`src/`) and reviewing screenshots of the web preview. **No users were tested. No real-device, screen-reader or large-text run was done.** The "Usability Testing Skill" named in the brief is not installed in this session, so I used the standard heuristic-evaluation method instead.

**Evidence tags**
- **[O] Observed** – seen directly in the code or the preview.
- **[A] Assumption** – likely, but needs checking with real users or a device. Nothing tagged [A] is a finding.

**Severity (Nielsen, 0–4):** 0 not a problem · 1 cosmetic · 2 minor · 3 major (fix before launch) · 4 catastrophic (blocks use).

**Heuristics:** H1 Visibility of status · H2 Match with real world · H3 User control & freedom · H4 Consistency & standards · H5 Error prevention · H6 Recognition over recall · H7 Flexibility & efficiency · H8 Aesthetic & minimalist design · H9 Error recovery · H10 Help & documentation.

---

## 1. Executive summary

The core flow works end to end: browse → customize → cart → UPI → confirmation → track → cancel/receipt. Several things are done well (see §8). The biggest risks are not visual:

1. **Table number is hard-coded to "Table 05"** on every screen. The wrong table means the wrong delivery. [O]
2. **Cart, orders and history live only in memory.** A restart loses all of them. [O]
3. **Order status silently freezes when the network fails.** Users see old status as if it were current. [O]
4. **Help is a static message** and is missing from Menu, Cart and Payment, where people most need it. [O]
5. **Menu "Add"/stepper acts on the latest variant only.** Users cannot add a second variant (hot + iced) of the same drink from the list. [O]
6. **Home search only filters 4 category cards.** "latte" shows nothing and no message. [O]

| Severity | Count |
|---|---|
| 4 | 0 |
| 3 | 10 |
| 2 | 19 |
| 1 | 14 |

---

## 2. Issue log by journey

### J1 · Discovering the menu

| # | Screen | Problem | User impact | Sev | H | Recommended solution | Why | Tag |
|---|---|---|---|---|---|---|---|---|
| 1.1 | Home | Section subtitle reads "Recommended Restaurants with". | A café app talks about restaurants; looks like leftover copy and weakens trust. | 2 | H2 | Replace with café wording, e.g. "Offers for your table". | Copy should use the user's own context. | O |
| 1.2 | Menu / Home | Back-only access to Home. The tab bar has just Menu and Order, and the Home screen highlights "Menu". Offers can only be reached from Home. | Users cannot predict where Home or Offers is. | 2 | H4, H6 | Keep Menu as the root, show an Offers entry on Menu (banner or chip), and keep the back chevron. | One consistent way to reach each destination. | O |
| 1.3 | Menu | Rating "4.6 (9k+)" is identical on every item. | Looks fake; ratings stop helping choice. | 1 | H2 | Show real values, or hide ratings until real. | A signal that never varies carries no information. | O (placeholder data) |
| 1.4 | Menu | Photo style is inconsistent. Latte, Cappuccino and Americano use the new photos, Mocha and Cold Brew use older ones, and Chai, Cake and Smoothies use illustration tiles. | The list feels unfinished and uneven. | 1 | H4, H8 | One photo style per item, or one illustration style for all. | Visual consistency speeds scanning. | O |
| 1.5 | Menu | Price labels mix "From ₹180" and "₹140". | Users may not know that "From" means options change the price. | 1 | H2 | Keep "From", and show the starting size in the options sheet header. | Reduces price surprise. | O |
| 1.6 | Menu | Four category tabs fit exactly at 402 px with no scroll cue. | If a category is added or text is enlarged, tabs clip. | 2 | H5 | Make the tab row scroll with a fading edge. | Prevents future clipping. | O (fit) / A (growth) |
| 1.7 | Home | Tab bar auto-collapses on scroll. | Navigation can disappear while the user is still looking for it. | 1 | H1, H6 | Keep a minimal visible bar, or restore it on a small upward scroll. | Hidden navigation needs recall. | O (behaviour) / A (impact) |

### J2 · Searching for food

| # | Screen | Problem | User impact | Sev | H | Recommended solution | Why | Tag |
|---|---|---|---|---|---|---|---|---|
| 2.1 | Home | The search bar filters only the 4 category cards by title. "latte" returns an empty grid, with no empty state. | Looks broken; users give up. | 3 | H1, H9 | On submit, open Menu with the query pre-filled. Add an empty state. | Search should find what people type (items), not only categories. | O |
| 2.2 | Home vs Menu | Two different search behaviours. Home filters categories. Menu searches items across categories. | Same control, two outcomes. | 2 | H4 | Use one search model everywhere. | Consistency. | O |
| 2.3 | Menu | Search matches only name + description. "tea" does not find "chai"; spelling variants are not handled. | Missed results. | 2 | H2, H7 | Add synonyms and aliases (tea/chai, cold coffee/iced) and tolerate small typos. | Match the user's words. | O |
| 2.4 | Menu | Tapping a category tab clears the query. | Typed text is lost silently. | 1 | H3 | Keep the query, or show "Search cleared". | Avoid silent data loss. | O |
| 2.5 | Menu | No result count and no suggestions or recent searches. | More typing and recall. | 1 | H6, H7 | Show "3 results" and 3–4 suggestion chips. | Recognition over recall. | O |
| 2.6 | Menu | The empty state is helpful ("No matches… try latte, masala or mango"). | — | 0 | — | Keep. | — | O |

### J3 · Customizing an item

| # | Screen | Problem | User impact | Sev | H | Recommended solution | Why | Tag |
|---|---|---|---|---|---|---|---|---|
| 3.1 | Menu | After the first Add, the button becomes "− n +", which only changes the latest line. | A user wanting one hot and one iced latte cannot add the second from the list. The count shown may not match what they think. | 3 | H5, H3 | Make "+" re-open options when the item has choices. Show a "2 variants" chip that opens a list. | The control must do what it says for the whole item. | O |
| 3.2 | Menu / Item detail | Two paths into customizing. Add opens a bottom sheet. Tapping the card opens a full detail screen. | Two models for one task. | 2 | H4 | Pick one primary path. Keep the detail for info only. | Predictability. | O |
| 3.3 | Options sheet | A scrim tap closes the sheet and drops all choices without warning. | Lost customization. | 1 | H3, H5 | Keep choices while the sheet is closed, or ask only if the choices were changed. | Avoid accidental loss. | O |
| 3.4 | Options sheet | The CTA is disabled when a required option is missing. I did not verify whether a message says which option is missing. | The user may not know what blocks "Add". | 2 | H1, H9 | Show an inline "Choose a size" and scroll to the missing group. | Say what is wrong and how to fix it. | A (needs check) |
| 3.5 | Options sheet | Sold-out options are only caught in the Cart, which blocks payment. | The user finds out late. | 2 | H5 | Grey out the sold-out option in the sheet with a "Sold out" label. | Prevent the error. | O (cart check) / A (sheet) |
| 3.6 | Menu | Stepper segments are 30×32 pt, extended by `hitSlop` 8. The 32 pt-high "Add" is below the 44–48 pt guideline in places. | Mis-taps. | 2 | H5 | Raise to 44 pt effective, which the large Menu button already approaches. | WCAG 2.5.8 / platform guidance. | O |

### J4 · Adding items to the cart

| # | Screen | Problem | User impact | Sev | H | Recommended solution | Why | Tag |
|---|---|---|---|---|---|---|---|---|
| 4.1 | Cart | Reducing the quantity to 0 removes the line instantly, with no undo and no delete control. | Accidental removal. | 2 | H3 | Show "Item removed · Undo" for a few seconds. | Cheap recovery. | O |
| 4.2 | Cart | The empty cart shows plain text and a "View my orders" link, with no button to go to the menu. | Dead end. | 2 | H3, H6 | Add an illustration and a "Browse menu" button. | Always give a next step. | O |
| 4.3 | Cart | The cart exists only in memory. | An app restart or phone call can lose a built order. | 3 | H5 | Persist the cart locally. | Protects effort. | O |
| 4.4 | All | "Table 05" is hard-coded everywhere. There is no way to confirm or change it. | A wrong table number means a wrong delivery. | 3 | H5, H1 | Fill it from a QR scan or a one-time prompt. Show a confirm line in the Cart. | Protect the critical field. | O |
| 4.5 | Cart | There is no place for notes (no sugar, allergies). | Users resort to asking staff. | 2 | H7 | Add an optional note field. | Common café need; confirm with users. | A |
| 4.6 | Cart | The offer row adds a second decision to the cart (offers are prototype rules). | More to decide at the moment of paying. | 1 | H8 | Auto-suggest the best offer, with "Change". | Cut decisions. | O (flow) / A (impact) |

### J5 · Placing an order

| # | Screen | Problem | User impact | Sev | H | Recommended solution | Why | Tag |
|---|---|---|---|---|---|---|---|---|
| 5.1 | Payment | UPI is the only method. | Users without UPI cannot order. | 3 | H7 | Add "Pay at counter", and cards if the business allows. | Flexibility for all customers. | O (only UPI) / A (impact) |
| 5.2 | Payment | The BHIM, Pe and Paytm marks are text labels, not the real logos. | Slower recognition. | 1 | H6 | Use official brand assets. | Familiar marks. | O |
| 5.3 | Payment | The "confirming" and "slow" states exist, with a "Check status" link. | — | 0 | — | Keep. Check that failed or declined payments show a clear next step. | — | O (states) / A (copy) |
| 5.4 | Payment | I could not tell whether Back during "confirming" is safe or blocked. | The user might pay twice. | 3 | H5, H3 | Block Back and show "Don't close, confirming payment". | Prevent double charges. | A (needs check) |
| 5.5 | Payment | The Bill shows tax as 0 / no rows. | An unclear total can be wrong for real billing. | 1 | H2 | Confirm tax rules with the café before launch. | Billing accuracy. | O |

### J6 · Tracking the order and confirmation

| # | Screen | Problem | User impact | Sev | H | Recommended solution | Why | Tag |
|---|---|---|---|---|---|---|---|---|
| 6.1 | Track | If a status fetch fails the app silently keeps the last status. | Users trust a stale "Waiting" or "Preparing". | 3 | H1, H9 | Show "Last updated 2 min ago · Retry", with an offline banner. | Be honest about freshness. | O |
| 6.2 | Track / Orders | Words differ for the same state. The timeline says "Preparing", the badge says "Processing" for Accepted/Preparing/Ready, and the headline uses other phrases. | Confusing vocabulary. | 2 | H2, H4 | Use one set: Waiting → Accepted → Preparing → Ready → Served. | Consistency. | O |
| 6.3 | Track | There is no push or local notification for "Ready". | Users must keep the app open. | 2 | H1 | Notify on Accepted and Ready. | Status without staring. | A |
| 6.4 | Payment received | The header has no back, and only two exits (Track Order, Back to menu). | Acceptable. The user cannot go "back" to the cart by design. | 0 | — | Keep. | Avoids re-paying. | O |
| 6.5 | Track | A delayed notice exists when the café takes too long. | — | 0 | — | Keep. Add a "Call staff" button to the notice. | Gives the user an action. | O |
| 6.6 | Track | Status is shown in text, with badge colour as support. | — | 0 | — | Keep. | Not colour-only. | O |

### J7 · Cancelling an order

| # | Screen | Problem | User impact | Sev | H | Recommended solution | Why | Tag |
|---|---|---|---|---|---|---|---|---|
| 7.1 | Track | After the café accepts, the Cancel button disappears and the only route is "ask the staff". | No in-app control when the user needs one most. | 2 | H3 | Add a "Request change / call staff" button. | Keep an in-app route. | O |
| 7.2 | Track | The cancel window ("until the café accepts") is invisible and likely short. | The user may not get a chance. | 2 | H1 | Show the window state clearly ("Cancel available · café hasn't accepted yet"). | Explain the limit. | O |
| 7.3 | Track | Confirm dialog has "Cancel order" vs. its close option. The word "cancel" appears twice with opposite meanings. | Mis-taps. | 1 | H5 | Use "Yes, cancel order" and "Keep my order". | Clear wording. | O (word) / A (confusion) |
| 7.4 | Track | Refund shows "pending/refunded" and a note. I did not verify that the expected timeline is stated. | Anxiety about money. | 2 | H1 | Add the expected refund time and the reference number. | Reassure about money. | A (needs check) |
| 7.5 | Track | The cancel dialog verifies the latest status first and reports "accepted" or "error" separately. | — | 0 | — | Keep. | Good error prevention. | O |

### J8 · Accessing help

| # | Screen | Problem | User impact | Sev | H | Recommended solution | Why | Tag |
|---|---|---|---|---|---|---|---|---|
| 8.1 | Menu, Cart, Payment, Payment received | No help entry. It exists only on Orders, Track and Offers. | Help is missing at payment time. | 3 | H10 | Add the Help button to every header. | Help where problems happen. | O |
| 8.2 | Help dialog | One static message ("Please ask the café staff"). There is no call-staff action, no FAQ, and no order or table number. | Not actionable. | 3 | H10 | Add "Call staff to Table 05", plus 3–4 FAQs (payment, cancel, refund). | Help should solve, not redirect. | O |
| 8.3 | Help button | The "?" icon is small within a 44 pt amber circle and reads like a keyhole. | Low recognition. | 1 | H6 | Larger glyph, or a "Help" text label. | Recognition. | O |

### J9 · Receipts and order history

| # | Screen | Problem | User impact | Sev | H | Recommended solution | Why | Tag |
|---|---|---|---|---|---|---|---|---|
| 9.1 | Orders | Orders are stored in memory, and past orders are sample data. | History disappears. | 3 | H5 | Load from the café backend. | A prototype limitation to resolve before launch. | O |
| 9.2 | Orders | The current cart appears as a card inside the "Active" tab. | A cart is not an order; may confuse. | 2 | H2 | Keep it above the tabs as "Your cart", or remove it. | Distinguish cart from order. | O |
| 9.3 | Receipt | The receipt PDF/export is a prototype. | Cannot rely on it for billing. | 2 | H9 | Generate from real data. Offer Share. | Real receipts are needed. | O |
| 9.4 | Payment received | "View receipt" was removed, so receipts are reachable only through Orders. | Harder to find right after paying. | 1 | H6 | Keep as a secondary link, or note "Receipt in My Orders". | Discoverability. | O |
| 9.5 | Orders | No date grouping, search or filter. | Long lists are slow to scan. | 1 | H7 | Group by day. | Scales with use. | A |

---

## 3. Cross-cutting checks

### Accessibility
- **Touch targets** [O]: see 3.6. Small buttons exist; most primary buttons are 40–48 pt.
- **Text size** [O]: many fixed heights (tabs 50, buttons 40–48). I found no `allowFontScaling` or `maxFontSizeMultiplier` handling. With large system text, clipping is likely [A]. Severity 2.
- **Contrast** [A]: secondary text at 12–13 px on blush and white backgrounds was not measured. Placeholder text is documented at 4.5:1. Run a contrast check on `text.secondary`.
- **Screen readers** [O/A]: about 88 labels and roles exist. Not tested with VoiceOver or TalkBack. Check focus order in the options sheet and dialogs.
- **Motion** [O]: no reduced-motion handling for the ripple and press animations. Severity 1.
- **Colour** [O]: status always has text next to colour. Good.

### Missing states and edge cases
- Network error on menu load; slow network [A].
- Item sold out at menu level (only option-level exists) [O].
- Cart changes while paying (price or stock) [A].
- Café closed or not accepting orders [A].
- Payment declined, UPI app not installed [A].
- Same order cancelled by café (not by user) [A].
- Very long item names and large quantities [A].

### Cognitive load
- Cart has offers, items, bill and payment in one screen. Moderate [O].
- Offers have rules ("coffee + cake") that are learned only after tapping [O].
- Two cancel/help routes (in-app vs. staff) need one clear rule [O].

### Navigation consistency
- Back chevron: Menu, Cart, Payment, Track, Offers have it. Orders does not (it is a tab). Payment received intentionally has none [O].
- Cart is reachable only through the cart pill; there is no cart entry in the tab bar [O].
- Table label and header pattern is the same on most screens, which is good [O].

---

## 4. Heuristic scorecard (my judgement, not test data)

| Heuristic | Rating | Main reason |
|---|---|---|
| H1 Visibility of status | Needs work | Stale status without warning (6.1) |
| H2 Match with real world | Good | Plain café words; some copy errors (1.1, 6.2) |
| H3 User control | Needs work | No undo (4.1), no in-app change after accept (7.1) |
| H4 Consistency | Needs work | Search, add paths, status words |
| H5 Error prevention | Needs work | Table (4.4), variants (3.1), double pay (5.4) |
| H6 Recognition | Good | Clear cards, icons with labels |
| H7 Flexibility | Needs work | One payment method, weak search |
| H8 Minimalism | Good | Clean layouts |
| H9 Error recovery | Mixed | Cancel and payment are good; fetch failures are silent |
| H10 Help | Weak | Static, missing on key screens |

---

## 5. Prioritised fixes

**Do first (severity 3):** 4.4 table number · 4.3 / 9.1 persistence · 6.1 stale status · 8.1 + 8.2 help · 3.1 variants · 2.1 Home search · 5.1 payment options · 5.4 back during confirming (verify). That is 10 issues.

**Next (severity 2):** 6.2 status words · 7.1 / 7.2 cancel window · 4.1 undo · 4.2 empty cart · 3.2 one customize path · 2.2 / 2.3 search consistency and synonyms · 9.2 cart in Orders · font scaling.

**Later (severity 1):** copy, logos, ratings, motion, date grouping.

## 6. What to verify next with real users
Suggested tasks (not run yet): "Order two lattes, one hot and one iced", "Find tea", "Cancel just after paying", "Get help when payment seems stuck", "Find yesterday's receipt". Test on a real phone with large text and a screen reader.

## 7. Limits of this audit
Code and preview review only. No users, no device, no analytics, no backend. Anything tagged [A] is a hypothesis.

## 8. What already works
Clear empty state for search · cancel verifies the latest status · idempotent order creation · payment "slow" state with "Check status" · stale sold-out options block payment with a visible warning · status shown as text plus colour · most buttons are labelled for screen readers · consistent header, table label and bill card across Cart and Payment.

---

## 9. Fix status (after "fix all")

**Fixed in the prototype (tested in the web preview, not on a device):**
1.5/2.x/3.x/4.x/6.1/7.x/8.x/9.x: table number is now chosen in the Cart (4.4) · cart, table, note and your orders are saved and restored after a restart (4.3, 9.1 partly) · stale-status banner with Retry (6.1) · Help on Cart and Payment, with "Call staff" and 3 short answers (8.1, 8.2; call-staff is simulated without a backend) · "Add another version" on Menu items that already have a version in the cart (3.1) · Home search opens Menu with the typed word, and shows a message if no category matches (2.1, 2.2) · synonyms (tea→chai etc.), whole-word matching, result count and suggestion chips (2.3, 2.5) · Undo after removing an item (4.1) · empty cart has "Browse menu" (4.2) · note for the café (4.5) · clearer cancel wording, staff button after acceptance, refund timing note, visible cancel window text (7.1–7.4) · cart card shown above all Orders tabs and orders grouped by day (9.2, 9.5) · tab row scrolls (1.6) · text scaling capped at 130 % (cross-cutting) · bigger help glyph (8.3) · subtitle copy (1.1) · Back/swipe-back blocked while payment is confirming (5.4; the Back button was already blocked).

**Already fine when I checked:** sold-out options are greyed out in the options sheet (3.5) · missing required options are highlighted (3.4).

**Not changed, and why:**
- 5.1 Cards: not added (needs a payment provider). Pay at counter was tried and removed (your decision).
- 6.3 Push notifications: needs native push setup and a backend.
- 9.3 Real receipt PDF, 9.1 server-side order history: need the café backend.
- 5.2 Real UPI logos, 5.5 tax rules, 1.3 real ratings, 1.4 photos for Mocha/Cold Brew/Chai/Cake/Smoothies: need assets or data from the café.
- 1.2 Offers entry on Menu, 3.2 single customize path, 6.2 badge wording (Waiting/Processing): these are in your Figma design, so I kept them.
- 2.4 query cleared when tapping a tab: kept on purpose (results span all categories).
- 9.4 "View receipt" on Payment received: you asked to remove it earlier.
- Reduced-motion support: not done.
- Help button on the Menu header: not added, to keep the Figma header.

**Note:** a "Pay at counter" option was built and then removed at your request. UPI stays the only payment method.
