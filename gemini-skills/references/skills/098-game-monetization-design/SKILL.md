---
name: 098-game-monetization-design
description: >
  Design clear, fair, player-respecting game business models, pricing communication, cosmetic offers, premium access, and purchase flows. Not payment processor integration or randomized gambling-like reward systems.
---

# Game Monetization Design

## Outcome
Define a sustainable, understandable monetization model that communicates value and price clearly, preserves core game integrity, and avoids deceptive or coercive patterns. Own offer strategy, value framing, player-facing purchase rules, and monetization design review.

## When to use
- Choose between premium purchase, expansion packs, subscriptions, cosmetic sales, or optional convenience features.
- Design store categories, offer presentation, currency displays, entitlement clarity, and refund-aware UX.
- Review progression and monetization boundaries for fairness, transparency, and platform policy.
- Audit a game economy for pay-to-win pressure, confusing prices, or manipulative purchase prompts.

### Not for
Payment processing, receipts, entitlement verification, and transaction security belong to the relevant platform/backend implementation; currency sources and sinks belong to 050; analytics measurement belongs to 092.

## Required inputs
- Game audience, age rating, platform distribution, region, and applicable store policies.
- Core gameplay loop, progression structure, economy model, and content update plan.
- Business constraints, development/support costs, and desired revenue model.
- Offer catalog, real-money prices, virtual currency rules if used, entitlement duration, and refund/support policies.
- Accessibility, localization, parental controls, privacy, and consumer-protection requirements.

## Workflow
1. Define the value the game provides before choosing how payment is requested.
2. Identify which content is included in the base experience and which optional products may be sold separately.
3. Compare business models against audience expectations, game cadence, operating costs, and platform restrictions.
4. Write plain-language offer definitions including price, currency, contents, duration, renewal, and limitations.
5. Keep purchase value understandable; avoid obscure conversions that make the real price difficult to recognize.
6. Preserve a complete, enjoyable core loop without forcing payment to bypass deliberately artificial frustration.
7. Keep competitive power and essential progression fair; review any paid advantage for its effect on match integrity and player trust.
8. Prefer transparent cosmetics, expansions, or clearly described optional content when compatible with the game.
9. Do not design paid randomized reward mechanics, wagering-like flows, or chance-based spending pressure as a monetization strategy.
10. Avoid countdown deception, fake scarcity, misleading discounts, preselected add-ons, confusing cancellation, or repeated pressure prompts.
11. Make subscription terms, renewal timing, cancellation path, and entitlement duration clear before confirmation.
12. Design purchase confirmation and post-purchase feedback that clearly state what was acquired and where it can be used.
13. Ensure store access, price labels, and critical disclosures work across supported locales and accessibility settings.
14. Review platform payment rules, age-related protections, parental controls, refund expectations, and regional legal requirements before release.
15. Test purchase journey states including cancellation, interrupted checkout, duplicate taps, pending confirmation, refund, and entitlement restoration with the payment-system owner.
16. Evaluate player feedback and business outcomes without treating spending pressure or excessive play as the design goal.

## Technical guidance
- Separate the monetization design from the implementation of payments, identity, receipts, and entitlement authority.
- Display real-money price and billing period clearly before a user confirms a purchase.
- Treat a successful client checkout screen as unverified until the platform/backend confirms the entitlement.
- Avoid pay-to-win advantages that undermine competitive fairness or make ordinary progression intentionally miserable.
- Do not build systems that pressure minors or vulnerable players to spend, disclose private information, or make repeated purchases.
- Do not use manipulative dark patterns such as deceptive urgency, hidden recurring billing, obstructed cancellation, or intentionally confusing currency bundles.
- Provide a clear purchase history/support path and explain refund or restoration behavior according to the platform.
- If virtual currency exists, display the relationship between currency amount and real-money price in a comprehensible way.
- Keep limited-time offers truthful and disclose the real end condition; do not reset fake timers.
- Review offers for localization, text expansion, tax/price display, accessibility, and platform-specific restrictions.
- Measure player value, satisfaction, retention, and complaints alongside revenue; a revenue increase alone does not prove a healthy design.
- Keep pricing and offer changes versioned so support teams can explain what a player saw at purchase time.

## Examples
- A cosmetic pack lists included items, supported characters, and a direct price; it does not alter competitive stats.
- An expansion clearly states its content scope and whether the base game is required.
- A subscription page displays its billing interval and cancellation route before purchase confirmation.

## Validation
- Every offer clearly states price, contents, entitlement duration, and restrictions.
- Core progression remains understandable and reasonably completable without optional purchases.
- Purchase, cancellation, pending, refund, and restore states are explained and tested with the transaction owner.
- No misleading scarcity, hidden recurring billing, or coercive purchase prompts are present.
- Age-related platform protections, parental controls, and regional policies have been reviewed.
- Player feedback and fairness concerns are assessed alongside revenue results.

## Gotchas
- Players cannot understand what they bought → offer details are vague → list exact contents and entitlement rules.
- Virtual currency hides actual cost → conversion is opaque → show a clear real-money price and exchange explanation.
- Paid item changes competitive outcome → fairness boundary was not reviewed → separate cosmetic value from competitive power.
- Purchase appears successful but entitlement is missing → UI trusts an unverified client response → use platform/backend confirmation.
- Revenue rises while complaints rise → metric is incomplete → assess trust, refunds, satisfaction, and player impact.

## Resources
- Apple App Review Guidelines: https://developer.apple.com/app-store/review/guidelines/
- Google Play payments policy: https://support.google.com/googleplay/android-developer/answer/9858738
- Roblox Terms and Community Standards: https://en.help.roblox.com/hc/en-us
- FTC dark patterns report: https://www.ftc.gov/reports/bringing-dark-patterns-light
- Verify current platform rules and applicable regional consumer requirements before release.

## Related skills
- 050 In-Game Economy Simulation — owns in-game currency flow and price balance.
- 092 Game Analytics and Telemetry — measures player/product outcomes with privacy-aware events.
- 084 Build and Release Engineering — owns release packaging and distribution controls.
- 065 Multiplayer Security and Trust Boundaries — protects authoritative purchases and entitlement requests.

## Version notes
Last reviewed: 2026-12-26. Store policies, payment rules, consumer protections, and regional requirements change; re-check them for every target platform and release region.
## GameForge live tools

Native specialist Agent Skill for Claude Code and Gemini CLI with local operations supplied by the shared GameForge MCP server.

### Available operations
- gameforge_inspect_project
- gameforge_read_project_file
- gameforge_create_new_file
- gameforge_validate_project
- gameforge_run_checks
- gameforge_git_status

### Workflow
1. Inspect the selected project with gameforge_inspect_project.
2. Read relevant bounded files using gameforge_read_project_file and avoid secret files.
3. Follow the specialist workflow, defining owners, interfaces, acceptance checks and rollback.
4. Use native editor tools for existing files and review diffs. gameforge_create_new_file creates only new paths and refuses overwrite.
5. Run project validation and the narrowest relevant gameforge_run_checks profile.
6. Review final Git state using gameforge_git_status.

### Evidence
Report exact changes and actual tool/test output. Separate design recommendations, static review, unit tests, builds, editor launch and runtime verification. Never claim a game is complete because files exist.

### Approval boundary
No file deletion/overwrite, data reset, publish, deploy or history rewrite through the MCP server. Require explicit approval and a recovery point for destructive actions.