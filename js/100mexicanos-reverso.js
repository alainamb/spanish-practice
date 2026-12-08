// Reverso 100 Mexicanos VIP - Past Subjunctive Game Engine

let reversoBank = [];
let roundDeck = [];
let currentRoundIndex = 0;
let currentItem = null;
let crossedOutIds = new Set();
let wrongGuessesThisItem = new Set();
let strikes = 0;
let roundActive = false;
let lastBoardCorrect = false;
let dataFilePath = '';
let nextBtnFeedbackTimeout = null;

document.addEventListener('DOMContentLoaded', function () {
    const scriptTag = document.querySelector('script[data-json-file]');
    if (scriptTag) {
        dataFilePath = scriptTag.getAttribute('data-json-file');
    }

    if (dataFilePath) {
        loadReversoData();
    } else {
        console.error('No data file path specified. Add data-json-file attribute to script tag.');
    }
});

async function loadReversoData() {
    try {
        const response = await fetch(dataFilePath);
        const data = await response.json();
        reversoBank = data.reversoQs || [];
        renderQuestionBank();
        updateProgressDisplay();
    } catch (error) {
        console.error('Error loading reverso data:', error);
        setFeedback('Could not load question bank data.');
    }
}

function startGame() {
    if (reversoBank.length === 0) {
        alert('Data is still loading. Please wait a moment and try again.');
        return;
    }

    startNewRound();
    document.getElementById('startBtn').classList.add('hidden');
    document.getElementById('nextBtn').classList.remove('hidden');
    document.getElementById('restartBtn').classList.remove('hidden');
}

function startNewRound() {
    crossedOutIds.clear();
    wrongGuessesThisItem.clear();
    currentRoundIndex = 0;
    roundActive = true;
    lastBoardCorrect = false;

    roundDeck = [...reversoBank];
    shuffleArray(roundDeck);

    resetStrikes();
    renderQuestionBank();
    loadRoundItem();
}

function loadRoundItem() {
    if (currentRoundIndex >= roundDeck.length) {
        finishRound();
        return;
    }

    currentItem = roundDeck[currentRoundIndex];
    wrongGuessesThisItem.clear();
    roundActive = true;
    lastBoardCorrect = false;

    const displayBox = document.querySelector('.question-display');
    if (displayBox) {
        displayBox.classList.remove('answered');
    }

    document.getElementById('questionText').textContent =
        'Which past subjunctive question matches these top 5 answers?';
    document.getElementById('grammarNote').classList.add('hidden');
    document.getElementById('grammarNote').textContent = '';

    renderClueSlots(currentItem.topAnswers);
    pulseBoardTransition();
    updateProgressDisplay();
    setFeedback('Select the matching past subjunctive question from the bank below.');
    refreshBankButtonStates();
}

function renderClueSlots(topAnswers) {
    for (let i = 1; i <= 5; i++) {
        const slot = document.getElementById(`slot${i}`);
        const answerSpan = slot.querySelector('.slot-answer');
        slot.classList.add('clue-slot');
        slot.classList.remove('revealed');
        answerSpan.textContent = topAnswers[i - 1] || '';
    }
}

function renderQuestionBank() {
    const container = document.getElementById('questionBank');
    if (!container) return;

    container.innerHTML = '';

    reversoBank.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bank-question-btn';
        btn.dataset.id = item.id;
        btn.textContent = item.question;
        btn.onclick = () => handleQuestionGuess(item, btn);
        container.appendChild(btn);
    });

    refreshBankButtonStates();
}

function refreshBankButtonStates() {
    const buttons = document.querySelectorAll('.bank-question-btn');
    buttons.forEach((btn) => {
        const id = btn.dataset.id;
        const isCrossedOut = crossedOutIds.has(id);
        const isWrongForCurrent = wrongGuessesThisItem.has(id);

        btn.classList.toggle('crossed-out', isCrossedOut);
        btn.classList.toggle('wrong-guess', isWrongForCurrent && !isCrossedOut);
        btn.disabled = !roundActive || isCrossedOut || isWrongForCurrent;
    });
}

function handleQuestionGuess(guessedItem, button) {
    if (!roundActive || !currentItem) return;

    if (guessedItem.id === currentItem.id) {
        crossedOutIds.add(guessedItem.id);
        roundActive = false;
        lastBoardCorrect = true;

        const displayBox = document.querySelector('.question-display');
        if (displayBox) {
            displayBox.classList.add('answered');
        }

        document.getElementById('questionText').textContent = currentItem.question;
        if (currentItem.grammarNote) {
            const noteEl = document.getElementById('grammarNote');
            noteEl.textContent = currentItem.grammarNote;
            noteEl.classList.remove('hidden');
        }

        setFeedback('¡Correcto! That question is now crossed out. Click "Next Question" for the next 5 clues.');
        refreshBankButtonStates();
        launchConfetti();
    } else {
        wrongGuessesThisItem.add(guessedItem.id);
        addStrike();
        setFeedback('Not quite. Check the verb conjugation/subject and try another question.');
        refreshBankButtonStates();
    }
}

