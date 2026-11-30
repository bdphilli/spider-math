# Spider Math 🕷️

A gamified math app for kids from 2nd grade up. Answer math questions to grow a real spider, collect stronger real spiders, and battle their natural predators in turn-based fights.

Version 1 is a static web app for testing on a phone. It is ready to wrap for iPhone and Android with Capacitor later.

## How it plays

- **Pick a starter**: Zebra Jumping Spider, Cross Orb Weaver or Goldenrod Crab Spider (all harmless).
- **Hunt for Flies** (math): 8-question rounds in any of 10 topics, or a Mixed Hunt. Each right answer gives 🕸️ silk, XP for the active spider, and heals it 15%. Every 5 right answers earns a battle (up to 3 saved).
- **Spider Den**: 18 real spiders ranked weakest to strongest, including 7 tarantulas (Chilean Rose, Mexican Red-Knee, Greenbottle Blue, Brazilian Salmon Pink, Newcastle Big Boy, Goliath Birdeater, Gooty Sapphire). Topic ⭐ stars unlock each one, then silk adopts it. Each has a fact card (size, home, food, danger to people, cool fact, real enemies).
- **Battles**: fight the spider's real predators, turn by turn; the faster animal goes first. The predator's next move is hidden, but each kind has habits it follows most of the time (shown on its card), so you make smart guesses. Every move shows about how much damage it does, and the predator's tag shows how hard it hits. 🛡️ Shield halves the next hit and stops stings and venom (not twice in a row), 🕸️ Web Wrap (Lv 3) makes it lose its move, 🧪 Venom Bite (Lv 5) poisons through a guard, and each species has a signature move (Lv 8). Badges show active effects with turn counts. Type triangle from real hunting styles: 🕸️ Trapper beats ⚡ Speedster beats 🛡️ Tank beats 🕸️ Trapper. A short guide shows before the first battle. A spider that loses rests until math answers heal it.
- **Spider League** (the long-term goal): build a team of up to 3 spiders and beat 8 predator dens (Garden Gate, Flower Bed, Woodpile, Desert Rocks, Chilean Hills, Outback, Indian Forest, Rainforest), then the Champion, then a tougher rematch round. A den sends one predator per spider you bring, one after another; your team stays hurt between them. 🔄 Swap brings in a teammate with a better type (uses your turn); a worn-out spider is replaced for free. Progress needs battle wins only, never math accuracy: every right answer at any level gives XP to and heals the whole team, and predators get weaker when your team is above the den's level. A den uses one earned battle.
- **Bonus Round**: optional 60-second quick facts.
- **Grown-ups** (press and hold 3 s): a **Classic game** switch that turns the League off and restores the original home screen and single-spider play, totals, per-topic level, stars and accuracy, weak spots, common mistakes, recent rounds, starting level, unlock-all, test silk, export and reset.

## Math

Topics: Add & Subtract, Place Value, Multiply, Divide, Missing Number (through `2n + 3 = 15`), Word Problems, Patterns (through input/output rules), Money, Time & Measure, Fractions.

Each topic has 3 levels: Easy ≈ 2nd grade, Medium ≈ 3rd, Hard ≈ 4th grade and early algebra. A topic moves up after 7 of the last 8 right and down after 3 or fewer. Question styles: number pad, multiple choice, and hands-on (number line, base-ten blocks, coins). A wrong answer gets a hint and a second try; a second miss shows worked steps. Common mistakes (forgot to carry, added instead of multiplied, flipped a fraction...) are logged for the grown-ups view.

## Stats

Health, Bite, Venom, Armor, Speed, Silk, Stealth. Base values come from the real species and grow 7.5% per level (max level 20). About 10 right answers per level early on.

## Run locally

```sh
npm start            # serves www/ at http://localhost:8080
npm test             # fuzz-tests every question generator (92,000 questions) and simulates battles and League dens for balance
npm run test:e2e     # Playwright phone walkthrough (server must be running)
```

No build step: `www/` is the whole app (plain HTML, CSS and JavaScript modules). Progress is saved in the browser's localStorage only.

## Code map

- `www/js/math.js`: topics, question generators, answer checks, adaptive levels, stars
- `www/js/spiders.js`: spider roster, predators, stats, leveling, healing, moves
- `www/js/battle.js`: battle engine (pure logic), including team den battles and swapping
- `www/js/league.js`: League dens, badges, den strength and prizes
- `www/js/art.js`: illustrated SVG spiders (top-down, true colors and markings) and predators
- `www/js/visuals.js`: clocks, rulers, coins, blocks, fraction pictures
- `www/js/main.js`: screens and game flow
- `www/js/storage.js`, `www/js/audio.js`, `www/js/util.js`

## Install on a phone

Open the site, then add it to the home screen (iPhone Safari: Share → Add to Home Screen; Android Chrome: menu → Install app). It opens full screen, works offline, and keeps progress on the phone. Grown-ups can back up and restore progress from the grown-ups view.

## Mobile later (Capacitor)

```sh
npm i @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android
npx cap add ios && npx cap add android
npx cap sync
```
