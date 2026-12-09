import { STATE, applyQuality } from './config.js';
import { initScene, composer, controls, mainGroup, clock } from './scene.js';
import { createTree, createDust, updateStar } from './tree.js';
import { createSnow, updateSnow } from './snow.js';
import { initPhotos, loadInitialPhotos } from './photos.js';
import { updateParticles } from './particle.js';
import { initUI, setMemories, setReady } from './ui.js?v=modes-1';

const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');

function boot() {
    initUI();
    try {
        applyQuality();
        initScene();
        createTree();
        createDust();
        createSnow();
        initPhotos();
        animate();
        setReady();
        loadInitialPhotos().then(setMemories);
    } catch (error) {
        console.error('[tree] 3D 场景启动失败:', error);
        setReady(false);
        loadInitialPhotos(false).then(setMemories);
    }
}

function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.1);
    updateRotation(dt);
    mainGroup.updateMatrixWorld(true);
    updateParticles(dt, STATE.mode, STATE.focusTarget);
    updateSnow(dt);
    updateStar();
    controls.update();
    composer.render();
}

function updateRotation(dt) {
    const intro = !document.body.classList.contains('gift-open');
    const narrow = window.innerWidth <= 680;
    const targetX = intro && !narrow ? 6 : 0;
    const targetY = intro && narrow ? -2 : 0;
    const targetScale = intro ? (narrow ? 0.72 : 0.9) : 1;
    const interpolation = 1 - Math.exp(-2 * dt);
    mainGroup.position.x += (targetX - mainGroup.position.x) * interpolation;
    mainGroup.position.y += (targetY - mainGroup.position.y) * interpolation;
    mainGroup.scale.setScalar(mainGroup.scale.x + (targetScale - mainGroup.scale.x) * interpolation);
    if (!STATE.userControllingCamera && !reducedMotion?.matches) {
        STATE.rotation.y += 0.14 * dt;
    }
    mainGroup.rotation.y = STATE.rotation.y;
}

boot();
