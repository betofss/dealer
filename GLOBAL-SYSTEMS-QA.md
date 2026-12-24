# STRADALE global systems

This branch adds callable Cloud Functions for multiplayer/economy operations. Deploy from the repository root:

```bash
npm install -g firebase-tools
firebase login
firebase deploy --project dealer-game-dc61a --only functions,firestore:rules,firestore:indexes
```

Cloud Functions v2 scheduled jobs use Cloud Scheduler and require a Firebase project on the Blaze billing plan. The web app calls functions in `southamerica-east1`.

## Automated QA

```bash
cd functions
npm install
npm test
npm run lint
npm run test:emulator # executado automaticamente pelo GitHub Actions com Firebase Emulators
```

The CI workflow syntax-checks the game and dashboard scripts, runs domain tests, and starts Auth/Firestore/Functions emulators (plus Pub/Sub for scheduled triggers) for two-player end-to-end checks. The emulator suite exercises alliance approval/research/missions, bid escrow and self-outbids, contract acceptance, loans, investments, business upgrades, collectible profile publishing, shop purchases, NPC trades, event progress, and admin event selection.

## Important QA boundary

This PR has not been deployed to the live Firebase project and has not yet passed a browser/multi-account end-to-end test. In particular, the legacy game still stores normal gameplay state in the client-authored player snapshot. The new callable functions make auctions, contracts, bank operations, alliance operations, upgrades, shop purchases, and NPC transactions transactional, but this is not yet a complete anti-cheat migration of every legacy gameplay action. Do not treat the economy as fully cheat-proof until that migration and emulator/live QA are completed.
