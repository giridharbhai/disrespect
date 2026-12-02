# Disrespect – progress

## Play it
https://giridharbhai.github.io/disrespect/

## How to publish updates
The game publishes itself: every push to `main` on GitHub rebuilds it and updates the link above.

1. Ask Claude to "commit and push".
2. Wait about 2 minutes. Progress shows in the repo's **Actions** tab (green tick = live).
3. Open the link. If you still see the old version, refresh the page (on a phone, close the tab and open the link again).

Good to know:
- The setup lives in `.github/workflows/pages.yml` (the build) and `vite.config.js` (the `/disrespect/` path).
- Saved avatars are stored in each player's own browser, so your friends make their own people.
- If a publish fails (red cross in Actions), ask Claude to look at it.
