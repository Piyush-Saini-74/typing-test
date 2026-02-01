// Global state management
let currentTest = {
    mode: null, // 'normal', 'pro', or 'image'
    duration: null, // in seconds
    startTime: null,
    endTime: null,
    timerInterval: null,
    text: '',
    customText: null,

    // Statistics
    totalChars: 0,
    correctChars: 0,
    incorrectChars: 0,
    wrongWords: 0,
    wrongKeys: 0,
    backspaceCount: 0,
    currentPosition: 0,

    // Typed content tracking
    typedText: '',
    errors: []
};

// Screen management
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// Mode selection
function selectMode(mode) {
    currentTest.mode = mode;

    if (mode === 'free') {
        startFreeTyping();
    } else {
        showDurationSelection(mode);
    }
}

// PDF Upload and Processing
let extractedPdfText = '';

function showPdfUpload() {
    showScreen('pdf-upload');
    initializePdfUpload();
}

function initializePdfUpload() {
    const uploadArea = document.getElementById('pdf-upload-area');
    const pdfInput = document.getElementById('pdf-input');

    // File input change
    pdfInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file && file.type === 'application/pdf') {
            processPdf(file);
        } else {
            alert('Please select a valid PDF file');
        }
    });

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type === 'application/pdf') {
            processPdf(file);
        } else {
            alert('Please drop a valid PDF file');
        }
    });
}

async function processPdf(file) {
    const uploadArea = document.getElementById('pdf-upload-area');
    const pdfProgress = document.getElementById('pdf-progress');
    const pdfPreview = document.getElementById('pdf-text-preview');
    const pdfStatus = document.getElementById('pdf-status');
    const previewText = document.getElementById('pdf-preview-text');

    // Hide upload area, show progress
    uploadArea.style.display = 'none';
    pdfProgress.classList.remove('hidden');
    pdfPreview.classList.add('hidden');

    try {
        pdfStatus.textContent = 'Loading PDF...';

        // Read file as array buffer
        const arrayBuffer = await file.arrayBuffer();

        pdfStatus.textContent = 'Extracting text from PDF...';

        // Load PDF
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const numPages = pdf.numPages;

        let fullText = '';

        // Extract text from all pages
        for (let pageNum = 1; pageNum <= numPages; pageNum++) {
            pdfStatus.textContent = `Extracting text... Page ${pageNum} of ${numPages}`;

            const page = await pdf.getPage(pageNum);
            const textContent = await page.getTextContent();

            // Combine text items
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += pageText + '\n\n';
        }

        extractedPdfText = fullText.trim();

        if (extractedPdfText.length === 0) {
            throw new Error('No text found in PDF');
        }

        // Show preview
        pdfProgress.classList.add('hidden');
        pdfPreview.classList.remove('hidden');

        // Show first 500 characters in preview
        const previewLength = Math.min(500, extractedPdfText.length);
        previewText.textContent = extractedPdfText.substring(0, previewLength) +
            (extractedPdfText.length > previewLength ? '...' : '');

    } catch (error) {
        console.error('PDF Processing Error:', error);
        pdfStatus.textContent = 'Error processing PDF. Please try another file.';

        // Reset after 3 seconds
        setTimeout(() => {
            uploadArea.style.display = 'flex';
            pdfProgress.classList.add('hidden');
        }, 3000);
    }
}

function startPdfTypingTest(duration) {
    if (!extractedPdfText || extractedPdfText.length === 0) {
        alert('No PDF text available. Please upload a PDF first.');
        return;
    }

    // Set up test with PDF text
    currentTest.mode = 'pdf';
    currentTest.duration = duration * 60; // Convert to seconds
    currentTest.startTime = Date.now();
    currentTest.endTime = currentTest.startTime + (currentTest.duration * 1000);
    currentTest.text = extractedPdfText;
    currentTest.customText = extractedPdfText;

    // Set up UI
    setupTypingTest();
    showScreen('typing-test');

    // Start timer
    startTimer();

    // Focus on input
    document.getElementById('typing-input').focus();
}

