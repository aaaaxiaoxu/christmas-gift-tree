import { STATE } from './config.js';

let photos = [];
let photoIndex = 0;
let audioContext;
let masterGain;
let musicTimer;
let musicPlaying = false;
let musicStarting = false;
let nextNoteTime = 0;
let noteIndex = 0;

const melody = [392, 494, 587, 494, 440, 523, 659, 523, 392, 494, 587, 784, 659, 587, 494, 440];

export function initUI() {
    document.getElementById('open-gift').addEventListener('click', () => {
        document.body.classList.add('gift-open');
        document.getElementById('welcome').hidden = true;
        document.getElementById('scene-header').hidden = false;
        document.getElementById('scene-title').hidden = false;
        document.getElementById('scene-modes').hidden = false;
        document.getElementById('scene-actions').hidden = false;
        startMusic();
    });

    document.getElementById('music-button').addEventListener('click', () => {
        if (musicPlaying) stopMusic();
        else startMusic();
    });

    document.getElementById('mode-tree').addEventListener('click', () => setMode('TREE'));
    document.getElementById('mode-scatter').addEventListener('click', () => setMode('SCATTER'));
    window.addEventListener('keydown', (event) => {
        if (!document.body.classList.contains('gift-open') || document.querySelector('dialog[open]') ||
            event.metaKey || event.ctrlKey || event.altKey) return;
        if (event.key.toLowerCase() === 't') document.getElementById('mode-tree').click();
        if (event.key.toLowerCase() === 's') document.getElementById('mode-scatter').click();
    });

    const memories = document.getElementById('memories-dialog');
    const letter = document.getElementById('letter-dialog');
    document.getElementById('memories-open').addEventListener('click', () => {
        updateMemory();
        memories.showModal();
    });
    document.getElementById('letter-open').addEventListener('click', () => letter.showModal());
    for (const dialog of [memories, letter]) {
        dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', (event) => {
            if (event.target === dialog) dialog.close();
        });
    }
    document.getElementById('memory-previous').addEventListener('click', () => showMemory(-1));
    document.getElementById('memory-next').addEventListener('click', () => showMemory(1));
}

export function setReady(sceneReady = true) {
    document.getElementById('open-gift').disabled = false;
    document.querySelectorAll('.mode-button').forEach((button) => { button.disabled = !sceneReady; });
    const note = document.getElementById('loading-note');
    note.textContent = sceneReady ? '' : '圣诞树暂时没有亮起，也可以先拆开礼物。';
}

function setMode(mode) {
    STATE.mode = mode;
    STATE.focusTarget = null;
    document.getElementById('mode-tree').setAttribute('aria-pressed', String(mode === 'TREE'));
    document.getElementById('mode-scatter').setAttribute('aria-pressed', String(mode === 'SCATTER'));
}

export function setMemories(loadedPhotos) {
    photos = loadedPhotos;
    photoIndex = 0;
    updateMemory();
}

function showMemory(offset) {
    if (!photos.length) return;
    photoIndex = (photoIndex + offset + photos.length) % photos.length;
    updateMemory();
}

function updateMemory() {
    const image = document.getElementById('memory-image');
    const empty = document.getElementById('memory-empty');
    const previous = document.getElementById('memory-previous');
    const next = document.getElementById('memory-next');
    const caption = document.getElementById('memory-caption');
    image.hidden = !photos.length;
    empty.hidden = !!photos.length;
    previous.disabled = next.disabled = photos.length < 2;
    if (!photos.length) {
        image.removeAttribute('src');
        caption.textContent = '留给我们的时光';
        return;
    }
    const photo = photos[photoIndex];
    image.src = photo.src;
    image.alt = photo.caption || `我们的回忆，第 ${photoIndex + 1} 张`;
    caption.textContent = photo.caption || `${photoIndex + 1} / ${photos.length}`;
}

async function startMusic() {
    if (musicPlaying || musicStarting) return;
    musicStarting = true;
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) throw new Error('Web Audio unavailable');
        if (!audioContext) {
            audioContext = new AudioContextClass();
            masterGain = audioContext.createGain();
            masterGain.gain.value = 0.055;
            masterGain.connect(audioContext.destination);
        }
        await audioContext.resume();
        musicPlaying = true;
        nextNoteTime = audioContext.currentTime + 0.05;
        scheduleMusic();
        musicTimer = window.setInterval(scheduleMusic, 250);
        updateMusicButton();
    } catch (error) {
        console.info('[tree] 音乐暂不可用:', error);
        musicPlaying = false;
        updateMusicButton();
    } finally {
        musicStarting = false;
    }
}

function scheduleMusic() {
    while (nextNoteTime < audioContext.currentTime + 0.8) {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = melody[noteIndex % melody.length];
        gain.gain.setValueAtTime(0.0001, nextNoteTime);
        gain.gain.exponentialRampToValueAtTime(0.8, nextNoteTime + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, nextNoteTime + 1.8);
        oscillator.connect(gain);
        gain.connect(masterGain);
        oscillator.start(nextNoteTime);
        oscillator.stop(nextNoteTime + 1.9);
        nextNoteTime += 0.82;
        noteIndex++;
    }
}

function stopMusic() {
    window.clearInterval(musicTimer);
    musicPlaying = false;
    audioContext?.suspend();
    updateMusicButton();
}

function updateMusicButton() {
    const button = document.getElementById('music-button');
    const label = musicPlaying ? '暂停音乐' : '播放音乐';
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', String(musicPlaying));
    button.title = label;
    document.getElementById('music-icon').src = `./vendor/lucide/icons/${musicPlaying ? 'volume-2' : 'volume-x'}.svg`;
}
