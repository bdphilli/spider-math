# Spider Math 🕷️

A gamified math app for kids from 2nd grade up. Answer math questions to grow a real spider, collect stronger real spiders, and battle their natural predators in turn-based fights.

Version 1 is a static web app for testing on a phone. It is ready to wrap for iPhone and Android with Capacitor later.

## How it plays

- **Pick a starter**: Zebra Jumping Spider, Cross Orb Weaver or Goldenrod Crab Spider (all harmless).
- **Hunt for Flies** (math): 8-question rounds in any of 10 topics, or a Mixed Hunt. Each right answer gives 🕸️ silk, XP for the active spider, and heals it 15%. Every 5 right answers earns a battle (up to 3 saved).
- **Spider Den**: 18 real spiders ranked weakest to strongest, including 7 tarantulas (Chilean Rose, Mexican Red-Knee, Greenbottle Blue, Brazilian Salmon Pink, Newcastle Big Boy, Goliath Birdeater, Gooty Sapphire). On the map you find each one in its home region (in the classic game, enough right answers unlock it), then silk adopts it. Nothing unlocks by topic stars, so a missing math skill never blocks progress. Each has a fact card (size, home, food, danger to people, cool fact, real enemies).
- **Train** (home button, with the map on): your active spider fights one of its real predators, 1 vs 1. Training is free (no battle ticket), earns XP but no silk, and never moves the map; team battles that move you forward happen on the map. In the classic game this button is **Battle** and uses a ticket. Battles go turn by turn; the faster animal goes first. The predator's next move is hidden, but each kind has habits it follows most of the time (shown on its card), so you make smart guesses. Every move shows about how much damage it does, and the predator's tag shows how hard it hits. 🛡️ Shield halves the next hit and stops stings and venom (not twice in a row), 🕸️ Web Wrap (Lv 3) makes it lose its move, 🧪 Venom Bite (Lv 5) poisons through a guard, and each species has a signature move (Lv 8). Badges show active effects with turn counts. Type triangle from real hunting styles: 🕸️ Trapper beats ⚡ Speedster beats 🛡️ Tank beats 🕸️ Trapper. A short guide shows before the first battle. A spider that loses rests until math answers heal it.
- **Spider Kingdom map** (the long-term goal): a trail through 6 real spider habitats, weakest to strongest: Backyard, Desert, Forest Floor, Jungle Caves, Amazon Rainforest and the Outback. Each region has 8 stops: five short fly hunts (6 to 14 flies) around a local predator battle, a treasure and the boss and its native spiders are found there. A team of up to 3 spiders travels together; a boss always sends its gang of 3 predators, one after another at full strength, so bring a team, and 🔄 Swap brings in a better type. Every gate runs on effort only: fly hunts count right answers at any level and in any topic, battles use battle tickets earned by right answers, and each lost battle makes that stop's predators 8% weaker (down to 60%). Beating the Outback makes you Spider King and starts a tougher round 2. Optional painted backgrounds go in `REGION_ART` in `www/js/kingdom.js`.
- **Bonus Round**: optional 60-second quick facts.
- **Grown-ups** (press and hold 3 s): a **Classic game** switch that turns the map off and restores the original home screen and single-spider play, **Questions to go over** (everything marked "I don't know", with answers hidden until tapped), totals, per-topic level, stars and accuracy, weak spots, common mistakes, recent rounds, starting level, unlock-all, test silk, export and reset.

## Math

Topics: Add & Subtract, Place Value, Multiply, Divide, Missing Number (through `2n + 3 = 15`), Word Problems, Patterns (through input/output rules), Money, Time & Measure, Fractions.

Each topic has 3 levels: Easy ≈ 2nd grade, Medium ≈ 3rd, Hard ≈ 4th grade and early algebra. Every topic always mixes all three, and its level sets the ratio (easy/medium/hard in every 8 questions: Easy 6/1/1, Medium 3/4/1, Hard 2/3/3). A topic moves up after 14 of the last 16 right on the first try, and down after 2 "I don't know" answers or 4 misses in the last 8. Question styles: number pad, multiple choice, and hands-on (number line, base-ten blocks, coins). A wrong answer gets a hint and a second try; a second miss shows worked steps. **I don't know** shows the worked steps right away with no silk or XP (it counts as a miss for the topic level but keeps the streak) and saves the question to the grown-ups list. Common mistakes (forgot to carry, added instead of multiplied, flipped a fraction...) are logged for the grown-ups view.

## Stats

Health, Bite, Venom, Armor, Speed, Silk, Stealth. Base values come from the real species and grow 7.5% per level (max level 20). About 10 right answers per level early on.

## Run locally

```sh
npm start            # serves www/ at http://localhost:8080
npm test             # fuzz-tests every question generator (92,000 questions) and simulates battles and map battles for balance (fails if any stop could block a player)
npm run test:e2e     # Playwright phone walkthrough (server must be running)
```

No build step: `www/` is the whole app (plain HTML, CSS and JavaScript modules). Progress is saved in the browser's localStorage only.

## Code map

- `www/js/math.js`: topics, question generators, answer checks, adaptive levels, stars
- `www/js/spiders.js`: spider roster, predators, stats, leveling, healing, moves
- `www/js/battle.js`: battle engine (pure logic), including team den battles and swapping
- `www/js/kingdom.js`: map regions, stops, predator strength and prizes
- `www/js/mapart.js`: drawn map scenery
- `www/js/art.js`: illustrated SVG spiders (top-down, true colors and markings) and predators
- `www/js/visuals.js`: clocks, rulers, coins, blocks, fraction pictures
- `www/js/main.js`: screens and game flow
- `www/js/flags.js`: questions saved to go over with a grown-up
- `www/js/storage.js`, `www/js/audio.js`, `www/js/util.js`

## Install on a phone

Open the site, then add it to the home screen (iPhone Safari: Share → Add to Home Screen; Android Chrome: menu → Install app). It opens full screen, works offline, and keeps progress on the phone. Grown-ups can back up and restore progress from the grown-ups view.

## Mobile later (Capacitor)

```sh
npm i @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android
npx cap add ios && npx cap add android
npx cap sync
```
