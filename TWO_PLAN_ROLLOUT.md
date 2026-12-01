# Two-plan rollout

Public offers: Free (3 runs/day), Premium (1,500 runs/day, $5.99/month or $59.99/year). Existing subscriptions and quota ranks are preserved; do not remove old Plan IDs.

Create two NEW active recurring PayPal Live plans, without trials or setup fees, in USD: ToolNexa AI Premium V2 Monthly ($5.99, every month) and ToolNexa AI Premium V2 Yearly ($59.99, every year). Set Vercel Production `PAYPAL_PLAN_ID_PREMIUM_V2` and `PAYPAL_PLAN_ID_PREMIUM_V2_YEARLY` to their distinct IDs. Keep existing PayPal IDs and secrets unchanged. Existing live checkout and yearly feature flags still apply. The server verifies the actual amount, currency, and cadence before creating a subscription. Never reuse the old Premium IDs or Pro IDs. Until configured, new checkout remains disabled. PhonePe remains unavailable until merchant integration is approved.

Before merging: run tests and production build, review plan IDs and audit output. Verify legacy subscriber account access, cancellation and limits, free quota, and mobile pricing/upgrade UI. No real purchase is required for code review. Do not enable ads until approval.
