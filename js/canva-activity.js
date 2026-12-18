// Reusable Canva Sticker/Scene Activity Module

let currentActivity = null;
let currentModeId = null;
let completedSteps = new Set();
let showEnglishHints = false;
let showVocabTags = true;

async function initializeCanvaActivity() {
    const root = document.getElementById('canvaActivityRoot');
    const activityId = root?.getAttribute('data-activity');

    if (!activityId) {
        console.error('No data-activity attribute found on #canvaActivityRoot');
        return;
    }

    const dataPath = root.getAttribute('data-source') || '../data/canva-activities.json';

    try {
        const response = await fetch(dataPath);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        currentActivity = (data.activities || []).find(item => item.id === activityId);

        if (!currentActivity) {
            console.error(`Activity "${activityId}" not found in ${dataPath}`);
            return;
        }

        renderHeaderMeta();
        renderModeButtons();

        if (Array.isArray(currentActivity.modes) && currentActivity.modes.length > 0) {
            selectMode(currentActivity.modes[0].id);
        }

        renderSharingPrompt();
    } catch (error) {
        console.error('Error loading Canva activity:', error);
        if (root) {
            root.innerHTML = '<p class="placeholder-text">Unable to load activity data. Please refresh or check the JSON path.</p>';
        }
    }
}

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function storageKey(modeId) {
    return `sp_canva_${currentActivity?.id || 'activity'}_${modeId}`;
}

function loadModeProgress(modeId) {
    try {
        const raw = localStorage.getItem(storageKey(modeId));
        const parsed = raw ? JSON.parse(raw) : [];
        completedSteps = new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
        completedSteps = new Set();
    }
}

function saveModeProgress(modeId) {
    try {
        localStorage.setItem(storageKey(modeId), JSON.stringify(Array.from(completedSteps)));
    } catch {
        // Ignore storage quota / private mode errors
    }
}

function renderHeaderMeta() {
    const titleEl = document.getElementById('activityTitle');
    const subtitleEl = document.getElementById('activitySubtitle');
    const linkEl = document.getElementById('canvaTemplateLink');
    const fileNameEl = document.getElementById('canvaFileName');
    const notesEl = document.getElementById('canvaNotes');
    const vocabListEl = document.getElementById('vocabChips');

    if (titleEl && currentActivity.title) titleEl.textContent = currentActivity.title;
    if (subtitleEl && currentActivity.subtitle) subtitleEl.textContent = currentActivity.subtitle;

    if (linkEl && currentActivity.canvaTemplateUrl) {
        linkEl.href = currentActivity.canvaTemplateUrl;
    }
    if (fileNameEl && currentActivity.canvaFileName) {
        fileNameEl.textContent = currentActivity.canvaFileName;
    }
    if (notesEl && currentActivity.canvaNotes) {
        notesEl.textContent = currentActivity.canvaNotes;
    }

    if (vocabListEl && Array.isArray(currentActivity.vocabFocus)) {
        vocabListEl.innerHTML = currentActivity.vocabFocus
            .map(word => `<span class="vocab-chip">${escapeHtml(word)}</span>`)
            .join('');
    }
}

function renderModeButtons() {
    const container = document.getElementById('modeButtons');
    if (!container || !currentActivity) return;

    container.innerHTML = (currentActivity.modes || [])
        .map(mode => `
            <button
                type="button"
                class="category-btn canva-mode-btn"
                data-mode-id="${escapeHtml(mode.id)}"
                onclick="selectMode('${escapeHtml(mode.id)}')"
            >
                <span class="mode-title">${escapeHtml(mode.label)}</span>
                <span class="mode-subtitle">${escapeHtml(mode.spanishLabel || '')}</span>
            </button>
        `)
        .join('');
}

function selectMode(modeId) {
    if (!currentActivity) return;
    const mode = (currentActivity.modes || []).find(m => m.id === modeId);
    if (!mode) return;

    currentModeId = modeId;
    loadModeProgress(modeId);

    document.querySelectorAll('.canva-mode-btn').forEach(btn => {
        const active = btn.getAttribute('data-mode-id') === modeId;
        btn.classList.toggle('selected', active);
        btn.setAttribute('aria-pressed', String(active));
    });

    const summaryEl = document.getElementById('modeSummary');
    if (summaryEl) {
        summaryEl.innerHTML = `<strong>${escapeHtml(mode.spanishLabel || mode.label)}:</strong> ${escapeHtml(mode.summary || '')}`;
    }

    renderSteps(mode);
    updateProgress();
}

