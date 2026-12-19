// UI.js - Rendering, sprite caching, and input handling

class GameUI {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.nextPieceCanvas = document.getElementById('nextPieceCanvas');
        this.nextPieceCtx = this.nextPieceCanvas.getContext('2d');

        this.scoreDisplay = document.getElementById('score');
        this.levelDisplay = document.getElementById('level');
        this.linesLeftDisplay = document.getElementById('linesLeft');
        this.finalScoreDisplay = document.getElementById('finalScore');

        // Cached DOM values to avoid 60fps DOM writes
        this.lastRenderedScore = null;
        this.lastRenderedLevel = null;
        this.lastRenderedLinesLeft = null;

        // Offscreen sprite & background caches for lag-free 60fps rendering
        this.logSpriteCache = new Map();
        this.riverBackdropCanvas = this.createRiverBackdropCache();

        this.startOverlay = document.getElementById('startOverlay');
        this.aboutOverlay = document.getElementById('aboutOverlay');
        this.startBtn = document.getElementById('startBtn');
        this.gamepadSetupBtn = document.getElementById('gamepadSetupBtn');
        this.gamepadModal = document.getElementById('gamepadModal');
        this.gamepadSetupInstruction = document.getElementById('gamepadSetupInstruction');
        this.gamepadSetupActionName = document.getElementById('gamepadSetupActionName');
        this.gamepadSetupCurrentStep = document.getElementById('gamepadSetupCurrentStep');
        this.gamepadSetupTotalSteps = document.getElementById('gamepadSetupTotalSteps');
        this.gamepadSetupCancelBtn = document.getElementById('gamepadSetupCancelBtn');

        this.aboutBtn = document.getElementById('aboutBtn');
        this.aboutCloseBtn = document.getElementById('aboutCloseBtn');
        this.muteBtn = document.getElementById('muteBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.endGameBtn = document.getElementById('endGameBtn');
        this.ghostPieceToggle = document.getElementById('ghostPieceToggle');
        this.ghostPieceHudToggle = document.getElementById('ghostPieceHudToggle');
        this.gameOverOverlay = document.getElementById('gameOverOverlay');
        this.gameWinOverlay = document.getElementById('gameWinOverlay');
        this.restartBtn = document.getElementById('restartBtn');
        this.mainMenuBtn = document.getElementById('mainMenuBtn');
        this.winRestartBtn = document.getElementById('winRestartBtn');
        this.winMainMenuBtn = document.getElementById('winMainMenuBtn');
        this.gameOverLeaderboardList = document.getElementById('gameOverLeaderboardList');
        this.winFinalScoreDisplay = document.getElementById('winFinalScore');
        this.winSubtitle = document.querySelector('.win-subtitle');

        // Ending sequence overlay
        this.endingOverlay = document.getElementById('endingOverlay');
        this.endingImage = document.getElementById('endingImage');
        this.endingText = document.getElementById('endingText');
        this.endingPrevBtn = document.getElementById('endingPrevBtn');
        this.endingNextBtn = document.getElementById('endingNextBtn');
        this.endingCloseBtn = document.getElementById('endingCloseBtn');
        this.endingProgress = document.getElementById('endingProgress');

        this.endingVariants = {
            tradition: [
                {
                    image: 'images/Ending_Humble_Hauler.webp',
                    text: `The gold didn't stack as high as the timber did, but Chuck found a different kind of wealth. After a lifetime in the woods, he hung up his spectacles and retired to a quiet cabin by the river.

He didn't leave his son a fortune, but he left him something better: the sharpest saw in the valley and every secret of the forest. As the 1940s dawn, a new generation steps up—armed with his father's wisdom and a steady hand.`
                }
            ],
            expansion: [
                {
                    image: 'images/Ending_Seasoned_Shipper.webp',
                    text: `Chuck didn’t just survive the frontier; he mastered it. By playing the long game and timing every shipment perfectly, he turned a ragtag logging camp into a respected regional powerhouse.

With a heavy purse and a reputation for reliability, Chuck moved from the mud of the riverbank to a sturdy brick office. He leaves behind a sprawling operation and enough capital to ensure his family isn’t just part of the industrial revolution—they’re leading it.`
                }
            ],
            township: [
                {
                    image: 'images/Ending_scene_1.webp',
                    text: `Chuck placed the final log with a heavy, satisfying thud. The last "perfect stack"—the legendary four-line shipment that had made him the talk of the shanties—was lashed tight and ready.

As he stood alone on the riverbank, a profound calm settled over the valley. He watched in quiet contemplation as the steam-tug pulled his life’s work away toward the distant shipping yards, the massive timber rafts descending into the haze of a heavy, smoky sunset.

He looked down at his ledger; for the first time in years, the columns were empty and the ink was dry. Beside him sat a heavy canvas bag, bursting with the Victorian gold fortune he had earned one line at a time. While the River Driver’s Jig had finally ended, Chuck knew his greatest work was still ahead. The Great Log Accord had brought wealth to the valley, but now it was time to build something more than just shipments—it was time to build a home for every worker family.`
                },
                {
                    image: 'images/Ending_scene_2.webp',
                    text: `Chuck didn’t travel alone. By his side was Wilks, a sharp-eyed beaver from Kingston who shared his dream of a permanent sanctuary. Together, they entered the ornate, mahogany-lined office of the Mayor of Smith Falls.

On the large oak desk lay a sprawling survey map of the city limits. With a firm, historic handshake and the heavy thud of a gold-filled canvas bag, the deal was struck. Chuck and Wilks purchased a vast, fertile plot of land just outside the city—a place where the river ran deep and the timber was plentiful.

The Mayor signed the deed, but it was Chuck who held the vision. This wasn't just a land grab; it was the foundation of the first-ever independent beaver township. The Great Log Accord was no longer just a contract for trade—it was now a title for a home.`
                },
                {
                    image: 'images/Ending_scene_3.webp',
                    text: `The work started before the ink on the deed was even dry. Chuck and Wilks didn’t just hire workers; they invited families. Wagons rolled in from across the valley, laden with supplies and the dreams of a new life.

The sound of the river was soon joined by the rhythmic song of the crosscut saw and the steady beat of hammers. Every worker was an investor, and every home built was a promise kept. Families who had spent generations moving from one temporary shanty to another finally began to raise their own rafters. Under Chuck’s watchful eye and Wilks’ careful planning, the raw lumber from the river was transformed into the sturdy skeletons of a future. The "Timber Creek Supply & Tools" shed became the beating heart of the project, a place where industry finally met community.`
                },
                {
                    image: 'images/Ending_scene_4.webp',
                    text: `Two years of tireless labor and shared vision culminated in a single, historic morning. The sawdust had settled, and in its place stood a town center built with precision and pride. Chuck and Wilks stood atop a stone dais in the new town square, surrounded by the families who had turned a forest plot into a sanctuary.

Human dignitaries from Smith Falls and Kingston stood alongside the beaver pioneers as a grand wooden sign was unveiled. With a cheer that echoed through the valley, the community officially claimed its name: Timber Creek Township. Chuck didn't just see buildings; he saw a legacy of accord. For the first time in history, beavers and humans didn't just trade together—they lived as neighbors. The Accord was no longer a piece of paper; it was a home that would stand for generations.`
                },
                {
                    image: 'images/Ending_scene_5.webp',
                    text: `By 1943, Timber Creek had transformed. The population hit 20,000 as the township became a vital industrial hub for the war effort. While the old crosscut saws were mostly silent, the air hummed with the sound of high-speed mills producing specialized spruce for the legendary 'Mosquito' aircraft and wooden hulls for naval gunships.

Chuck and Wilks, now the grey-furred elders of the valley, watched the progress from the park that bore their names. They saw their children working alongside human partners not just to harvest, but to replant. The Great Log Accord had evolved into a cycle of life; for every tree that went to the front lines, two were planted in the hills. The founders sat in quiet pride, knowing they hadn't just built a town—they had built a future that could withstand the storms of history.`
                }
            ]
        };

        this.endingScenes = this.endingVariants.township.slice();
        this.currentEndingIndex = 0;

        // Mobile gamepad controls
        this.mobileGamepad = document.getElementById('mobileGamepad');
        this.dpadUp = document.getElementById('dpadUp');
        this.dpadLeft = document.getElementById('dpadLeft');
        this.dpadDown = document.getElementById('dpadDown');
        this.dpadRight = document.getElementById('dpadRight');
        this.btnA = document.getElementById('btnA');
        this.btnB = document.getElementById('btnB');
        this.btnPauseMobile = document.getElementById('btnPauseMobile');

        // Contract completion overlay
        this.contractOverlay = document.getElementById('contractOverlay');
        this.contractTitle = document.getElementById('contractTitle');
        this.contractSubtitle = document.getElementById('contractSubtitle');
        this.contractOneCount = document.getElementById('contractOneCount');
        this.contractTwoCount = document.getElementById('contractTwoCount');
        this.contractTwoBonus = document.getElementById('contractTwoBonus');
        this.contractThreeCount = document.getElementById('contractThreeCount');
        this.contractThreeBonus = document.getElementById('contractThreeBonus');
        this.contractFourCount = document.getElementById('contractFourCount');
        this.contractFourBonus = document.getElementById('contractFourBonus');
        this.contractTotalBonus = document.getElementById('contractTotalBonus');
        this.contractOkBtn = document.getElementById('contractOkBtn');

        // Music dropdown
        this.musicDropdownToggle = document.getElementById('musicDropdownToggle');
        this.musicDropdownOptions = document.getElementById('musicDropdownOptions');

        this.musicButtons = {
            morningWhistle: document.getElementById('musicWoodland'),
            riverJig: document.getElementById('musicZen'),
            sawmillScramble: document.getElementById('musicCeltic')
        };

        // In-game music dropdown
        this.inGameMusicToggle = document.getElementById('inGameMusicToggle');
        this.inGameMusicOptions = document.getElementById('inGameMusicOptions');
        this.inGameMusicButtons = {
            morningWhistle: document.getElementById('inGameWoodland'),
            riverJig: document.getElementById('inGameZen'),
            sawmillScramble: document.getElementById('inGameCeltic')
        };

        // Input debouncing
        this.inputDebounce = {};
        this.debounceDelay = 50;
        this.mobileHoldDelay = 95;
        this.mobileHoldInterval = 55;
        this.mobileHoldTimers = {};

        // Game state
        this.gameStarted = false;
        this.gameOverShown = false;
        this.gameWonShown = false;
        this.keysPressed = {};

        // Touch gesture tuning
        this.touchStartX = null;
        this.touchStartY = null;
        this.touchMoved = false;
        this.touchHorizontalThreshold = 45;
        this.touchVerticalThreshold = 50;
        this.touchHardDropThreshold = 65;
        this.touchAxisDominanceRatio = 1.25;

        // Hardware Gamepad State
        this.gamepadConnected = false;
        this.gamepadSetupActive = false;
        this.gamepadPolling = false;
        this.lastGamepadState = { buttons: [], axes: [] };

        this.mappableActions = [
            { id: 'left', name: 'Move Left' },
            { id: 'right', name: 'Move Right' },
            { id: 'rotate', name: 'Rotate' },
            { id: 'softDrop', name: 'Soft Drop' },
            { id: 'hardDrop', name: 'Hard Drop' },
            { id: 'pause', name: 'Pause' }
        ];
        this.currentSetupStep = 0;

        const savedMappingStr = localStorage.getItem('TimberTally_gamepadMapping');
        const savedMapping = savedMappingStr ? JSON.parse(savedMappingStr) : null;
        this.gamepadMapping = savedMapping || {
            left: { type: 'axis', index: 0, direction: -1 },
            right: { type: 'axis', index: 0, direction: 1 },
            rotate: { type: 'button', index: 0 },
            softDrop: { type: 'axis', index: 1, direction: 1 },
            hardDrop: { type: 'button', index: 1 },
            pause: { type: 'button', index: 9 }
        };

        const savedGhostPieceEnabled = localStorage.getItem('TimberTally_ghostPieceEnabled');
        this.ghostPieceEnabled = savedGhostPieceEnabled === null ? true : savedGhostPieceEnabled === 'true';
        this.updateGhostPieceToggleUI();

        // Contract summary callbacks
        game.onContractSummaryStart = (summary) => {
            if (!this.contractOverlay) return;
            musicManager.pauseMusic();

            if (this.contractTitle) {
                this.contractTitle.textContent = `Contract ${summary.completedLevel} completed`;
            }
            if (this.contractSubtitle) {
                this.contractSubtitle.textContent = summary.reachedMaxLevel
                    ? 'This was the final contract. Click OK to finish the run.'
                    : `Review instant shipment premiums before continuing to Contract ${summary.nextLevel}.`;
            }
            if (this.contractOneCount) this.contractOneCount.textContent = summary.oneLineShipments;
            if (this.contractTwoCount) this.contractTwoCount.textContent = summary.twoLineShipments;
            if (this.contractThreeCount) this.contractThreeCount.textContent = summary.threeLineShipments;
            if (this.contractFourCount) this.contractFourCount.textContent = summary.fullLoadShipments;
            if (this.contractTwoBonus) this.contractTwoBonus.textContent = `${summary.twoLineShipments} x ${this.formatCurrency(500)} = ${this.formatCurrency(summary.twoLineShipments * 500)}`;
            if (this.contractThreeBonus) this.contractThreeBonus.textContent = `${summary.threeLineShipments} x ${this.formatCurrency(1500)} = ${this.formatCurrency(summary.threeLineShipments * 1500)}`;
            if (this.contractFourBonus) this.contractFourBonus.textContent = `${summary.fullLoadShipments} x ${this.formatCurrency(5000)} = ${this.formatCurrency(summary.fullLoadShipments * 5000)}`;
            if (this.contractTotalBonus) this.contractTotalBonus.textContent = this.formatCurrency(summary.totalBonus);

            this.contractOverlay.classList.remove('hidden');
            this.updateMobileControlsVisibility();
        };

        game.onContractSummaryEnd = () => {
            if (!this.contractOverlay) return;
            this.contractOverlay.classList.add('hidden');
        };

        if (this.endingPrevBtn) this.endingPrevBtn.addEventListener('click', () => this.showEndingScene(this.currentEndingIndex - 1));
        if (this.endingNextBtn) this.endingNextBtn.addEventListener('click', () => this.showEndingScene(this.currentEndingIndex + 1));
        if (this.endingCloseBtn) this.endingCloseBtn.addEventListener('click', () => this.closeEndingSequence());

        this.initializeEventListeners();
        this.startGameLoop();
    }

