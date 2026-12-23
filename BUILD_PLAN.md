# BUILD PLAN — mizfitcreations.com (The Lost Toe Tag hub) by Mizfit Creationz

## App-Specific Plan: mizfitcreations.com — The Lost Toe Tag Hub

mizfitcreations.com is the home hub for The Lost Toe Tag and the Mizfit Creationz apps.

### Live hub features
- **Sign-up-gated Daily Spin & Win Mizfit Coins wheel** (`spin.html`): visitors sign up free with name and email, then spin once a day for Mizfit Coins; coin balance and streak are tracked. Linked from the homepage hero and footer. Sign-ups are sent to the business email.
- **Vixen & Lost Crew quizzes** (`games/vixen-quiz`, `games/01-crew-quiz`, `games/mizfit-quiz`, `games/monster-quiz`) with **wide archetypes** (not limited to the crew characters) and a **written definition for each result**.
- Other Lost Crew games: Build-a-Coffin, Name Your Ghost, Toe Tag Generator, Autopsy Q&A, Poster Séance, Spirit Board Oracle, Morgue Escape, Graveyard Guest Book.
- **Gothic oddities special requests:** "We'll take special requests to find certain oddities — just ask."
- **6-track heavy metal soundtrack** (`games/shared/audio`): Candlelit Specimens, Fog Over the Bog, Midnight Mailroom, Morgue Lullaby, Spirit Board Static, Velvet Coffin Waltz.
- **Shows & Events** calendar (`events.html`).
- **Live Stripe donate buttons** using https://buy.stripe.com/7sY00c5wsem6a8r5H92B200

### Next build steps
1. Connect the hub to each app as it launches (app pages under `/apps/`).
2. Mizfit Coins redemption ideas (merch perks, early access) once defined.
3. Prepaid bundle lineup buttons once Elle activates them.
4. Donor perk delivery for $10+ donations.

## Suite-Wide Mizfit Creationz Architecture & Monetization Plan

### Brand
- Brand name: **Mizfit Creationz** (Z on both words). Always spell it with a Z on both words.
- Website: `mizfitcreations.com`
- Business email: `mizfitcreations1@gmail.com`
- Mizfit Creationz is a brand for gothic oddities, The Lost Toe Tag, and its apps. Public copy should never describe it as a store or shop, and should never include personal, health, or financial details.
- Apps in the suite: 2UXO (formerly Gifted), Echo Studio, Stacked (Track Your Stack), Adventure Us, and Missing Mic. `mizfitcreations.com` is The Lost Toe Tag hub that links them all together.

### Launch
- Launch day target for the first Mizfit Creationz app: **Wednesday, December 23, 2026**.

### Payments
- **Live Stripe connection:** account `acct_1Um6d32QVesWQRo3` (payouts enabled to Bancorp Bank `0754`).
- **Live donate / support link:** https://buy.stripe.com/7sY00c5wsem6a8r5H92B200
- Each app repo has `stripe-config.js` holding the live support link plus empty, ready-to-fill slots (`tiers.monthly`, `tiers.yearly`, `tiers.premium`, `tiers.lifetime`) for future per-app Payment Links, with helpers `openStripeCheckout(key)`, `getStripeLink(key)` and `bindStripeButtons()` (auto-wires any element with `data-stripe="<key>"`).
- **Security rule:** NEVER commit Stripe secret API keys (`sk_live_...`, `rk_live_...`) or webhook secrets to any repo. Use public Stripe Payment Links / Checkout for web payments, and RevenueCat for mobile in-app purchases (Google Play / App Store billing).

### Planned Prepaid Bundle Lineup
*On hold until Elle activates the live buttons.*
- **30-Day Easy Access pass**
- **2-App bundle**
- **3-App bundle**
- **Annual All-Access pass**

### Donor Perk
- **Donations of $10+ earn a Sneak Preview subscription giving the first 30 days free on each Mizfit Creationz app as it releases.**

### Community Milestone Hook
- **Every couple hundred sign-ups or subscriptions releases something new** (kept flexible rather than promising a new app every time).

### Hub Features (mizfitcreations.com)
- **Daily Spin & Win Mizfit Coins wheel** (`spin.html`), gated behind a free sign-up; one spin per day.
- **Vixen & Lost Crew quizzes** with wide archetypes and a written definition for each result.
- **Gothic oddities special requests:** "We'll take special requests to find certain oddities — just ask."
- 6-track heavy metal soundtrack, Shows & Events calendar, and live Stripe donate buttons.

### Approved Donation Lines
Use these exact lines on share posts and donation asks:
> Help me achieve my dream.
> Just share the link. Please, all donations count.

### Cross-Linking
Every Mizfit Creationz / Lost Toe Tag platform presence links to all the others: X @thelosttoetag, TikTok @the_lost_toe_tag, Pinterest, Threads, Instagram, the Mizfit Creationz Facebook page, the Lost Toe Tag Facebook page, mizfitcreations.com, and the donate link. Existing Lost Toe Tag pages stay; new Mizfit Creationz pages are added alongside them.

### Legal
Everything posted or built must be fully legal: no copyrighted material without permission, no impersonation, no defamation, no illegal content.