function renderSteps(mode) {
    const listEl = document.getElementById('stepsList');
    if (!listEl) return;

    const steps = Array.isArray(mode.steps) ? mode.steps : [];

    listEl.innerHTML = steps.map((step, index) => {
        const checked = completedSteps.has(index);
        const enHtml = showEnglishHints && step.en
            ? `<div class="step-translation">${escapeHtml(step.en)}</div>`
            : '';
        const vocabHtml = showVocabTags && step.vocab
            ? `<div class="step-vocab">Vocabulario: <span>${escapeHtml(step.vocab)}</span></div>`
            : '';

        return `
            <li class="canva-step-item ${checked ? 'is-completed' : ''}">
                <label class="step-label">
                    <input
                        type="checkbox"
                        class="step-checkbox"
                        ${checked ? 'checked' : ''}
                        onchange="toggleStep(${index}, this.checked)"
                    />
                    <span class="step-number">${index + 1}.</span>
                    <span class="step-content">
                        <span class="step-command">${escapeHtml(step.es)}</span>
                        ${enHtml}
                        ${vocabHtml}
                    </span>
                </label>
            </li>
        `;
    }).join('');
}

function toggleStep(index, isChecked) {
    if (isChecked) {
        completedSteps.add(index);
    } else {
        completedSteps.delete(index);
    }
    saveModeProgress(currentModeId);

    const mode = (currentActivity.modes || []).find(m => m.id === currentModeId);
    if (mode) renderSteps(mode);
    updateProgress();
}

function resetModeSteps() {
    completedSteps.clear();
    saveModeProgress(currentModeId);
    const mode = (currentActivity.modes || []).find(m => m.id === currentModeId);
    if (mode) renderSteps(mode);
    updateProgress();
}

function toggleEnglishHints() {
    showEnglishHints = !showEnglishHints;
    const btn = document.getElementById('toggleEnglishBtn');
    if (btn) {
        btn.textContent = showEnglishHints ? 'Hide English Hints' : 'Show English Hints';
        btn.setAttribute('aria-pressed', String(showEnglishHints));
    }
    const mode = (currentActivity.modes || []).find(m => m.id === currentModeId);
    if (mode) renderSteps(mode);
}

function toggleVocabTags() {
    showVocabTags = !showVocabTags;
    const btn = document.getElementById('toggleVocabBtn');
    if (btn) {
        btn.textContent = showVocabTags ? 'Hide Vocab Tags' : 'Show Vocab Tags';
        btn.setAttribute('aria-pressed', String(showVocabTags));
    }
    const mode = (currentActivity.modes || []).find(m => m.id === currentModeId);
    if (mode) renderSteps(mode);
}

function copyModeInstructions() {
    if (!currentActivity || !currentModeId) return;
    const mode = (currentActivity.modes || []).find(m => m.id === currentModeId);
    if (!mode) return;

    const lines = [
        `${currentActivity.title} — ${mode.label} (${mode.spanishLabel || ''})`,
        `Canva Template: ${currentActivity.canvaTemplateUrl} (${currentActivity.canvaFileName})`,
        '',
        ...(mode.steps || []).map((s, i) => `${i + 1}. ${s.es}`)
    ];

    const text = lines.join('\n');
    const statusEl = document.getElementById('copyStatus');

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
            if (statusEl) statusEl.textContent = 'Instructions copied to clipboard.';
        }).catch(() => {
            if (statusEl) statusEl.textContent = 'Could not copy automatically.';
        });
    }
}

function updateProgress() {
    const mode = (currentActivity?.modes || []).find(m => m.id === currentModeId);
    const total = mode?.steps?.length || 0;
    const done = completedSteps.size;

    const counterEl = document.getElementById('progressCounter');
    const barEl = document.getElementById('progressBarFill');

    if (counterEl) {
        counterEl.textContent = `${done} / ${total} completed`;
    }
    if (barEl) {
        const pct = total > 0 ? Math.round((done / total) * 100) : 0;
        barEl.style.width = `${pct}%`;
    }
}

function renderSharingPrompt() {
    const prompt = currentActivity?.sharingPrompt;
    if (!prompt) return;

    const titleEl = document.getElementById('sharingTitle');
    const textEl = document.getElementById('sharingInstructions');
    const examplesEl = document.getElementById('sharingExamples');

    if (titleEl) titleEl.textContent = prompt.title || 'Show & Tell';
    if (textEl) textEl.textContent = prompt.instructions || '';
    if (examplesEl && Array.isArray(prompt.examples)) {
        examplesEl.innerHTML = prompt.examples
            .map(ex => `<li><em>"${escapeHtml(ex)}"</em></li>`)
            .join('');
    }
}

document.addEventListener('DOMContentLoaded', initializeCanvaActivity);

window.selectMode = selectMode;
window.toggleStep = toggleStep;
window.resetModeSteps = resetModeSteps;
window.toggleEnglishHints = toggleEnglishHints;
window.toggleVocabTags = toggleVocabTags;
window.copyModeInstructions = copyModeInstructions;
