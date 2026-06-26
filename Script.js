const emojis = ['🍎', '🍌', '🍇', '🍉', '🍒', '🍋', '🥝', '🍓', '🍑', '🥥', '🍍', '🥭', '🍆', '🌽', '🥑', '🍕', '⚽', '🎲', '🚀', '🎈'];

const board = document.getElementById('board');
const movesEl = document.getElementById('moves');
const matchesEl = document.getElementById('matches');
const timerEl = document.getElementById('timer');
const restartBtn = document.getElementById('restartBtn');
const difficultySelect = document.getElementById('difficulty');
const winMessage = document.getElementById('winMessage');
const winStats = document.getElementById('winStats');

let cards = [];
let flipped = [];
let matchedCount = 0;
let moves = 0;
let totalPairs = 0;
let lockBoard = false;
let timerInterval = null;
let seconds = 0;
let gameStarted = false;

function formatTime(s) {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
}

function startTimer() {
    if (timerInterval) return;
    timerInterval = setInterval(() => {
        seconds++;
        timerEl.textContent = formatTime(seconds);
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}


function setupBoard() {
    stopTimer();
    seconds = 0;
    moves = 0;
    matchedCount = 0;
    flipped = [];
    lockBoard = false;
    gameStarted = false;

    movesEl.textContent = '0';
    matchesEl.textContent = '0';
    timerEl.textContent = '00:00';
    winMessage.classList.remove('show');

    totalPairs = parseInt(difficultySelect.value);

    const chosenEmojis = shuffle(emojis.slice()).slice(0, totalPairs);
    const deck = shuffle([...chosenEmojis, ...chosenEmojis]);

    board.innerHTML = '';

    const cols = totalPairs <= 4 ? 4 : 4;
    board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

    cards = deck.map((emoji, index) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.emoji = emoji;
        card.dataset.index = index;

        card.innerHTML = `
            <div class="card-inner">
                <div class="card-face card-back"></div>
                <div class="card-face card-front">${emoji}</div>
            </div>
        `;

        card.addEventListener('click', () => handleCardClick(card));
        board.appendChild(card);
        return card;
    });
}


function handleCardClick(card) {
    if (lockBoard) return;
    if (card.classList.contains('flipped') || card.classList.contains('matched')) return;

    if (!gameStarted) {
        gameStarted = true;
        startTimer();
    }

    card.classList.add('flipped');
    flipped.push(card);

    if (flipped.length === 2) {
        moves++;
        movesEl.textContent = moves;
        checkMatch();
    }
}

function checkMatch() {
    const [first, second] = flipped;

    if (first.dataset.emoji === second.dataset.emoji) {
        
        first.classList.add('matched');
        second.classList.add('matched');
        flipped = [];
        matchedCount++;
        matchesEl.textContent = matchedCount;

        if (matchedCount === totalPairs) {
            stopTimer();
            setTimeout(showWin, 500);
        }
    } else {
        // No match - flip back after delay
        lockBoard = true;
        setTimeout(() => {
            first.classList.remove('flipped');
            second.classList.remove('flipped');
            flipped = [];
            lockBoard = false;
        }, 800);
    }
}

function showWin() {
    winStats.textContent = `Completed in ${moves} moves and ${formatTime(seconds)}!`;
    winMessage.classList.add('show');
}


restartBtn.addEventListener('click', setupBoard);
difficultySelect.addEventListener('change', setupBoard);


setupBoard();