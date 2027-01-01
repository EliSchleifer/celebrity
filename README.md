# Celebrity

A pass-the-phone party game for iPhone and Android, based on
[Celebrity](https://en.wikipedia.org/wiki/Celebrity_(game)). Built with Expo and React Native.

Teams take timed turns guessing names from a hat. The same names come back for three rounds:
describe it, one word, act it out. After round one, everyone sees who each name is.

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `i`, `a` or `w` for the iOS simulator, Android emulator or browser.

## Check it

```bash
npm test
npm run typecheck
npm run lint
```

## Where things are

- `src/game/engine.ts`: the rules, as a pure reducer with tests beside it. Round rules and skip penalties are in `ROUNDS`.
- `src/game/useCountdown.ts`: the turn clock.
- `src/data/names.ts`: the 97 names and their one-line descriptions. Edit this to change the deck.
- `src/data/db.ts`: the on-device SQLite database: names, when each was last played, and saved settings.
- `src/app/`: routes. `src/screens/`: the phases of a game.
- `scripts/make-sounds.py`: regenerates `assets/sounds/`.
