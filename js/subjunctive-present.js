// Spanish Present Subjunctive Practice

// Global variables
let currentItem = null;
let selectedMode = null; // 'influence_emotion_doubt', 'existence', 'qualifying', or 'all'
let subjunctiveData = {
    influence_emotion_doubt: [],
    existence: [],
    qualifying: []
};
let recentIndices = {};

// Load subjunctive data from JSON file
async function loadSubjunctiveData() {
    try {
        const response = await fetch('../data/subjunctive-present.json');
        if (!response.ok) {
            throw new Error(`HTTP error ${response.status}`);
        }
        const data = await response.json();

        subjunctiveData.influence_emotion_doubt = Array.isArray(data.influence_emotion_doubt) ? data.influence_emotion_doubt : [];
        subjunctiveData.existence = Array.isArray(data.existence) ? data.existence : [];
        subjunctiveData.qualifying = Array.isArray(data.qualifying) ? data.qualifying : [];

        initializeApp();
    } catch (error) {
        console.error('Error loading subjunctive data:', error);
        useFallbackData();
        initializeApp();
    }
}

// Minimal fallback data
function useFallbackData() {
    subjunctiveData = {
        influence_emotion_doubt: [
            {
                prompt: "Quiero que tú __________ (estudiar) más para el examen.",
                english: "I want you to study more for the exam.",
                trigger_type: "Will and influence (subject switch)",
                conjugation: "Present subjunctive",
                verb_form: "estudies",
                completed: "Quiero que tú estudies más para el examen.",
                explanation: "'Quiero que' expresses will/influence and the subject changes from 'yo' to 'tú'. For an -ar verb like 'estudiar', drop '-o' from 'estudio' and add '-es' → 'estudies'."
            }
        ],
        existence: [
            {
                prompt: "Busco un apartamento que __________ (tener) balcón.",
                english: "I'm looking for an apartment that has a balcony (if one exists).",
                trigger_type: "Indefinite / uncertain existence",
                conjugation: "Present subjunctive",
                verb_form: "tenga",
                completed: "Busco un apartamento que tenga balcón.",
                explanation: "Because 'un apartamento' is indefinite and its existence isn't certain, the subjunctive is used. 'Tener' has an irregular yo form ('tengo'), so its present subjunctive is 'tenga'."
            }
        ],
        qualifying: [
            {
                prompt: "Te llamo en caso de que tú __________ (necesitar) ayuda.",
                english: "I'll call you in case you need help.",
                trigger_type: "Adverbial conjunction (en caso de que)",
                conjugation: "Present subjunctive",
                verb_form: "necesites",
                completed: "Te llamo en caso de que tú necesites ayuda.",
                explanation: "'En caso de que' introduces a condition/possibility and triggers the subjunctive. For 'tú' with 'necesitar', the present subjunctive form is 'necesites'."
            }
        ]
    };
}

// Build pool for the selected mode
function getPoolForMode(mode) {
    if (mode === 'all') {
        return [
            ...subjunctiveData.influence_emotion_doubt.map(item => ({ ...item, _categoryLabel: 'Influence, Emotions, Doubt' })),
            ...subjunctiveData.existence.map(item => ({ ...item, _categoryLabel: 'Existence? / Inexistence' })),
            ...subjunctiveData.qualifying.map(item => ({ ...item, _categoryLabel: 'Qualifying Actions' }))
        ];
    }
    return subjunctiveData[mode] || [];
}

// Initialize the app
function initializeApp() {
    const scenarioBox = document.getElementById('scenarioBox');
    if (scenarioBox) {
        scenarioBox.innerHTML = '<p class="placeholder-text">Once you select a practice mode, a sentence will appear here for you to practice.</p>';
    }
}

// Select practice mode
function selectMode(mode) {
    selectedMode = mode;

    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('selected');
    });

    const clickedButton = Array.from(document.querySelectorAll('.category-btn')).find(btn =>
        btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(`'${mode}'`)
    );
    if (clickedButton) {
        clickedButton.classList.add('selected');
    }

    generateItem();
}

// Generate a new item based on the selected mode
function generateItem() {
    if (!selectedMode) return;

    const pool = getPoolForMode(selectedMode);
    if (!pool || pool.length === 0) {
        console.error('No data for mode:', selectedMode);
        return;
    }

    if (!recentIndices[selectedMode]) {
        recentIndices[selectedMode] = [];
    }

    const availableIndices = pool
        .map((_, idx) => idx)
        .filter(idx => !recentIndices[selectedMode].includes(idx));

    const candidateIndices = availableIndices.length > 0
        ? availableIndices
        : pool.map((_, idx) => idx);

    const chosenIndex = candidateIndices[Math.floor(Math.random() * candidateIndices.length)];
    recentIndices[selectedMode].push(chosenIndex);

    const maxHistory = Math.min(4, Math.max(1, pool.length - 1));
    if (recentIndices[selectedMode].length > maxHistory) {
        recentIndices[selectedMode].shift();
    }

    currentItem = pool[chosenIndex];

    const scenarioBox = document.getElementById('scenarioBox');
    if (scenarioBox) {
        const modeBadge = currentItem._categoryLabel
            ? `<p style="margin: 0 0 0.4rem 0; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.04em; color: #666;"><strong>Mode:</strong> ${currentItem._categoryLabel}</p>`
            : '';

        scenarioBox.innerHTML = `
            ${modeBadge}
            <p style="font-size: 1.2rem; line-height: 1.6; margin: 0 0 0.4rem 0;">
                <strong>${currentItem.prompt}</strong>
            </p>
            <p style="margin: 0; font-style: italic; color: #666; font-size: 1rem;">
                ${currentItem.english}
            </p>
        `;
    }

    const answerBox = document.getElementById('answerBox');
    if (answerBox) {
        answerBox.innerHTML = '<p class="placeholder-text">Once you click Show Answer, the completed sentence and explanation will appear here.</p>';
    }
}

// Show the answer
function showAnswer() {
    if (!currentItem || !selectedMode) return;

    const answerBox = document.getElementById('answerBox');
    if (!answerBox) return;

    answerBox.innerHTML = `
        <p style="margin: 0 0 0.3rem 0; font-size: 1rem;">
            <strong>Conjugation:</strong> <span style="color: var(--color-primary, #2563eb);">${currentItem.conjugation} – ${currentItem.verb_form}</span>
            &nbsp;|&nbsp;
            <strong>Trigger:</strong> ${currentItem.trigger_type}
        </p>
        <p style="font-size: 1.2rem; line-height: 1.6; margin: 0.5rem 0 0.3rem 0;">
            <strong>Completed:</strong> ${currentItem.completed}
        </p>
        <p style="margin: 0.5rem 10rem 0; font-size: 1rem; color: #555; line-height: 1.5;">
            <strong>Explanation:</strong> ${currentItem.explanation}
        </p>
    `;
}

// Next item
function nextItem() {
    generateItem();
}

// Start on DOMContentLoaded
document.addEventListener('DOMContentLoaded', function () {
    loadSubjunctiveData();
});

// Expose functions globally
window.selectMode = selectMode;
window.showAnswer = showAnswer;
window.nextItem = nextItem;