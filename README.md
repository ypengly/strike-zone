# STRIKE ZONE – Ultimate 3D Bowling

A 3D bowling arcade game: Three.js rendering, TypeScript game logic, Vite tooling, a custom 2D rigid-body physics solver and Vitest tests. All textures and sounds are generated in code, so there are no binary assets to download.

## Install and run

Requires Node.js 18 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # scoring + physics tests (Vitest)
npm run build      # type-check and production build into dist/
npm run preview    # serve the production build
```

## Controls

| | Desktop | Touch |
|---|---|---|
| Aim | Move the mouse | Touch point sets the aim |
| Power | Hold left button (meter charges up and down) | Hold your finger down |
| Spin | Move sideways while holding | Drag sideways while holding |
| Throw | Release | Lift your finger |
| Ball position | Slider at the bottom | Slider at the bottom |
| Pause | `P` or `Esc` | Pause button |

Control hints show for your first few throws and can be switched off in Settings.

## Game modes

- **Play (Classic)**: standard 10 frames with official scoring, strikes, spares and 10th-frame bonus rolls (max 300).
- **Quick Play**: a single game with instant "Play again" and your best score saved.
- **Challenge**: five levels with special pin layouts, limited throws and target pin counts.
- **Local Multiplayer**: two named players take turns frame by frame with separate scores.

Coins earned from pins, strikes and spares unlock the seven balls in the collection. Each ball has its own weight, hook strength and look. Progress and stats are saved in `localStorage`.

## Physics

`PhysicsManager` is a custom solver in the lane plane: the ball and pins are circles with mass-weighted impulses, restitution, sliding friction, gutters and pits. Oil makes the first 12 m low-friction with little hook, while the dry back end lets spin curve the ball. The first ball-pin contact triggers camera shake and a slow-motion window. Rapier and Cannon-es are not used.

## Project structure

```
src/
  core/        Game (state machine), SceneManager, PhysicsManager, AssetLoader
  gameplay/    BowlingBall, BowlingPin, BowlingLane, ThrowController, CollisionSystem
  scoring/     BowlingRules (pure scoring functions), ScoreManager
  modes/       ClassicMode, MultiplayerMode, ChallengeMode
  ui/          MainMenu, GameHUD, Scoreboard, ResultsScreen
  audio/       AudioManager (WebAudio)
  data/        BallCollection, SaveData, Constants
  styles/      main.css
tests/         scoring.test.ts, physics.test.ts
public/        models, textures, audio, fonts (empty; assets are procedural)
```

`scoring/` and the physics files do not touch the DOM, so they are tested directly in Node.

## Customising

- New balls and challenge levels: edit `src/data/BallCollection.ts`.
- Lane, pin and ball dimensions: `src/data/Constants.ts`.
- Real textures or sounds: put files in `public/` and load them in `AssetLoader.ts`.
