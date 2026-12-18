// Spanish Commands Practice - Tú, Vos, Usted, Nosotrxs, Vosotrxs & Ustedes Forms

// Global variables
let currentScenario = null;
let selectedMode = null; // 'tu', 'vos', 'usted', 'nosotrxs', 'vosotrxs', or 'ustedes'
let commandsData = [];
let remainingScenarios = [];
let isComplete = false;

// Load commands data from JSON file
async function loadCommandsData() {
    try {
        const response = await fetch('../data/commands.json');
        const data = await response.json();

        commandsData = data.commands;

        // Initialize the app after data is loaded
        initializeApp();
    } catch (error) {
        console.error('Error loading commands data:', error);
        // Use fallback data if JSON fails to load
        useFallbackData();
        initializeApp();
    }
}

// Fallback data in case JSON doesn't load
function useFallbackData() {
    commandsData = [
        {
            scenario: "Someone you work with is about to leave for an important interview and seems nervous.",
            ustedes_scenario: "Two colleagues are about to leave for an important presentation and both seem nervous.",
            nosotrxs_scenario: "You and a coworker are about to go into a high-stakes client meeting and both of you feel nervous.",
            vosotrxs_scenario: "A group of coworkers is about to leave for an important presentation and all of them seem nervous.",
            verb_suggestions: "ser",
            tú_do_command: "sé tranquilo/a/e",
            tú_dont_command: "no seas nervioso/a/e",
            usted_do_command: "sea tranquilo/a/e",
            usted_dont_command: "no sea nervioso/a/e",
            ustedes_do_command: "sean tranquilos/as/es",
            ustedes_dont_command: "no sean nerviosos/as/es",
            vos_do_command: "sé tranquilo/a/e",
            vos_dont_command: "no seas nervioso/a/e",
            nosotrxs_do_command: "seamos tranquilos/as/es",
            nosotrxs_dont_command: "no seamos nerviosos/as/es",
            vosotrxs_do_command: "sed tranquilos/as/es",
            vosotrxs_dont_command: "no seáis nerviosos/as/es"
        },
        {
            scenario: "A family member is rushing out the door and their phone and keys are on the table.",
            ustedes_scenario: "Two family members are rushing out the door and both of their phones and keys are on the table.",
            nosotrxs_scenario: "You and your partner are rushing out the door and your phones and keys are still on the table.",
            vosotrxs_scenario: "Several family members are rushing out the door and their phones and keys are on the table.",
            verb_suggestions: "do: llevar | don't: olvidar",
            tú_do_command: "lleva tu teléfono y tus llaves",
            tú_dont_command: "no olvides tu teléfono y tus llaves",
            usted_do_command: "lleve su teléfono y sus llaves",
            usted_dont_command: "no olvide su teléfono y sus llaves",
            ustedes_do_command: "lleven sus teléfonos y sus llaves",
            ustedes_dont_command: "no olviden sus teléfonos y sus llaves",
            vos_do_command: "llevá tu teléfono y tus llaves",
            vos_dont_command: "no olvides tu teléfono y tus llaves",
            nosotrxs_do_command: "llevemos nuestros teléfonos y nuestras llaves",
            nosotrxs_dont_command: "no olvidemos nuestros teléfonos y nuestras llaves",
            vosotrxs_do_command: "llevad vuestros teléfonos y vuestras llaves",
            vosotrxs_dont_command: "no olvidéis vuestros teléfonos y vuestras llaves"
        },
        {
            scenario: "You'd like help putting the clean dishes away in the right place.",
            ustedes_scenario: "You'd like your roommates to help put the clean dishes away in the right place.",
            nosotrxs_scenario: "You and your roommate are cleaning the kitchen and need to put the clean dishes away in the right place.",
            vosotrxs_scenario: "You'd like your housemates to help put the clean dishes away in the right place.",
            verb_suggestions: "poner",
            tú_do_command: "pon los platos en el gabinete por favor",
            tú_dont_command: "no pongas los platos encima de la mesa",
            usted_do_command: "ponga los platos en el gabinete por favor",
            usted_dont_command: "no ponga los platos encima de la mesa",
            ustedes_do_command: "pongan los platos en el gabinete por favor",
            ustedes_dont_command: "no pongan los platos encima de la mesa",
            vos_do_command: "poné los platos en el gabinete por favor",
            vos_dont_command: "no pongas los platos encima de la mesa",
            nosotrxs_do_command: "pongamos los platos en el gabinete por favor",
            nosotrxs_dont_command: "no pongamos los platos encima de la mesa",
            vosotrxs_do_command: "poned los platos en el gabinete por favor",
            vosotrxs_dont_command: "no pongáis los platos encima de la mesa"
        }
    ];
}

