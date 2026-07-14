# CRAVLUSTMIC

Live at **https://cravlustmic.github.io**

A single-page app with two main UIs:

- **DMs** — a direct-message inbox with conversations and a chat view.
- **Lounge** — a members-only feed ($10/month). On first entry it asks
  **"What is your Taste?"** (Men or Women) and then shows only posts
  matching that taste. Taste can be changed anytime from the feed header.

## How it works

This site is hosted on GitHub Pages, which is a **static host** — there is no
server. So:

- **DMs are a local demo.** Conversations are stored in your browser
  (`localStorage`) and replies are simulated. Real user-to-user messaging
  needs a backend (e.g. Firebase, Supabase).
- **The paywall is front-end only.** To charge real money, create a
  [Stripe Payment Link](https://stripe.com/payments/payment-links) for a
  $10/month recurring price and paste its URL into `STRIPE_PAYMENT_LINK`
  at the top of `app.js`. Note that without a backend, access can't be
  truly enforced after payment — for enforced subscriptions you'd pair
  Stripe with a small API and login system.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure: top bar, DMs view, Lounge (paywall → taste picker → feed) |
| `style.css` | Dark nightlife theme |
| `app.js` | All app logic, seed posts/threads, localStorage persistence |

## Local development

Just open `index.html` in a browser — no build step, no dependencies.

The footer's **Reset demo** button clears all saved state on the device.
