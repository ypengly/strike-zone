# 🎳 STRIKE ZONE — Ultimate 3D Bowling

<div align="center">

![Three.js](https://img.shields.io/badge/Three.js-3D-black?style=for-the-badge&logo=three.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Custom Physics](https://img.shields.io/badge/Physics-Custom_Solver-8B5CF6?style=for-the-badge)
![Vitest](https://img.shields.io/badge/Vitest-0A9EDC?style=for-the-badge&logo=vitest&logoColor=white)
![Zero Assets](https://img.shields.io/badge/Zero-Binary_Assets-4CAF50?style=for-the-badge)
![Web Audio](https://img.shields.io/badge/Audio-Synthesized-FF6B6B?style=for-the-badge)
![4 Modes](https://img.shields.io/badge/Modes-4-22C55E?style=for-the-badge)
![7 Balls](https://img.shields.io/badge/Balls-7-FFB454?style=for-the-badge)

**A 3D bowling arcade game.**

*Three.js rendering · TypeScript logic · Custom 2D rigid-body physics · Zero binary assets*

[🚀 Install and Run](#-install-and-run) • [🎮 Controls](#-controls) • [🎯 Modes](#-game-modes) • [⚙️ Physics](#-physics) • [🏗️ Architecture](#-project-structure)

</div>

---

## 📖 Overview

**STRIKE ZONE** is a **3D bowling arcade game** built with **Three.js**, **TypeScript**, **Vite**, a **custom 2D rigid-body physics solver**, and **Vitest** tests.

### Core Idea

> **All textures and sounds are generated in code — no binary assets to download.**
>
> **A custom physics solver in the lane plane** — **not Rapier, not Cannon-es.**

### The Throw Flow

```mermaid
flowchart LR
    Aim["🎯 Aim<br/>move the mouse"] --> Power["⚡ Power<br/>hold to charge"]
    Power --> Spin["🌀 Spin<br/>move sideways while holding"]
    Spin --> Throw["🎳 Throw<br/>release"]
    Throw --> Contact["💥 First pin contact<br/><em>camera shake + slow motion</em>"]
    Contact --> Score["📊 Score<br/>strikes · spares · bonus rolls"]
    Score --> Unlock["🔓 Coins<br/>unlock 7 balls"]

    style Aim fill:#61DAFB,color:#000
    style Power fill:#FFB454,color:#000
    style Spin fill:#8B5CF6,color:#fff
    style Throw fill:#FF6B6B,color:#fff
    style Contact fill:#FFD700,color:#000
    style Score fill:#22C55E,color:#fff
    style Unlock fill:#0f3460,color:#fff
```

---

## 🚀 Install and Run

**Requires Node.js 18 or newer.**

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # scoring + physics tests (Vitest)
npm run build      # type-check and production build into dist/
npm run preview    # serve the production build
```

---

## 🎮 Controls

<div align="center">

| | **Desktop** | **Touch** |
|:---|:---:|:---:|
| **Aim** | **Move the mouse** | **Touch point sets the aim** |
| **Power** | **Hold left button** *(meter charges up and down)* | **Hold your finger down** |
| **Spin** | **Move sideways while holding** | **Drag sideways while holding** |
| **Throw** | **Release** | **Lift your finger** |
| **Ball position** | **Slider at the bottom** | **Slider at the bottom** |
| **Pause** | **`P` or `Esc`** | **Pause button** |

</div>

> 💡 **Control hints show for your first few throws** — **and can be switched off in Settings.**

---

## 🎯 Game Modes

<div align="center">

| Mode | Description |
|:----:|-------------|
| **🎳 Play (Classic)** | **Standard 10 frames with official scoring** — **strikes, spares, and 10th-frame bonus rolls** *(max 300)* |
| **⚡ Quick Play** | **A single game** — **instant "Play again"** — **your best score is saved** |
| **🏆 Challenge** | **Five levels with special pin layouts** — **limited throws** — **target pin counts** |
| **👥 Local Multiplayer** | **Two named players take turns frame by frame** — **separate scores** |

</div>

### 🪙 Ball Collection

> **Coins earned from pins, strikes, and spares unlock the seven balls in the collection.**
>
> **Each ball has its own weight, hook strength, and look.**

### 💾 Persistence

> **Progress and stats are saved in `localStorage`.**

---

## ⚙️ Physics

> **`PhysicsManager` is a custom solver in the lane plane.**

### What It Models

<div align="center">

| Element | Implementation |
|:-------:|---------------|
| **Ball and pins** | **Circles with mass-weighted impulses** |
| **Collisions** | **Restitution and sliding friction** |
| **Gutters and pits** | **Modeled** |
| **Oil pattern** | **First 12 m — low friction, little hook** |
| **Dry back end** | **Spin curves the ball** |
| **First pin contact** | **Triggers camera shake and a slow-motion window** |

</div>

### 🚫 What It Doesn't Use

> **Rapier and Cannon-es are not used.**
>
> **The solver is custom and lives in the lane plane** — **which makes it testable in Node.**

---

## 🏗️ Architecture

### System Overview

```mermaid
flowchart TB
    subgraph CORE["⚙️ Core"]
        Game["Game<br/><em>state machine</em>"]
        Scene["SceneManager"]
        Physics["PhysicsManager<br/><em>custom 2D solver</em>"]
        Assets["AssetLoader"]
    end

    subgraph GAMEPLAY["🎮 Gameplay"]
        Ball["BowlingBall"]
        Pin["BowlingPin"]
        Lane["BowlingLane"]
        Throw["ThrowController"]
        Collision["CollisionSystem"]
    end

    subgraph SCORING["📊 Scoring"]
        Rules["BowlingRules<br/><em>pure scoring functions</em>"]
        Manager["ScoreManager"]
    end

    subgraph MODES["🎯 Modes"]
        Classic["ClassicMode"]
        Multiplayer["MultiplayerMode"]
        Challenge["ChallengeMode"]
    end

    subgraph UI["🖥️ UI"]
        Menu["MainMenu"]
        HUD["GameHUD"]
        Board["Scoreboard"]
        Results["ResultsScreen"]
    end

    subgraph AUDIO["🔊 Audio"]
        Audio["AudioManager<br/><em>WebAudio</em>"]
    end

    subgraph DATA["📦 Data"]
        Balls["BallCollection"]
        Save["SaveData"]
        Constants["Constants"]
    end

    CORE --> GAMEPLAY
    GAMEPLAY --> SCORING
    SCORING --> MODES
    MODES --> UI
    CORE --> AUDIO
    DATA --> CORE

    style CORE fill:#8B5CF6,color:#fff
    style GAMEPLAY fill:#FF6B6B,color:#fff
    style SCORING fill:#22C55E,color:#fff
    style MODES fill:#FFB454,color:#000
    style UI fill:#61DAFB,color:#000
    style AUDIO fill:#FFD700,color:#000
    style DATA fill:#316192,color:#fff
```

### 📂 Project Structure

```
strike-zone/
├── src/
│   ├── core/         Game (state machine) · SceneManager
│   │                 PhysicsManager · AssetLoader
│   ├── gameplay/     BowlingBall · BowlingPin · BowlingLane
│   │                 ThrowController · CollisionSystem
│   ├── scoring/      BowlingRules (pure scoring functions)
│   │                 ScoreManager
│   ├── modes/        ClassicMode · MultiplayerMode
│   │                 ChallengeMode
│   ├── ui/           MainMenu · GameHUD
│   │                 Scoreboard · ResultsScreen
│   ├── audio/        AudioManager (WebAudio)
│   ├── data/         BallCollection · SaveData · Constants
│   └── styles/       main.css
│
├── tests/            scoring.test.ts · physics.test.ts
│
└── public/           models, textures, audio, fonts
                      (empty — assets are procedural)
```

### Design Principles

<div align="center">

| Principle | Implementation |
|:---------:|---------------|
| **🧪 Logic is testable in Node** | **`scoring/` and the physics files do not touch the DOM** — **so they are tested directly in Node** |
| **⚙️ Custom physics** | **`PhysicsManager` is a custom solver in the lane plane** — **not Rapier, not Cannon-es** |
| **🎨 Zero binary assets** | **All textures and sounds are generated in code** |
| **📊 Scoring is pure** | **`BowlingRules` is pure scoring functions** — **testable independently** |
| **🎮 Four modes** | **Classic · Quick Play · Challenge · Local Multiplayer** — **each with its own rules** |
| **🔓 Unlockables** | **Coins earned from play** — **7 balls with distinct weight, hook, and look** |
| **💾 Local persistence** | **Progress and stats saved in `localStorage`** |

</div>

---

## 🎨 Customising

<div align="center">

| What to Change | Where |
|:--------------:|-------|
| **🎳 New balls and challenge levels** | **`src/data/BallCollection.ts`** |
| **📏 Lane, pin, and ball dimensions** | **`src/data/Constants.ts`** |
| **🖼️ Real textures or sounds** | **Put files in `public/`** — **and load them in `AssetLoader.ts`** |

</div>

---

## 🧪 Testing

```bash
npm test
```

### What the Test Suite Covers

<div align="center">

| Suite | Coverage |
|:-----:|---------|
| **`scoring.test.ts`** | **Official scoring — strikes, spares, 10th-frame bonus rolls, and the 300 max** |
| **`physics.test.ts`** | **Ball and pin collisions, restitution, friction, gutters, oil pattern, and hook** |

</div>

> ✅ **`scoring/` and the physics files do not touch the DOM** — **so they are tested directly in Node.**

---

## 🗺️ Roadmap

### ✅ Current

- [x] React + TypeScript + Vite foundation
- [x] Three.js rendering
- [x] **Custom 2D rigid-body physics solver** in the lane plane
- [x] **All textures and sounds generated in code** — no binary assets
- [x] Vitest test suite for scoring and physics
- [x] **Aim** — mouse on desktop, touch point on mobile
- [x] **Power** — hold to charge the meter up and down
- [x] **Spin** — move or drag sideways while holding
- [x] **Throw** — release to throw
- [x] **Ball position** — slider at the bottom
- [x] **Pause** — `P` or `Esc` on desktop, pause button on mobile
- [x] Control hints for the first few throws, switchable in Settings
- [x] **Play (Classic)** — 10 frames, official scoring, strikes, spares, 10th-frame bonus rolls
- [x] **Quick Play** — single game with instant "Play again" and best score saved
- [x] **Challenge** — five levels with special pin layouts, limited throws, and target pin counts
- [x] **Local Multiplayer** — two named players, frame-by-frame turns, separate scores
- [x] **Coins** earned from pins, strikes, and spares
- [x] **Seven balls** in the collection — each with its own weight, hook strength, and look
- [x] Progress and stats saved in `localStorage`
- [x] **Physics** — mass-weighted impulses, restitution, sliding friction, gutters, and pits
- [x] **Oil pattern** — first 12 m low friction with little hook; dry back end lets spin curve the ball
- [x] **First pin contact** triggers camera shake and a slow-motion window
- [x] **Pure scoring functions** in `BowlingRules`
- [x] **DOM-free testability** for scoring and physics
- [x] WebAudio sound manager
- [x] **AssetLoader** for optional real textures and sounds

### 🔜 Future Ideas

- [ ] **Online multiplayer** — would require a backend
- [ ] **Tournament mode** — bracket play
- [ ] **More challenge levels** beyond the current five
- [ ] **More ball designs** beyond the current seven
- [ ] **Real textures and sounds** — loaded via `AssetLoader.ts`
- [ ] **Replay system** — review your best throws
- [ ] **Leaderboards** — local, then optionally shared
- [ ] **Achievements** — for milestones and trick shots
- [ ] **Spectator camera** — follow the ball from behind
- [ ] **Localization** — bilingual UI

---

## 🤝 Contributing

Contributions are welcome. Please:

1. Fork the repository
2. **Keep scoring pure** — `BowlingRules` must remain DOM-free and testable in Node
3. **Keep the physics solver custom and testable** — no DOM, no rendering dependencies
4. **Keep the physics in the lane plane** — that's what makes it testable
5. **Never introduce binary assets** — textures and sounds are generated in code
6. **Keep the oil pattern** — the first 12 m low-friction and the dry back end are the game's core physics
7. **Preserve the slow-motion window** on first pin contact
8. **Add tests for any scoring or physics change**
9. **Keep `localStorage` compatibility** without a migration path
10. Submit a Pull Request

### Guidelines

- **Never use Rapier or Cannon-es** — the custom solver is the point
- **Never break the pure scoring functions** — they're tested independently
- **Never add a required backend** — the game must run fully in the browser
- **Never ship a binary asset** without documenting it
- **Never present a stub as a feature**

---

## 📜 License

MIT — see [LICENSE](LICENSE) for details.

---

## 🙏 Acknowledgments

- **Three.js** — for making 3D bowling feel tangible
- **Every bowler who's ever missed a spare by one pin** — this one's for you

---

<div align="center">

### 🎳 AIM. CHARGE. SPIN. THROW.

**A 3D bowling arcade game.**

**Custom 2D rigid-body physics. Zero binary assets. Pure scoring tested in Node.**

<br>

> ⚙️ **The oil pattern is the game — low friction for the first 12 m, then dry back end for the hook.**

<br>

⭐ If STRIKE ZONE rolled a strike for you, consider giving it a star.

<br>

[⬆ Back to Top](#-strike-zone--ultimate-3d-bowling)

</div>
