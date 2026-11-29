# Optional GA4 setup

GA4 is off by default. Create a Google Analytics web data stream for https://toolnexaai.com and obtain the public G- measurement ID. Before enabling, turn off Enhanced Measurement (including browser-history pageviews), Google signals, user-provided data and advertising personalization in the property settings; do not link advertising destinations. The app sends explicit pageviews after opt-in and excludes account, checkout and admin routes. Confirm the network requests in a browser before allowing real visitors. Do not send file contents, query strings, customer email, payment IDs or personal information to GA4.

Set Vercel production environment variables NEXT_PUBLIC_GA_MEASUREMENT_ID and NEXT_PUBLIC_GA_ENABLED=true only after completing those settings and reviewing privacy requirements. Redeploy. Verify opt-in, opt-out, public page navigation and account route exclusion. Verify Realtime reports with consent. Conversion tracking requires separate verified billing-event implementation; it is not included here. Existing /admin/analytics provides aggregate tool-run counts from Supabase and does not depend on GA4.

GA4 consent preferences are distinct from AdSense consent. Do not activate AdSense until approval and applicable certified CMP requirements are satisfied.
