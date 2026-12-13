const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

let board, turn, over, mode = 'pvp';
const score = { X: 0, O: 0, D: 0 };

// 9 cells banao
for (let i = 0; i < 9; i++) {
  const c = document.createElement('button');
  c.className = 'cell';
  c.setAttribute('aria-label', 'Cell ' + (i + 1));
  c.addEventListener('click', () => handleClick(i));
  boardEl.appendChild(c);
}
const cells = boardEl.children;

function newGame() {
  board = Array(9).fill(null);
  turn = 'X';
  over = false;
  [...cells].forEach(c => { c.textContent = ''; c.className = 'cell'; });
  statusEl.textContent = 'X ki baari';
}

function winner(b) {
  for (const l of LINES) {
    const [a, c, d] = l;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { player: b[a], line: l };
  }
  return b.every(Boolean) ? { player: 'D' } : null;
}

function play(i) {
  board[i] = turn;
  cells[i].textContent = turn;
  cells[i].classList.add(turn);
  const w = winner(board);
  if (w) return endGame(w);
  turn = turn === 'X' ? 'O' : 'X';
  statusEl.textContent = mode === 'ai' && turn === 'O' ? 'Computer soch raha hai…' : `${turn} ki baari`;
}

function handleClick(i) {
  if (over || board[i] || (mode === 'ai' && turn === 'O')) return;
  play(i);
  if (mode === 'ai' && !over) setTimeout(() => play(bestMove()), 400);
}

function endGame(w) {
  over = true;
  if (w.player === 'D') { statusEl.textContent = 'Draw!'; score.D++; }
  else {
    statusEl.textContent = `${w.player} jeet gaya!`;
    score[w.player]++;
    w.line.forEach(i => cells[i].classList.add('win'));
  }
  document.getElementById('sx').textContent = score.X;
  document.getElementById('so').textContent = score.O;
  document.getElementById('sd').textContent = score.D;
}

// Minimax AI (O = computer)
function minimax(b, isAI) {
  const w = winner(b);
  if (w) return w.player === 'O' ? 1 : w.player === 'X' ? -1 : 0;
  let best = isAI ? -Infinity : Infinity;
  b.forEach((v, i) => {
    if (v) return;
    b[i] = isAI ? 'O' : 'X';
    const s = minimax(b, !isAI);
    b[i] = null;
    best = isAI ? Math.max(best, s) : Math.min(best, s);
  });
  return best;
}

function bestMove() {
  let best = -Infinity, move;
  board.forEach((v, i) => {
    if (v) return;
    board[i] = 'O';
    const s = minimax(board, false);
    board[i] = null;
    if (s > best) { best = s; move = i; }
  });
  return move;
}

document.querySelectorAll('.mode').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.mode').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  mode = btn.dataset.mode;
  newGame();
}));
document.getElementById('restart').addEventListener('click', newGame);
newGame();
