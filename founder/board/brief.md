# Board brief: KMBIO

This brief is self-contained. It describes the business as the founders pitched it; it contains no assessment.

## The idea (founder/idea.md)

- What it is: an online marketplace in Spain where a runner who can no longer race sells their race bib (dorsal) to another runner, with the payment held in escrow until the bib's official transfer to the buyer's name is confirmed.
- Who it is for: amateur runners in Spain. Sellers: runners who registered for a race (road 5K/10K, half and full marathon, trail, triathlon, cycling events…) and can't run it (injury, schedule, travel). Buyers: runners who want a place in a race that is sold out or whose registration has closed.
- What it sells, at what price: a protected bib transfer. The seller sets the bib price. KMBIO charges a fixed fee of 0.50 € per transaction: 0.25 € expected to cover Stripe's transaction cost and 0.25 € margin for KMBIO. The buyer pays the fee, on top of the bib price. Today the live site says it charges no fee.
- Where and how: online, all of Spain, web first (a mobile app is planned later), available in Spanish, Catalan, Basque, Galician and English.
- Budget and constraints: bootstrapped, under 5,000 € for the launch. The product is already built by a small development team.

## How the product works today (as built)

1. A seller signs in (AWS Cognito), completes Stripe Connect onboarding (needed to be paid out), and publishes a bib in a step-by-step form: race name, date, place, distance type, bib number, start corral, what is included (timing chip, shirt, runner's bag, finisher medal, aid stations), purchase requirements (estimated time, shirt size, emergency contact), price, photo of the bib/registration, reason for selling, optional contact details.
2. Buyers browse and search the catalogue (by race name, distance, date, place) or arrive via a shared link. Each listing can be shared to WhatsApp, Facebook, X, Telegram, email, or as a vertical image for Instagram Stories/TikTok, or by copying the link.
3. A buyer must have a complete profile (name, ID data needed by race organisers, etc.). They reserve the bib for 30 minutes and pay by card through Stripe. Nobody else can buy it during the reservation.
4. The money is held in custody; the seller does not get it yet. The seller receives the buyer's data (including optional medical/emergency data) to request the change of bib holder with the race organiser.
5. The seller has 7 days to make the transfer and upload proof. If it doesn't happen, the buyer gets a refund.
6. The buyer checks with the race that the bib is in their name and confirms; the seller is then paid. If, 5 days after the seller uploads the proof, the buyer neither confirms nor opens a dispute, the payment is released automatically.
7. If something is wrong, the buyer opens a dispute; the money stays held until the KMBIO team resolves it for the buyer or the seller. There is a dispute chat with an administrator.
8. Users can review each other after a sale; public profiles show reputation.
9. The site warns buyers to check, before paying, that the race allows transferring the bib. Some races do not allow transfers or charge their own transfer fee.

## Stated business facts

- Name: KMBIO (brand: a red race bib with four safety pins; red #E63B2E, black, white).
- Market: all of Spain from day one.
- Revenue model: 0.50 € fixed per transaction (0.25 € for Stripe's cost as the founders expect it, 0.25 € margin). Paid by the buyer.
- Budget: under 5,000 €, bootstrapped. Small in-house development team; no figures given for salaries.
- Channels in place: the website with SEO pages (guides "how to buy", "how to sell"), share buttons on every listing.

## Unknown today (no figures given by the founders)

Market size (number of bibs resold per year in Spain), customer acquisition cost, expected transactions per month, average bib price on the platform, dispute rate, Stripe's actual fees for this flow, legal/terms position of race organisers on resale.
