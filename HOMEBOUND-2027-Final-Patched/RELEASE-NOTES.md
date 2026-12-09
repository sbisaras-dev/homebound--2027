# HOMEBOUND 2027 — patched release

Based on the supplied `project (1).zip`; existing static HTML/CSS/JavaScript architecture, data.js defaults, schema and local-storage key are preserved.

## Changes
- Shared back navigation on secondary pages with previous-page labels, browser history, scroll restoration and More fallback for direct links.
- Expense editor stores actual account deductions. Legacy deductions must be explicitly reviewed or locked at the current planning rate before changing the rate.
- Flight-linked itinerary dates and times synchronize through stable default IDs when edited, including outbound arrival when provided. Calendar/ICS suppress duplicate flight records. Unrelated plans and trip dates are not shifted.
- Return-flight timer during vacation if the exact time is entered; calendar-day fallback otherwise.
- Shopping items show an explicit linked-expense update action when their actual price differs. Deleting a shopping item retains its expense. Accommodation payments retain their booking currency.
- Recovery export accessible in Trip Settings when recovery data exists. Existing recovery protections retained.
- Service worker cache v15; consistent cached shell and assets; maskable icon included.
- Removed inaccurate “private” description. Public deployments expose bundled default travel information; use deployment-level access protection if available. No authentication added.

## Validation
Run `node tests/regression.mjs` from the project root (Node 18+). Twelve regression groups passed in the review environment, and all first-party public JavaScript files passed Node syntax checks. Manifest icon paths and service worker asset paths were checked. Test records were isolated in memory.

Chromium launched but loading the localhost application was blocked by the environment's administrator policy. Actual browser interactions, rendering, external APIs, service worker installation and real-device iPhone tests were not verified. The release is prepared for static deployment, not certified bug-free.

## Deployment
1. Extract this ZIP into a new folder. Keep the original project and make a JSON backup from the existing app if you have entered data.
2. Upload the extracted project root (including `public/` and `vercel.json`) to a GitHub repository, preferably private. Import that repository in Vercel. Framework: Other; output directory: `public`; no build or install command needed. Existing `vercel.json` specifies this.
3. Redeploy to the same origin where possible to retain browser storage. A new domain or installed browser context may have separate storage; restore the JSON backup if necessary.
4. Open the deployed site, verify the checklist back buttons from Home and More, wallet, flight edits, dark mode and map. Then add to iPhone Home Screen and test airplane mode after initial online load. Weather, Google Maps and uncached map tiles require internet.
