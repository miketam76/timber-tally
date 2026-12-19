# Timber Tally

An alternate-history lumber trade story set in the late 1800s, where humans and highly intelligent beavers run the river timber economy together. The opening handshake marks the Great Log Accord, a business deal that links beaver timber supply with human industry and technology.

You play a beaver named Chuck, a "Timber Tally" worker who manages logs as they float down the river. The goal is not just to clear lines, but to complete orders, keep the ledger moving, and ship perfect stacks off to human cities by wagon or steamboat. As contracts grow, the work gets bigger and the stakes rise, from cabins to railroads and Victorian megaprojects.

## Disclaimer

This project is inspired by falling-block puzzle mechanics popularized by Tetris. Timber Tally is an original work and is not affiliated with, endorsed by, sponsored by, or otherwise connected to The Tetris Company.

All trademarks and registered trademarks are the property of their respective owners.

## Features

- 💵 **Earnings System** - Contract bonuses and instant shipment premiums add to your final ledger total
- 🦫 **Expressive River Art** - Detailed Chuck the Beaver character animations, cross-hatched paddle tail, and non-blocking steamboat timber shipments
- 🎮 **Responsive Controls** - Zero-lag line clears with keyboard, desktop hardware gamepad setup, and a mobile on-screen gamepad
- 👻 **Ghost Piece Assist** - Optional landing preview showing where your current log stack will land
- 🎹 **Multi-Voice 1800s Soundtrack** - Procedural Web Audio tack-piano, folk fiddle, and stride-bass tracks with sound effects and mute toggle
- 💾 **Local Leaderboard** - High scores saved to browser storage
- ⏸️ **Pause/Resume** - Play at your own pace
- 📱 **Mobile-Friendly** - Sidebar HUD and bottom gamepad for touch play

## Narrative Endings

The game includes three distinct narrative endings determined by both your **minimum level requirement** and **total money earned**. Earnings are displayed as dollars at $0.01 per point.

| Ending | Min Level | Earnings Range | Description |
|---|---:|---:|---|
| **Ending 1** | Level 9+ | $250–$450 | Humble Hauler |
| **Ending 2** | Level 9+ | $450–$1000 | Seasoned Shipper |
| **Ending 3** | Level 14+ | Over $1000 | Legend of the Woods |

You must reach **both** the minimum level **AND** earn within the corresponding earnings range to unlock each ending.

### Special Achievement

🏆 **BEST TIMBER TALLY EVER!**

If you reach **Level 20** (the final level) and earn over **$1000**, you'll unlock the special **"BEST TIMBER TALLY EVER!"** title on your final score display!

## How to Play

At the start screen, choose your music, toggle ghost-piece assist, review the controls, or open About to see the story artwork and background. Click the **START SHIFT** button to begin the run.

### Controls

**Desktop Keyboard:**
- `←` / `→` or `A` / `D` - Move log left/right
- `↑` / `W` / `X` - Rotate log
- `↓` / `S` - Soft drop (accelerated falling)
- `SPACE` - Hard drop (instant to bottom)
- `P` - Pause/Resume

**Desktop Gamepad:**
- Connect a controller in a desktop browser, then press any button to reveal **GAMEPAD SETUP** on the start screen
- The setup flow lets you map buttons and sticks to move, rotate, soft drop, hard drop, and pause
- Gamepad support is limited to desktop viewports so mobile touch controls stay separate

**Ghost Piece Assist:**
- Use the **GHOST: ON/OFF** button on the start screen or the ghost icon in the in-game HUD to show or hide the landing preview
- The setting is saved for next time, so players who prefer the classic falling-block feel can leave it off

**Mobile Gamepad:**
- **D-pad Left/Right** - Move piece left/right (hold to repeat)
- **D-pad Down** - Soft drop while held
- **D-pad Up** - Rotate piece
- **A Button** - Rotate piece
- **B Button** - Hard drop
- **Top Pause Button (⏸)** - Pause/Resume

### Scoring

Base line-clear points stay the same internally. Earnings are presented as period wages at `$0.01` per point:

