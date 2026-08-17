# Tasks: billing

## 1. Stripe client setup

- [ ] 1.1 Configure Stripe SDK with restricted key from environment
- [ ] 1.2 Use latest Stripe API version
- [ ] 1.3 Instantiate StripeClient (not global pattern)
- [ ] 1.4 Never pass payment_method_types

## 2. Checkout flow

- [ ] 2.1 Implement `checkout(tier): string | Refusal` — creates Checkout Session, returns URL
- [ ] 2.2 Map tiers to Stripe price IDs (Pro → price_xxx, Team → price_yyy)
- [ ] 2.3 Open Stripe-hosted checkout in system browser

## 3. Usage-based billing

- [ ] 3.1 Implement `usage(tokens): void` — report metered usage
- [ ] 3.2 Throttle: max one report per 60 seconds
- [ ] 3.3 Track tokens (input + output) from generative-loop events
- [ ] 3.4 Store running usage count in local tier state

## 4. Webhook handler

- [ ] 4.1 Implement webhook endpoint receiver
- [ ] 4.2 Verify Stripe signature before processing
- [ ] 4.3 Handle events: checkout.session.completed, invoice.paid, customer.subscription.updated, customer.subscription.deleted
- [ ] 4.4 Reject invalid signatures; log all attempts

## 5. Tier sync

- [ ] 5.1 On checkout.session.completed → set local tier to purchased tier
- [ ] 5.2 On customer.subscription.deleted → downgrade to Free
- [ ] 5.3 On invoice.paid → reset usage counter, extend period

## 6. Verification

- [ ] 6.1 Checkout creates valid Stripe session (recorded fixture)
- [ ] 6.2 Usage throttled to 60s
- [ ] 6.3 Invalid webhook signature rejected
- [ ] 6.4 Subscription deletion downgrades to Free
- [ ] 6.5 No payment_method_types in any Stripe call
- [ ] 6.6 Key prefix is rk_
