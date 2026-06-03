import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DragControls } from 'three/addons/controls/DragControls.js';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

// --- TEXTURE GENERATORS ---
function createNoiseTexture(color1, color2, size = 512, scale = 1) {
    const canvas = document.createElement('canvas');
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext('2d');
    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            ctx.fillStyle = Math.random() > 0.5 ? color1 : color2;
            ctx.fillRect(i, j, 1, 1);
        }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(scale, scale);
    return tex;
}

function createEnhancedWoodTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024; canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#4e342e'; 
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.9; 
    for (let i = 0; i < 600; i++) { 
        ctx.beginPath();
        const x = Math.random() * canvas.width;
        ctx.strokeStyle = Math.random() > 0.4 ? '#2d1b18' : '#6d4c41'; 
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(x + (Math.random() - 0.5) * 150, canvas.height * 0.33, x + (Math.random() - 0.5) * 150, canvas.height * 0.66, x + (Math.random() - 0.5) * 100, canvas.height);
        ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 4); 
    return tex;
}

function createCentralCeilingTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f8f4e3'; 
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#eae0d5';
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.6;
    for (let i = 0; i < 150; i++) {
        ctx.beginPath();
        const x = Math.random() * 512;
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(x + 20, 170, x - 20, 340, x, 512);
        ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
}

function createLinenBumpMap(size = 512, scale = 1) {
    const canvas = document.createElement('canvas');
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#7f7f7f'; 
    ctx.fillRect(0, 0, size, size);
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < size; i += 2) {
        ctx.beginPath();
        const startX = i + (Math.random() - 0.5) * 1.5;
        ctx.moveTo(startX, 0);
        const colorVar = Math.random() > 0.5 ? '#bfbfbf' : '#3f3f3f';
        ctx.strokeStyle = colorVar;
        ctx.bezierCurveTo(startX + (Math.random()-0.5)*5, size * 0.33, startX + (Math.random()-0.5)*5, size * 0.66, startX + (Math.random()-0.5)*2, size);
        ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(scale, scale);
    return tex;
}

// --- SETUP ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a0a);
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.01, 1000);
camera.position.set(0, 6, 12);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace; 
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.minDistance = 3;
controls.maxDistance = 25;

RectAreaLightUniformsLib.init(); 

// --- LIGHTING ---
const ambientLight = new THREE.AmbientLight(0x404040, 1.2); 
scene.add(ambientLight);

const wallLight = new THREE.PointLight(0xffaa00, 60);
wallLight.position.set(0, 4, 0);
scene.add(wallLight);

const ceilingLights = [];
const lightPositions = [[-2.5, 6.05, -2.5], [2.5, 6.05, -2.5], [-2.5, 6.05, 2.5], [2.5, 6.05, 2.5]];
const lightGeom = new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16);
const lightMeshMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 2.0 });
const lightBezelMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.1 });

lightPositions.forEach(pos => {
    const bezelMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.15, 16), lightBezelMat);
    bezelMesh.position.set(pos[0], pos[1]-0.05, pos[2]);
    scene.add(bezelMesh);
    const mesh = new THREE.Mesh(lightGeom, lightMeshMat);
    mesh.position.set(...pos);
    scene.add(mesh);
    const pLight = new THREE.PointLight(0xffffff, 40);
    pLight.position.set(...pos);
    scene.add(pLight);
    ceilingLights.push({ mesh, light: pLight });
});

const windowLight = new THREE.RectAreaLight(0xffffff, 5, 4, 3);
windowLight.position.set(7.4, 3, 0);
windowLight.lookAt(0, 3, 0);
windowLight.visible = false; 
scene.add(windowLight);

const coveLightMeshMat = new THREE.MeshStandardMaterial({ color: 0xffffe0, emissive: 0xffffe0, emissiveIntensity: 3.0 });
const linearCoveMesh = new THREE.Mesh(new THREE.BoxGeometry(8.95, 0.05, 8.95), coveLightMeshMat);
linearCoveMesh.position.set(0, 6.0, 0);
scene.add(linearCoveMesh);