function showDurationSelection(mode) {
    const durationGrid = document.getElementById('duration-grid');
    const title = document.getElementById('duration-title');
    const subtitle = document.getElementById('duration-subtitle');

    // Set title based on mode
    if (mode === 'normal') {
        title.textContent = 'Normal Mode - Select Duration';
        subtitle.textContent = 'Choose your practice duration';
    } else if (mode === 'pro') {
        title.textContent = 'Pro Mode - Select Duration';
        subtitle.textContent = 'Extended sessions for serious practice';
    }

    // Duration options based on mode
    const durations = mode === 'normal'
        ? [1, 2, 5, 10]
        : [10, 20, 30, 60];

    // Clear and populate duration grid
    durationGrid.innerHTML = '';
    durations.forEach(duration => {
        const btn = document.createElement('div');
        btn.className = 'duration-btn';
        btn.onclick = () => startTest(duration);
        btn.innerHTML = `
            <span class="duration-value">${duration}</span>
            <span class="duration-label">${duration === 1 ? 'Minute' : 'Minutes'}</span>
        `;
        durationGrid.appendChild(btn);
    });

    showScreen('duration-selection');
}

// Free Typing Mode
function startFreeTyping() {
    currentTest.mode = 'free';
    currentTest.startTime = Date.now();
    currentTest.duration = null; // No fixed duration

    showScreen('free-typing');

    // Enter fullscreen
    const freeTypingScreen = document.getElementById('free-typing');
    freeTypingScreen.classList.add('fullscreen');

    // Request browser fullscreen
    if (freeTypingScreen.requestFullscreen) {
        freeTypingScreen.requestFullscreen().catch(err => {
            console.log('Fullscreen request failed:', err);
        });
    } else if (freeTypingScreen.webkitRequestFullscreen) {
        freeTypingScreen.webkitRequestFullscreen();
    } else if (freeTypingScreen.msRequestFullscreen) {
        freeTypingScreen.msRequestFullscreen();
    }

    // Set up editor
    const editor = document.getElementById('free-typing-editor');
    editor.innerHTML = '';
    editor.focus();

    // Add input event listener
    editor.addEventListener('input', updateFreeTypingStats);

    // Start timer
    startFreeTypingTimer();

    // Update stats initially
    updateFreeTypingStats();
}

function startFreeTypingTimer() {
    updateFreeTypingTimerDisplay();

    currentTest.timerInterval = setInterval(() => {
        updateFreeTypingTimerDisplay();
        updateFreeTypingStats();
    }, 1000); // Update every second
}

