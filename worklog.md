---
Task ID: 1
Agent: Main Agent
Task: Replace coin flip with Siggy Cat backdive animation

Work Log:
- Analyzed uploaded Siggy Cat image (832x1260 PNG with front/back views)
- Used VLM to understand image layout: left column = front view, right column = back view
- Split image into siggy-front.png (HEADS/FACE) and siggy-back.png (TAILS/TAIL)
- Created SiggyCat.tsx component with full backdive animation using requestAnimationFrame
- Animation phases: crouch -> launch up -> spin (4 backflips) -> land with bounce -> settle
- Image swap happens at peak of jump (when spinning fastest, swap is invisible)
- Updated CoinFlipGame.tsx: replaced Coin with SiggyCat, updated all text references
- Updated UI labels: HEADS->FACE, TAILS->TAIL, "Flipping"->"Diving"
- Updated layout.tsx: title, description, favicon -> siggy-front.png
- Updated GameHistory.tsx: HEADS/TAILS -> FACE/TAIL
- Updated globals.css: comment updated
- Cleaned up unused images (cat-heads.png, ritual-tails.png, coin-*.png)
- Build verified: npm run build passes cleanly

Stage Summary:
- Siggy Cat backdive animation is fully implemented
- Cat does a backflip (crouch -> launch -> 4 spins -> land with bounce)
- FACE (front view) = HEADS, TAIL (back view) = TAILS
- All user-facing text updated from "coin flip" to "Siggy backdive"
- Build passes cleanly
