KEHATE PRO v3.13 — LOGIN / LICENSE RECOVERY

What is stored online
- Username, password verifier (PBKDF2 hash + salt), role, device ID, and signed license token only.
- Business database, bills, journal, ledger, stock, backups, and company records are NOT uploaded or restored.
- The existing offline owner license panel is not included in this package and is not modified. Continue issuing licenses with the same private panel and matching keys.

Deployment requirement
This feature requires the app to be hosted on Netlify with Netlify Functions and Netlify Blobs enabled. A static drag-and-drop upload alone does not deploy the function. Deploy this folder as the site root using a Git-connected Netlify site or Netlify CLI. Netlify reads netlify.toml and installs @netlify/blobs from package.json.

After deployment
1. Open the app online once on the currently licensed installation.
2. Sign in with the existing local username and password while connected to the internet. This registers the account and the current signed license for recovery.
3. For a later reinstall, open the app, choose “ورود به حساب قبلی” on the license screen, and enter the same username/password. It restores only the old device ID, signed license, and local login account.
4. Restore business data separately from the user's own backup file, as before.

Important
- First-time account registration and reinstall recovery require internet. Normal app use and license verification remain offline after activation.
- The owner license panel stays offline and unchanged. It still issues the device-bound signed license.
- Because this is a PWA/browser app, credentials can restore the saved installation identity on another device too. Do not share the account password.
- Keep regular local backups. Netlify stores no business records in this recovery feature.
