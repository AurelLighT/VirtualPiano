const keys = document.querySelectorAll('.key');
const volumeSlider = document.getElementById('volume');

// Map note to frequency (Hz)
const frequencies = {
    'C': 261.63, 'Cs': 277.18, 'D': 293.66, 'Ds': 311.13, 'E': 329.63,
    'F': 349.23, 'Fs': 369.99, 'G': 392.00, 'Gs': 415.30, 'A': 440.00,
    'As': 466.16, 'B': 493.88, 'C2': 523.25, 'Cs2': 554.37, 'D2': 587.33
};

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const activeOscillators = {};

function playNote(note) {
    if (activeOscillators[note]) return; // Avoid re-triggering if held

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = 'triangle'; // Piano-like mellow sound
    oscillator.frequency.setValueAtTime(frequencies[note], audioCtx.currentTime);

    gainNode.gain.setValueAtTime(volumeSlider.value, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.5);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 1.5);
    
    activeOscillators[note] = { oscillator, gainNode };
}

function stopNote(note) {
    if (activeOscillators[note]) {
        activeOscillators[note].gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.1);
        delete activeOscillators[note];
    }
}

// Mouse Listeners
keys.forEach(key => {
    key.addEventListener('mousedown', () => {
        const note = key.dataset.note;
        playNote(note);
        key.classList.add('active');
    });
    key.addEventListener('mouseup', () => {
        stopNote(key.dataset.note);
        key.classList.remove('active');
    });
    key.addEventListener('mouseleave', () => {
        stopNote(key.dataset.note);
        key.classList.remove('active');
    });
});

// Keyboard Listeners
const keyMap = {};
keys.forEach(key => {
    keyMap[key.dataset.key.toLowerCase()] = key;
});

window.addEventListener('keydown', (e) => {
    const keyEl = keyMap[e.key.toLowerCase()];
    if (keyEl && !e.repeat) {
        playNote(keyEl.dataset.note);
        keyEl.classList.add('active');
    }
});

window.addEventListener('keyup', (e) => {
    const keyEl = keyMap[e.key.toLowerCase()];
    if (keyEl) {
        stopNote(keyEl.dataset.note);
        keyEl.classList.remove('active');
    }
});

// Resume AudioContext for browser safety
window.addEventListener('click', () => {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}, { once: true });