function updateFreeTypingTimerDisplay() {
    const elapsed = Math.floor((Date.now() - currentTest.startTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;

    document.getElementById('free-timer').textContent =
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    document.getElementById('free-elapsed-display').textContent =
        `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function updateFreeTypingStats() {
    const editor = document.getElementById('free-typing-editor');
    const text = editor.innerText || editor.textContent || '';

    // Count characters and words
    const chars = text.length;
    const words = text.trim().length > 0 ? text.trim().split(/\s+/).length : 0;

    // Calculate WPM
    const elapsedMinutes = (Date.now() - currentTest.startTime) / 60000;
    const wpm = elapsedMinutes > 0 ? Math.round(words / elapsedMinutes) : 0;

    // Update display
    document.getElementById('free-wpm-display').textContent = wpm;
    document.getElementById('free-words-display').textContent = words;
    document.getElementById('free-chars-display').textContent = chars;

    // Store in currentTest
    currentTest.totalWords = words;
    currentTest.totalChars = chars;
    currentTest.wpm = wpm;
}

function submitFreeTyping() {
    if (confirm('Submit your typing test? You will see your results.')) {
        endFreeTyping();
    }
}

function quitFreeTyping() {
    if (confirm('Are you sure you want to quit? Your progress will be lost.')) {
        clearInterval(currentTest.timerInterval);
        exitFullscreen();
        backToModeSelection();
    }
}

function endFreeTyping() {
    clearInterval(currentTest.timerInterval);

    // Calculate final stats
    const editor = document.getElementById('free-typing-editor');
    const text = editor.innerText || editor.textContent || '';

    const chars = text.length;
    const words = text.trim().length > 0 ? text.trim().split(/\s+/).length : 0;

    const elapsedSeconds = (Date.now() - currentTest.startTime) / 1000;
    const elapsedMinutes = elapsedSeconds / 60;
    const wpm = elapsedMinutes > 0 ? Math.round(words / elapsedMinutes) : 0;

    // Store results
    currentTest.totalWords = words;
    currentTest.totalChars = chars;
    currentTest.wpm = wpm;
    currentTest.accuracy = 100; // No comparison text, so 100%
    currentTest.wrongWords = 0;
    currentTest.wrongKeys = 0;
    currentTest.correctChars = chars;

    // Exit fullscreen
    exitFullscreen();

    // Show results
    showFreeTypingResults();
}

function exitFullscreen() {
    const freeTypingScreen = document.getElementById('free-typing');
    freeTypingScreen.classList.remove('fullscreen');

    if (document.exitFullscreen) {
        document.exitFullscreen().catch(err => console.log('Exit fullscreen failed:', err));
    } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
    } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
    }
}

function showFreeTypingResults() {
    // Populate results
    document.getElementById('result-wpm').textContent = currentTest.wpm || 0;
    document.getElementById('result-accuracy').textContent = '100%';
    document.getElementById('result-total-words').textContent = currentTest.totalWords || 0;
    document.getElementById('result-wrong-words').textContent = 0;
    document.getElementById('result-wrong-keys').textContent = 0;
    document.getElementById('result-backspaces').textContent = currentTest.backspaceCount;

    showScreen('results');
}

function backToModeSelection() {
    // Reset state
    currentTest = {
        mode: null,
        duration: null,
        startTime: null,
        endTime: null,
        timerInterval: null,
        text: '',
        customText: null,
        totalChars: 0,
        correctChars: 0,
        incorrectChars: 0,
        wrongWords: 0,
        wrongKeys: 0,
        backspaceCount: 0,
        currentPosition: 0,
        typedText: '',
        errors: []
    };

    // Exit fullscreen if in free typing mode
    exitFullscreen();

    // Reset PDF upload screen
    const uploadArea = document.getElementById('pdf-upload-area');
    const pdfProgress = document.getElementById('pdf-progress');
    const pdfPreview = document.getElementById('pdf-text-preview');

    if (uploadArea) uploadArea.style.display = 'flex';
    if (pdfProgress) pdfProgress.classList.add('hidden');
    if (pdfPreview) pdfPreview.classList.add('hidden');
    extractedPdfText = '';

    showScreen('mode-selection');
}

// Start typing test
function startTest(duration) {
    currentTest.duration = duration * 60; // Convert to seconds
    currentTest.startTime = Date.now();
    currentTest.endTime = currentTest.startTime + (currentTest.duration * 1000);

    // Get text based on mode
    if (currentTest.customText) {
        currentTest.text = currentTest.customText;
    } else {
        // Get enough text for the duration
        const textsNeeded = Math.ceil(duration / 2); // Roughly 2 minutes per text
        currentTest.text = getMultipleTexts(textsNeeded);
    }

    // Set up UI
    setupTypingTest();
    showScreen('typing-test');

    // Start timer
    startTimer();

    // Focus on input
    document.getElementById('typing-input').focus();
}

function setupTypingTest() {
    // Set mode label
    const modeLabel = document.getElementById('test-mode-label');
    if (currentTest.mode === 'normal') {
        modeLabel.textContent = 'Normal Mode';
    } else if (currentTest.mode === 'pro') {
        modeLabel.textContent = 'Pro Mode';
    } else if (currentTest.mode === 'pdf') {
        modeLabel.textContent = 'PDF Typing Mode';
    }

    // Display text
    const textDisplay = document.getElementById('text-display');
    textDisplay.innerHTML = '';

    // Split text into characters
    currentTest.text.split('').forEach((char, index) => {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = char;
        span.setAttribute('data-index', index);
        textDisplay.appendChild(span);
    });

    // Highlight first character
    if (textDisplay.firstChild) {
        textDisplay.firstChild.classList.add('current');
    }

    // Reset input
    const input = document.getElementById('typing-input');
    input.value = '';

    // Add input event listener
    input.oninput = handleTyping;
    input.onkeydown = handleKeyDown;

    // Reset stats display
    updateStatsDisplay();
}

function startTimer() {
    updateTimerDisplay();

    currentTest.timerInterval = setInterval(() => {
        const now = Date.now();
        const remaining = Math.max(0, currentTest.endTime - now);

        if (remaining === 0) {
            endTest();
        } else {
            updateTimerDisplay();
            updateStatsDisplay();
        }
    }, 100); // Update every 100ms for smooth display
}

function updateTimerDisplay() {
    const now = Date.now();
    const remaining = Math.max(0, currentTest.endTime - now);
    const totalSeconds = Math.floor(remaining / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    document.getElementById('timer').textContent =
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function handleKeyDown(e) {
    // Track backspace
    if (e.key === 'Backspace') {
        currentTest.backspaceCount++;
    }
}

function handleTyping(e) {
    const input = e.target;
    const typedText = input.value;
    currentTest.typedText = typedText;

    // Update character highlighting
    const chars = document.querySelectorAll('.char');

    // Reset all characters
    chars.forEach(char => {
        char.classList.remove('correct', 'incorrect', 'current');
    });

    // Mark typed characters
    for (let i = 0; i < typedText.length && i < currentTest.text.length; i++) {
        if (typedText[i] === currentTest.text[i]) {
            chars[i].classList.add('correct');
        } else {
            chars[i].classList.add('incorrect');
        }
    }

    // Highlight current character
    if (typedText.length < currentTest.text.length) {
        chars[typedText.length].classList.add('current');
    }

    // Update current position
    currentTest.currentPosition = typedText.length;

    // Update stats
    updateStatsDisplay();
}

function updateStatsDisplay() {
    const typedText = currentTest.typedText;
    const originalText = currentTest.text;

    // Calculate statistics
    let correctChars = 0;
    let incorrectChars = 0;

    for (let i = 0; i < typedText.length && i < originalText.length; i++) {
        if (typedText[i] === originalText[i]) {
            correctChars++;
        } else {
            incorrectChars++;
        }
    }

    currentTest.correctChars = correctChars;
    currentTest.incorrectChars = incorrectChars;
    currentTest.wrongKeys = incorrectChars;

    // Calculate WPM
    const elapsedMinutes = (Date.now() - currentTest.startTime) / 60000;
    const wordsTyped = correctChars / 5; // Standard: 5 characters = 1 word
    const wpm = elapsedMinutes > 0 ? Math.round(wordsTyped / elapsedMinutes) : 0;

    // Calculate accuracy
    const totalTyped = typedText.length;
    const accuracy = totalTyped > 0 ? Math.round((correctChars / totalTyped) * 100) : 100;

    // Update display
    document.getElementById('wpm-display').textContent = wpm;
    document.getElementById('accuracy-display').textContent = accuracy + '%';
    document.getElementById('errors-display').textContent = incorrectChars;
}

function quitTest() {
    if (confirm('Are you sure you want to quit the test?')) {
        clearInterval(currentTest.timerInterval);
        backToModeSelection();
    }
}

function endTest() {
    clearInterval(currentTest.timerInterval);

    // Calculate final statistics
    calculateFinalStats();

    // Show results
    showResults();
}

function calculateFinalStats() {
    const typedText = currentTest.typedText;
    const originalText = currentTest.text;

    // Character-level stats
    let correctChars = 0;
    let incorrectChars = 0;

    for (let i = 0; i < typedText.length && i < originalText.length; i++) {
        if (typedText[i] === originalText[i]) {
            correctChars++;
        } else {
            incorrectChars++;
        }
    }

    currentTest.correctChars = correctChars;
    currentTest.incorrectChars = incorrectChars;
    currentTest.wrongKeys = incorrectChars;

    // Word-level stats
    const typedWords = typedText.trim().split(/\s+/);
    const originalWords = originalText.trim().split(/\s+/);

    let wrongWords = 0;
    const minLength = Math.min(typedWords.length, originalWords.length);

    for (let i = 0; i < minLength; i++) {
        if (typedWords[i] !== originalWords[i]) {
            wrongWords++;
        }
    }

    currentTest.wrongWords = wrongWords;

    // Calculate WPM (using actual duration)
    const actualDuration = currentTest.duration; // Full duration in seconds
    const elapsedMinutes = actualDuration / 60;
    const wordsTyped = correctChars / 5; // Standard: 5 characters = 1 word
    currentTest.wpm = Math.round(wordsTyped / elapsedMinutes);

    // Calculate accuracy
    const totalTyped = typedText.length;
    currentTest.accuracy = totalTyped > 0 ? Math.round((correctChars / totalTyped) * 100) : 100;

    // Total words typed
    currentTest.totalWords = typedWords.length;
}

function showResults() {
    // Populate results
    document.getElementById('result-wpm').textContent = currentTest.wpm || 0;
    document.getElementById('result-accuracy').textContent = currentTest.accuracy + '%';
    document.getElementById('result-total-words').textContent = currentTest.totalWords || 0;
    document.getElementById('result-wrong-words').textContent = currentTest.wrongWords;
    document.getElementById('result-wrong-keys').textContent = currentTest.wrongKeys;
    document.getElementById('result-backspaces').textContent = currentTest.backspaceCount;

    showScreen('results');
}

function retryTest() {
    // Keep the same mode and duration, restart test
    const mode = currentTest.mode;
    const duration = currentTest.duration / 60; // Convert back to minutes
    const customText = currentTest.customText;

    // Reset stats but keep mode and text
    currentTest = {
        mode: mode,
        duration: null,
        startTime: null,
        endTime: null,
        timerInterval: null,
        text: '',
        customText: customText,
        totalChars: 0,
        correctChars: 0,
        incorrectChars: 0,
        wrongWords: 0,
        wrongKeys: 0,
        backspaceCount: 0,
        currentPosition: 0,
        typedText: '',
        errors: []
    };

    startTest(duration);
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    // Show mode selection screen
    showScreen('mode-selection');
});
