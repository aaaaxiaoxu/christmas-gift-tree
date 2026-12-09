import * as THREE from 'three';
import { CONFIG } from './config.js';
import { mainGroup } from './scene.js';
import { Particle, particleSystem } from './particle.js';
import { createPlaceholderTexture } from './utils.js';

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const photoMeshGroup = new THREE.Group();
const textureLoader = new THREE.TextureLoader();
const FRAME_GEO = new THREE.BoxGeometry(1.4, 1.4, 0.05);
const FRAME_MAT = new THREE.MeshStandardMaterial({
    color: CONFIG.colors.champagneGold,
    metalness: 1,
    roughness: 0.1,
});

export function initPhotos() {
    mainGroup.add(photoMeshGroup);
}

export async function loadInitialPhotos(renderOnTree = true) {
    let entries = [];
    try {
        const response = await fetch(CONFIG.preload.manifest, { cache: 'no-cache' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const manifest = await response.json();
        if (!Array.isArray(manifest)) throw new Error('Photo manifest must be an array');
        entries = manifest.map((item) => typeof item === 'string' ? { file: item } : item)
            .filter((item) => item && typeof item.file === 'string' && item.file && !/[\\/]/.test(item.file))
            .slice(0, CONFIG.photos.maxCount);
    } catch (error) {
        console.warn('[tree] 无法读取照片清单:', error);
    }

    const loaded = await Promise.all(entries.map(async (entry) => {
        const src = `./images/${encodeURIComponent(entry.file)}`;
        const texture = await loadTexture(src);
        return texture ? { src, caption: typeof entry.caption === 'string' ? entry.caption : '', texture } : null;
    }));

    const photos = loaded.filter(Boolean);
    if (renderOnTree) {
        for (const photo of photos) addPhotoToScene(photo.texture);
        if (!photos.length) {
            for (let i = 0; i < CONFIG.photos.placeholderCount; i++) {
                addPhotoToScene(createPlaceholderTexture(i));
            }
        }
        updatePhotoLayout();
    } else {
        for (const photo of photos) photo.texture.dispose();
    }
    return photos.map(({ src, caption }) => ({ src, caption }));
}

function loadTexture(url) {
    return new Promise((resolve) => {
        textureLoader.load(url, (texture) => {
            texture.colorSpace = THREE.SRGBColorSpace;
            resolve(texture);
        }, undefined, () => {
            console.warn(`[tree] 照片加载失败: ${url}`);
            resolve(null);
        });
    });
}

function addPhotoToScene(texture) {
    let width = 1.2;
    let height = 1.2;
    if (texture.image) {
        const aspect = texture.image.width / texture.image.height;
        if (aspect > 1) height = width / aspect;
        else width = height * aspect;
    }
    const frame = new THREE.Mesh(FRAME_GEO, FRAME_MAT);
    frame.scale.set(width / 1.2, height / 1.2, 1);
    const photo = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide }),
    );
    photo.position.z = 0.04;
    const group = new THREE.Group();
    group.add(frame, photo);
    group.scale.setScalar(0.8);
    photoMeshGroup.add(group);
    particleSystem.push(new Particle(group, 'PHOTO'));
}

function updatePhotoLayout() {
    const photos = particleSystem.filter((particle) => particle.type === 'PHOTO');
    const fullHeight = CONFIG.particles.treeHeight;
    const height = fullHeight * 0.9;
    const step = height / photos.length;
    photos.forEach((particle, index) => {
        const y = -height / 2 + step * index + step / 2;
        const normalizedHeight = (y + fullHeight / 2) / fullHeight;
        const radius = Math.max(CONFIG.particles.treeRadius * (1 - normalizedHeight), 1) + 3;
        const angle = normalizedHeight * Math.PI * 2 * CONFIG.photos.loops + index * GOLDEN_ANGLE;
        particle.posTree.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    });
}