function nextQuestion() {
    if (roundDeck.length === 0) return;

    // If the round is already finished, clicking Next starts a fresh round
    if (!currentItem && currentRoundIndex >= roundDeck.length) {
        startNewRound();
        return;
    }

    // If the current board wasn't solved (e.g., 3 strikes or skipped), queue it to retry later
    if (currentItem && !crossedOutIds.has(currentItem.id) && !lastBoardCorrect) {
        roundDeck.push(currentItem);
        setFeedback('Missed board queued for a retry later in this round. Moving on...');
    } else if (roundActive && currentItem) {
        setFeedback('Moving to the next set of clues...');
    }

    resetStrikes();
    currentRoundIndex++;

    if (currentRoundIndex >= roundDeck.length) {
        finishRound();
        return;
    }

    loadRoundItem();
    triggerNextButtonFeedback();
}

function triggerNextButtonFeedback() {
    const nextBtn = document.getElementById('nextBtn');
    if (!nextBtn) return;

    if (!nextBtn.dataset.originalText) {
        nextBtn.dataset.originalText = nextBtn.textContent.trim() || 'Next Question';
    }

    clearTimeout(nextBtnFeedbackTimeout);

    // Restart CSS transition cleanly even on rapid clicks
    nextBtn.classList.remove('loaded-flash');
    void nextBtn.offsetWidth;

    nextBtn.textContent = 'Loaded!';
    nextBtn.classList.add('loaded-flash');

    nextBtnFeedbackTimeout = setTimeout(() => {
        nextBtn.classList.remove('loaded-flash');
        nextBtn.textContent = nextBtn.dataset.originalText;
    }, 650);
}

function pulseBoardTransition() {
    const boardTargets = [
        document.querySelector('.question-display'),
        document.querySelector('.clues-board') // optional: remove if not using this class
    ].filter(Boolean);

    boardTargets.forEach((el) => {
        el.classList.remove('board-fade-in');
        void el.offsetWidth;
        el.classList.add('board-fade-in');
    });
}

function finishRound() {
    const shouldCelebrate = lastBoardCorrect || crossedOutIds.size === reversoBank.length;

    roundActive = false;
    currentItem = null;
    lastBoardCorrect = false;

    const displayBox = document.querySelector('.question-display');
    if (displayBox) {
        displayBox.classList.remove('answered');
    }

    updateProgressDisplay();
    document.getElementById('questionText').textContent =
        'Round complete! You have completed every past subjunctive board in this round.';
    setFeedback('Click "New Round" to shuffle and play again.');
    refreshBankButtonStates();

    if (shouldCelebrate) {
        launchConfetti();
    }
}

function resetStrikes() {
    strikes = 0;
    for (let i = 1; i <= 3; i++) {
        const strike = document.getElementById(`strike${i}`);
        strike.classList.remove('active');
    }
}

function addStrike() {
    if (strikes >= 3) return;
    strikes++;

    const strike = document.getElementById(`strike${strikes}`);
    strike.classList.add('active');

    if (strikes === 3) {
        roundActive = false;
        setFeedback('Three strikes on this clue! Click "Next Question" to continue.');
        refreshBankButtonStates();
    }
}

function updateProgressDisplay() {
    const progressEl = document.getElementById('roundProgress');
    if (!progressEl) return;

    if (roundDeck.length === 0) {
        progressEl.textContent = `Question Bank: ${reversoBank.length} items`;
        return;
    }

    const displayNum = Math.min(currentRoundIndex + 1, roundDeck.length);
    const remainingBoards = Math.max(roundDeck.length - currentRoundIndex, 0);
    progressEl.textContent = `Board ${displayNum} of ${roundDeck.length} (${remainingBoards} left in queue) • Solved: ${crossedOutIds.size}/${reversoBank.length}`;
}

function setFeedback(message) {
    const feedbackEl = document.getElementById('roundFeedback');
    if (feedbackEl) {
        feedbackEl.textContent = message;
    }
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function launchConfetti() {
    if (typeof confetti !== 'function') return;

    const duration = 2000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function () {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
            return clearInterval(interval);
        }

        const particleCount = 45 * (timeLeft / duration);

        confetti(Object.assign({}, defaults, {
            particleCount,
            origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
        }));
        confetti(Object.assign({}, defaults, {
            particleCount,
            origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
        }));
    }, 250);
}

window.startGame = startGame;
window.startNewRound = startNewRound;
window.nextQuestion = nextQuestion;