| Lines Cleared | Points (Base) | 1880s Wage Value | Historical Context |
|---|---:|---:|---|
| 1 Line | 40 | $0.40 | About 1/3 of a full day's pay. |
| 2 Lines | 100 | $1.00 | A solid standard day's wage. |
| 3 Lines | 300 | $3.00 | A full day's pay for a highly skilled foreman. |
| 4 Lines (Full Load) | 1200 | $12.00 | A full week's wages in one move. |

Contract bonuses are also converted using the same rate so all in-game earnings remain consistent with the period economy theme.

#### Instant Shipment Premiums

These are paid instantly when the clear happens:

| Clear Type | Premium (Points) | Wage Value | Flavor |
|---|---:|---:|---|
| 2-Line Clear | 500 | $5.00 | Efficiency tip |
| 3-Line Clear | 1500 | $15.00 | Foreman's Notice |
| Timber! (4 Lines) | 5000 | $50.00 | Legend of the Woods status |

### Game Rules

1. Logs float down from the top of the river
2. Complete horizontal lines to fulfill a shipment order
3. Cleared stacks collapse immediately without interrupting gameplay while a steamboat hauls the shipment downriver
4. Speed increases with each contract level
5. High scores are automatically saved to your browser

## Installation

No build step is required. Open `index.html` directly in a browser, or run a local web server for the smoothest experience.

```bash
# Optional: Run a local server from the project folder
python -m http.server 8000
# Then visit http://localhost:8000
```

If you prefer Node.js, you can use any static file server such as `npx serve` or `npx http-server`.

## Files

- `index.html` - Game structure, start screen, and story/about modal
- `styles.css` - Styling, layout, and artwork
- `game.js` - Core game logic, contracts, scoring, and instant line-clear handling
- `ui.js` - Offscreen sprite caching, canvas rendering, Chuck the Beaver animations, overlays, and input handling
- `audio.js` - Hardware-scheduled Web Audio sound effects
- `music.js` - Multi-voice Web Audio lookahead music synthesizer
- `storage.js` - Leaderboard persistence with localStorage (uses key `TimberTally_leaderboard`; legacy `Stacker_leaderboard` migrates automatically)

## Browser Support

Works on all modern browsers with HTML5 Canvas and Web Audio API support:
- Chrome/Edge (all versions)
- Firefox (all versions)
- Safari 11+
- Mobile browsers (iOS Safari, Android Chrome, Firefox Mobile)

Hardware gamepad support uses the standard browser Gamepad API, which is best supported on desktop browsers.

## Tips

1. **Use ghost assist if you want it** - It shows where your current log stack will land, and you can turn it off for a cleaner classic feel
2. **Aim for full loads** - Bigger clears earn the largest contract bonuses
3. **Speed matters** - Higher contracts move faster and raise the pressure
4. **Mobile gameplay** - Use the bottom gamepad controls; hold directional buttons for smoother movement
5. **Desktop gamepad setup** - If you're using a controller, map it from the start screen before pressing **START SHIFT**
6. **Music selection** - Choose your music theme before starting the game or switch anytime via the HUD music button!

## Music & Audio

The game includes a **procedurally generated multi-voice music engine** with 3 selectable themes. No external audio files are needed—the music is synthesized in real time using the Web Audio API!

Note: Some browsers (notably mobile Safari and other mobile browsers) require a user interaction (click/tap) before the Web Audio API will produce sound. If you don't hear audio immediately, interact with the page (for example, press the **START SHIFT** button or tap the screen) to enable sound.

### 🎵 Music Themes

- **🎹 Morning Whistle** - Syncopated ragtime lead with stride-piano bass and chord accompaniment
- **🎻 River Driver Jig** - Energetic 6/8 logging folk fiddle melody with acoustic chord accompaniment
- **⚙️ Sawmill Scramble** - Fast industrial stride piano in A minor

Music speeds up dynamically with difficulty levels (up to 1.45x speed) for extra intensity!

### How It Works

