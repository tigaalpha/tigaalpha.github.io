# Funnel analytics (D4, owner 2026-11-30)

One path is measured end to end: **blog article → try a lesson → save progress → sign up → trial → purchase.**
Everything goes through `track()` in `analytics.ts` (GA4 via `window.gtag`, Consent Mode v2 decides what Google may store).

## Events

| Event | Sent from | Parameters |
|---|---|---|
| `article_view` | the reader script of every blog page (`scripts/build-blog-pages.mjs`, `gateHtml`), once per page view | `article_id`, `lang` |
| `lesson_start` | `startPractice()` in `use-practice-mode.ts`, after the guest preview check passes | `kind` ("drill"), `guest` |
| `lesson_complete` | `finishPractice()` in `use-practice-mode.ts`, when the result is set | `kind`, `guest`, `accuracy` (0-100) |
| `save_progress_click` | the guest "save progress" card on the lesson result page (`GuestSaveCard`, `guest-strips.tsx`) | `place` ("lesson_result") |
| `sign_up` | `App.tsx`, once per new account per device | `method` = `google` \| `email_link` \| `email_code` \| `password`, campaign tags |
| `login` | `App.tsx`, once per tab for an existing account | `method` (same four values) |
| `trial_start` | `App.tsx`, with `sign_up` when the new account is on the trial plan | `method`, campaign tags |
| `purchase` | `use-payment.ts` after a verified payment | `value`, `currency`, `transaction_id`, `plan` |

`sign_up` / `login` / `trial_start` / `purchase` existed before (Step 2.3); D4 changed only the `method` values (e-mail used to be the single word `email`) and added `article_id`.

## article_id

* Format `<lang>.<slug>` (for example `en.ab-loop-repeat-practice-apps-one-passage`). Stable and readable; the same whether the page was rendered from the database or patched in place.
* It travels on the "Try this lesson now, no sign-up" links of every blog article as `?aid=` (with `utm_source=blog&utm_medium=seo&utm_campaign=<slug>&lg=<lang>`), see `scripts/blog-cta-map.mjs`.
* `analytics.ts` stores it in **sessionStorage** `tg_article_id` (this tab only; no localStorage key, so nothing for `cloud-sync.ts` to decide) and `track()` adds it as `article_id` to the eight funnel events.
* `handoffUrl()` (`local-identity.ts`) puts `aid` back on e-mail links, so a magic link opened in another browser keeps it.

## What is never sent

* No name, e-mail, phone, address or password: `cleanParams()` drops those keys and any string containing an e-mail address.
* No event at all when `likelyBot()` is true (`navigator.webdriver` or a crawler user agent). The blog reader script applies the same rule.

## Checks

`node scripts/verify-funnel.mjs` (headless Chromium, `gtag` stubbed): the eight events in order, `article_id` on each, no `@`, nothing for a driven browser or Googlebot, the committed blog page sends one `article_view`.
It does **not** drive a real drill or a real sign-in (they need a microphone / a mailbox), so those call sites are checked in the source only.

## Owner steps in GA4 (nothing here can be done from code)

1. Admin → Events → mark as **key events**: `sign_up`, `trial_start`, `purchase` (and `lesson_complete`, `save_progress_click` if you want them in funnels).
2. Admin → Custom definitions → **Create custom dimension**: name `Article ID`, scope **Event**, event parameter `article_id`. (Also `method` and `lang` if you want them as dimensions.)
3. Explore → Funnel exploration with the steps `article_view` → `lesson_start` → `lesson_complete` → `save_progress_click` → `sign_up` → `trial_start` → `purchase`; break down by `Article ID`.
4. Allow up to 24 h before a new custom dimension shows data. Events from people who declined analytics cookies are not stored by Google (Consent Mode).
