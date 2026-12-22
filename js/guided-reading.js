// Verb Identification Practice - Reusable Module

let activeMode = 'none'; // 'none' | 'translation' | 'verbs'
let currentActivity = null;

// Load and initialize the activity
async function initializeApp() {
    const textBox = document.getElementById('textBox');
    const activityId = textBox?.getAttribute('data-activity');

    if (!activityId) {
        console.error('No activity ID specified');
        return;
    }

    try {
        const response = await fetch('../data/guided-reading.json');
        const data = await response.json();

        currentActivity = data.activities.find(activity => activity.id === activityId);

        if (!currentActivity) {
            console.error(`Activity "${activityId}" not found`);
            return;
        }

        renderActivity('none');
    } catch (error) {
        console.error('Error loading activity:', error);
    }
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function isPrimaryVerb(verb, rules) {
    if (!rules || !Array.isArray(rules.types)) {
        return false;
    }
    if (!rules.types.includes(verb.type)) {
        return false;
    }
    if (rules.onlySerForPresent && verb.type === 'Present') {
        const normalized = verb.match.trim().toLowerCase();
        const serPresentForms = ['soy', 'eres', 'es', 'somos', 'sois', 'son'];
        return serPresentForms.includes(normalized);
    }
    if (rules.onlyVosotrosCommands && verb.type === 'Command') {
        return /\bvosotros\b/i.test(verb.subject || '');
    }
    return true;
}

// Build HTML for a single paragraph with optional verb tags and/or paragraph translation
function buildParagraphHtml(paragraph, mode, primaryRules) {
    const text = paragraph.text || '';
    const verbs = Array.isArray(paragraph.verbs) ? paragraph.verbs : [];
    const showVerbs = mode === 'verbs';
    const showTranslation = mode === 'translation';

    let bodyHtml = '';

    if (!showVerbs || verbs.length === 0) {
        bodyHtml = escapeHtml(text);
    } else {
        let cursor = 0;
        let parts = [];

        verbs.forEach((verb) => {
            const target = verb.match;
            if (!target) return;

            const escapedTarget = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const tokenRegex = new RegExp(`(?<!\\w)${escapedTarget}(?!\\w)`);
            const slice = text.slice(cursor);
            let matchResult = tokenRegex.exec(slice);
            let matchStart = -1;

            if (matchResult) {
                matchStart = cursor + matchResult.index;
            } else {
                const fallbackResult = tokenRegex.exec(text);
                if (fallbackResult) {
                    matchStart = fallbackResult.index;
                    matchResult = fallbackResult;
                }
            }

            if (matchStart === -1 || !matchResult) {
                return;
            }

            if (matchStart > cursor) {
                parts.push(escapeHtml(text.slice(cursor, matchStart)));
            }

            const matchedText = matchResult[0];
            const primary = isPrimaryVerb(verb, primaryRules);
            const highlightClass = primary ? 'verb-mark verb-mark--primary' : 'verb-mark verb-mark--secondary';
            const badgeText = `${verb.type} · ${verb.subject}`;

            parts.push(
                `<span class="${highlightClass}">` +
                `<mark>${escapeHtml(matchedText)}</mark>` +
                `<span class="verb-tag" aria-label="${escapeHtml(verb.type + ', ' + verb.subject)}">${escapeHtml(badgeText)}</span>` +
                `</span>`
            );

            cursor = matchStart + matchedText.length;
        });

        if (cursor < text.length) {
            parts.push(escapeHtml(text.slice(cursor)));
        }

        bodyHtml = parts.join('');
    }

    const styleClass = paragraph.style === 'lead-bold' ? 'activity-p activity-p--lead-bold' : 'activity-p';
    const translationHtml = showTranslation && paragraph.translation
        ? `<p class="paragraph-translation"><em>${escapeHtml(paragraph.translation)}</em></p>`
        : '';

    return `<div class="activity-paragraph-group"><p class="${styleClass}"><i>${bodyHtml}</i></p>${translationHtml}</div>`;
}

function updateButtonStates(mode) {
    const translationBtn = document.getElementById('revealTranslationBtn');
    const verbsBtn = document.getElementById('identifyVerbsBtn');
    const legendEl = document.getElementById('verbLegend');

    if (translationBtn) {
        const active = mode === 'translation';
        translationBtn.classList.toggle('is-active', active);
        translationBtn.setAttribute('aria-pressed', String(active));
        translationBtn.textContent = active ? 'Hide Translation' : 'Reveal Translation';
    }

    if (verbsBtn) {
        const active = mode === 'verbs';
        verbsBtn.classList.toggle('is-active', active);
        verbsBtn.setAttribute('aria-pressed', String(active));
        verbsBtn.textContent = active ? 'Hide Verbs' : 'Identify Verbs';
    }

    if (legendEl) {
        legendEl.classList.toggle('hidden', mode !== 'verbs');
    }
}

// Render activity in requested mode ('none' | 'translation' | 'verbs')
function renderActivity(mode) {
    const textBox = document.getElementById('textBox');
    if (!textBox || !currentActivity) {
        return;
    }

    activeMode = mode;
    const paragraphs = Array.isArray(currentActivity.paragraphs) ? currentActivity.paragraphs : [];
    const html = paragraphs
        .map(p => buildParagraphHtml(p, mode, currentActivity.primaryRules))
        .join('');

    textBox.innerHTML = html;
    updateButtonStates(mode);
}

// Each mode turns the other off
function toggleTranslation() {
    const nextMode = activeMode === 'translation' ? 'none' : 'translation';
    renderActivity(nextMode);
}

function toggleVerbs() {
    const nextMode = activeMode === 'verbs' ? 'none' : 'verbs';
    renderActivity(nextMode);
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initializeApp);

// Make functions globally available
window.toggleTranslation = toggleTranslation;
window.toggleVerbs = toggleVerbs;