// Initialize the app
function initializeApp() {
    console.log('Commands practice app initialized with', commandsData.length, 'scenarios');

    // Set initial message
    const scenarioBox = document.getElementById('scenarioBox');
    if (scenarioBox) {
        scenarioBox.innerHTML = '<p class="placeholder-text">Once you select a practice mode, a scenario will appear here for you to practice.</p>';
    }
}

// Shuffle an array (Fisher-Yates)
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Select practice mode
function selectMode(mode) {
    selectedMode = mode;

    // Update button styles to show selection
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('selected');
    });

    // Find and highlight the clicked button
    const clickedButton = Array.from(document.querySelectorAll('.category-btn')).find(btn =>
        btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(`'${mode}'`)
    );
    if (clickedButton) {
        clickedButton.classList.add('selected');
    }

    // Reset completion flag and queue, then start fresh
    isComplete = false;
    remainingScenarios = shuffleArray(commandsData);
    generateScenario();
}

// Pick the most appropriate scenario text for the selected mode
function getScenarioText(scenarioObj, mode) {
    if (mode === 'ustedes' && scenarioObj.ustedes_scenario) {
        return scenarioObj.ustedes_scenario;
    }
    if (mode === 'nosotrxs' && scenarioObj.nosotrxs_scenario) {
        return scenarioObj.nosotrxs_scenario;
    }
    if (mode === 'vosotrxs' && scenarioObj.vosotrxs_scenario) {
        return scenarioObj.vosotrxs_scenario;
    }
    return scenarioObj.scenario;
}

// Generate the next scenario from the queue
function generateScenario() {
    if (!selectedMode) {
        return;
    }

    if (commandsData.length === 0) {
        console.error('No commands data available');
        return;
    }

    // If the queue is empty, all scenarios have been shown: celebrate!
    if (remainingScenarios.length === 0) {
        showCompletionMessage();
        return;
    }

    // Draw the next scenario from the front of the queue
    currentScenario = remainingScenarios.shift();

    // Display scenario
    const scenarioBox = document.getElementById('scenarioBox');
    if (scenarioBox) {
        const scenarioText = getScenarioText(currentScenario, selectedMode);

        let scenarioHTML = `
            <p style="font-size: 1.2rem; line-height: 1.6; margin: 0;">
                <strong>${scenarioText}</strong>
            </p>
        `;

        // Add verb suggestions if available
        if (currentScenario.verb_suggestions) {
            scenarioHTML += `
                <p style="margin-top: 0.5rem; margin-bottom: 0; font-style: italic; color: #666; font-size: 1rem;">
                    <strong>Verb(s) to use:</strong> ${currentScenario.verb_suggestions}
                </p>
            `;
        }

        scenarioBox.innerHTML = scenarioHTML;
    }

    // Reset answer section to placeholder
    const answerBox = document.getElementById('answerBox');
    if (answerBox) {
        answerBox.innerHTML = '<p class="placeholder-text">Once you click a command button, a possible response will appear here.</p>';
    }
}

// Normalize strings for accurate comparison (case-insensitive, trimmed)
function normalizeCommand(str) {
    return (str || '').trim().toLowerCase();
}