const linearCoveLights = [
    {pos:[4.5, 6.0, -4.5], pL: new THREE.PointLight(0xffffe0, 30)},
    {pos:[-4.5, 6.0, -4.5], pL: new THREE.PointLight(0xffffe0, 30)},
    {pos:[4.5, 6.0, 4.5], pL: new THREE.PointLight(0xffffe0, 30)},
    {pos:[-4.5, 6.0, 4.5], pL: new THREE.PointLight(0xffffe0, 30)},
];
linearCoveLights.forEach(lc => {
    lc.pL.position.set(...lc.pos);
    scene.add(lc.pL);
});

// --- MATERIALS ---
const wallBaseColorTex = createNoiseTexture('#f5f5dc', '#e5e5cc', 512, 1); 
const wallLinenBumpMap = createLinenBumpMap(1024, 8); 
const wallMat = new THREE.MeshStandardMaterial({ 
    map: wallBaseColorTex,
    bumpMap: wallLinenBumpMap,
    bumpScale: 0.05,
    roughness: 0.95,
});
const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.1 }); 

// --- ROOM CONSTRUCTION (Fixed Z-Fighting Floor) ---
const groundMirror = new Reflector(new THREE.PlaneGeometry(14.9, 14.9), { clipBias: 0.1, color: 0x050200 });
groundMirror.rotation.x = -Math.PI / 2;
groundMirror.position.y = 0;
scene.add(groundMirror);

const woodOverlay = new THREE.Mesh(
    new THREE.PlaneGeometry(15, 15), 
    new THREE.MeshBasicMaterial({ 
        map: createEnhancedWoodTexture(), 
        transparent: true, 
        opacity: 0.8, 
        depthWrite: false 
    })
);
woodOverlay.rotation.x = -Math.PI / 2;
woodOverlay.position.y = 0.01; 
scene.add(woodOverlay);

const carpetTexture = createNoiseTexture('#440000', '#330000', 256, 10);
const carpet = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 11), 
    new THREE.MeshStandardMaterial({ map: carpetTexture, color: 0xaa4444, roughness: 1.0 })
);
carpet.rotation.x = -Math.PI / 2;
carpet.position.y = 0.02;
scene.add(carpet);

// Ceiling/Walls
const soffitShape = new THREE.Shape();
soffitShape.moveTo(-7.5, -7.5); soffitShape.lineTo(7.5, -7.5); soffitShape.lineTo(7.5, 7.5); soffitShape.lineTo(-7.5, 7.5); soffitShape.closePath();
const soffitHole = new THREE.Path();
soffitHole.moveTo(-4.5, -4.5); soffitHole.lineTo(4.5, -4.5); soffitHole.lineTo(4.5, 4.5); soffitHole.lineTo(-4.5, 4.5); soffitHole.closePath();
soffitShape.holes.push(soffitHole);
const soffitMatNew = wallMat.clone();
soffitMatNew.color.setHex(0xfdf5e6);
const ceilingSoffit = new THREE.Mesh(new THREE.ShapeGeometry(soffitShape), soffitMatNew);
ceilingSoffit.rotation.x = Math.PI / 2;
ceilingSoffit.position.y = 5.9;
scene.add(ceilingSoffit);

const linearCoveTrim = new THREE.Mesh(
    new THREE.BoxGeometry(9.05, 0.15, 9.05), 
    new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.2 })
);
linearCoveTrim.position.set(0, 6.0, 0);
scene.add(linearCoveTrim);

const centralCeilingPanel = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshStandardMaterial({ map: createCentralCeilingTexture(), roughness: 0.8 }));
centralCeilingPanel.rotation.x = Math.PI / 2;
centralCeilingPanel.position.y = 6.1;
scene.add(centralCeilingPanel);