The music system synthesizes authentic 19th-century acoustic timbres using:
- **Detuned dual-oscillator tack piano** voices routed through a warm low-pass filter and dynamics compressor
- **Vibrato-modulated folk fiddle** and **stride bass** accompaniment tracks
- **Web Audio lookahead scheduler** synchronized to hardware `AudioContext.currentTime` for drift-free rhythm
- **Dynamic tempo adjustment** based on contract level

### Customization

Want to modify the music? Edit the track arrangements in `music.js`:

```javascript
// Morning Whistle tracks (in music.js):
morningWhistleTracks() {
    const lead = [
        { p: 'E4', d: 0.5 },
        { p: 'G4', d: 0.5 },
        { p: 'A4', d: 0.5 },
        { p: 'C5', d: 0.75 },
        // ... more notes
    ];
    // ... stride accompaniment
}
```

Change `p` values (note names or chord arrays), `d` (beat duration), `v` (voice: `'piano'`, `'bass'`, `'fiddle'`, or `'pluck'`), or `vol` to customize the arrangement!

## Performance

- Offscreen `<canvas>` sprite and river backdrop caching for smooth 60fps rendering
- Non-blocking line clears and throttled HUD DOM updates for zero gameplay stutter
- Lookahead Web Audio scheduling with automatic oscillator cleanup
- No external dependencies — pure vanilla HTML, CSS, and JavaScript

## Future Ideas

- Difficulty modes
- Multiplayer (local or online)
- Different themes/skins
- Sound effect options (8-bit vs. modern)
- Tutorials or challenging modes

## Endings & Testing

This build includes three distinct narrative endings selected by a combination of final earnings and which contracts (levels) you passed. Earnings are displayed as dollars at $0.01 per point.

- **Ending 1** (Humble Hauler): final earnings **$250–$450** (inclusive). Player must have passed **Level 9** (`level > 9`) to see this ending.
- **Ending 2** (Seasoned Shipper): final earnings **$450–$1,000** (inclusive). Player must have passed **Level 9** (`level > 9`) to see this ending.
- **Ending 3** (Legend of the Woods): final earnings **over $1,000**. Player must have passed **Level 14** (`level > 14`) to see this ending.

### BEST TIMBER TALLY EVER Achievement

Reach **Level 20** with over **$1,000** earned to unlock the **"BEST TIMBER TALLY EVER!"** title on your final score.

These endings are enforced in `ui.js` (`chooseEndingVariant`) and require both the dollar thresholds and the level progress conditions above.

If you'd like to test them quickly while running the game (for example using VS Code's Live Server):

1. Open the game page in your browser and open DevTools (`F12`).
2. Paste the helper below into the Console and run it once:

```javascript
function forceEnding(variant) {
    // Points chosen to meet the dollar + level rules (Points = dollars * 100)
    const scoreByVariant = {
        tradition: 30000, // $300 -> between $250 and $450
        expansion: 60000, // $600 -> between $450 and $1,000
        township: 150000  // $1,500 -> over $1,000
    };
    if (!gameUI || !game) return console.error('gameUI/game not found');

    // Set a matching `game.level` for the chosen variant so the level checks pass
    if (variant === 'tradition') {
        game.level = 10; // requires level > 9
    } else if (variant === 'expansion') {
        game.level = 10; // requires level > 9
    } else if (variant === 'township') {
        game.level = 15; // requires level > 14
    }

    game.score = scoreByVariant[variant];
    gameUI.startEndingSequence();
    console.log('Triggered', variant, '->', gameUI.chooseEndingVariant(game.score));
}
// Examples:
// forceEnding('tradition');
// forceEnding('expansion');
// forceEnding('township');
```

3. To exercise the in-game contract -> win flow (closer to real gameplay):

```javascript
// Simulate a final contract summary that reaches the last level
game.triggerContractSummary({ reachedMaxLevel: true, completedLevel: game.level });
// Then dismiss the UI contract summary (this follows the normal flow)
gameUI.dismissContractSummary();
```

Files & hooks:
- Ending selection logic: `ui.js` (`chooseEndingVariant` / `startEndingSequence`)
- Contract summary flow: `game.js` (`triggerContractSummary` / `resumeAfterContractSummary`)

Enjoy! 🎮