// Show answer function
function showAnswer(isPositive) {
    if (!currentScenario || !selectedMode) {
        return;
    }

    let commandText;
    let commandType;
    let comparisonNote = '';

    if (selectedMode === 'tu') {
        commandText = isPositive ? currentScenario.tú_do_command : currentScenario.tú_dont_command;
        commandType = isPositive ? 'Tú – Affirmative Command' : 'Tú – Negative Command';
    } else if (selectedMode === 'vos') {
        commandText = isPositive ? currentScenario.vos_do_command : currentScenario.vos_dont_command;
        const tuCommand = isPositive ? currentScenario.tú_do_command : currentScenario.tú_dont_command;
        commandType = isPositive ? 'Vos – Affirmative Command' : 'Vos – Negative Command';

        if (normalizeCommand(commandText) === normalizeCommand(tuCommand)) {
            comparisonNote = `Same as Tú (${tuCommand})`;
        } else {
            comparisonNote = `Different from Tú (Tú: "${tuCommand}")`;
        }
    } else if (selectedMode === 'usted') {
        commandText = isPositive ? currentScenario.usted_do_command : currentScenario.usted_dont_command;
        commandType = isPositive ? 'Usted – Affirmative Command' : 'Usted – Negative Command';
    } else if (selectedMode === 'nosotrxs') {
        commandText = isPositive ? currentScenario.nosotrxs_do_command : currentScenario.nosotrxs_dont_command;
        commandType = isPositive ? 'Nosotrxs – Affirmative Command' : 'Nosotrxs – Negative Command';
    } else if (selectedMode === 'vosotrxs') {
        commandText = isPositive ? currentScenario.vosotrxs_do_command : currentScenario.vosotrxs_dont_command;
        commandType = isPositive ? 'Vosotrxs – Affirmative Command' : 'Vosotrxs – Negative Command';
    } else { // ustedes
        commandText = isPositive ? currentScenario.ustedes_do_command : currentScenario.ustedes_dont_command;
        commandType = isPositive ? 'Ustedes – Affirmative Command' : 'Ustedes – Negative Command';
    }

    // Capitalize first letter of command
    const capitalizedCommand = commandText
        ? commandText.charAt(0).toUpperCase() + commandText.slice(1)
        : '';

    // Show answer in answer box
    const answerBox = document.getElementById('answerBox');
    if (answerBox) {
        let extraHTML = '';
        if (comparisonNote) {
            extraHTML = `
                <p style="margin-top: 0.35rem; margin-bottom: 0; color: #444; font-size: 0.95rem;">
                    <strong>Tú comparison:</strong> ${comparisonNote}
                </p>
            `;
        }

        answerBox.innerHTML = `
            <p style="font-size: 1.2rem; line-height: 1.6; margin: 0;">
                <strong>${capitalizedCommand}</strong>
            </p>
            <p style="margin-top: 0.5rem; margin-bottom: 0; font-style: italic; color: #666; font-size: 1rem;">
                <strong>Command Type:</strong> ${commandType}
            </p>
            ${extraHTML}
        `;
    }
}

// Show completion message
function showCompletionMessage() {
    if (isComplete) return;
    isComplete = true;
    launchConfetti();
    setTimeout(() => {
        alert('¡Excelente! You finished all the scenarios. Select another mode to keep practicing.');
        resetPage();
    }, 300);
}

// Reset the page to its initial state
function resetPage() {
    selectedMode = null;
    currentScenario = null;
    remainingScenarios = [];

    // Deselect all mode buttons
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('selected');
    });

    // Reset scenario box
    const scenarioBox = document.getElementById('scenarioBox');
    if (scenarioBox) {
        scenarioBox.innerHTML = '<p class="placeholder-text">Once you select a practice mode, a scenario will appear here for you to practice.</p>';
    }

    // Reset answer box
    const answerBox = document.getElementById('answerBox');
    if (answerBox) {
        answerBox.innerHTML = '<p class="placeholder-text">Once you click a command button, a possible response will appear here.</p>';
    }

    // Restore Next Scenario button
    const nextScenarioSection = document.getElementById('nextScenarioSection');
    if (nextScenarioSection) {
        nextScenarioSection.style.display = '';
    }
}

// Next scenario function
function nextScenario() {
    // Restore the Next Scenario button in case it was hidden
    const nextScenarioSection = document.getElementById('nextScenarioSection');
    if (nextScenarioSection) {
        nextScenarioSection.style.display = '';
    }
    generateScenario();
}

// Confetti animation
function launchConfetti() {
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
            return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);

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

// Start loading data when the DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    loadCommandsData();
});

// Make functions available globally
window.selectMode = selectMode;
window.showAnswer = showAnswer;
window.nextScenario = nextScenario;