const wallBack = new THREE.Mesh(new THREE.BoxGeometry(15, 6, 0.2), wallMat);
wallBack.position.set(0, 3, -7.5);
scene.add(wallBack);

const wallRightTop = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.3, 15), wallMat);
wallRightTop.position.set(7.5, 5.35, 0); 
scene.add(wallRightTop);
const wallRightBottom = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.3, 15), wallMat);
wallRightBottom.position.set(7.5, 0.65, 0); 
scene.add(wallRightBottom);
const wallRightSideFront = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.4, 4.3), wallMat); 
wallRightSideFront.position.set(7.5, 3, 5.35); 
scene.add(wallRightSideFront);
const wallRightSideBack = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.4, 4.3), wallMat);
wallRightSideBack.position.set(7.5, 3, -5.35); 
scene.add(wallRightSideBack);
const wallFrontLeft = new THREE.Mesh(new THREE.BoxGeometry(6, 6, 0.2), wallMat);
wallFrontLeft.position.set(-4.5, 3, 7.6);
scene.add(wallFrontLeft);
const wallFrontRight = new THREE.Mesh(new THREE.BoxGeometry(6, 6, 0.2), wallMat);
wallFrontRight.position.set(4.5, 3, 7.6);
scene.add(wallFrontRight);
const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 6, 15), wallMat);
wallLeft.position.set(-7.5, 3, 0);
scene.add(wallLeft);

// --- WINDOW & CURTAINS (Fixed Rod Length) ---
const backdropGeo = new THREE.PlaneGeometry(15, 12); // Changed from 20 to 15
const backdropCanvas = document.createElement('canvas');
backdropCanvas.width = 512; backdropCanvas.height = 512;
const bCtx = backdropCanvas.getContext('2d');
let grad = bCtx.createLinearGradient(0, 0, 0, 512);
grad.addColorStop(0, '#0a1128'); grad.addColorStop(1, '#1c2541'); 
bCtx.fillStyle = grad; bCtx.fillRect(0, 0, 512, 512);
const backdropTex = new THREE.CanvasTexture(backdropCanvas);
const backdrop = new THREE.Mesh(backdropGeo, new THREE.MeshBasicMaterial({ map: backdropTex }));
backdrop.position.set(12, 3.5, 0); 
backdrop.rotation.y = -Math.PI / 2;
scene.add(backdrop);

const windowGlass = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.4), new THREE.MeshStandardMaterial({ color: 0x88ccff, transparent: true, opacity: 0.15, roughness: 0.1 }));
windowGlass.position.set(7.4, 3, 0);
windowGlass.rotation.y = -Math.PI / 2;
scene.add(windowGlass);

const rodGroup = new THREE.Group();
const rodPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.5, 16), goldMat); // Changed 15 to 6.5
rodPole.rotation.x = Math.PI / 2;
rodGroup.add(rodPole);
const finialL = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), goldMat);
const finialR = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), goldMat);
finialL.position.y = -3.25; finialR.position.y = 3.25; // Adjusted to 6.5 length
rodGroup.add(finialL, finialR);
rodGroup.position.set(7.3, 4.8, 0);
scene.add(rodGroup);

const curtainMat = new THREE.MeshStandardMaterial({ color: 0x440000, side: THREE.DoubleSide, roughness: 0.7 });
const curtainL = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 5), curtainMat);
const curtainR = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 5), curtainMat);
curtainL.position.set(7.3, 3, -2.25);
curtainR.position.set(7.3, 3, 2.25);
curtainL.rotation.y = -Math.PI / 2;
curtainR.rotation.y = -Math.PI / 2;
scene.add(curtainL, curtainR);

let curtainsOpen = false;
let targetLeftZ = -2.25;  
let targetRightZ = 2.25;  

