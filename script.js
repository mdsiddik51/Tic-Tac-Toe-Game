// All 9 tic-tac-toe boxes
const cells = document.querySelectorAll(".cell");

// Game UI elements
const titleHeader = document.getElementById("titleHeader");
const xPlayerDisplay = document.getElementById("xplayerDisplay");
const oPlayerDisplay = document.getElementById("oplayerDisplay");
const restartBtn = document.getElementById("restartBtn");

// Game State Variables
let humanPlayer = "x";
let aiPlayer = "o";
let currentPlayer = "x";
let isGamePaused = false;   
let isGameStarted = false;  

const boardState = ["", "", "", "", "", "", "", "", ""];

const winPatterns = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6]             // diagonals
];

// Add click event to each cell on the board
cells.forEach((cell, index) => {
    cell.addEventListener("click", () => handleHumanMove(cell, index));
});

/**
 * Runs when human clicks a cell
 */
function handleHumanMove(cell, index) {
    // Prevent clicking if cell is full, game is paused, or it's the AI's turn
    if (cell.textContent !== "" || isGamePaused || currentPlayer !== humanPlayer) {
        return;
    }

    isGameStarted = true;

    // Place human move
    placeMove(cell, index, humanPlayer);

    // If human didn't win, switch to AI
    if (!checkWinner(humanPlayer)) {
        currentPlayer = aiPlayer; 
        aiMove(); 
    }
}

/**
 * Updates the UI and internal board state array
 */
function placeMove(cell, index, player) {
    boardState[index] = player;
    cell.textContent = player.toUpperCase(); // Force uppercase display for clean look
    cell.style.color = player === "x" ? "#1892EA" : "#A737FE";
}

/**
 * Handles the selection of X or O before the game starts
 * Note: Capital 'C' matches your HTML onclick="ChoosePlayer(...)"
 */
function ChoosePlayer(selectedPlayer) {
    if (isGameStarted) return; // Lock choices once a game begins

    humanPlayer = selectedPlayer.toLowerCase();
    aiPlayer = humanPlayer === "x" ? "o" : "x";
    currentPlayer = "x"; // 'x' always goes first in Tic-Tac-Toe

    // Manage active UI highlights cleanly
    xPlayerDisplay.classList.toggle("player-active", humanPlayer === "x");
    oPlayerDisplay.classList.toggle("player-active", humanPlayer === "o");

    // If human chose 'o', AI is 'x' and must move immediately
    if (humanPlayer === "o") {
        currentPlayer = aiPlayer;
        aiMove();
    }
}

/**
 * AI logic calculations
 */
function aiMove() {
    isGamePaused = true; 

    setTimeout(() => {
        const emptyCells = boardState
            .map((val, i) => val === "" ? i : null)
            .filter(i => i !== null);

        if (emptyCells.length === 0) return;

        let chosenMove = null;

        // 1. Try to WIN
        for (const index of emptyCells) {
            boardState[index] = aiPlayer;
            if (checkWin(aiPlayer)) {
                chosenMove = index;
                boardState[index] = "";
                break;
            }
            boardState[index] = "";
        }

        // 2. BLOCK human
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

        // 3. Take Center or Random
        if (chosenMove === null) {
            chosenMove = emptyCells.includes(4) ? 4 : emptyCells[Math.floor(Math.random() * emptyCells.length)];
        }

        // Execute AI Move
        placeMove(cells[chosenMove], chosenMove, aiPlayer);

        // Check if AI won
        if (!checkWinner(aiPlayer)) {
            currentPlayer = humanPlayer;
            isGamePaused = false;
        }

    }, 500); 
}

function checkWin(player) {
    return winPatterns.some(([a, b, c]) => 
        boardState[a] === player &&
        boardState[b] === player &&
        boardState[c] === player
    );
}

function checkWinner(player) {
    if (checkWin(player)) {
        titleHeader.textContent = `${player.toUpperCase()} Wins!`;
        isGamePaused = true;

        const winningLine = winPatterns.find(([a, b, c]) =>
            boardState[a] === player && boardState[b] === player && boardState[c] === player
        );

        winningLine.forEach(index => {
            cells[index].style.background = "#2A2343";
        });

        restartBtn.style.visibility = "visible";
        return true;
    }

    if (boardState.every(cell => cell !== "")) {
        titleHeader.textContent = "Draw!";
        isGamePaused = true;
        restartBtn.style.visibility = "visible";
        return true;
    }

    return false;
}

// Reset Game Layout and State
restartBtn.addEventListener("click", () => {
    restartBtn.style.visibility = "hidden";
    boardState.fill("");
    titleHeader.textContent = "Choose";
    
    isGamePaused = false;
    isGameStarted = false;
    humanPlayer = "x";
    aiPlayer = "o";
    currentPlayer = "x";

    cells.forEach(cell => {
        cell.textContent = "";
        cell.style.background = "";
        cell.style.color = "";
    });

    xPlayerDisplay.classList.add("player-active");
    oPlayerDisplay.classList.remove("player-active");
});