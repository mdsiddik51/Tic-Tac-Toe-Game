// All 9 tic-tac-toe boxes
const cells = document.querySelectorAll(".cell");
// Game UI elements
const titleHeader = document.querySelector("#titleHeader");
const xPlayerDisplay = document.getElementById("xplayerDisplay");
const oPlayerDisplay = document.getElementById("oplayerDisplay");
const restartBtn = document.querySelector("#restartBtn");

// Human player (you)
let humanPlayer = "x";
// AI (computer)
let aiPlayer = "o";
// Who is playing right now
let currentPlayer = "x";
// Game control flags
let isGamePaused = false;   // stops playing when game ends or AI is thinking
let isGameStarted = false;  // becomes true after first move



// This array represents the board
// Example: ["x", "", "o", ...]
const boardState = ["", "", "", "", "", "", "", "", ""];




// These are all possible ways to win the game
const winPatterns = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6]             // diagonals
];



// Add click event to each cell
cells.forEach((cell, index) => {
    cell.addEventListener("click", () => handleHumanMove(cell, index));
});


/**
 * This function runs when human clicks a cell
 */
function handleHumanMove(cell, index) {

    // Stop move if:
    // - cell is already filled
    // - game is paused (ended or AI thinking)
    // - it's not human's turn
    if (cell.textContent !== "" || isGamePaused || currentPlayer !== humanPlayer) {
        return;
    }

    isGameStarted = true;

    // Place human move on board
    placeMove(cell, index, humanPlayer);

    // Check if human won after move
    if (!checkWinner(humanPlayer)) {
        currentPlayer = aiPlayer; // switch turn to AI
        aiMove(); // AI plays next
    }
}


/**
 * This function updates the UI and board array
 */
function placeMove(cell, index, player) {
    cell.textContent = player;
    boardState[index] = player;

    // Color for X and O
    cell.style.color = player === "x" ? "#1892EA" : "#A737FE";
}



/**
 * AI chooses its move
 */
function aiMove() {
    isGamePaused = true; // prevent human clicking while AI thinks

    setTimeout(() => {

        // Find all empty cells
        const emptyCells = boardState
            .map((val, i) => val === "" ? i : null)
            .filter(i => i !== null);

        if (emptyCells.length === 0) return;

        let chosenMove = null;

        /* ---- 1. Try to WIN if possible ---- */
        for (const index of emptyCells) {
            boardState[index] = aiPlayer;

            if (checkWin(aiPlayer)) {
                chosenMove = index;
                boardState[index] = ""; // undo test move
                break;
            }

            boardState[index] = ""; // undo test move
        }

        /* ---- 2. Block human if they are about to win ---- */
        if (chosenMove === null) {
            for (const index of emptyCells) {
                boardState[index] = humanPlayer;

                if (checkWin(humanPlayer)) {
                    chosenMove = index;
                    boardState[index] = "";
                    break;
                }

                boardState[index] = "";
            }
        }

        /* ---- 3. Otherwise pick best simple move ---- */
        if (chosenMove === null) {

            // Prefer center if available
            if (emptyCells.includes(4)) {
                chosenMove = 4;
            } 
            // Otherwise pick random move
            else {
                chosenMove = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            }
        }

        // Make AI move on UI
        placeMove(cells[chosenMove], chosenMove, aiPlayer);

        // Check if AI won
        if (!checkWinner(aiPlayer)) {
            currentPlayer = humanPlayer;
            isGamePaused = false;
        }

    }, 600); // small delay for realistic AI thinking
}


/**
 * Check if a player has a winning pattern
 */
function checkWin(player) {
    return winPatterns.some(([a, b, c]) => 
        boardState[a] === player &&
        boardState[b] === player &&
        boardState[c] === player
    );
}


/**
 * Check game result (win or draw)
 */
function checkWinner(player) {

    // If player wins
    if (checkWin(player)) {

        const winningLine = winPatterns.find(([a, b, c]) =>
            boardState[a] === player &&
            boardState[b] === player &&
            boardState[c] === player
        );

        showWinner(winningLine, player);
        return true;
    }

    // If all cells are filled → draw
    if (boardState.every(cell => cell !== "")) {
        showDraw();
        return true;
    }

    return false;
}

/**
 * Show winner on screen
 */
function showWinner(winningCells, winner) {
    titleHeader.textContent = `${winner.toUpperCase()} Wins!`;
    isGamePaused = true;

    // Highlight winning cells
    winningCells.forEach(index => {
        cells[index].style.background = "#2A2343";
    });

    restartBtn.style.visibility = "visible";
}


/**
 * Show draw result
 */
function showDraw() {
    titleHeader.textContent = "Draw!";
    isGamePaused = true;
    restartBtn.style.visibility = "visible";
}


/**
 * Choose X or O before starting game
 */
function choosePlayer(selectedPlayer) {

    // Don't allow changing after game starts
    if (isGameStarted) return;

    humanPlayer = selectedPlayer.toLowerCase();
    aiPlayer = humanPlayer === "x" ? "o" : "x";

    currentPlayer = "x"; // X always starts first

    // Update UI highlight
    if (humanPlayer === "x") {
        xPlayerDisplay.classList.add("player-active");
        oPlayerDisplay.classList.remove("player-active");
    } else {
        oPlayerDisplay.classList.add("player-active");
        xPlayerDisplay.classList.remove("player-active");

        // If human is O → AI must start first
        currentPlayer = aiPlayer;
        aiMove();
    }
}

restartBtn.addEventListener("click", () => {

    // Hide restart button
    restartBtn.style.visibility = "hidden";

    // Clear board data
    boardState.fill("");

    // Clear UI cells
    cells.forEach(cell => {
        cell.textContent = "";
        cell.style.background = "";
        cell.style.color = "";
    });

    // Reset game values
    humanPlayer = "x";
    aiPlayer = "o";
    currentPlayer = "x";

    isGamePaused = false;
    isGameStarted = false;

    // Reset UI text
    titleHeader.textContent = "Choose";

    // Reset player selection UI
    xPlayerDisplay.classList.add("player-active");
    oPlayerDisplay.classList.remove("player-active");
});

// Default active player when page loads
xPlayerDisplay.classList.add("player-active");