function toggleCurtains() {
    curtainsOpen = !curtainsOpen;
    targetLeftZ = curtainsOpen ? -5.5 : -2.25;
    targetRightZ = curtainsOpen ? 5.5 : 2.25;
    windowLight.visible = curtainsOpen;

    if (curtainsOpen) {
        ambientLight.intensity = 0.5; 
    } else {
        const ceilingOn = ceilingLights[0].light.visible;
        ambientLight.intensity = ceilingOn ? 1.2 : 0.05;
    }
}

// --- SCREEN ---
const screenGroup = new THREE.Group();
const bezel = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.4, 0.1), new THREE.MeshStandardMaterial({ color: 0x000000 }));
const screenDisplay = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 3.2), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x000000 }));
screenDisplay.position.z = 0.06;
const statusBar = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 0.1), new THREE.MeshStandardMaterial({ color: 0x00ff00, emissive: 0x00ff00 }));
statusBar.position.set(0, -1.5, 0.07);
screenGroup.add(bezel, screenDisplay, statusBar);
screenGroup.position.set(0, 3, -7.3);
scene.add(screenGroup);

// --- TABLE SYSTEM (With Legs) ---
const tableTopGeo = new THREE.BoxGeometry(4, 0.1, 8);
const tableTopMat = new THREE.MeshStandardMaterial({ color: 0x2d1b18, roughness: 0.2, metalness: 0.1 });
const table = new THREE.Mesh(tableTopGeo, tableTopMat);
table.position.y = 1.05;
scene.add(table);

const legGeo = new THREE.CylinderGeometry(0.1, 0.1, 1.05, 16);
const legMat = new THREE.MeshStandardMaterial({ color: 0x1a100e, metalness: 0.5, roughness: 0.3 });
const legPositions = [{x:-1.7, z:-3.7}, {x:1.7, z:-3.7}, {x:-1.7, z:3.7}, {x:1.7, z:3.7}];
legPositions.forEach(pos => {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(pos.x, 0.525, pos.z);
    scene.add(leg);
});

const runner = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 8.1), new THREE.MeshStandardMaterial({ color: 0xaa0000, roughness: 0.9 }));
runner.rotation.x = -Math.PI / 2;
runner.position.y = 1.11;
scene.add(runner);

// --- DECORATIONS ---
function createPlant(x, z) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.2, 0.5), new THREE.MeshStandardMaterial({ color: 0x333333 }));
    const leaves = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 8), new THREE.MeshStandardMaterial({ color: 0x1a4d1a }));
    leaves.position.y = 0.4;
    const plant = new THREE.Group();
    plant.add(pot, leaves);
    plant.position.set(x, 0.25, z);
    scene.add(plant);
}
createPlant(-6, -6); createPlant(6, -6); createPlant(-6, 6); createPlant(6, 6);

function createPortrait(name, x, y, z, rotY) {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#333'; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'white'; ctx.font = 'Bold 40px Arial'; ctx.textAlign = 'center';
    ctx.fillText(name, 128, 140);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, 0.1), goldMat);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.3), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(canvas) }));
    art.position.z = 0.06;
    const group = new THREE.Group();
    group.add(frame, art);
    group.position.set(x, y, z);
    group.rotation.y = rotY;
    scene.add(group);
}
createPortrait('Einstein', -7.3, 3, -2, Math.PI/2);
createPortrait('Newton', -7.3, 3, 2, Math.PI/2);

