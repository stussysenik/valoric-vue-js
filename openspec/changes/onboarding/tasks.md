# Tasks: onboarding

## 1. Landing state

- [ ] 1.1 Empty state with single prompt input
- [ ] 1.2 No auth, no signup wall before first generation
- [ ] 1.3 Generate button triggers generative-loop.create

## 2. Generation counter

- [ ] 2.1 Track count in localStorage (`valoric_gen_count`)
- [ ] 2.2 Increment on each successful generation
- [ ] 2.3 Implement `canGenerate(): boolean` — false when count >= 3 and no key/tier

## 3. Paywall

- [ ] 3.1 Show paywall when canGenerate() is false
- [ ] 3.2 Two options: BYOK or Upgrade
- [ ] 3.3 BYOK path: paste key → validate → store in session
- [ ] 3.4 Upgrade path: redirect to billing.checkout(Pro)

## 4. BYOK setup

- [ ] 4.1 Validate key format (non-empty, provider prefix)
- [ ] 4.2 Store in session state only (never localStorage, never serialized)
- [ ] 4.3 Gate: grep localStorage for key material → zero matches

## 5. Completion

- [ ] 5.1 Set `onboarding_done` flag in localStorage
- [ ] 5.2 Redirect to builder surface
- [ ] 5.3 On reload, check flag → skip onboarding if set

## 6. Verification

- [ ] 6.1 Anonymous first generation works
- [ ] 6.2 Counter persists across sessions
- [ ] 6.3 4th generation triggers paywall
- [ ] 6.4 BYOK validates and stores key safely
- [ ] 6.5 Key never in localStorage (grep gate)
- [ ] 6.6 Returning user skips onboarding