    // --- OFFSCREEN CACHING FOR LAG-FREE 60FPS RENDERING ---

    createRiverBackdropCache() {
        const off = document.createElement('canvas');
        off.width = this.canvas.width;
        off.height = this.canvas.height;
        const octx = off.getContext('2d');

        // Deep river water gradient
        const waterGradient = octx.createLinearGradient(0, 0, 0, off.height);
        waterGradient.addColorStop(0, '#183e52');
        waterGradient.addColorStop(0.45, '#102e42');
        waterGradient.addColorStop(1, '#071a28');
        octx.fillStyle = waterGradient;
        octx.fillRect(0, 0, off.width, off.height);

        // Channel depth shading
        const edgeFade = octx.createLinearGradient(0, 0, off.width, 0);
        edgeFade.addColorStop(0, 'rgba(13, 36, 49, 0.9)');
        edgeFade.addColorStop(0.12, 'rgba(23, 68, 88, 0.12)');
        edgeFade.addColorStop(0.5, 'rgba(64, 133, 160, 0.08)');
        edgeFade.addColorStop(0.88, 'rgba(23, 68, 88, 0.12)');
        edgeFade.addColorStop(1, 'rgba(13, 36, 49, 0.9)');
        octx.fillStyle = edgeFade;
        octx.fillRect(0, 0, off.width, off.height);

        // Riverbanks
        const bankWidth = 18;
        const leftBank = octx.createLinearGradient(0, 0, bankWidth + 16, 0);
        leftBank.addColorStop(0, 'rgba(34, 19, 12, 0.55)');
        leftBank.addColorStop(1, 'rgba(34, 19, 12, 0)');
        octx.fillStyle = leftBank;
        octx.fillRect(0, 0, bankWidth + 16, off.height);

        const rightBank = octx.createLinearGradient(off.width - bankWidth - 16, 0, off.width, 0);
        rightBank.addColorStop(0, 'rgba(34, 19, 12, 0)');
        rightBank.addColorStop(1, 'rgba(34, 19, 12, 0.55)');
        octx.fillStyle = rightBank;
        octx.fillRect(off.width - bankWidth - 16, 0, bankWidth + 16, off.height);

        // Subtle grid lines baked into backdrop
        octx.strokeStyle = 'rgba(178, 226, 255, 0.13)';
        octx.lineWidth = 0.5;
        for (let x = 0; x <= game.BOARD_WIDTH; x++) {
            octx.beginPath();
            octx.moveTo(x * game.CELL_SIZE, 0);
            octx.lineTo(x * game.CELL_SIZE, off.height);
            octx.stroke();
        }
        for (let y = 0; y <= game.BOARD_HEIGHT; y++) {
            octx.beginPath();
            octx.moveTo(0, y * game.CELL_SIZE);
            octx.lineTo(off.width, y * game.CELL_SIZE);
            octx.stroke();
        }

        return off;
    }

    getCachedLogSprite(size, color, isPreview, renderInfo) {
        const n = renderInfo && renderInfo.neighbors ? renderInfo.neighbors : { left: false, right: false, up: false, down: false };
        const e = renderInfo && renderInfo.endCaps ? renderInfo.endCaps : { left: !n.left, right: !n.right, up: false, down: false };
        const key = `${size}|${color}|${isPreview ? 1 : 0}|${n.left ? 1 : 0}${n.right ? 1 : 0}${n.up ? 1 : 0}${n.down ? 1 : 0}|${e.left ? 1 : 0}${e.right ? 1 : 0}${e.up ? 1 : 0}${e.down ? 1 : 0}`;

        if (this.logSpriteCache.has(key)) {
            return this.logSpriteCache.get(key);
        }

        // Pad sprite canvas by 2px on each side so neighbor bridges never clip
        const pad = 2;
        const sprite = document.createElement('canvas');
        sprite.width = size + pad * 2;
        sprite.height = size + pad * 2;
        const sctx = sprite.getContext('2d');

        this.renderLogToContext(pad, pad, size, color, sctx, isPreview, renderInfo);
        this.logSpriteCache.set(key, sprite);
        return sprite;
    }

