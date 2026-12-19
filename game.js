// Game.js - Core game logic for Timber Tally

class Game {
    constructor() {
        // Game constants
        this.BOARD_WIDTH = 10;
        this.BOARD_HEIGHT = 20;
        this.CELL_SIZE = 30;

        // Game state
        this.board = [];
        this.currentPiece = null;
        this.nextPiece = null;
        this.score = 0;
        this.level = 1;
        this.maxLevel = 20;
        this.linesCleared = 0;
        this.currentLevelLines = 0;
        this.linesToNextLevel = 10;
        this.gameOver = false;
        this.gameWon = false;
        this.paused = true; // Start paused until player clicks "Start Shift"
        this.isContractReview = false;
        this.pendingVictory = false;
        this.onContractSummaryStart = null;
        this.onContractSummaryEnd = null;

        this.contractStats = this.createEmptyContractStats();

        // Game timing
        this.dropInterval = 800; // ms between automatic drops
        this.lastDropTime = 0;
        this.gameLoopId = null;
        this.softDropActive = false;

        // Visual effects (non-blocking)
        this.lastPlacedPiece = null;
        this.lastPlacedTime = 0;
        this.lastClearedLines = [];
        this.lastClearedTime = 0;
        this.lastShipment = null;
        this.pendingClear = null; // Kept null so UI checks stay safe and non-blocking
        this.isDropping = false;
        this.lastClearMessage = null;
        this.lastClearMessageTime = 0;

        // Tetromino definitions (with wood tones and rotation states)
        this.tetrominoes = {
            I: {
                color: '#9a6a43',
                shapes: [
                    [[1, 1, 1, 1]],
                    [[1], [1], [1], [1]]
                ]
            },
            O: {
                color: '#c08a58',
                shapes: [
                    [[1, 1], [1, 1]]
                ]
            },
            T: {
                color: '#8a5a38',
                shapes: [
                    [[1, 1, 1], [0, 1, 0]],
                    [[0, 1], [1, 1], [0, 1]],
                    [[0, 1, 0], [1, 1, 1]],
                    [[1, 0], [1, 1], [1, 0]]
                ]
            },
            S: {
                color: '#7a4d2d',
                shapes: [
                    [[0, 1, 1], [1, 1, 0]],
                    [[1, 0], [1, 1], [0, 1]]
                ]
            },
            Z: {
                color: '#6d4528',
                shapes: [
                    [[1, 1, 0], [0, 1, 1]],
                    [[0, 1], [1, 1], [1, 0]]
                ]
            },
            J: {
                color: '#5f3a24',
                shapes: [
                    [[1, 0, 0], [1, 1, 1]],
                    [[1, 1], [1, 0], [1, 0]],
                    [[1, 1, 1], [0, 0, 1]],
                    [[1, 0], [1, 0], [1, 1]]
                ]
            },
            L: {
                color: '#b17a48',
                shapes: [
                    [[0, 0, 1], [1, 1, 1]],
                    [[1, 0], [1, 0], [1, 1]],
                    [[1, 1, 1], [1, 0, 0]],
                    [[1, 1], [0, 1], [0, 1]]
                ]
            }
        };

        this.initializeBoard();
        this.currentPiece = this.createNewPiece();
        this.nextPiece = this.createNewPiece();
    }

    // Initialize empty board
    initializeBoard() {
        this.board = [];
        for (let y = 0; y < this.BOARD_HEIGHT; y++) {
            this.board[y] = new Array(this.BOARD_WIDTH).fill(null);
        }
    }

    createEmptyContractStats() {
        return {
            oneLineShipments: 0,
            twoLineShipments: 0,
            threeLineShipments: 0,
            fullLoadShipments: 0
        };
    }

    // Create a random tetromino piece
    createNewPiece() {
        const keys = Object.keys(this.tetrominoes);
        const randomType = keys[Math.floor(Math.random() * keys.length)];
        const tetromino = this.tetrominoes[randomType];

        return {
            type: randomType,
            color: tetromino.color,
            shapes: tetromino.shapes,
            rotation: 0,
            x: Math.floor(this.BOARD_WIDTH / 2) - 2,
            y: 0
        };
    }

    // Get lowest Y position for ghost piece
    getGhostPieceY() {
        let lowestY = this.currentPiece.y;
        while (!this.checkCollision(this.currentPiece, this.currentPiece.x, lowestY + 1, this.currentPiece.rotation)) {
            lowestY++;
        }
        return lowestY;
    }

    // Get current shape of piece based on rotation
    getCurrentShape() {
        return this.currentPiece.shapes[this.currentPiece.rotation % this.currentPiece.shapes.length];
    }

