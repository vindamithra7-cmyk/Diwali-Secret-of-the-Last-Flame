# 🪔 Diwali: The Secret of the Last Flame

> *"Discover the Magic. Solve the Mysteries. Light Up Diwali."*

An original, atmospheric 2D/2.5D browser adventure game built with **React**, **Vite**, **HTML5 Canvas**, **SVG**, and the **Web Audio API**. Explore a mysterious darkened Indian festival city alongside **Tara**, your glowing firefly companion, solve festival puzzles and action mini-games, collect four sacred treasures, and restore the Last Flame!

---

## ✨ Game Overview & Story

The ancient festival city has lost its magical light. Its streets are shadowed, rangolis are broken, sky lanterns are trapped, and the Festival Bazaar stands unfinished. Guided by **Tara**, a lively magical firefly, you must explore five distinct locations, uncover hidden symbols and secret rooms, earn the four sacred treasures (**Ember of Hope**, **Prism of Colours**, **Sky Lantern**, and **Festival Spark**), and ignite the Giant Diya at the Temple of the Last Flame.

---

## 🎮 Features & Gameplay Mechanics

- **Real-Time Top-Down 2.5D Exploration Engine**
  - Smooth `WASD` / Arrow Key movement, `Space` hop jump, `E` interaction, collision detection, smooth camera tracking, dynamic lighting, flickering diyas, marigold garlands, and celebration fireworks.
  - Responsive touch D-pad controls on smaller screens.
- **Tara — Interactive Magical Companion**
  - Animated wings, sparkling flight trail, dynamic brightness as the city is restored, contextual hints, and a guiding spark beam toward undiscovered objectives.
- **Five Complete Playable Levels & 12+ Mini-Games**
  1. **The Forgotten Street** — Find 3 ancient symbols to unlock the secret chamber, then win **Flame Catcher** to claim the *Ember of Hope*.
  2. **Rangoli Palace** — Master **Colour Memory**, **Rangoli Rotation**, and **Sacred Path** to awaken the living mandala and claim the *Prism of Colours*.
  3. **Lantern Sky Tower** — Solve **Mirror Magic** raytracing, **Wind Master** chimes, and **Lantern Flight** to claim the *Sky Lantern*.
  4. **The Festival Bazaar** — Complete **Sweet Shop Rush**, **Decoration Designer**, and **Flower Catch** to claim the *Festival Spark*.
  5. **Temple of the Last Flame** — Place the 4 treasures on the **Treasure Altar**, pass final **Colour Memory** and **Mirror Magic** trials, and shield the central flame in **Flame Protection** to trigger the grand fireworks finale!
- **Mystery, Journal & Progression**
  - **Mystery Map** that progressively reveals and fast-travels between unlocked districts.
  - **Festival Journal** tracking treasures, ancient symbols, secret rooms/relics, bonus sky lanterns, and unlockable diya/rangoli designs.
  - 3-star ratings per level, score & clear-time tracking, and automatic **LocalStorage** persistence.
- **Procedural Audio**
  - Original Web Audio API chimes, diya lighting, fireworks, door unlocks, and optional soft Raag-inspired ambient music — zero external audio dependencies.

---

## 🕹️ Controls

| Action | Control |
| --- | --- |
| Move | `W` `A` `S` `D` or Arrow Keys (or touch D-pad) |
| Interact | `E` (or tap the glowing prompt button) |
| Jump / Hop | `Space` |
| Pause | `Escape` |
| Mini-Games | Mouse / Touch (plus keyboard support on action games) |

---

## 🛠️ Technology Stack

- **React 18** (JavaScript)
- **Vite 5**
- **HTML5 Canvas 2D** & **Inline SVG**
- **CSS3 Animations & Gradients**
- **Web Audio API** (original procedural sound effects & ambient music)
- **LocalStorage** (automatic save & continue)

---

## 📁 Project Structure

```text
├── .github/workflows/deploy.yml   # GitHub Pages deployment workflow
├── index.html
├── LICENSE
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── audio/
    │   └── soundEngine.js         # Procedural Web Audio synthesizer
    ├── data/
    │   ├── collectibles.js        # Treasures, diya/rangoli skins, secrets, lore
    │   └── levels.js              # All 5 playable level layouts & interactables
    ├── game/
    │   ├── explorationEngine.js   # Physics, collision, camera, Tara AI
    │   └── explorationRenderer.js # 2.5D Canvas renderer, lighting, particles
    ├── utils/
    │   ├── math.js
    │   └── storage.js             # LocalStorage save/load & progress helpers
    ├── styles/
    │   ├── theme.css
    │   ├── ui.css
    │   └── minigames.css
    ├── components/
    │   ├── TitleScreen.jsx
    │   ├── ExplorationView.jsx
    │   ├── GameHUD.jsx
    │   ├── MinigameHost.jsx
    │   ├── MysteryMap.jsx
    │   ├── FestivalJournal.jsx
    │   ├── PauseModal.jsx
    │   ├── SettingsModal.jsx
    │   ├── HowToPlayModal.jsx
    │   ├── LevelCompleteModal.jsx
    │   └── VictoryScreen.jsx
    └── minigames/
        ├── FlameCatcher.jsx
        ├── ColourMemory.jsx
        ├── RangoliRotation.jsx
        ├── SacredPath.jsx
        ├── MirrorMagic.jsx
        ├── LanternFlight.jsx
        ├── WindMaster.jsx
        ├── SweetShopRush.jsx
        ├── DecorationDesigner.jsx
        ├── FlowerCatch.jsx
        ├── TreasureAltar.jsx
        └── FlameProtection.jsx
```

---

## 🚀 Running Locally

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

---

## 🌍 Publishing to GitHub Pages

This project is pre-configured with `base: './'` in `vite.config.js` and an automated GitHub Actions workflow in `.github/workflows/deploy.yml`.

1. Create a new public repository on GitHub (e.g., `diwali-secret-of-the-last-flame`).
2. Push this project to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Diwali - The Secret of the Last Flame"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. In your GitHub repository, open **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **GitHub Actions**.
5. GitHub Actions will build `./dist` and publish it to your GitHub Pages URL automatically on every push to `main`.

---

## 📸 Screenshots

To showcase your gameplay in this README:
1. Run `npm run dev` and play through the start screen, exploration districts, mini-games, and grand finale.
2. Save screenshots into a `docs/screenshots/` folder (e.g., `title.png`, `street.png`, `palace.png`, `finale.png`).
3. Embed them here using standard Markdown image tags:
   ```markdown
   ![Title Screen](docs/screenshots/title.png)
   ```

---

## 📜 Credits & License

- All artwork, Canvas visuals, SVG patterns, rangoli designs, and procedural Web Audio sound effects were created originally for this project — no paid APIs or external copyrighted image/audio assets are required.
- Licensed under the **MIT License** — see [LICENSE](LICENSE).