    // Initialize event listeners
    initializeEventListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));

        if (!this.isMobileViewport()) {
            this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: false });
            this.canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: false });
            this.canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e), { passive: false });
        }

        this.startBtn.addEventListener('click', () => this.startGame());
        if (this.gamepadSetupBtn) this.gamepadSetupBtn.addEventListener('click', () => this.startGamepadSetup());
        if (this.gamepadSetupCancelBtn) this.gamepadSetupCancelBtn.addEventListener('click', () => this.cancelGamepadSetup());
        if (this.aboutBtn) this.aboutBtn.addEventListener('click', () => this.showAbout());
        if (this.aboutCloseBtn) this.aboutCloseBtn.addEventListener('click', () => this.hideAbout());
        this.muteBtn.addEventListener('click', () => this.toggleMute());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.endGameBtn.addEventListener('click', () => this.endGame());
        if (this.ghostPieceToggle) this.ghostPieceToggle.addEventListener('click', () => this.toggleGhostPieceAssist());
        if (this.ghostPieceHudToggle) this.ghostPieceHudToggle.addEventListener('click', () => this.toggleGhostPieceAssist());
        this.restartBtn.addEventListener('click', () => this.restartGame());
        this.mainMenuBtn.addEventListener('click', () => this.showMainMenu());
        if (this.winRestartBtn) this.winRestartBtn.addEventListener('click', () => this.restartGame());
        if (this.winMainMenuBtn) this.winMainMenuBtn.addEventListener('click', () => this.showMainMenu());
        if (this.contractOkBtn) this.contractOkBtn.addEventListener('click', () => this.dismissContractSummary());

        if (this.musicDropdownToggle) {
            this.musicDropdownToggle.addEventListener('click', () => {
                this.musicDropdownOptions.classList.toggle('hidden');
            });
        }

        if (this.inGameMusicToggle) {
            this.inGameMusicToggle.addEventListener('click', () => {
                this.inGameMusicOptions.classList.toggle('hidden');
            });
        }

        Object.entries(this.musicButtons).forEach(([theme, btn]) => {
            btn.addEventListener('click', () => {
                this.selectMusic(theme);
                if (this.musicDropdownOptions) this.musicDropdownOptions.classList.add('hidden');
            });
        });

        Object.entries(this.inGameMusicButtons).forEach(([theme, btn]) => {
            btn.addEventListener('click', () => {
                this.selectMusic(theme);
                if (this.inGameMusicOptions) this.inGameMusicOptions.classList.add('hidden');
            });
        });

        window.addEventListener('gamepadconnected', (e) => this.handleGamepadConnected(e));
        window.addEventListener('gamepaddisconnected', (e) => this.handleGamepadDisconnected(e));

        this.checkInitialGamepad();
        this.bindMobileGamepadControls();

        window.addEventListener('resize', () => {
            this.updateMobileControlsVisibility();
            this.updateGamepadSetupButtonVisibility();
        });
    }

    isMobileViewport() {
        return window.matchMedia('(max-width: 600px)').matches;
    }

    updateGhostPieceToggleUI() {
        const label = this.ghostPieceEnabled ? '👻 GHOST: ON' : '👻 GHOST: OFF';

        if (this.ghostPieceToggle) {
            this.ghostPieceToggle.textContent = label;
            this.ghostPieceToggle.setAttribute('aria-pressed', String(this.ghostPieceEnabled));
            this.ghostPieceToggle.title = this.ghostPieceEnabled ? 'Ghost piece assist on' : 'Ghost piece assist off';
        }

        if (this.ghostPieceHudToggle) {
            this.ghostPieceHudToggle.textContent = this.ghostPieceEnabled ? '👻' : '🚫';
            this.ghostPieceHudToggle.setAttribute('aria-pressed', String(this.ghostPieceEnabled));
            this.ghostPieceHudToggle.title = this.ghostPieceEnabled ? 'Ghost piece assist on' : 'Ghost piece assist off';
        }
    }

    toggleGhostPieceAssist() {
        this.ghostPieceEnabled = !this.ghostPieceEnabled;
        localStorage.setItem('TimberTally_ghostPieceEnabled', String(this.ghostPieceEnabled));
        this.updateGhostPieceToggleUI();
    }

    // --- Hardware Gamepad Methods ---

    updateGamepadSetupButtonVisibility() {
        if (!this.gamepadSetupBtn) return;
        if (this.gamepadConnected && !this.isMobileViewport()) {
            this.gamepadSetupBtn.classList.remove('hidden');
        } else {
            this.gamepadSetupBtn.classList.add('hidden');
        }
    }

    checkInitialGamepad() {
        const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
        if (Array.from(gamepads).some(gp => gp !== null)) {
            this.gamepadConnected = true;
            this.updateGamepadSetupButtonVisibility();
            if (!this.gamepadPolling && !this.isMobileViewport()) {
                this.gamepadPolling = true;
                requestAnimationFrame(() => this.pollGamepad());
            }
        }
    }

    handleGamepadConnected(e) {
        this.gamepadConnected = true;
        this.updateGamepadSetupButtonVisibility();

        if (!this.gamepadPolling && !this.isMobileViewport()) {
            this.gamepadPolling = true;
            requestAnimationFrame(() => this.pollGamepad());
        }
    }

    handleGamepadDisconnected(e) {
        const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
        const hasGamepad = Array.from(gamepads).some(gp => gp !== null);
        if (!hasGamepad) {
            this.gamepadConnected = false;
            this.gamepadPolling = false;
            this.updateGamepadSetupButtonVisibility();
            if (this.gamepadSetupActive) {
                this.cancelGamepadSetup();
            }
        }
    }

    startGamepadSetup() {
        this.gamepadSetupActive = true;
        this.currentSetupStep = 0;
        this.gamepadModal.classList.remove('hidden');
        this.updateGamepadSetupUI();
    }

    cancelGamepadSetup() {
        this.gamepadSetupActive = false;
        this.gamepadModal.classList.add('hidden');
    }

    updateGamepadSetupUI() {
        if (this.currentSetupStep < this.mappableActions.length) {
            const action = this.mappableActions[this.currentSetupStep];
            this.gamepadSetupActionName.textContent = action.name;
            this.gamepadSetupCurrentStep.textContent = (this.currentSetupStep + 1).toString();
            this.gamepadSetupTotalSteps.textContent = this.mappableActions.length.toString();
        } else {
            this.gamepadSetupActive = false;
            this.gamepadModal.classList.add('hidden');
            localStorage.setItem('TimberTally_gamepadMapping', JSON.stringify(this.gamepadMapping));
        }
    }

    pollGamepad() {
        if (!this.gamepadPolling) return;

        if (this.isMobileViewport()) {
            requestAnimationFrame(() => this.pollGamepad());
            return;
        }

        const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
        if (!gamepads) {
            requestAnimationFrame(() => this.pollGamepad());
            return;
        }

        const gp = gamepads[0];
        if (!gp) {
            requestAnimationFrame(() => this.pollGamepad());
            return;
        }

        if (this.gamepadSetupActive) {
            this.handleGamepadSetupInput(gp);
        } else if (this.gameStarted && !this.gameOverShown && !game.isContractReview) {
            this.handleGamepadGameInput(gp);
        }

        this.lastGamepadState = {
            buttons: gp.buttons ? Array.from(gp.buttons).map(b => b ? b.pressed : false) : [],
            axes: gp.axes ? [...gp.axes] : [],
            wasSoftDropping: this.lastGamepadState ? this.lastGamepadState.wasSoftDropping : false
        };

        requestAnimationFrame(() => this.pollGamepad());
    }

    handleGamepadSetupInput(gp) {
        const action = this.mappableActions[this.currentSetupStep];
        if (!action) return;

        for (let i = 0; i < gp.buttons.length; i++) {
            if (gp.buttons[i].pressed && (!this.lastGamepadState.buttons || !this.lastGamepadState.buttons[i])) {
                this.gamepadMapping[action.id] = { type: 'button', index: i };
                this.currentSetupStep++;
                this.updateGamepadSetupUI();
                return;
            }
        }

        for (let i = 0; i < gp.axes.length; i++) {
            const value = gp.axes[i];
            const prevValue = this.lastGamepadState.axes ? this.lastGamepadState.axes[i] : 0;

            if (Math.abs(value) > 0.5 && Math.abs(prevValue) <= 0.5) {
                this.gamepadMapping[action.id] = { type: 'axis', index: i, direction: value > 0 ? 1 : -1 };
                this.currentSetupStep++;
                this.updateGamepadSetupUI();
                return;
            }
        }
    }

    handleGamepadGameInput(gp) {
        if (!game) return;

        const isInputActive = (mappingId) => {
            if (!gp || !gp.buttons || !gp.axes) return false;
            const map = this.gamepadMapping[mappingId];
            if (!map) return false;

            if (map.type === 'button') {
                return gp.buttons[map.index] && gp.buttons[map.index].pressed;
            } else if (map.type === 'axis') {
                const val = gp.axes[map.index];
                if (val === undefined) return false;
                if (map.direction > 0) return val > 0.5;
                if (map.direction < 0) return val < -0.5;
            }
            return false;
        };

        const isInputJustPressed = (mappingId) => {
            if (!gp || !gp.buttons || !gp.axes) return false;
            const map = this.gamepadMapping[mappingId];
            if (!map) return false;

            if (map.type === 'button') {
                return gp.buttons[map.index] && gp.buttons[map.index].pressed &&
                    (!this.lastGamepadState || !this.lastGamepadState.buttons || !this.lastGamepadState.buttons[map.index]);
            } else if (map.type === 'axis') {
                const val = gp.axes[map.index];
                if (val === undefined) return false;
                const prevVal = (this.lastGamepadState && this.lastGamepadState.axes) ? this.lastGamepadState.axes[map.index] : 0;
                if (map.direction > 0) return val > 0.5 && prevVal <= 0.5;
                if (map.direction < 0) return val < -0.5 && prevVal >= -0.5;
            }
            return false;
        };

        if (isInputJustPressed('pause')) {
            this.togglePause();
            return;
        }

        if (game.paused) return;

        if (isInputJustPressed('rotate')) {
            game.rotatePiece();
        }
        if (isInputJustPressed('hardDrop')) {
            if (game.dropPieceToBottom) {
                game.dropPieceToBottom();
            }
        }

        const now = Date.now();
        if (!this.lastGamepadActionTime) this.lastGamepadActionTime = {};
        const actionDelay = 100;

        if (isInputActive('left')) {
            if (!this.lastGamepadActionTime.left || now - this.lastGamepadActionTime.left > actionDelay) {
                game.movePieceLeft();
                this.lastGamepadActionTime.left = now;
            }
        } else {
            this.lastGamepadActionTime.left = 0;
        }

        if (isInputActive('right')) {
            if (!this.lastGamepadActionTime.right || now - this.lastGamepadActionTime.right > actionDelay) {
                game.movePieceRight();
                this.lastGamepadActionTime.right = now;
            }
        } else {
            this.lastGamepadActionTime.right = 0;
        }

        if (isInputActive('softDrop')) {
            if (!this.lastGamepadActionTime.softDrop || now - this.lastGamepadActionTime.softDrop > 50) {
                if (game.startSoftDrop) {
                    game.startSoftDrop();
                }
                this.lastGamepadActionTime.softDrop = now;
            }
        } else {
            this.lastGamepadActionTime.softDrop = 0;
            if (game.endSoftDrop && this.lastGamepadState.wasSoftDropping) {
                game.endSoftDrop();
            }
        }

        this.lastGamepadState.wasSoftDropping = isInputActive('softDrop');
    }

    bindMobileGamepadControls() {
        this.bindHeldActionButton(this.dpadLeft, 'left', () => game.movePieceLeft());
        this.bindHeldActionButton(this.dpadRight, 'right', () => game.movePieceRight());
        this.bindHeldActionButton(this.dpadUp, 'up', () => game.rotatePiece());

        const stopSoftDrop = () => game.endSoftDrop();

        if (this.dpadDown) {
            this.dpadDown.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                game.startSoftDrop();
            });
            this.dpadDown.addEventListener('pointerup', stopSoftDrop);
            this.dpadDown.addEventListener('pointercancel', stopSoftDrop);
            this.dpadDown.addEventListener('pointerleave', stopSoftDrop);
        }

        if (this.btnA) {
            this.btnA.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                game.rotatePiece();
            });
        }

        if (this.btnB) {
            this.btnB.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                game.dropPieceToBottom();
            });
        }

        if (this.btnPauseMobile) {
            this.btnPauseMobile.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                this.togglePause();
            });
        }
    }

    bindHeldActionButton(button, actionKey, actionFn) {
        if (!button) return;

        button.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            this.startHeldAction(actionKey, actionFn);
        });

        const stopAction = () => this.stopHeldAction(actionKey);
        button.addEventListener('pointerup', stopAction);
        button.addEventListener('pointercancel', stopAction);
        button.addEventListener('pointerleave', stopAction);
    }

    startHeldAction(actionKey, actionFn) {
        this.stopHeldAction(actionKey);
        actionFn();

        const timeoutId = setTimeout(() => {
            const intervalId = setInterval(() => {
                actionFn();
            }, this.mobileHoldInterval);

            if (this.mobileHoldTimers[actionKey]) {
                this.mobileHoldTimers[actionKey].intervalId = intervalId;
            }
        }, this.mobileHoldDelay);

        this.mobileHoldTimers[actionKey] = { timeoutId, intervalId: null };
    }

    stopHeldAction(actionKey) {
        const timer = this.mobileHoldTimers[actionKey];
        if (!timer) return;

        clearTimeout(timer.timeoutId);
        if (timer.intervalId !== null) {
            clearInterval(timer.intervalId);
        }

        delete this.mobileHoldTimers[actionKey];
    }

    stopAllHeldActions() {
        Object.keys(this.mobileHoldTimers).forEach((actionKey) => {
            this.stopHeldAction(actionKey);
        });
    }

    updateMobileControlsVisibility() {
        if (!this.mobileGamepad) return;

        const showControls = this.isMobileViewport() && this.gameStarted && !game.gameOver && !game.isContractReview;
        this.mobileGamepad.classList.toggle('active', showControls);
        if (!showControls) {
            this.stopAllHeldActions();
        }
    }

    handleKeyDown(e) {
        const key = e.key.toLowerCase();
        const now = Date.now();

        this.keysPressed[key] = true;

        const isDownPressed = this.keysPressed['arrowdown'] || this.keysPressed['s'];
        const isActionKey = ['arrowleft', 'a', 'arrowright', 'd', 'arrowup', 'w', 'x', ' '].includes(key);

        if (isDownPressed && isActionKey && key !== 'arrowdown' && key !== 's') {
            e.preventDefault();
            game.endSoftDrop();
            game.dropPieceToBottom();
            return;
        }

        if (['arrowleft', 'a', 'arrowright', 'd', 'arrowup', 'w', 'x', 'arrowdown', 's'].includes(key)) {
            if (this.inputDebounce[key] && now - this.inputDebounce[key] < this.debounceDelay) {
                return;
            }
            this.inputDebounce[key] = now;
        }

        switch (key) {
            case 'arrowleft':
            case 'a':
                e.preventDefault();
                game.movePieceLeft();
                break;
            case 'arrowright':
            case 'd':
                e.preventDefault();
                game.movePieceRight();
                break;
            case 'arrowup':
            case 'w':
            case 'x':
                e.preventDefault();
                game.rotatePiece();
                break;
            case 'arrowdown':
            case 's':
                e.preventDefault();
                game.startSoftDrop();
                break;
            case ' ':
                e.preventDefault();
                game.dropPieceToBottom();
                break;
            case 'p':
                e.preventDefault();
                this.togglePause();
                break;
        }
    }

    handleKeyUp(e) {
        const key = e.key.toLowerCase();
        this.keysPressed[key] = false;

        if (key === 'arrowdown' || key === 's') {
            game.endSoftDrop();
        }
    }

    handleTouchStart(e) {
        if (this.isMobileViewport()) return;
        e.preventDefault();
        this.touchStartX = e.touches[0].clientX;
        this.touchStartY = e.touches[0].clientY;
        this.touchMoved = false;
    }

    handleTouchMove(e) {
        if (this.isMobileViewport()) return;
        if (this.touchStartX === null || this.touchStartY === null) return;
        e.preventDefault();

        const touchEndX = e.touches[0].clientX;
        const touchEndY = e.touches[0].clientY;

        const diffX = touchEndX - this.touchStartX;
        const diffY = touchEndY - this.touchStartY;
        const absDiffX = Math.abs(diffX);
        const absDiffY = Math.abs(diffY);

        const horizontalSwipe =
            absDiffX > this.touchHorizontalThreshold &&
            absDiffX > absDiffY * this.touchAxisDominanceRatio;
        const verticalSwipe =
            absDiffY > this.touchVerticalThreshold &&
            absDiffY > absDiffX * this.touchAxisDominanceRatio;

        if (horizontalSwipe || verticalSwipe) {
            this.touchMoved = true;

            if (horizontalSwipe) {
                if (diffX > 0) {
                    game.movePieceRight();
                } else {
                    game.movePieceLeft();
                }
                this.touchStartX = touchEndX;
            } else {
                if (diffY > 0) {
                    game.startSoftDrop();
                    this.touchStartY = touchEndY;
                } else {
                    if (absDiffY > this.touchHardDropThreshold) {
                        game.dropPieceToBottom();
                        game.placePiece();
                    }
                    this.touchStartY = touchEndY;
                }
            }
        }
    }

    handleTouchEnd(e) {
        if (this.isMobileViewport()) return;
        e.preventDefault();
        game.endSoftDrop();

        if (!this.touchMoved && this.touchStartX !== null && this.touchStartY !== null) {
            game.rotatePiece();
        }

        this.touchStartX = null;
        this.touchStartY = null;
        this.touchMoved = false;
    }

    togglePause() {
        if (game.isContractReview) return;

        game.togglePause();
        if (game.paused) {
            this.pauseBtn.textContent = '▶️';
            if (this.btnPauseMobile) this.btnPauseMobile.textContent = '▶';
            musicManager.pauseMusic();
        } else {
            this.pauseBtn.textContent = '⏸️';
            if (this.btnPauseMobile) this.btnPauseMobile.textContent = '⏸';
            musicManager.resumeMusic();
        }
    }

    toggleMute() {
        const isMuted = audioManager.toggleMute();
        musicManager.toggleMute(isMuted);
        this.muteBtn.textContent = isMuted ? '🔇' : '🔊';
    }

    startGame() {
        audioManager.playSoundHandshake();
        this.startOverlay.classList.add('hidden');
        if (this.aboutOverlay) this.aboutOverlay.classList.add('hidden');
        this.gameOverShown = false;
        this.gameWonShown = false;
        this.gameStarted = true;
        game.paused = false;
        this.pauseBtn.textContent = '⏸️';
        if (this.btnPauseMobile) this.btnPauseMobile.textContent = '⏸';
        if (this.gameOverOverlay) this.gameOverOverlay.classList.add('hidden');
        if (this.gameWinOverlay) this.gameWinOverlay.classList.add('hidden');
        this.updateMobileControlsVisibility();

        const selectedTheme = Object.entries(this.musicButtons)
            .find(([_, btn]) => btn.classList.contains('active'))?.[0] || 'morningWhistle';
        musicManager.stopAll();
        musicManager.playTheme(selectedTheme);
    }

    selectMusic(theme) {
        Object.entries(this.musicButtons).forEach(([t, btn]) => {
            if (btn) btn.classList.toggle('active', t === theme);
        });
        Object.entries(this.inGameMusicButtons).forEach(([t, btn]) => {
            if (btn) btn.classList.toggle('active', t === theme);
        });

        if (this.musicDropdownToggle && this.musicButtons[theme]) {
            this.musicDropdownToggle.innerHTML = `🎵 SELECT MUSIC: ${this.musicButtons[theme].innerHTML.trim()} ▾`;
        }
        if (this.inGameMusicToggle && this.inGameMusicButtons[theme]) {
            this.inGameMusicToggle.innerHTML = `🎵`;
        }

        if (game.isContractReview) return;
        if (musicManager.currentTheme === theme && musicManager.isPlaying) return;

        const isActivelyPlaying = this.gameStarted && !game.paused && !game.gameOver;
        if (!isActivelyPlaying) {
            musicManager.currentTheme = theme;
            return;
        }

        musicManager.currentTheme = theme;
        musicManager.playTheme(theme);
    }

    restartGame() {
        this.gameOverShown = false;
        this.gameWonShown = false;
        this.gameStarted = true;
        game.restart();
        game.paused = false;
        this.pauseBtn.textContent = '⏸️';
        if (this.btnPauseMobile) this.btnPauseMobile.textContent = '⏸';
        this.gameOverOverlay.classList.add('hidden');
        if (this.gameWinOverlay) this.gameWinOverlay.classList.add('hidden');
        if (this.contractOverlay) this.contractOverlay.classList.add('hidden');
        this.updateMobileControlsVisibility();

        const selectedTheme = Object.entries(this.musicButtons)
            .find(([_, btn]) => btn.classList.contains('active'))?.[0] || 'morningWhistle';
        musicManager.stopAll();
        musicManager.playTheme(selectedTheme);
    }

    showMainMenu() {
        this.gameOverOverlay.classList.add('hidden');
        if (this.gameWinOverlay) this.gameWinOverlay.classList.add('hidden');
        if (this.contractOverlay) this.contractOverlay.classList.add('hidden');
        if (this.aboutOverlay) this.aboutOverlay.classList.add('hidden');

        this.gameOverShown = false;
        this.gameStarted = false;
        game.paused = true;
        game.restart();

        musicManager.stopAll();
        this.pauseBtn.textContent = '⏸️';
        if (this.btnPauseMobile) this.btnPauseMobile.textContent = '⏸';

        this.updateMobileControlsVisibility();
        this.startOverlay.classList.remove('hidden');
    }

    showAbout() {
        if (this.aboutOverlay) {
            this.aboutOverlay.classList.remove('hidden');
            this.enableModalScroll(this.aboutOverlay);
        }
    }

    hideAbout() {
        if (this.aboutOverlay) {
            this.disableModalScroll(this.aboutOverlay);
            this.aboutOverlay.classList.add('hidden');
        }
    }

    endGame() {
        this.gameOverOverlay.classList.add('hidden');
        if (this.gameWinOverlay) this.gameWinOverlay.classList.add('hidden');
        if (this.contractOverlay) this.contractOverlay.classList.add('hidden');
        if (this.aboutOverlay) this.aboutOverlay.classList.add('hidden');

        this.gameOverShown = false;
        this.gameStarted = false;
        game.paused = true;
        game.restart();

        musicManager.stopAll();
        this.pauseBtn.textContent = '⏸️';
        if (this.btnPauseMobile) this.btnPauseMobile.textContent = '⏸';

        this.updateMobileControlsVisibility();
        this.startOverlay.classList.remove('hidden');
    }

    showGameOver() {
        this.finalScoreDisplay.textContent = this.formatCurrency(game.score);
        this.gameStarted = false;
        musicManager.stopAll();
        this.pauseBtn.textContent = '⏸️';
        if (this.btnPauseMobile) this.btnPauseMobile.textContent = '⏸';
        if (this.contractOverlay) this.contractOverlay.classList.add('hidden');

        gameStorage.saveScore(game.score, game.level);
        this.updateLeaderboardDisplay();

        const level = (typeof game !== 'undefined' && game && game.level) ? game.level : 1;
        const variant = this.chooseEndingVariant ? this.chooseEndingVariant(game.score) : null;
        const showEndingOnDeath = Boolean(variant) && (level > 9);

        if (showEndingOnDeath) {
            this.startEndingSequence();
            this.updateMobileControlsVisibility();
            return;
        }

        this.gameOverOverlay.classList.remove('hidden');
        this.updateMobileControlsVisibility();
    }

    showGameWon() {
        this.gameStarted = false;
        game.paused = true;
        musicManager.stopAll();
        musicManager.playTheme('victory');
        if (this.contractOverlay) this.contractOverlay.classList.add('hidden');
        if (this.gameOverOverlay) this.gameOverOverlay.classList.add('hidden');
        this.startEndingSequence();
        gameStorage.saveScore(game.score, game.level);
        this.updateMobileControlsVisibility();
    }

    startEndingSequence() {
        if (!this.endingOverlay) return;
        const variant = this.chooseEndingVariant ? this.chooseEndingVariant(game.score) : 'township';
        this.endingScenes = (this.endingVariants[variant] || this.endingVariants.township).slice();

        this.currentEndingIndex = 0;
        this.showEndingScene(0);
        this.endingOverlay.classList.remove('hidden');
        musicManager.pauseMusic();
        this.enableModalScroll(this.endingOverlay);
    }

    chooseEndingVariant(score) {
        const dollars = score / 100;
        const level = (typeof game !== 'undefined' && game && game.level) ? game.level : 1;

        if (level > 14 && dollars > 1000) return 'township';
        if (!(level > 9)) return null;
        if (dollars > 450 && dollars <= 1000) return 'expansion';
        if (dollars >= 250) return 'tradition';
        return null;
    }

    showEndingScene(index) {
        if (!this.endingOverlay) return;
        const clamped = Math.max(0, Math.min(index, this.endingScenes.length - 1));
        this.currentEndingIndex = clamped;
        const scene = this.endingScenes[clamped];

        if (scene.image) {
            this.endingImage.src = scene.image;
            this.endingImage.alt = `Ending scene ${clamped + 1}`;
            this.endingImage.style.display = 'block';
        } else {
            this.endingImage.src = '';
            this.endingImage.alt = '';
            this.endingImage.style.display = 'none';
        }

        if (this.endingText) this.endingText.textContent = scene.text || '';
        if (this.endingPrevBtn) this.endingPrevBtn.disabled = clamped === 0;
        if (this.endingNextBtn) this.endingNextBtn.disabled = clamped === this.endingScenes.length - 1;
        if (this.endingProgress) this.endingProgress.textContent = `Scene ${clamped + 1} / ${this.endingScenes.length}`;
    }

    closeEndingSequence() {
        if (!this.endingOverlay) return;
        this.disableModalScroll(this.endingOverlay);
        this.endingOverlay.classList.add('hidden');

        const level = (typeof game !== 'undefined' && game && game.level) ? game.level : 1;
        const dollars = game.score / 100;
        const isBestTimberId = level >= 20 && dollars > 1000;

        if (this.winFinalScoreDisplay) {
            const scoreText = this.formatCurrency(game.score);
            this.winFinalScoreDisplay.textContent = isBestTimberId
                ? `✨ BEST TIMBER TALLY EVER! ✨\n${scoreText}`
                : scoreText;
        }
        if (this.winSubtitle) {
            if (level >= 20) {
                this.winSubtitle.textContent = 'You finished the final level of Timber Tally.';
            } else {
                const safeLevel = Math.max(1, Math.min(level, game.maxLevel || 20));
                this.winSubtitle.textContent = `You reached contract ${safeLevel} of Timber Tally.`;
            }
        }

        if (this.gameWinOverlay) this.gameWinOverlay.classList.remove('hidden');
        musicManager.playTheme('victory');
        this.updateMobileControlsVisibility();
    }

    dismissContractSummary() {
        this.resetInputState();
        const shouldShowWin = game.resumeAfterContractSummary();
        if (this.contractOverlay) this.contractOverlay.classList.add('hidden');

        if (shouldShowWin) {
            this.showGameWon();
            return;
        }

        if (this.gameStarted && !game.paused && !game.gameOver) {
            const selectedTheme = Object.entries(this.musicButtons)
                .find(([_, btn]) => btn.classList.contains('active'))?.[0] || musicManager.currentTheme || 'morningWhistle';
            musicManager.stopAll();
            musicManager.playTheme(selectedTheme);
        }

        this.updateMobileControlsVisibility();
    }

    resetInputState() {
        this.keysPressed = {};
        this.inputDebounce = {};
        this.stopAllHeldActions();
        game.endSoftDrop();
    }

    enableModalScroll(overlay) {
        if (!overlay) return;
        document.body.style.overflow = 'hidden';
        const content = overlay.querySelector('.overlay-content');
        if (!content) return;
        content.setAttribute('tabindex', '0');
        content.focus();

        const wheelHandler = (e) => {
            e.preventDefault();
            content.scrollTop += e.deltaY;
        };

        let startY = 0;
        const touchStart = (e) => { startY = e.touches ? e.touches[0].clientY : 0; };
        const touchMove = (e) => {
            if (!e.touches) return;
            const currentY = e.touches[0].clientY;
            const dy = startY - currentY;
            startY = currentY;
            content.scrollTop += dy;
            e.preventDefault();
        };

        content.addEventListener('wheel', wheelHandler, { passive: false });
        content.addEventListener('touchstart', touchStart, { passive: false });
        content.addEventListener('touchmove', touchMove, { passive: false });

        overlay._modalScrollHandlers = { wheelHandler, touchStart, touchMove };
    }

    disableModalScroll(overlay) {
        if (!overlay) return;
        document.body.style.overflow = '';
        const content = overlay.querySelector('.overlay-content');
        if (!content) return;
        const handlers = overlay._modalScrollHandlers;
        if (!handlers) return;
        content.removeEventListener('wheel', handlers.wheelHandler, { passive: false });
        content.removeEventListener('touchstart', handlers.touchStart, { passive: false });
        content.removeEventListener('touchmove', handlers.touchMove, { passive: false });
        overlay._modalScrollHandlers = null;
    }

    updateLeaderboardDisplay() {
        const scores = gameStorage.getLeaderboard();
        if (!this.gameOverLeaderboardList) return;

        this.gameOverLeaderboardList.innerHTML = '';

        if (scores.length === 0) {
            this.gameOverLeaderboardList.innerHTML = '<div class="leaderboard-empty">No scores yet. Play to get on the board!</div>';
            return;
        }

        scores.forEach((entry, index) => {
            const item = document.createElement('div');
            item.className = 'leaderboard-item';
            item.innerHTML = `
                <span class="leaderboard-rank">#${index + 1}</span>
                <span class="leaderboard-name">Earner ${index + 1} - Contract ${entry.level || 1}</span>
                <span class="leaderboard-score">${this.formatCurrency(entry.score || 0)}</span>
            `;
            this.gameOverLeaderboardList.appendChild(item);
        });
    }

    formatCurrency(value) {
        const dollars = Math.max(0, value) / 100;
        return `$${dollars.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    }

    // --- RENDERING ---

    renderBoard() {
        const now = Date.now();
        const flow = (now % 9000) / 9000;

        // Blit pre-cached river backdrop & grid in one fast drawImage call
        this.ctx.drawImage(this.riverBackdropCanvas, 0, 0);

        // Lightweight animated water ripples & reeds
        this.drawRiverAnimation(flow);

        // Draw placed log cells using cached sprites
        for (let y = 0; y < game.BOARD_HEIGHT; y++) {
            for (let x = 0; x < game.BOARD_WIDTH; x++) {
                const cellColor = game.board[y][x];
                if (cellColor) {
                    this.drawCell(x, y, cellColor, this.ctx);
                }
            }
        }

        // Crisp golden flash on cleared lines
        const clearFlashDuration = 220;
        if (game.lastClearedLines && game.lastClearedLines.length > 0) {
            const timeSinceClear = now - game.lastClearedTime;
            if (timeSinceClear < clearFlashDuration) {
                const opacity = 1 - (timeSinceClear / clearFlashDuration);
                this.ctx.fillStyle = `rgba(255, 224, 130, ${opacity * 0.65})`;
                game.lastClearedLines.forEach(y => {
                    this.ctx.fillRect(0, y * game.CELL_SIZE, this.canvas.width, game.CELL_SIZE);
                });
            }
        }

        // Line clear message pop-up
        if (game.lastClearMessage) {
            const messageDisplayDuration = 850;
            const timeSinceMessage = now - game.lastClearMessageTime;
            if (timeSinceMessage < messageDisplayDuration) {
                const progress = timeSinceMessage / messageDisplayDuration;
                const opacity = 1 - progress;
                const scale = 1 + (0.28 * (1 - progress));
                const moveUp = progress * 40;
                this.drawClearMessage(game.lastClearMessage, opacity, scale, moveUp);
            }
        }

        // Non-blocking steamboat shipment animation across the river
        this.drawShipmentAnimation(now);

        // Brief placement highlight
        if (game.lastPlacedPiece) {
            const timeSincePlaced = now - game.lastPlacedTime;
            const placedFlashDuration = 110;
            if (timeSincePlaced < placedFlashDuration) {
                const opacity = 1 - (timeSincePlaced / placedFlashDuration);
                this.ctx.save();
                this.ctx.globalAlpha = opacity * 0.45;
                this.ctx.fillStyle = '#fff5d6';
                const shape = game.lastPlacedPiece.shape;
                for (let y = 0; y < shape.length; y++) {
                    for (let x = 0; x < shape[y].length; x++) {
                        if (shape[y][x] === 1) {
                            const boardX = game.lastPlacedPiece.x + x;
                            const boardY = game.lastPlacedPiece.y + y;
                            if (boardY >= 0) {
                                this.ctx.fillRect(boardX * game.CELL_SIZE + 1, boardY * game.CELL_SIZE + 1, game.CELL_SIZE - 2, game.CELL_SIZE - 2);
                            }
                        }
                    }
                }
                this.ctx.restore();
            }
        }

        // Ghost piece preview
        if (game.currentPiece && this.ghostPieceEnabled) {
            const ghostY = game.getGhostPieceY();
            const shape = game.getCurrentShape();
            this.ctx.fillStyle = 'rgba(220, 210, 190, 0.22)';
            this.ctx.strokeStyle = 'rgba(240, 224, 195, 0.45)';
            this.ctx.lineWidth = 1;
            for (let y = 0; y < shape.length; y++) {
                for (let x = 0; x < shape[y].length; x++) {
                    if (shape[y][x] === 1) {
                        const boardX = game.currentPiece.x + x;
                        const boardY = ghostY + y;
                        if (boardY >= 0 && boardY < game.BOARD_HEIGHT) {
                            const px = boardX * game.CELL_SIZE;
                            const py = boardY * game.CELL_SIZE;
                            this.ctx.fillRect(px + 2, py + 4, game.CELL_SIZE - 4, game.CELL_SIZE - 8);
                            this.ctx.strokeRect(px + 2, py + 4, game.CELL_SIZE - 4, game.CELL_SIZE - 8);
                        }
                    }
                }
            }
        }

        // Active piece & Chuck the Beaver guide
        if (game.currentPiece) {
            const shape = game.getCurrentShape();
            const renderMap = this.buildPieceRenderMap(shape);

            for (let y = 0; y < shape.length; y++) {
                for (let x = 0; x < shape[y].length; x++) {
                    if (shape[y][x] === 1) {
                        const boardX = game.currentPiece.x + x;
                        const boardY = game.currentPiece.y + y;
                        if (boardY >= 0) {
                            this.drawCell(boardX, boardY, game.currentPiece.color, this.ctx, renderMap[y][x]);
                        }
                    }
                }
            }

            const isCheering = game.lastClearMessageTime && (now - game.lastClearMessageTime < 750);
            this.drawCurrentPieceGuideBeaver(shape, game.currentPiece.x, game.currentPiece.y, now, isCheering);
        }

        // PAUSED overlay
        if (game.paused && !game.gameOver && this.gameStarted) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

            this.ctx.fillStyle = '#f0d5a8';
            this.ctx.font = 'bold 34px Georgia, serif';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText('PAUSED', this.canvas.width / 2, this.canvas.height / 2);
        }
    }

    drawRiverAnimation(flow) {
        const bankWidth = 18;
        const midX = this.canvas.width / 2;

        // Floating ripples drifting downstream
        this.ctx.save();
        this.ctx.globalAlpha = 0.28;
        this.ctx.strokeStyle = 'rgba(205, 245, 255, 0.45)';
        this.ctx.lineWidth = 1;
        for (let i = 0; i < 6; i++) {
            const y = (i * 105 + (flow * 105)) % (this.canvas.height + 60) - 30;
            const wobble = Math.sin(flow * Math.PI * 2 + i) * 8;
            this.ctx.beginPath();
            this.ctx.moveTo(bankWidth, y);
            this.ctx.quadraticCurveTo(midX - 24, y + 7 + wobble, this.canvas.width - bankWidth, y + 1);
            this.ctx.stroke();
        }

        // Swaying shoreline reeds
        this.ctx.globalAlpha = 0.6;
        this.ctx.strokeStyle = '#5f8548';
        this.ctx.lineWidth = 2;
        const reedPositions = [34, 150, 266, 378, 486, 574];
        reedPositions.forEach((baseY, index) => {
            const sway = Math.sin(flow * Math.PI * 2 + index * 1.8) * 4;
            this.ctx.beginPath();
            this.ctx.moveTo(10, baseY);
            this.ctx.lineTo(6 + sway * 0.25, baseY - 20);
            this.ctx.moveTo(this.canvas.width - 10, baseY + 6);
            this.ctx.lineTo(this.canvas.width - 6 - sway * 0.25, baseY - 14);
            this.ctx.stroke();
        });
        this.ctx.restore();
    }

    drawClearMessage(message, opacity, scale, moveUp) {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2 - moveUp;

        this.ctx.save();
        this.ctx.globalAlpha = opacity;
        this.ctx.translate(centerX, centerY);
        this.ctx.scale(scale, scale);
        this.ctx.translate(-centerX, -centerY);

        const textSize = message.linesCount === 4 ? 30 : 22;
        this.ctx.font = `bold ${textSize}px Georgia, serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        this.ctx.fillStyle = 'rgba(22, 14, 9, 0.85)';
        this.ctx.fillRect(centerX - 122, centerY - 36, 244, 72);

        this.ctx.strokeStyle = message.linesCount === 4 ? '#ffd54f' : '#c79b6c';
        this.ctx.lineWidth = 2.5;
        this.ctx.strokeRect(centerX - 122, centerY - 36, 244, 72);

        this.ctx.fillStyle = message.linesCount === 4 ? '#ffd54f' : '#f7dfb7';
        this.ctx.fillText(message.text, centerX, centerY - 11);

        this.ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
        this.ctx.fillStyle = message.linesCount === 4 ? '#ffe082' : '#d8b57d';
        this.ctx.fillText(`+ ${this.formatCurrency(message.points)} (${message.points} pts)`, centerX, centerY + 15);

        this.ctx.restore();
    }

    drawShipmentAnimation(now) {
        if (!game.lastShipment) return;

        const duration = game.lastShipment.duration || 2200;
        const elapsed = now - game.lastShipment.startedAt;
        if (elapsed < 0 || elapsed > duration) return;

        const progress = elapsed / duration;
        const eased = progress < 0.5
            ? 2 * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 2) / 2;
        const alpha = 1 - progress * 0.3;
        const startX = this.canvas.width + 120;
        const endX = -180;
        const x = startX + (endX - startX) * eased;
        const y = this.canvas.height - 62 - Math.sin(progress * Math.PI * 2) * 3;

        this.ctx.save();
        this.ctx.globalAlpha = alpha;
        this.drawShipmentBoat(x, y, game.lastShipment.linesCount);
        this.ctx.restore();
    }

    // --- UPGRADED CHUCK THE BEAVER SPRITES ---

    drawCurrentPieceGuideBeaver(shape, pieceX, pieceY, now = Date.now(), isCheering = false) {
        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;

        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x] !== 1) continue;
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
            }
        }

        if (!Number.isFinite(minX) || !Number.isFinite(minY)) return;

        const centerX = pieceX + ((minX + maxX + 1) / 2);
        const topEdgeY = pieceY + minY;

        // Keep Chuck framed nicely above the active piece
        const beaverX = Math.max(26, Math.min(this.canvas.width - 26, centerX * game.CELL_SIZE));
        const bobOffset = isCheering ? -Math.abs(Math.sin(now / 90)) * 5 : Math.sin(now / 220) * 1.2;
        const beaverY = Math.max(28, (topEdgeY * game.CELL_SIZE) - 22 + bobOffset);

        this.ctx.save();
        this.ctx.translate(beaverX, beaverY);

        // 1. Iconic Flat Cross-Hatched Paddle Tail (extending left)
        this.ctx.save();
        this.ctx.translate(-14, 9);
        this.ctx.rotate(-0.35);
        this.ctx.fillStyle = '#3b2418';
        this.ctx.strokeStyle = '#1f120b';
        this.ctx.lineWidth = 1.4;
        this.ctx.beginPath();
        this.ctx.ellipse(0, 0, 12, 6.5, 0, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();

        // Cross-hatch lines on tail
        this.ctx.strokeStyle = 'rgba(130, 88, 60, 0.55)';
        this.ctx.lineWidth = 0.8;
        this.ctx.beginPath();
        this.ctx.moveTo(-7, -3); this.ctx.lineTo(3, 4);
        this.ctx.moveTo(-2, -5); this.ctx.lineTo(8, 2);
        this.ctx.moveTo(-7, 3); this.ctx.lineTo(3, -4);
        this.ctx.moveTo(-2, 5); this.ctx.lineTo(8, -2);
        this.ctx.stroke();
        this.ctx.restore();

        // 2. Plump Beaver Body
        this.ctx.fillStyle = '#6e4226';
        this.ctx.strokeStyle = '#24140b';
        this.ctx.lineWidth = 1.4;
        this.ctx.beginPath();
        this.ctx.ellipse(0, 7, 11.5, 11, 0, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();

        // Warm Cream Belly Patch
        this.ctx.fillStyle = '#d8b48a';
        this.ctx.beginPath();
        this.ctx.ellipse(1.5, 8.5, 7, 7.5, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Red Lumberjack Bandana around neck
        this.ctx.fillStyle = '#b93829';
        this.ctx.strokeStyle = '#4a140e';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.roundRect(-8, -2.5, 17, 4.5, 2);
        this.ctx.fill();
        this.ctx.stroke();
        // Bandana knot
        this.ctx.beginPath();
        this.ctx.moveTo(-7, 1);
        this.ctx.lineTo(-12, 5);
        this.ctx.lineTo(-9, 7);
        this.ctx.closePath();
        this.ctx.fill();

        // 3. Rounded Ears
        this.ctx.fillStyle = '#5c351e';
        this.ctx.strokeStyle = '#24140b';
        this.ctx.lineWidth = 1.2;
        this.ctx.beginPath();
        this.ctx.arc(-7.5, -14.5, 3.6, 0, Math.PI * 2);
        this.ctx.arc(8.5, -14.5, 3.6, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();

        // Inner ear highlights
        this.ctx.fillStyle = '#c49368';
        this.ctx.beginPath();
        this.ctx.arc(-7.5, -14.5, 1.8, 0, Math.PI * 2);
        this.ctx.arc(8.5, -14.5, 1.8, 0, Math.PI * 2);
        this.ctx.fill();

        // 4. Beaver Head
        this.ctx.fillStyle = '#7d4c2d';
        this.ctx.strokeStyle = '#24140b';
        this.ctx.lineWidth = 1.4;
        this.ctx.beginPath();
        this.ctx.ellipse(0.5, -9, 10.5, 8.8, 0, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();

        // 5. Buckteeth (drawn before muzzle cheeks so they tuck neatly under the lip)
        this.ctx.fillStyle = '#fffdf7';
        this.ctx.strokeStyle = '#2b1a10';
        this.ctx.lineWidth = 0.9;
        this.ctx.fillRect(-2.6, -4.2, 2.9, 4.3);
        this.ctx.strokeRect(-2.6, -4.2, 2.9, 4.3);
        this.ctx.fillRect(0.5, -4.2, 2.9, 4.3);
        this.ctx.strokeRect(0.5, -4.2, 2.9, 4.3);

        // 6. Chubby Muzzle Cheeks
        this.ctx.fillStyle = '#deb78c';
        this.ctx.strokeStyle = '#3d2415';
        this.ctx.lineWidth = 0.9;
        this.ctx.beginPath();
        this.ctx.ellipse(-2.6, -6.2, 4.4, 3.1, -0.1, 0, Math.PI * 2);
        this.ctx.ellipse(3.6, -6.2, 4.4, 3.1, 0.1, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();

        // Shiny Dark Beaver Nose
        this.ctx.fillStyle = '#1f120b';
        this.ctx.beginPath();
        this.ctx.ellipse(0.5, -8.3, 3.1, 2.1, 0, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        this.ctx.beginPath();
        this.ctx.ellipse(-0.4, -8.9, 1.1, 0.6, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Whiskers
        this.ctx.strokeStyle = 'rgba(42, 25, 16, 0.65)';
        this.ctx.lineWidth = 0.8;
        this.ctx.beginPath();
        this.ctx.moveTo(-6, -6.5); this.ctx.lineTo(-13, -7.8);
        this.ctx.moveTo(-6, -5.2); this.ctx.lineTo(-13, -4.5);
        this.ctx.moveTo(7, -6.5); this.ctx.lineTo(14, -7.8);
        this.ctx.moveTo(7, -5.2); this.ctx.lineTo(14, -4.5);
        this.ctx.stroke();

        // 7. Expressive Eyes
        if (isCheering) {
            // Happy arched eyes on line clear
            this.ctx.strokeStyle = '#1f120b';
            this.ctx.lineWidth = 1.6;
            this.ctx.beginPath();
            this.ctx.arc(-3.5, -10.5, 2.3, Math.PI, 0);
            this.ctx.stroke();
            this.ctx.beginPath();
            this.ctx.arc(4.5, -10.5, 2.3, Math.PI, 0);
            this.ctx.stroke();
        } else {
            this.ctx.fillStyle = '#1a0f09';
            this.ctx.beginPath();
            this.ctx.arc(-3.5, -11.2, 2.1, 0, Math.PI * 2);
            this.ctx.arc(4.5, -11.2, 2.1, 0, Math.PI * 2);
            this.ctx.fill();

            // Crisp eye catchlights
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(-4.1, -11.9, 0.8, 0, Math.PI * 2);
            this.ctx.arc(3.9, -11.9, 0.8, 0, Math.PI * 2);
            this.ctx.fill();
        }

        // 8. Paws (Raised in celebration on clear, or bracing/pushing on top of the log)
        this.ctx.fillStyle = '#5c351e';
        this.ctx.strokeStyle = '#24140b';
        this.ctx.lineWidth = 1.2;
        if (isCheering) {
            // Cheering arms raised
            this.ctx.beginPath();
            this.ctx.ellipse(-11.5, -3, 3.2, 5.2, -0.55, 0, Math.PI * 2);
            this.ctx.ellipse(12.5, -3, 3.2, 5.2, 0.55, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();
        } else {
            // Paws resting/pushing on top of the timber piece
            this.ctx.beginPath();
            this.ctx.ellipse(-5.5, 16.5, 4.2, 2.8, 0.15, 0, Math.PI * 2);
            this.ctx.ellipse(6.5, 16.5, 4.2, 2.8, -0.15, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

    drawShipmentLogs(baseX, baseY, count) {
        const logCount = Math.max(2, Math.min(4, count));
        const logWidth = 30;
        const logHeight = 12;
        const spacing = 7;
        const totalWidth = logCount * logWidth + (logCount - 1) * spacing;
        const startX = baseX - totalWidth / 2;

        for (let index = 0; index < logCount; index++) {
            const logX = startX + index * (logWidth + spacing);
            this.ctx.fillStyle = '#6b4425';
            this.ctx.beginPath();
            this.ctx.roundRect(logX, baseY, logWidth, logHeight, 6);
            this.ctx.fill();

            this.ctx.strokeStyle = 'rgba(255, 236, 204, 0.35)';
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.roundRect(logX + 2, baseY + 2, logWidth - 4, logHeight - 4, 5);
            this.ctx.stroke();
        }
    }

    drawShipmentBoat(x, y, count) {
        const boatX = x + 58;
        const boatY = y + 4;

        // Water ripple
        this.ctx.strokeStyle = 'rgba(120, 190, 255, 0.45)';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(boatX - 76, boatY + 34);
        this.ctx.quadraticCurveTo(boatX - 26, boatY + 26, boatX + 24, boatY + 34);
        this.ctx.quadraticCurveTo(boatX + 72, boatY + 42, boatX + 120, boatY + 34);
        this.ctx.stroke();

        // Hull
        this.ctx.fillStyle = '#5a371f';
        this.ctx.beginPath();
        this.ctx.moveTo(boatX - 82, boatY + 20);
        this.ctx.lineTo(boatX + 56, boatY + 20);
        this.ctx.lineTo(boatX + 38, boatY + 46);
        this.ctx.lineTo(boatX - 60, boatY + 46);
        this.ctx.closePath();
        this.ctx.fill();

        this.ctx.fillStyle = '#8e6138';
        this.ctx.beginPath();
        this.ctx.moveTo(boatX - 72, boatY + 18);
        this.ctx.lineTo(boatX + 44, boatY + 18);
        this.ctx.lineTo(boatX + 28, boatY + 30);
        this.ctx.lineTo(boatX - 56, boatY + 30);
        this.ctx.closePath();
        this.ctx.fill();

        // Cabin & pilot house
        this.ctx.fillStyle = '#d8c3a0';
        this.ctx.beginPath();
        this.ctx.roundRect(boatX - 30, boatY - 8, 42, 14, 3);
        this.ctx.fill();

        this.ctx.fillStyle = '#b48a57';
        this.ctx.beginPath();
        this.ctx.roundRect(boatX - 20, boatY - 17, 16, 10, 2);
        this.ctx.fill();

        this.ctx.fillStyle = 'rgba(239, 226, 204, 0.85)';
        this.ctx.fillRect(boatX - 17, boatY - 14, 4, 4);
        this.ctx.fillRect(boatX - 10, boatY - 14, 4, 4);

        // Smokestack & steam plumes
        this.ctx.fillStyle = '#5f3f2a';
        this.ctx.beginPath();
        this.ctx.roundRect(boatX + 6, boatY - 18, 10, 20, 2);
        this.ctx.fill();

        this.ctx.fillStyle = 'rgba(235, 235, 235, 0.72)';
        this.ctx.beginPath();
        this.ctx.arc(boatX + 12, boatY - 24, 4, 0, Math.PI * 2);
        this.ctx.arc(boatX + 18, boatY - 30, 3.2, 0, Math.PI * 2);
        this.ctx.arc(boatX + 24, boatY - 34, 2.8, 0, Math.PI * 2);
        this.ctx.fill();

        // Beaver captain and crew
        this.drawShipmentBeaver(boatX - 22, boatY - 6, 1.15);
        this.drawShipmentBeaver(boatX + 42, boatY + 2, 1.0);
        this.drawShipmentBeaver(boatX + 58, boatY + 6, 0.9);

        // Push poles
        this.ctx.strokeStyle = '#3f2a1d';
        this.ctx.lineWidth = 2.2;
        this.ctx.beginPath();
        this.ctx.moveTo(boatX + 50, boatY + 24);
        this.ctx.lineTo(boatX + 82, boatY + 42);
        this.ctx.moveTo(boatX + 64, boatY + 27);
        this.ctx.lineTo(boatX + 96, boatY + 46);
        this.ctx.stroke();

        // Cargo logs
        this.drawShipmentLogs(boatX - 8, boatY + 5, count);
    }

    drawShipmentBeaver(x, y, scale = 1) {
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.scale(scale, scale);

        // Cross-hatched tail
        this.ctx.save();
        this.ctx.translate(10, 20);
        this.ctx.rotate(0.45);
        this.ctx.fillStyle = '#3b2418';
        this.ctx.beginPath();
        this.ctx.ellipse(0, 0, 11, 6, 0, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.strokeStyle = 'rgba(130, 88, 60, 0.5)';
        this.ctx.lineWidth = 0.7;
        this.ctx.beginPath();
        this.ctx.moveTo(-6, -3); this.ctx.lineTo(4, 3);
        this.ctx.moveTo(-6, 3); this.ctx.lineTo(4, -3);
        this.ctx.stroke();
        this.ctx.restore();

        // Coat & shirt front
        this.ctx.fillStyle = '#5a3a24';
        this.ctx.beginPath();
        this.ctx.roundRect(-8, 10, 18, 22, 7);
        this.ctx.fill();

        this.ctx.fillStyle = '#eadcc6';
        this.ctx.beginPath();
        this.ctx.roundRect(-5, 15, 6, 10, 2);
        this.ctx.fill();

        // Ears
        this.ctx.fillStyle = '#6e4226';
        this.ctx.beginPath();
        this.ctx.arc(-6, -1, 3, 0, Math.PI * 2);
        this.ctx.arc(6, -1, 3, 0, Math.PI * 2);
        this.ctx.fill();

        // Head
        this.ctx.fillStyle = '#8a5a38';
        this.ctx.beginPath();
        this.ctx.arc(0, 6, 10.5, 0, Math.PI * 2);
        this.ctx.fill();

        // Buckteeth facing left (direction of boat travel)
        this.ctx.fillStyle = '#fffdf7';
        this.ctx.fillRect(-5.5, 11.5, 2.3, 3.2);
        this.ctx.fillRect(-3.0, 11.5, 2.3, 3.2);

        // Muzzle & nose
        this.ctx.fillStyle = '#deb78c';
        this.ctx.beginPath();
        this.ctx.ellipse(-3, 9, 6.2, 4.2, 0, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.fillStyle = '#1f120c';
        this.ctx.beginPath();
        this.ctx.arc(-5.5, 8.2, 1.8, 0, Math.PI * 2);
        this.ctx.fill();

        // Eyes
        this.ctx.fillStyle = '#1f120c';
        this.ctx.beginPath();
        this.ctx.arc(-5.5, 4.5, 1.3, 0, Math.PI * 2);
        this.ctx.arc(0.5, 4.5, 1.3, 0, Math.PI * 2);
        this.ctx.fill();

        // Captain's flat cap
        this.ctx.fillStyle = '#241711';
        this.ctx.beginPath();
        this.ctx.roundRect(-7, -7, 13, 4.5, 2);
        this.ctx.fill();
        this.ctx.fillRect(-10, -3.5, 8, 1.8);

        this.ctx.restore();
    }

    // Render next piece preview
    renderNextPiece() {
        const previewGradient = this.nextPieceCtx.createLinearGradient(0, 0, 0, this.nextPieceCanvas.height);
        previewGradient.addColorStop(0, '#102532');
        previewGradient.addColorStop(1, '#06131c');
        this.nextPieceCtx.fillStyle = previewGradient;
        this.nextPieceCtx.fillRect(0, 0, this.nextPieceCanvas.width, this.nextPieceCanvas.height);

        if (!game.nextPiece) return;

        const shape = game.nextPiece.shapes[0];
        const cellSize = 25;
        const renderMap = this.buildPieceRenderMap(shape);

        const offsetX = (this.nextPieceCanvas.width - shape[0].length * cellSize) / 2;
        const offsetY = (this.nextPieceCanvas.height - shape.length * cellSize) / 2;

        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x] === 1) {
                    const px = offsetX + x * cellSize;
                    const py = offsetY + y * cellSize;
                    this.drawLogCell(px, py, cellSize, game.nextPiece.color, this.nextPieceCtx, true, renderMap[y][x]);
                }
            }
        }
    }

    buildPieceRenderMap(shape) {
        const map = [];
        const cells = [];

        for (let y = 0; y < shape.length; y++) {
            map[y] = [];
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x] !== 1) {
                    map[y][x] = null;
                    continue;
                }

                const neighbors = this.getShapeNeighbors(shape, x, y);
                map[y][x] = {
                    neighbors,
                    endCaps: {
                        left: false,
                        right: false,
                        up: false,
                        down: false
                    }
                };
                cells.push({ x, y, neighbors });
            }
        }

        if (cells.length === 0) return map;

        const minX = Math.min(...cells.map(cell => cell.x));
        const maxX = Math.max(...cells.map(cell => cell.x));
        const minY = Math.min(...cells.map(cell => cell.y));
        const maxY = Math.max(...cells.map(cell => cell.y));
        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;
        const horizontalMajorAxis = (maxX - minX) >= (maxY - minY);

        if (horizontalMajorAxis) {
            let startCandidates = cells.filter(cell => cell.x === minX && !cell.neighbors.left);
            let endCandidates = cells.filter(cell => cell.x === maxX && !cell.neighbors.right);
            if (startCandidates.length === 0) startCandidates = cells.filter(cell => cell.x === minX);
            if (endCandidates.length === 0) endCandidates = cells.filter(cell => cell.x === maxX);

            const startCell = startCandidates.reduce((best, cell) => {
                if (!best) return cell;
                return Math.abs(cell.y - centerY) < Math.abs(best.y - centerY) ? cell : best;
            }, null);

            const endCell = endCandidates.reduce((best, cell) => {
                if (!best) return cell;
                return Math.abs(cell.y - centerY) < Math.abs(best.y - centerY) ? cell : best;
            }, null);

            if (startCell) map[startCell.y][startCell.x].endCaps.left = true;
            if (endCell) map[endCell.y][endCell.x].endCaps.right = true;
        } else {
            let startCandidates = cells.filter(cell => cell.y === minY && !cell.neighbors.up);
            let endCandidates = cells.filter(cell => cell.y === maxY && !cell.neighbors.down);
            if (startCandidates.length === 0) startCandidates = cells.filter(cell => cell.y === minY);
            if (endCandidates.length === 0) endCandidates = cells.filter(cell => cell.y === maxY);

            const startCell = startCandidates.reduce((best, cell) => {
                if (!best) return cell;
                return Math.abs(cell.x - centerX) < Math.abs(best.x - centerX) ? cell : best;
            }, null);

            const endCell = endCandidates.reduce((best, cell) => {
                if (!best) return cell;
                return Math.abs(cell.x - centerX) < Math.abs(best.x - centerX) ? cell : best;
            }, null);

            if (startCell) map[startCell.y][startCell.x].endCaps.up = true;
            if (endCell) map[endCell.y][endCell.x].endCaps.down = true;
        }

        return map;
    }

    getShapeNeighbors(shape, x, y) {
        return {
            left: x > 0 && shape[y][x - 1] === 1,
            right: x < shape[y].length - 1 && shape[y][x + 1] === 1,
            up: y > 0 && shape[y - 1][x] === 1,
            down: y < shape.length - 1 && shape[y + 1][x] === 1
        };
    }

    drawCell(x, y, color, ctx, renderInfo = null) {
        const px = x * game.CELL_SIZE;
        const py = y * game.CELL_SIZE;
        const size = game.CELL_SIZE;
        this.drawLogCell(px, py, size, color, ctx, false, renderInfo);
    }

    drawLogCell(px, py, size, color, ctx, isPreview, renderInfo = null) {
        const sprite = this.getCachedLogSprite(size, color, isPreview, renderInfo);
        // Offset by -2 to account for sprite padding
        ctx.drawImage(sprite, px - 2, py - 2);
    }

    renderLogToContext(px, py, size, color, ctx, isPreview, renderInfo = null) {
        const inset = isPreview ? 2 : 1;
        const width = size - inset * 2;
        const height = size - inset * 2;
        const left = px + inset;
        const top = py + inset;
        const barkDark = this.adjustColor(color, -40);
        const barkLight = this.adjustColor(color, 4);
        const woodTone = this.adjustColor(color, 28);
        const amberTone = this.adjustColor(color, 38);
        const neighbors = renderInfo && renderInfo.neighbors ? renderInfo.neighbors : null;
        const endCaps = renderInfo && renderInfo.endCaps ? renderInfo.endCaps : null;
        const hasLeftNeighbor = neighbors && neighbors.left;
        const hasRightNeighbor = neighbors && neighbors.right;
        const hasUpNeighbor = neighbors && neighbors.up;
        const hasDownNeighbor = neighbors && neighbors.down;
        const drawLeftEnd = endCaps ? endCaps.left : !hasLeftNeighbor;
        const drawRightEnd = endCaps ? endCaps.right : !hasRightNeighbor;
        const drawTopEnd = endCaps ? endCaps.up : false;
        const drawBottomEnd = endCaps ? endCaps.down : false;

        ctx.save();

        // Main log body
        const logGradient = ctx.createLinearGradient(left, top, left, top + height);
        logGradient.addColorStop(0, barkLight);
        logGradient.addColorStop(0.18, woodTone);
        logGradient.addColorStop(0.55, amberTone);
        logGradient.addColorStop(0.82, color);
        logGradient.addColorStop(1, barkDark);
        ctx.fillStyle = logGradient;
        ctx.beginPath();
        ctx.roundRect(left, top + 4, width, height - 8, 9);
        ctx.fill();

        // Bridge cell gaps for connected tetromino segments
        if (hasLeftNeighbor) {
            ctx.fillStyle = woodTone;
            ctx.fillRect(left - inset - 1, top + 6, inset + 2, height - 12);
        }
        if (hasRightNeighbor) {
            ctx.fillStyle = woodTone;
            ctx.fillRect(left + width - 1, top + 6, inset + 2, height - 12);
        }
        if (hasUpNeighbor) {
            ctx.fillStyle = amberTone;
            ctx.fillRect(left + 6, top - inset - 1, width - 12, inset + 2);
        }
        if (hasDownNeighbor) {
            ctx.fillStyle = amberTone;
            ctx.fillRect(left + 6, top + height - 1, width - 12, inset + 2);
        }

        // Bark bands at the ends
        const barkWidth = Math.max(5, Math.round(width * 0.14));
        if (drawLeftEnd) {
            ctx.fillStyle = barkDark;
            ctx.beginPath();
            ctx.roundRect(left, top + 4, barkWidth + 1, height - 8, 8);
            ctx.fill();
        }
        if (drawRightEnd) {
            ctx.fillStyle = barkDark;
            ctx.beginPath();
            ctx.roundRect(left + width - barkWidth - 1, top + 4, barkWidth + 1, height - 8, 8);
            ctx.fill();
        }
        if (drawTopEnd) {
            ctx.fillStyle = barkDark;
            ctx.beginPath();
            ctx.roundRect(left + 4, top, width - 8, barkWidth + 1, 8);
            ctx.fill();
        }
        if (drawBottomEnd) {
            ctx.fillStyle = barkDark;
            ctx.beginPath();
            ctx.roundRect(left + 4, top + height - barkWidth - 1, width - 8, barkWidth + 1, 8);
            ctx.fill();
        }

        // End grain rings
        const ringRadiusX = Math.max(2.2, barkWidth - 1.8);
        const ringRadiusY = Math.max(2.8, (height - 10) * 0.34);
        const ringCenterY = top + height / 2;
        const leftRingX = left + barkWidth * 0.52;
        const rightRingX = left + width - barkWidth * 0.52;

        if (drawLeftEnd || drawRightEnd || drawTopEnd || drawBottomEnd) {
            ctx.fillStyle = this.adjustColor(color, 20);
            ctx.beginPath();
            if (drawLeftEnd) {
                ctx.ellipse(leftRingX, ringCenterY, ringRadiusX, ringRadiusY, 0, 0, Math.PI * 2);
            }
            if (drawRightEnd) {
                ctx.ellipse(rightRingX, ringCenterY, ringRadiusX, ringRadiusY, 0, 0, Math.PI * 2);
            }
            ctx.fill();

            ctx.strokeStyle = 'rgba(73, 44, 24, 0.48)';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            if (drawLeftEnd) {
                ctx.ellipse(leftRingX, ringCenterY, ringRadiusX * 0.88, ringRadiusY * 0.86, 0, 0, Math.PI * 2);
                ctx.ellipse(leftRingX, ringCenterY, ringRadiusX * 0.55, ringRadiusY * 0.52, 0, 0, Math.PI * 2);
            }
            if (drawRightEnd) {
                ctx.ellipse(rightRingX, ringCenterY, ringRadiusX * 0.88, ringRadiusY * 0.86, 0, 0, Math.PI * 2);
                ctx.ellipse(rightRingX, ringCenterY, ringRadiusX * 0.55, ringRadiusY * 0.52, 0, 0, Math.PI * 2);
            }
            ctx.stroke();
        }

        // Midline shadow and wood grain
        ctx.strokeStyle = 'rgba(32, 18, 11, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(left + 6, top + height / 2);
        ctx.lineTo(left + width - 6, top + height / 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 236, 184, 0.26)';
        ctx.lineWidth = 1;
        const grainLines = isPreview ? 2 : 3;
        for (let i = 0; i < grainLines; i++) {
            const grainY = top + 7 + (i * (height - 14) / Math.max(1, grainLines - 1));
            ctx.beginPath();
            ctx.moveTo(left + barkWidth + 5, grainY);
            ctx.quadraticCurveTo(left + width / 2, grainY - 2 + (i % 2), left + width - barkWidth - 5, grainY);
            ctx.stroke();
        }

        // Top highlight
        ctx.fillStyle = 'rgba(255, 243, 204, 0.2)';
        ctx.beginPath();
        ctx.roundRect(left + barkWidth + 3, top + 6, width - (barkWidth * 2) - 6, 3, 2);
        ctx.fill();

        ctx.restore();
    }

    adjustColor(hex, amount) {
        const normalized = hex.replace('#', '');
        const value = normalized.length === 3
            ? normalized.split('').map(ch => ch + ch).join('')
            : normalized;
        const num = parseInt(value, 16);
        const r = Math.min(255, Math.max(0, (num >> 16) + amount));
        const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
        const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
        return `rgb(${r}, ${g}, ${b})`;
    }

    // Update UI displays only when values change
    updateUI() {
        if (game.score !== this.lastRenderedScore) {
            this.lastRenderedScore = game.score;
            this.scoreDisplay.textContent = this.formatCurrency(game.score);
        }

        if (game.level !== this.lastRenderedLevel) {
            this.lastRenderedLevel = game.level;
            this.levelDisplay.textContent = game.level;
            musicManager.setDifficulty(game.level);
        }

        if (this.linesLeftDisplay) {
            const linesLeft = Math.max(0, game.linesToNextLevel - game.currentLevelLines);
            if (linesLeft !== this.lastRenderedLinesLeft) {
                this.lastRenderedLinesLeft = linesLeft;
                this.linesLeftDisplay.textContent = linesLeft;
            }
        }
    }

    // Start game loop
    startGameLoop() {
        const gameLoop = (currentTime) => {
            if (this.gameStarted && !game.paused && !game.gameOver) {
                game.update(currentTime);
            }

            if (game.gameWon && !this.gameWonShown) {
                this.gameWonShown = true;
                this.showGameWon();
            }

            if (game.gameOver && !game.gameWon && !this.gameOverShown) {
                this.gameOverShown = true;
                this.showGameOver();
            }

            this.renderBoard();
            this.renderNextPiece();
            this.updateUI();

            requestAnimationFrame(gameLoop);
        };

        requestAnimationFrame(gameLoop);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.gameUI = new GameUI();
});