    // Check collision between piece and board
    checkCollision(piece, newX, newY, rotation) {
        const shape = piece.shapes[rotation % piece.shapes.length];

        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x] === 0) continue;

                const boardX = newX + x;
                const boardY = newY + y;

                // Check boundaries
                if (boardX < 0 || boardX >= this.BOARD_WIDTH || boardY >= this.BOARD_HEIGHT) {
                    return true;
                }

                // Check collision with placed pieces
                if (boardY >= 0 && this.board[boardY][boardX] !== null) {
                    return true;
                }
            }
        }

        return false;
    }

    // Move piece left
    movePieceLeft() {
        if (!this.currentPiece || this.paused || this.gameOver || this.isContractReview) return;
        if (!this.checkCollision(this.currentPiece, this.currentPiece.x - 1, this.currentPiece.y, this.currentPiece.rotation)) {
            this.currentPiece.x--;
            audioManager.playSoundMove();
        }
    }

    // Move piece right
    movePieceRight() {
        if (!this.currentPiece || this.paused || this.gameOver || this.isContractReview) return;
        if (!this.checkCollision(this.currentPiece, this.currentPiece.x + 1, this.currentPiece.y, this.currentPiece.rotation)) {
            this.currentPiece.x++;
            audioManager.playSoundMove();
        }
    }

    // Rotate piece
    rotatePiece() {
        if (!this.currentPiece || this.paused || this.gameOver || this.isContractReview) return;
        const newRotation = (this.currentPiece.rotation + 1) % this.currentPiece.shapes.length;

        if (!this.checkCollision(this.currentPiece, this.currentPiece.x, this.currentPiece.y, newRotation)) {
            this.currentPiece.rotation = newRotation;
            audioManager.playSoundRotate();
        }
    }

    // Soft drop - accelerate falling
    startSoftDrop() {
        if (this.isContractReview) return;
        this.softDropActive = true;
        this.isDropping = true;
    }

    // End soft drop
    endSoftDrop() {
        this.softDropActive = false;
        this.isDropping = false;
    }

    // Hard drop - instant to bottom
    dropPieceToBottom() {
        if (!this.currentPiece || this.paused || this.gameOver || this.isContractReview) return;
        while (!this.checkCollision(this.currentPiece, this.currentPiece.x, this.currentPiece.y + 1, this.currentPiece.rotation)) {
            this.currentPiece.y++;
        }
    }

    // Place piece on board
    placePiece() {
        const shape = this.getCurrentShape();

        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x] === 0) continue;

                const boardX = this.currentPiece.x + x;
                const boardY = this.currentPiece.y + y;

                if (boardY >= 0 && boardY < this.BOARD_HEIGHT && boardX >= 0 && boardX < this.BOARD_WIDTH) {
                    this.board[boardY][boardX] = this.currentPiece.color;
                }
            }
        }

        // Track when piece was placed for visual effect
        this.lastPlacedPiece = {
            x: this.currentPiece.x,
            y: this.currentPiece.y,
            color: this.currentPiece.color,
            shape: shape,
            rotation: this.currentPiece.rotation
        };
        this.lastPlacedTime = Date.now();

        audioManager.playSoundLock();

        // Immediately resolve completed lines without freezing input or gravity
        this.clearLines();

        // Get next piece
        this.currentPiece = this.nextPiece;
        this.nextPiece = this.createNewPiece();

        // Check for game over
        if (this.checkCollision(this.currentPiece, this.currentPiece.x, this.currentPiece.y, this.currentPiece.rotation)) {
            this.gameOver = true;
            audioManager.playSoundGameOver();
        }
    }

    // Clear completed lines immediately and launch non-blocking shipment visuals
    clearLines() {
        const linesCleared = [];

        // Find completed lines from bottom to top
        for (let y = this.BOARD_HEIGHT - 1; y >= 0; y--) {
            if (this.board[y].every(cell => cell !== null)) {
                linesCleared.push(y);
            }
        }

        if (linesCleared.length === 0) return;

        // Ensure descending order before splicing
        linesCleared.sort((a, b) => b - a);

        const clearedAt = Date.now();
        const shipmentDuration = 2200;

        // Trigger non-blocking background steamboat animation & audio
        this.lastShipment = {
            type: 'boat',
            linesCount: linesCleared.length,
            startedAt: clearedAt,
            duration: shipmentDuration
        };

        audioManager.playSoundShipment(linesCleared.length);
        if (linesCleared.length === 4) {
            audioManager.playSoundStacker();
        } else {
            audioManager.playSoundLineClear();
        }

        // Remove cleared lines immediately so there is zero input/gameplay lag
        linesCleared.forEach(y => {
            this.board.splice(y, 1);
        });

        // Add empty rows at the top
        for (let i = 0; i < linesCleared.length; i++) {
            this.board.unshift(new Array(this.BOARD_WIDTH).fill(null));
        }

        // Track cleared rows for brief flash effect
        this.lastClearedLines = linesCleared;
        this.lastClearedTime = clearedAt;

        // Award points based on shipment size
        const pointsPerLine = {
            1: 40,
            2: 100,
            3: 300,
            4: 1200
        };
        const pointsAwarded = pointsPerLine[linesCleared.length] || 0;

        // Instant premium payouts for efficient multi-line shipments
        const instantBonusByLines = {
            2: 500,
            3: 1500,
            4: 5000
        };
        const instantBonusAwarded = instantBonusByLines[linesCleared.length] || 0;
        const totalAwarded = pointsAwarded + instantBonusAwarded;

        this.score += totalAwarded;
        this.linesCleared += linesCleared.length;
        this.currentLevelLines += linesCleared.length;

        if (linesCleared.length === 1) {
            this.contractStats.oneLineShipments += 1;
        } else if (linesCleared.length === 2) {
            this.contractStats.twoLineShipments += 1;
        } else if (linesCleared.length === 3) {
            this.contractStats.threeLineShipments += 1;
        } else if (linesCleared.length === 4) {
            this.contractStats.fullLoadShipments += 1;
        }

        // Line clear popup banner
        let message = '';
        let bonusStatus = '';
        if (linesCleared.length === 1) {
            message = '1 LOG SHIPPED';
        } else if (linesCleared.length === 2) {
            message = '2 LOGS SHIPPED';
            bonusStatus = 'Efficiency tip';
        } else if (linesCleared.length === 3) {
            message = '3 LOGS SHIPPED';
            bonusStatus = "Foreman's Notice";
        } else if (linesCleared.length === 4) {
            message = 'TIMBER!';
            bonusStatus = 'Legend of the Woods';
        }

        this.lastClearMessage = {
            text: message,
            linesCount: linesCleared.length,
            points: totalAwarded,
            bonusPoints: instantBonusAwarded,
            bonusStatus
        };
        this.lastClearMessageTime = clearedAt;

        // Level progression
        let leveledUp = false;
        if (this.currentLevelLines >= this.linesToNextLevel) {
            this.currentLevelLines = 0;
            this.level++;
            this.linesToNextLevel += 1;
            this.dropInterval = Math.max(200, 800 - (this.level - 1) * 50);
            leveledUp = true;
        }

        if (leveledUp) {
            this.triggerContractSummary({
                completedLevel: this.level - 1,
                nextLevel: this.level,
                reachedMaxLevel: this.level >= this.maxLevel,
                ...this.contractStats
            });
        }
    }

    triggerContractSummary(summary) {
        const totalBonus = (summary.twoLineShipments * 500) + (summary.threeLineShipments * 1500) + (summary.fullLoadShipments * 5000);

        this.isContractReview = true;
        this.pendingVictory = Boolean(summary.reachedMaxLevel);
        this.contractSummary = {
            ...summary,
            totalBonus,
            totalShipments: summary.oneLineShipments + summary.twoLineShipments + summary.threeLineShipments + summary.fullLoadShipments
        };

        if (this.onContractSummaryStart) {
            this.onContractSummaryStart(this.contractSummary);
        }
    }

    resumeAfterContractSummary() {
        const shouldWin = this.pendingVictory;
        this.isContractReview = false;
        this.pendingVictory = false;
        this.contractSummary = null;
        this.paused = false;
        this.softDropActive = false;
        this.isDropping = false;
        this.contractStats = this.createEmptyContractStats();
        this.lastDropTime = 0;

        if (this.onContractSummaryEnd) {
            this.onContractSummaryEnd();
        }

        if (shouldWin) {
            this.gameWon = true;
        }

        return shouldWin;
    }

    // Main game loop
    update(currentTime) {
        if (this.gameOver || this.paused || this.isContractReview) return;

        // Determine the effective drop interval
        const effectiveInterval = this.softDropActive ? this.dropInterval / 3 : this.dropInterval;

        if (currentTime - this.lastDropTime > effectiveInterval) {
            if (!this.checkCollision(this.currentPiece, this.currentPiece.x, this.currentPiece.y + 1, this.currentPiece.rotation)) {
                this.currentPiece.y++;
            } else {
                this.placePiece();
            }
            this.lastDropTime = currentTime;
        }
    }

    // Toggle pause
    togglePause() {
        if (this.isContractReview) return;
        this.paused = !this.paused;
    }

    // Restart game
    restart() {
        this.initializeBoard();
        this.currentPiece = this.createNewPiece();
        this.nextPiece = this.createNewPiece();
        this.score = 0;
        this.level = 1;
        this.maxLevel = 20;
        this.linesCleared = 0;
        this.currentLevelLines = 0;
        this.linesToNextLevel = 10;
        this.isContractReview = false;
        this.pendingVictory = false;
        this.contractSummary = null;
        this.contractStats = this.createEmptyContractStats();
        this.gameOver = false;
        this.gameWon = false;
        this.paused = false;
        this.dropInterval = 800;
        this.lastDropTime = 0;
        this.softDropActive = false;

        // Reset visual effects
        this.lastPlacedPiece = null;
        this.lastPlacedTime = 0;
        this.lastClearedLines = [];
        this.lastClearedTime = 0;
        this.lastShipment = null;
        this.pendingClear = null;
        this.isDropping = false;
        this.lastClearMessage = null;
        this.lastClearMessageTime = 0;
    }
}

// Initialize game
const game = new Game();