# ToolNexa AI AdSense launch checklist

## Review stage (no ads)
- Keep NEXT_PUBLIC_ADSENSE_ENABLED, NEXT_PUBLIC_ADSENSE_APPROVED and NEXT_PUBLIC_ADSENSE_CMP_READY unset/false. Never treat a code deployment as AdSense approval.
- Verify the existing publisher meta tag and https://toolnexaai.com/ads.txt (same publisher). Use AdSense Sites to confirm site ownership, finish account setup and review status. Google accepts ownership verification via the meta tag or ads.txt; ad delivery is not required for verification.
- Review actual rendered pages and working tools on mobile and desktop. Inspect Policy Center and resolve any issues with original helpful content, navigation, privacy and permitted use.
- https://support.google.com/adsense/answer/12131223
- https://support.google.com/adsense/answer/12176698
- https://support.google.com/adsense/answer/10502938

## Before any ad activation
- Site status must be Ready. Confirm ad slot belongs to the existing publisher.
- Disable AdSense Auto ads, anchors, vignettes and automated placements; use one manually placed responsive display unit on actual blog/career/voice guide articles only. No ads near download, input, login, pricing, account or payment controls. Do not click your own ads.
- Configure and publish a Google-certified CMP in AdSense Privacy & messaging or another certified provider, plus required regional privacy choices and revocation controls. Connect its supported TCF API and test real consent, refusal and withdrawal. The optional Analytics consent is NOT ad consent. The conservative positive-consent gate currently suppresses ads wherever the required TCF signal is absent (including regions not served by that CMP). Do not set CMP_READY until verified. Additional regional consent/opt-out integration is pending.
- https://support.google.com/adsense/answer/13554116
- https://support.google.com/adsense/answer/1346295
- After confirming these gates, configure production NEXT_PUBLIC_ADSENSE_CLIENT (existing publisher), NEXT_PUBLIC_ADSENSE_SLOT (actual display unit ID), NEXT_PUBLIC_ADSENSE_APPROVED=true, NEXT_PUBLIC_ADSENSE_CMP_READY=true and NEXT_PUBLIC_ADSENSE_ENABLED=true; redeploy. No keys or flags are changed by this PR.
- Verify guest, signed-in Free, active Premium, legacy paid, expired subscription, uncertain auth/DB and consent rejection. Verify account changes, purchase, navigation to private tools, page reload and consent withdrawal. No third-party ad requests in denied states; if the integration cannot reliably stop requests after state changes, keep ads off. Auto ads must stay off.
- Measure Core Web Vitals using PageSpeed Insights and Search Console on home, tool and guide pages on real mobile devices. This PR does not claim measured performance improvements.