// --- INTERACTIVE PROPS ---
const draggableObjects = [];
const propInitialPositions = [];
function createChair(x, z, rotationY) {
    const group = new THREE.Group();
    const chairMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.8), chairMat);
    seat.position.y = 0.6;
    group.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1, 0.1), chairMat);
    back.position.set(0, 1.1, -0.35);
    group.add(back);
    const legGeo = new THREE.BoxGeometry(0.1, 0.6, 0.1);
    [[0.3, 0.3], [0.3, -0.3], [-0.3, 0.3], [-0.3, -0.3]].forEach(pos => {
        const leg = new THREE.Mesh(legGeo, chairMat);
        leg.position.set(pos[0], 0.3, pos[1]);
        group.add(leg);
    });
    group.position.set(x, 0, z);
    group.rotation.y = rotationY;
    scene.add(group);
}
function createProps(x, z) {
    const bodyGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.2);
    const handleGeo = new THREE.TorusGeometry(0.04, 0.01, 8, 16);
    handleGeo.translate(0.1, 0, 0);
    handleGeo.rotateY(Math.PI/2);
    const mergedGeo = BufferGeometryUtils.mergeGeometries([bodyGeo, handleGeo]);
    const mug = new THREE.Mesh(mergedGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }));
    mug.position.set(x + 0.3, 1.2, z);
    scene.add(mug);
    draggableObjects.push(mug);
    propInitialPositions.push({ obj: mug, pos: mug.position.clone() });
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'blue'; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'white'; ctx.font = 'Bold 40px Arial'; ctx.textAlign = 'center';
    ctx.fillText('NOTE', 128, 140);
    const note = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.4), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(canvas), roughness: 0.8 }));
    note.position.set(x - 0.3, 1.12, z);
    scene.add(note);
    draggableObjects.push(note);
    propInitialPositions.push({ obj: note, pos: note.position.clone() });
}
createChair(0, -4.5, 0); createProps(0, -3.5);
for (let i = 0; i < 4; i++) {
    const zPos = -3 + (i * 1.5);
    createChair(-2.5, zPos, Math.PI / 2); createProps(-1.5, zPos);
    createChair(2.5, zPos, -Math.PI / 2); createProps(1.5, zPos);
}

const dragControls = new DragControls(draggableObjects, camera, renderer.domElement);
dragControls.addEventListener('dragstart', () => controls.enabled = false);
dragControls.addEventListener('dragend', () => controls.enabled = true);

// --- UI EVENT LISTENERS ---
document.getElementById('wallToggle').addEventListener('click', () => { wallLight.visible = !wallLight.visible; });

document.getElementById('ceilingToggle').addEventListener('click', () => {
    const isNowVisible = !ceilingLights[0].light.visible;
    ceilingLights.forEach(item => {
        item.light.visible = isNowVisible;
        item.mesh.material.emissiveIntensity = isNowVisible ? 3 : 0;
    });
    ambientLight.intensity = isNowVisible ? 1.2 : 0.05; 
    linearCoveMesh.material.emissiveIntensity = isNowVisible ? 3.0 : 0;
    linearCoveLights.forEach(lc => { lc.pL.visible = isNowVisible; });
});

document.getElementById('curtainToggle').addEventListener('click', toggleCurtains);

document.getElementById('screenToggle').addEventListener('click', () => {
    const isOn = screenDisplay.material.emissive.getHex() === 0x000000;
    screenDisplay.material.emissive.setHex(isOn ? 0x4444ff : 0x000000);
    screenDisplay.material.color.setHex(isOn ? 0x8888ff : 0x000000);
});

document.getElementById('resetView').addEventListener('click', () => {
    camera.position.set(0, 6, 12);
    controls.target.set(0, 0, 0);
    controls.update();
    propInitialPositions.forEach(item => item.obj.position.copy(item.pos));
});

function animate() {
    requestAnimationFrame(animate);
    curtainL.position.z = THREE.MathUtils.lerp(curtainL.position.z, targetLeftZ, 0.08);
    curtainR.position.z = THREE.MathUtils.lerp(curtainR.position.z, targetRightZ, 0.08);
    draggableObjects.forEach(obj => {
        obj.position.y = (obj.geometry.type === 'BufferGeometry' && obj.position.y > 1.15) ? 1.2 : 1.12;
        obj.position.x = THREE.MathUtils.clamp(obj.position.x, -2, 2);
        obj.position.z = THREE.MathUtils.clamp(obj.position.z, -4.5, 4.5);
    });
    controls.update();
    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
animate();