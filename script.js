const HUMAN = "X";
const AI = "O";
let boardState = Array(9).fill(null);
let gameOver = false;
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const restartBtn = document.getElementById("restartBtn");
const winningCombos = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
function init() {
  boardState = Array(9).fill(null);
  gameOver = false;
  cells.forEach((cell) => {
    cell.textContent = "";
    cell.classList.remove("disabled", "win", "draw");
  });
  statusText.textContent = "Your turn (You are X)";
}
function checkWinner(state) {
  for (const [a, b, c] of winningCombos) {
    if (state[a] && state[a] === state[b] && state[a] === state[c]) {
      return { winner: state[a], combo: [a, b, c] };
    }
  }
  if (state.every((cell) => cell !== null)) {
    return { winner: "draw", combo: [] };
  }
  return null;
}
function handleCellClick(e) {
  const index = parseInt(e.target.getAttribute("data-index"), 10);
  if (gameOver || boardState[index] !== null) return;
  makeMove(index, HUMAN);
  const result = checkWinner(boardState);
  if (result) {
    endGame(result);
    return;
  }
  statusText.textContent = "AI is thinking...";
  disableAllCells(true);
  setTimeout(() => {
    const bestIndex = getBestMove(boardState);
    makeMove(bestIndex, AI);
    const resultAfterAI = checkWinner(boardState);
    if (resultAfterAI) {
      endGame(resultAfterAI);
    } else {
      statusText.textContent = "Your turn (You are X)";
      disableAllCells(false);
    }
  }, 350);
}
function makeMove(index, player) {
  boardState[index] = player;
  const cell = document.querySelector(`.cell[data-index="${index}"]`);
  cell.textContent = player;
  cell.classList.add("disabled");
}
function disableAllCells(disable) {
  cells.forEach((cell) => {
    if (disable) {
      cell.classList.add("disabled");
    } else if (!boardState[cell.getAttribute("data-index")]) {
      cell.classList.remove("disabled");
    }
  });
}
function endGame(result) {
  gameOver = true;
  disableAllCells(true);

  if (result.winner === "draw") {
    statusText.textContent = "It's a draw!";
    cells.forEach((cell) => cell.classList.add("draw"));
  } else if (result.winner === HUMAN) {
    statusText.textContent = "You win! 🎉";
    result.combo.forEach((i) =>
      document.querySelector(`.cell[data-index="${i}"]`).classList.add("win")
    );
  } else {
    statusText.textContent = "AI wins! (Unbeatable 😈)";
    result.combo.forEach((i) =>
      document.querySelector(`.cell[data-index="${i}"]`).classList.add("win")
    );
  }
}
function minimax(state, isMaximizing) {
  const result = checkWinner(state);
  if (result) {
    if (result.winner === AI) return 10;
    if (result.winner === HUMAN) return -10;
    return 0; 
  }
  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (state[i] === null) {
        state[i] = AI;
        const score = minimax(state, false);
        state[i] = null;
        bestScore = Math.max(score, bestScore);
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < 9; i++) {
      if (state[i] === null) {
        state[i] = HUMAN;
        const score = minimax(state, true);
        state[i] = null;
        bestScore = Math.min(score, bestScore);
      }
    }
    return bestScore;
  }
}
function getBestMove(state) {
  let bestScore = -Infinity;
  let move = null;

  for (let i = 0; i < 9; i++) {
    if (state[i] === null) {
      state[i] = AI;
      const score = minimax(state, false);
      state[i] = null;
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move;
}
cells.forEach((cell) => cell.addEventListener("click", handleCellClick));
restartBtn.addEventListener("click", init);
init();