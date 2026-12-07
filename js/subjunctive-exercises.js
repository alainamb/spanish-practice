// Spanish Subjunctive Exercises (shared across subjunctive lesson pages)

// Global variables
let currentItem = null;
let selectedMode = null;
let activeTense = 'present';
let dataUrl = '../data/subjunctive-exercises.json';
let tenseConfig = {
    modes: [],
    items: []
};
let recentIndices = {};

// Read tense and optional JSON path from the script tag
function resolveScriptConfig() {
    const scriptEl =
        document.currentScript ||
        document.querySelector('script[src*="subjunctive-exercises.js"]');

    if (scriptEl) {
        const attrTense = scriptEl.getAttribute('data-tense');
        const attrJson = scriptEl.getAttribute('data-json');
        if (attrTense) {
            activeTense = attrTense.trim().toLowerCase();
        }
        if (attrJson) {
            dataUrl = attrJson.trim();
        }
    }
}

// Load subjunctive data from JSON file
async function loadSubjunctiveData() {
    resolveScriptConfig();

    try {
        const response = await fetch(dataUrl);
        if (!response.ok) {
            throw new Error(`HTTP error ${response.status}`);
        }
        const data = await response.json();
        const section = data[activeTense];

        if (section && Array.isArray(section.items)) {
            tenseConfig = {
                modes: Array.isArray(section.modes) ? section.modes : [],
                items: section.items
            };
            initializeApp();
            return;
        }

        throw new Error(`Missing or invalid section for tense "${activeTense}"`);
    } catch (error) {
        console.error('Error loading subjunctive data:', error);
        useFallbackData();
        initializeApp();
    }
}

// Minimal fallback data per tense
function useFallbackData() {
    if (activeTense === 'past') {
        tenseConfig = {
            modes: [
                { id: 'shifted_rules', label: 'Shifted Present Rules' },
                { id: 'new_usages', label: 'New Past Usages' },
                { id: 'all', label: 'All together' }
            ],
            items: [
                {
                    topic: 'shifted_rules',
                    prompt: 'Me molestaba que __________ (tú, ir) sin avisarme.',
                    english: 'It bothered me that you went without letting me know.',
                    trigger_type: 'Emotion',
                    conjugation: 'Irregular preterite stem (-ra)',
                    verb_form: 'fueras',
                    completed: 'Me molestaba que fueras sin avisarme.',
                    explanation: "'Me molestaba' sets the emotion in the past and triggers the past subjunctive. From preterite 'fueron', drop '-ron' and add '-ras' → 'fueras'."
                },
                {
                    topic: 'new_usages',
                    prompt: 'Si __________ (yo, tener) más tiempo libre, viajaría más.',
                    english: 'If I had more free time, I would travel more.',
                    trigger_type: 'Hypothetical',
                    conjugation: 'Irregular preterite stem (-ra)',
                    verb_form: 'tuviera',
                    completed: 'Si tuviera más tiempo libre, viajaría más.',
                    explanation: "A hypothetical 'si' clause paired with the conditional uses the past subjunctive. From preterite 'tuvieron', drop '-ron' and add '-a' → 'tuviera'."
                }
            ]
        };
        return;
    }

    tenseConfig = {
        modes: [
            { id: 'influence_emotion_doubt', label: 'Influence, Emotions, Doubt' },
            { id: 'existence', label: 'Existence? / Inexistence' },
            { id: 'qualifying', label: 'Qualifying Actions' },
            { id: 'all', label: 'All together' }
        ],
        items: [
            {
                topic: 'influence_emotion_doubt',
                prompt: 'Quiero que tú __________ (estudiar) más para el examen.',
                english: 'I want you to study more for the exam.',
                trigger_type: 'Will and influence (subject switch)',
                conjugation: 'Regular subjunctive',
                verb_form: 'estudies',
                completed: 'Quiero que tú estudies más para el examen.',
                explanation: "'Quiero que' expresses will/influence and the subject changes from 'yo' to 'tú'. For an -ar verb like 'estudiar', drop '-o' from 'estudio' and add '-es' → 'estudies'."
            },
            {
                topic: 'existence',
                prompt: 'Busco un apartamento que __________ (tener) balcón.',
                english: "I'm looking for an apartment that has a balcony (if one exists).",
                trigger_type: 'Indefinite / uncertain existence',
                conjugation: 'Irregular yo',
                verb_form: 'tenga',
                completed: 'Busco un apartamento que tenga balcón.',
                explanation: "Because 'un apartamento' is indefinite and its existence isn't certain, the subjunctive is used. 'Tener' has an irregular yo form ('tengo'), so its present subjunctive is 'tenga'."
            },
            {
                topic: 'qualifying',
                prompt: 'Te llamo en caso de que tú __________ (necesitar) ayuda.',
                english: "I'll call you in case you need help.",
                trigger_type: 'Adverbial conjunction (en caso de que)',
                conjugation: 'Regular subjunctive',
                verb_form: 'necesites',
                completed: 'Te llamo en caso de que tú necesites ayuda.',
                explanation: "'En caso de que' introduces a condition/possibility and triggers the subjunctive. For 'tú' with 'necesitar', the present subjunctive form is 'necesites'."
            }
        ]
    };
}

// Render mode buttons if a #modeButtons container is present
function renderModeButtons() {
    const container = document.getElementById('modeButtons');
    if (!container || !Array.isArray(tenseConfig.modes) || tenseConfig.modes.length === 0) {
        return;
    }

    container.innerHTML = tenseConfig.modes
        .map(mode => `<button type="button" class="category-btn" data-mode="${mode.id}" onclick="selectMode('${mode.id}')">${mode.label}</button>`)
        .join('');
}

// Build pool for the selected mode
function getPoolForMode(mode) {
    if (mode === 'all') {
        return tenseConfig.items || [];
    }
    return (tenseConfig.items || []).filter(item => item.topic === mode);
}

// Initialize the app
function initializeApp() {
    renderModeButtons();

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
        if (btn.getAttribute('data-mode') === mode) {
            btn.classList.add('selected');
        }
    });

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
        scenarioBox.innerHTML = `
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