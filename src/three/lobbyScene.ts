import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface LobbySceneController {
  setHeroTheme: (heroHex: string, weaponHex?: string | null) => void;
  setPointerTilt: (nx: number, ny: number) => void;
  addOrbitImpulse: (deltaRadians: number) => void;
  triggerShowcasePose: () => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

export interface LobbySceneOptions {
  container: HTMLElement;
  initialHeroColor: string;
  initialWeaponColor?: string | null;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

const _tmpVec = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function createStoneMasonryTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 512;
  colorCanvas.height = 512;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    cCtx.fillStyle = '#181a22';
    cCtx.fillRect(0, 0, 512, 512);
    bCtx.fillStyle = '#303030';
    bCtx.fillRect(0, 0, 512, 512);

    const rows = 8;
    const rowH = 512 / rows;

    for (let r = 0; r < rows; r++) {
      const cols = 4;
      const colW = 512 / cols;
      const offset = r % 2 === 0 ? 0 : colW * 0.5;
      for (let c = -1; c <= cols; c++) {
        const x = c * colW + offset + 3;
        const y = r * rowH + 3;
        const w = colW - 6;
        const h = rowH - 6;
        const v = 30 + Math.floor(Math.random() * 22);
        const warmShift = Math.floor(Math.random() * 6);
        cCtx.fillStyle = `rgb(${v + warmShift}, ${v + 2}, ${v + 9})`;
        cCtx.fillRect(x, y, w, h);

        const bv = 155 + Math.floor(Math.random() * 60);
        bCtx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
        bCtx.fillRect(x, y, w, h);

        // Micro stone speckles & weathering
        for (let s = 0; s < 45; s++) {
          const sx = x + Math.random() * w;
          const sy = y + Math.random() * h;
          const sr = 1 + Math.random() * 3;
          const delta = Math.random() > 0.5 ? 12 : -10;
          cCtx.fillStyle = `rgba(${Math.max(8, v + delta)}, ${Math.max(8, v + delta)}, ${Math.max(12, v + delta + 4)}, 0.45)`;
          cCtx.fillRect(sx, sy, sr, sr);
        }
      }
    }

    // Subtle damp courtyard sheen & cracks
    cCtx.strokeStyle = 'rgba(8, 10, 14, 0.55)';
    cCtx.lineWidth = 1.5;
    for (let i = 0; i < 18; i++) {
      let cx = Math.random() * 512;
      let cy = Math.random() * 512;
      cCtx.beginPath();
      cCtx.moveTo(cx, cy);
      for (let k = 0; k < 4; k++) {
        cx += (Math.random() - 0.5) * 48;
        cy += (Math.random() - 0.5) * 48;
        cCtx.lineTo(cx, cy);
      }
      cCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 4);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 4);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

function createForgedSteelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#888888';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 850; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const len = 10 + Math.random() * 52;
      const v = 95 + Math.floor(Math.random() * 85);
      ctx.strokeStyle = `rgba(${v}, ${v}, ${v}, 0.17)`;
      ctx.lineWidth = 0.7 + Math.random() * 1.1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo((x + len) % 256, y + (Math.random() - 0.5) * 1.5);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBannerTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#4f0c18');
    grad.addColorStop(0.5, '#6e1022');
    grad.addColorStop(1, '#2b060e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);

    // Silver woven border
    ctx.strokeStyle = '#c9d2e3';
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, 220, 476);

    // Central medieval diamond crest
    ctx.fillStyle = '#0d0b12';
    ctx.beginPath();
    ctx.moveTo(128, 120);
    ctx.lineTo(188, 220);
    ctx.lineTo(128, 340);
    ctx.lineTo(68, 220);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#d4dcea';
    ctx.stroke();

    // Inner crimson sword motif
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(123, 155, 10, 145);
    ctx.fillRect(96, 200, 64, 10);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createParticleGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(255, 210, 165, 0.85)');
    grad.addColorStop(0.62, 'rgba(255, 95, 45, 0.25)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMoonSkyBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);
    const halo = ctx.createRadialGradient(256, 256, 48, 256, 256, 250);
    halo.addColorStop(0, 'rgba(240, 246, 255, 0.96)');
    halo.addColorStop(0.22, 'rgba(205, 222, 255, 0.65)');
    halo.addColorStop(0.42, 'rgba(130, 155, 210, 0.22)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 512, 512);

    // Full moon disc with subtle craters
    ctx.fillStyle = '#eef4ff';
    ctx.beginPath();
    ctx.arc(256, 256, 62, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(165, 180, 210, 0.32)';
    ctx.beginPath();
    ctx.arc(238, 242, 16, 0, Math.PI * 2);
    ctx.arc(274, 268, 22, 0, Math.PI * 2);
    ctx.arc(248, 282, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function mountShadowKnightLobbyScene(
  options: LobbySceneOptions
): LobbySceneController {
  const {
    container,
    initialHeroColor,
    initialWeaponColor = null,
    onContextLost,
    onContextRestored,
  } = options;

  const isSoftwareGl = detectSoftwareWebGL();
  const initialW = Math.max(1, container.clientWidth || window.innerWidth || 960);
  const initialH = Math.max(1, container.clientHeight || window.innerHeight || 540);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070911);
  scene.fog = new THREE.FogExp2(0x090b15, 0.048);

  const camera = new THREE.PerspectiveCamera(40, initialW / initialH, 0.1, 80);
  camera.position.set(0, 1.85, 5.45);
  camera.lookAt(0, 1.4, 0);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(initialW, initialH, false);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';

  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Studio IBL for rich metallic plate & silver trim reflections
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.88;
  roomEnv.dispose();
  pmremGenerator.dispose();
  track(envTarget);

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);
  const stoneTex = createStoneMasonryTextures(maxAniso);
  track(stoneTex.map);
  track(stoneTex.bumpMap);

  const steelTex = track(createForgedSteelTexture(maxAniso));
  const bannerTex = track(createBannerTexture(maxAniso));
  const glowTex = track(createParticleGlowTexture());
  const moonTex = track(createMoonSkyBackdropTexture());

  // --- Shared PBR Materials ---
  const stoneFloorMat = track(
    new THREE.MeshStandardMaterial({
      map: stoneTex.map,
      bumpMap: stoneTex.bumpMap,
      bumpScale: 0.045,
      roughness: 0.68,
      metalness: 0.14,
    })
  );

  const castleWallMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x222634,
      map: stoneTex.map,
      bumpMap: stoneTex.bumpMap,
      bumpScale: 0.055,
      roughness: 0.84,
      metalness: 0.08,
    })
  );

  const darkIronMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x161820,
      metalness: 0.88,
      roughness: 0.34,
      bumpMap: steelTex,
      bumpScale: 0.015,
      clearcoat: 0.25,
      clearcoatRoughness: 0.32,
    })
  );

  const knightArmorMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x1a1e29,
      metalness: 0.92,
      roughness: 0.25,
      roughnessMap: steelTex,
      bumpMap: steelTex,
      bumpScale: 0.016,
      clearcoat: 0.42,
      clearcoatRoughness: 0.2,
      anisotropy: 0.72,
    })
  );

  const silverTrimMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xdfe6f5,
      metalness: 0.97,
      roughness: 0.14,
      roughnessMap: steelTex,
      clearcoat: 0.6,
      clearcoatRoughness: 0.12,
      anisotropy: 0.88,
    })
  );

  const leatherMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x241518,
      metalness: 0.06,
      roughness: 0.82,
    })
  );

  const cloakMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1a080d,
      metalness: 0.05,
      roughness: 0.88,
      side: THREE.DoubleSide,
    })
  );

  const bannerMat = track(
    new THREE.MeshStandardMaterial({
      map: bannerTex,
      roughness: 0.82,
      metalness: 0.06,
      side: THREE.DoubleSide,
    })
  );

  const heroAccentMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialHeroColor),
      emissive: new THREE.Color(initialHeroColor),
      emissiveIntensity: 2.8,
      roughness: 0.22,
      metalness: 0.2,
    })
  );

  const weaponRuneMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialWeaponColor || initialHeroColor),
      emissive: new THREE.Color(initialWeaponColor || initialHeroColor),
      emissiveIntensity: 3.1,
      roughness: 0.2,
      metalness: 0.25,
    })
  );

  const torchFlameMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xff8a2b,
      transparent: true,
      opacity: 0.92,
    })
  );

  // --- Cinematic Castle Lighting Rig ---
  const hemiLight = new THREE.HemisphereLight(0x7c93cc, 0x2b1512, 0.85);
  scene.add(hemiLight);

  // Cool Moonlight Key Light from upper-front-left
  const moonKeyLight = new THREE.DirectionalLight(0xd2e2ff, 2.5);
  moonKeyLight.position.set(-4.5, 7.2, 5.5);
  moonKeyLight.target.position.set(0, 1.3, 0);
  if (!isSoftwareGl) {
    moonKeyLight.castShadow = true;
    moonKeyLight.shadow.mapSize.set(1024, 1024);
    moonKeyLight.shadow.camera.near = 1;
    moonKeyLight.shadow.camera.far = 22;
    moonKeyLight.shadow.camera.left = -6;
    moonKeyLight.shadow.camera.right = 6;
    moonKeyLight.shadow.camera.top = 6;
    moonKeyLight.shadow.camera.bottom = -6;
    moonKeyLight.shadow.bias = -0.0004;
    moonKeyLight.shadow.normalBias = 0.02;
  }
  scene.add(moonKeyLight);
  scene.add(moonKeyLight.target);

  // Cool Silver Rim Light behind the knight from moonlit archway
  const moonRimLight = new THREE.SpotLight(0xbcd2ff, 18, 18, Math.PI * 0.34, 0.75, 1.3);
  moonRimLight.position.set(0, 5.2, -5.2);
  moonRimLight.target.position.set(0, 1.4, 0);
  scene.add(moonRimLight);
  scene.add(moonRimLight.target);

  // Warm Torchlight PointLights flanking the courtyard
  const leftTorchLight = new THREE.PointLight(0xff7728, 6.2, 9.5, 1.6);
  leftTorchLight.position.set(-2.35, 2.05, -0.9);
  scene.add(leftTorchLight);

  const rightTorchLight = new THREE.PointLight(0xff6b22, 6.2, 9.5, 1.6);
  rightTorchLight.position.set(2.35, 2.05, -0.9);
  scene.add(rightTorchLight);

  // Hero Aura Accent Light under the knight
  const heroAuraLight = new THREE.PointLight(
    new THREE.Color(initialHeroColor),
    2.4,
    5.5,
    1.7
  );
  heroAuraLight.position.set(0, 1.2, 1.0);
  scene.add(heroAuraLight);

  // --- Medieval Castle Courtyard Architecture ---
  // Courtyard Stone Floor
  const floorGeo = track(new THREE.PlaneGeometry(42, 36));
  const floor = new THREE.Mesh(floorGeo, stoneFloorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = !isSoftwareGl;
  scene.add(floor);

  // Moon backdrop through castle archway
  const moonGeo = track(new THREE.PlaneGeometry(7.2, 7.2));
  const moonMat = track(
    new THREE.MeshBasicMaterial({
      map: moonTex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      fog: false,
    })
  );
  const moonMesh = new THREE.Mesh(moonGeo, moonMat);
  moonMesh.position.set(-0.6, 5.4, -15.5);
  scene.add(moonMesh);

  // Central Sanctuary Stone Dais
  const daisLowerGeo = track(new THREE.CylinderGeometry(1.55, 1.75, 0.14, 12));
  const daisLower = new THREE.Mesh(daisLowerGeo, castleWallMat);
  daisLower.position.y = 0.07;
  daisLower.receiveShadow = !isSoftwareGl;
  scene.add(daisLower);

  const daisUpperGeo = track(new THREE.CylinderGeometry(1.22, 1.36, 0.12, 12));
  const daisUpper = new THREE.Mesh(daisUpperGeo, stoneFloorMat);
  daisUpper.position.y = 0.2;
  daisUpper.receiveShadow = !isSoftwareGl;
  scene.add(daisUpper);

  const daisRunesGeo = track(new THREE.TorusGeometry(1.14, 0.015, 8, 48));
  const daisRunes = new THREE.Mesh(daisRunesGeo, heroAccentMat);
  daisRunes.rotation.x = Math.PI / 2;
  daisRunes.position.y = 0.265;
  scene.add(daisRunes);

  const daisSilverTrimGeo = track(new THREE.TorusGeometry(1.24, 0.018, 8, 48));
  const daisSilverTrim = new THREE.Mesh(daisSilverTrimGeo, silverTrimMat);
  daisSilverTrim.rotation.x = Math.PI / 2;
  daisSilverTrim.position.y = 0.262;
  scene.add(daisSilverTrim);

  // Contact shadow disc under knight feet
  const contactGeo = track(new THREE.PlaneGeometry(2.1, 2.1));
  const contactMat = track(
    new THREE.MeshBasicMaterial({
      map: glowTex,
      color: 0x000000,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    })
  );
  const contactShadow = new THREE.Mesh(contactGeo, contactMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0, 0.264, 0);
  scene.add(contactShadow);

  // Rear Castle Gatehouse & Gothic Pointed Archway
  const castleGroup = new THREE.Group();
  castleGroup.position.set(0, 0, -4.8);
  scene.add(castleGroup);

  // Left & Right Stone Gatehouse Towers
  for (const side of [-1, 1] as const) {
    const pierGeo = track(new THREE.BoxGeometry(2.3, 6.2, 1.8));
    const pier = new THREE.Mesh(pierGeo, castleWallMat);
    pier.position.set(side * 2.55, 3.1, 0);
    pier.castShadow = !isSoftwareGl;
    pier.receiveShadow = !isSoftwareGl;
    castleGroup.add(pier);

    // Buttress rib
    const buttressGeo = track(new THREE.BoxGeometry(0.45, 5.6, 0.45));
    const buttress = new THREE.Mesh(buttressGeo, castleWallMat);
    buttress.position.set(side * 1.5, 2.8, 0.95);
    castleGroup.add(buttress);

    // Top Battlement Merlons
    for (let m = -1; m <= 1; m++) {
      const merlonGeo = track(new THREE.BoxGeometry(0.54, 0.62, 0.52));
      const merlon = new THREE.Mesh(merlonGeo, castleWallMat);
      merlon.position.set(side * 2.55 + m * 0.72, 6.45, 0.55);
      castleGroup.add(merlon);
    }

    // Curtain Wing Walls angled outward
    const wallGeo = track(new THREE.BoxGeometry(6.4, 4.4, 1.2));
    const wall = new THREE.Mesh(wallGeo, castleWallMat);
    wall.position.set(side * 6.4, 2.2, 1.5);
    wall.rotation.y = side * -0.32;
    wall.receiveShadow = !isSoftwareGl;
    castleGroup.add(wall);

    // Wall Crenellations
    for (let c = 0; c < 5; c++) {
      const crenGeo = track(new THREE.BoxGeometry(0.65, 0.58, 0.5));
      const cren = new THREE.Mesh(crenGeo, castleWallMat);
      const localX = side * (3.9 + c * 1.15);
      const localZ = 0.8 + c * 0.36;
      cren.position.set(localX, 4.68, localZ);
      cren.rotation.y = side * -0.32;
      castleGroup.add(cren);
    }

    // Hanging Royal Crimson Castle Banner
    const rodGeo = track(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 8));
    const rod = new THREE.Mesh(rodGeo, darkIronMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(side * 2.55, 4.75, 1.0);
    castleGroup.add(rod);
  }

  // Banner Meshes (animated in breeze)
  const bannerGeo = track(new THREE.PlaneGeometry(0.86, 2.35, 8, 14));
  const bannerBasePos = new Float32Array(bannerGeo.attributes.position.array.length);
  bannerBasePos.set(bannerGeo.attributes.position.array as Float32Array);

  const leftBanner = new THREE.Mesh(bannerGeo, bannerMat);
  leftBanner.position.set(-2.55, 3.55, 1.02);
  castleGroup.add(leftBanner);

  const rightBanner = new THREE.Mesh(bannerGeo, bannerMat);
  rightBanner.position.set(2.55, 3.55, 1.02);
  castleGroup.add(rightBanner);

  // Arch Lintel & Iron Portcullis Bars above the Gatehouse Opening
  const archTopGeo = track(new THREE.BoxGeometry(3.4, 1.85, 1.6));
  const archTop = new THREE.Mesh(archTopGeo, castleWallMat);
  archTop.position.set(0, 5.15, 0);
  castleGroup.add(archTop);

  for (let b = -3; b <= 3; b++) {
    const barGeo = track(new THREE.CylinderGeometry(0.036, 0.036, 1.45, 6));
    const bar = new THREE.Mesh(barGeo, darkIronMat);
    bar.position.set(b * 0.36, 3.75, 0.3);
    castleGroup.add(bar);
  }
  const crossBarGeo = track(new THREE.BoxGeometry(2.6, 0.09, 0.09));
  const crossBar = new THREE.Mesh(crossBarGeo, darkIronMat);
  crossBar.position.set(0, 3.35, 0.3);
  castleGroup.add(crossBar);

  // Distant Keep Watchtowers behind the courtyard wall
  const keepTowers = [
    { x: -5.4, z: -10.5, r: 1.35, h: 9.5 },
    { x: 5.8, z: -11.2, r: 1.5, h: 10.6 },
    { x: 1.4, z: -13.0, r: 1.2, h: 11.4 },
  ];
  for (const kt of keepTowers) {
    const cylGeo = track(new THREE.CylinderGeometry(kt.r, kt.r * 1.08, kt.h, 12));
    const cyl = new THREE.Mesh(cylGeo, castleWallMat);
    cyl.position.set(kt.x, kt.h * 0.5, kt.z);
    scene.add(cyl);

    const spireGeo = track(new THREE.ConeGeometry(kt.r * 1.18, 2.6, 12));
    const spire = new THREE.Mesh(spireGeo, darkIronMat);
    spire.position.set(kt.x, kt.h + 1.25, kt.z);
    scene.add(spire);
  }

  // Four Iron Fire Braziers on Stone Pedestals
  const flameMeshes: THREE.Mesh[] = [];
  const brazierCoords = [
    { x: -2.35, z: -0.9 },
    { x: 2.35, z: -0.9 },
    { x: -3.6, z: -2.8 },
    { x: 3.6, z: -2.8 },
  ];
  for (const bc of brazierCoords) {
    const standGroup = new THREE.Group();
    standGroup.position.set(bc.x, 0, bc.z);

    const pedGeo = track(new THREE.CylinderGeometry(0.24, 0.34, 1.35, 8));
    const ped = new THREE.Mesh(pedGeo, castleWallMat);
    ped.position.y = 0.675;
    ped.castShadow = !isSoftwareGl;
    standGroup.add(ped);

    const bowlGeo = track(new THREE.CylinderGeometry(0.42, 0.2, 0.28, 8));
    const bowl = new THREE.Mesh(bowlGeo, darkIronMat);
    bowl.position.y = 1.45;
    standGroup.add(bowl);

    const coalGeo = track(new THREE.SphereGeometry(0.26, 8, 6));
    const coal = new THREE.Mesh(coalGeo, torchFlameMat);
    coal.scale.set(1.1, 0.45, 1.1);
    coal.position.y = 1.58;
    standGroup.add(coal);

    const flameGeo = track(new THREE.ConeGeometry(0.22, 0.62, 6));
    const flame = new THREE.Mesh(flameGeo, torchFlameMat);
    flame.position.y = 1.88;
    standGroup.add(flame);
    flameMeshes.push(flame);

    scene.add(standGroup);
  }

  // --- Realistic 3D Shadow Knight Standing in the Center ---
  const knightStage = new THREE.Group();
  knightStage.position.set(0, 0.26, 0);
  scene.add(knightStage);

  const knightRig = new THREE.Group();
  knightStage.add(knightRig);

  const makeLobbyLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.22, 0, side === -1 ? 0.04 : -0.05);
    leg.rotation.y = side * -0.14;

    const bootGeo = track(new THREE.BoxGeometry(0.16, 0.11, 0.31));
    const boot = new THREE.Mesh(bootGeo, knightArmorMat);
    boot.position.set(0, 0.055, 0.05);
    boot.castShadow = !isSoftwareGl;
    leg.add(boot);

    const toeGeo = track(new THREE.ConeGeometry(0.075, 0.14, 4));
    const toe = new THREE.Mesh(toeGeo, silverTrimMat);
    toe.rotation.x = Math.PI / 2;
    toe.rotation.z = Math.PI / 4;
    toe.position.set(0, 0.05, 0.23);
    leg.add(toe);

    const shinGeo = track(new THREE.CylinderGeometry(0.105, 0.085, 0.52, 10));
    const shin = new THREE.Mesh(shinGeo, knightArmorMat);
    shin.position.set(0, 0.36, 0);
    shin.castShadow = !isSoftwareGl;
    leg.add(shin);

    const shinRidgeGeo = track(new THREE.BoxGeometry(0.03, 0.44, 0.04));
    const shinRidge = new THREE.Mesh(shinRidgeGeo, silverTrimMat);
    shinRidge.position.set(0, 0.36, 0.09);
    leg.add(shinRidge);

    const kneeGeo = track(new THREE.OctahedronGeometry(0.11, 1));
    const knee = new THREE.Mesh(kneeGeo, silverTrimMat);
    knee.scale.set(0.92, 1.15, 0.85);
    knee.position.set(0, 0.64, 0.05);
    leg.add(knee);

    const thighGeo = track(new THREE.CylinderGeometry(0.135, 0.105, 0.44, 10));
    const thigh = new THREE.Mesh(thighGeo, darkIronMat);
    thigh.position.set(0, 0.86, 0);
    thigh.castShadow = !isSoftwareGl;
    leg.add(thigh);

    return leg;
  };
  knightRig.add(makeLobbyLeg(-1));
  knightRig.add(makeLobbyLeg(1));

  // Pelvis, Belt & Tassets
  const waistGeo = track(new THREE.CylinderGeometry(0.27, 0.31, 0.24, 10));
  const waist = new THREE.Mesh(waistGeo, leatherMat);
  waist.position.y = 1.08;
  knightRig.add(waist);

  const beltGeo = track(new THREE.BoxGeometry(0.56, 0.09, 0.36));
  const belt = new THREE.Mesh(beltGeo, darkIronMat);
  belt.position.y = 1.13;
  knightRig.add(belt);

  const buckleGeo = track(new THREE.OctahedronGeometry(0.072, 0));
  const buckle = new THREE.Mesh(buckleGeo, heroAccentMat);
  buckle.scale.set(1, 1.25, 0.55);
  buckle.position.set(0, 1.13, 0.19);
  knightRig.add(buckle);

  for (const side of [-1, 1] as const) {
    const tassetGeo = track(new THREE.BoxGeometry(0.22, 0.34, 0.055));
    const tasset = new THREE.Mesh(tassetGeo, knightArmorMat);
    tasset.position.set(side * 0.25, 0.96, 0.14);
    tasset.rotation.z = side * -0.18;
    tasset.rotation.x = -0.14;
    knightRig.add(tasset);
  }

  // Animated Upper Torso
  const upperTorso = new THREE.Group();
  upperTorso.position.y = 1.18;
  knightRig.add(upperTorso);

  const chestShape = new THREE.Shape();
  chestShape.moveTo(-0.3, 0);
  chestShape.lineTo(0.3, 0);
  chestShape.lineTo(0.41, 0.44);
  chestShape.lineTo(0.22, 0.62);
  chestShape.lineTo(-0.22, 0.62);
  chestShape.lineTo(-0.41, 0.44);
  chestShape.closePath();

  const chestGeo = track(
    new THREE.ExtrudeGeometry(chestShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.042,
      bevelSegments: 3,
    })
  );
  chestGeo.center();
  const chestMesh = new THREE.Mesh(chestGeo, knightArmorMat);
  chestMesh.position.set(0, 0.33, 0.02);
  chestMesh.castShadow = !isSoftwareGl;
  upperTorso.add(chestMesh);

  for (const side of [-1, 1] as const) {
    const ribGeo = track(new THREE.BoxGeometry(0.24, 0.032, 0.05));
    const rib = new THREE.Mesh(ribGeo, silverTrimMat);
    rib.position.set(side * 0.17, 0.43, 0.24);
    rib.rotation.z = side * 0.28;
    rib.rotation.y = side * -0.22;
    upperTorso.add(rib);
  }

  const coreFrameGeo = track(new THREE.OctahedronGeometry(0.095, 0));
  const coreFrame = new THREE.Mesh(coreFrameGeo, silverTrimMat);
  coreFrame.scale.set(0.84, 1.35, 0.45);
  coreFrame.position.set(0, 0.4, 0.23);
  upperTorso.add(coreFrame);

  const coreGemGeo = track(new THREE.OctahedronGeometry(0.06, 0));
  const coreGem = new THREE.Mesh(coreGemGeo, heroAccentMat);
  coreGem.scale.set(0.75, 1.25, 0.55);
  coreGem.position.set(0, 0.4, 0.25);
  upperTorso.add(coreGem);

  const gorgetGeo = track(new THREE.CylinderGeometry(0.17, 0.23, 0.14, 10));
  const gorget = new THREE.Mesh(gorgetGeo, darkIronMat);
  gorget.position.set(0, 0.65, 0.01);
  upperTorso.add(gorget);

  // Layered Pauldrons
  for (const side of [-1, 1] as const) {
    const pauldronGroup = new THREE.Group();
    pauldronGroup.position.set(side * 0.47, 0.56, 0.01);
    pauldronGroup.rotation.z = side * -0.28;

    const pGeo = track(
      new THREE.SphereGeometry(0.225, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62)
    );
    const pMesh = new THREE.Mesh(pGeo, knightArmorMat);
    pMesh.scale.set(1.16, 0.92, 1.05);
    pMesh.castShadow = !isSoftwareGl;
    pauldronGroup.add(pMesh);

    const trimGeo = track(new THREE.TorusGeometry(0.225, 0.02, 8, 22, Math.PI));
    const trim = new THREE.Mesh(trimGeo, silverTrimMat);
    trim.rotation.y = Math.PI / 2;
    trim.position.y = 0.02;
    pauldronGroup.add(trim);

    const spikeGeo = track(new THREE.ConeGeometry(0.048, 0.26, 5));
    const spike = new THREE.Mesh(spikeGeo, silverTrimMat);
    spike.position.set(side * 0.13, 0.21, 0);
    spike.rotation.z = side * -0.52;
    pauldronGroup.add(spike);

    upperTorso.add(pauldronGroup);
  }

  // Head & Armet Helmet
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.84, 0.03);
  upperTorso.add(headGroup);

  const craniumGeo = track(new THREE.SphereGeometry(0.18, 16, 14));
  const cranium = new THREE.Mesh(craniumGeo, knightArmorMat);
  cranium.scale.set(0.92, 1.12, 1.05);
  cranium.castShadow = !isSoftwareGl;
  headGroup.add(cranium);

  const visorGeo = track(new THREE.ConeGeometry(0.17, 0.28, 6));
  const visor = new THREE.Mesh(visorGeo, darkIronMat);
  visor.rotation.x = Math.PI * 0.45;
  visor.scale.set(0.92, 1.05, 0.95);
  visor.position.set(0, -0.02, 0.11);
  headGroup.add(visor);

  const crestGeo = track(new THREE.BoxGeometry(0.036, 0.12, 0.34));
  const crest = new THREE.Mesh(crestGeo, silverTrimMat);
  crest.position.set(0, 0.19, -0.02);
  crest.rotation.x = -0.18;
  headGroup.add(crest);

  for (const side of [-1, 1] as const) {
    const eyeGeo = track(new THREE.BoxGeometry(0.066, 0.02, 0.04));
    const eye = new THREE.Mesh(eyeGeo, heroAccentMat);
    eye.position.set(side * 0.056, 0.022, 0.184);
    eye.rotation.z = side * -0.26;
    eye.rotation.y = side * 0.28;
    headGroup.add(eye);

    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.13, 0.08, 0.02),
      new THREE.Vector3(side * 0.25, 0.22, -0.02),
      new THREE.Vector3(side * 0.29, 0.41, 0.06),
      new THREE.Vector3(side * 0.19, 0.54, 0.14),
    ]);
    const hornGeo = track(new THREE.TubeGeometry(hornCurve, 14, 0.034, 8, false));
    const horn = new THREE.Mesh(hornGeo, silverTrimMat);
    horn.castShadow = !isSoftwareGl;
    headGroup.add(horn);
  }

  // Arms & Sentinel Greatsword
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.46, 0.48, 0.04);
  leftArm.rotation.set(0.16, 0.1, 0.22);
  upperTorso.add(leftArm);

  const lUpperGeo = track(new THREE.CylinderGeometry(0.095, 0.08, 0.34, 8));
  const lUpper = new THREE.Mesh(lUpperGeo, knightArmorMat);
  lUpper.position.y = -0.17;
  leftArm.add(lUpper);

  const lGauntletGeo = track(new THREE.CylinderGeometry(0.088, 0.066, 0.32, 8));
  const lGauntlet = new THREE.Mesh(lGauntletGeo, silverTrimMat);
  lGauntlet.position.set(0.02, -0.45, 0.09);
  lGauntlet.rotation.x = -0.36;
  leftArm.add(lGauntlet);

  // Right Arm holding Runesword upright/sentinel pose
  const rightArm = new THREE.Group();
  rightArm.position.set(0.47, 0.48, 0.05);
  rightArm.rotation.set(-0.44, -0.18, -0.2);
  upperTorso.add(rightArm);

  const rUpperGeo = track(new THREE.CylinderGeometry(0.095, 0.08, 0.34, 8));
  const rUpper = new THREE.Mesh(rUpperGeo, knightArmorMat);
  rUpper.position.y = -0.17;
  rightArm.add(rUpper);

  const rGauntletGeo = track(new THREE.CylinderGeometry(0.088, 0.068, 0.32, 8));
  const rGauntlet = new THREE.Mesh(rGauntletGeo, silverTrimMat);
  rGauntlet.position.set(-0.04, -0.44, 0.14);
  rGauntlet.rotation.x = -0.66;
  rightArm.add(rGauntlet);

  // Heroic Greatsword held by Right Gauntlet
  const swordGroup = new THREE.Group();
  swordGroup.position.set(-0.06, -0.58, 0.25);
  swordGroup.rotation.set(-0.62, 0.1, 0.08);
  rightArm.add(swordGroup);

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.068, 0);
  bladeShape.lineTo(0.068, 0);
  bladeShape.lineTo(0.086, 1.24);
  bladeShape.lineTo(0, 1.38);
  bladeShape.lineTo(-0.086, 1.24);
  bladeShape.closePath();

  const bladeGeo = track(
    new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.011,
      bevelSize: 0.012,
      bevelSegments: 2,
    })
  );
  bladeGeo.translate(0, 0, -0.01);
  const blade = new THREE.Mesh(bladeGeo, silverTrimMat);
  blade.position.y = 0.22;
  blade.castShadow = !isSoftwareGl;
  swordGroup.add(blade);

  const veinGeo = track(new THREE.BoxGeometry(0.02, 1.04, 0.046));
  const vein = new THREE.Mesh(veinGeo, weaponRuneMat);
  vein.position.y = 0.85;
  swordGroup.add(vein);

  const guardGeo = track(new THREE.BoxGeometry(0.48, 0.065, 0.08));
  const guard = new THREE.Mesh(guardGeo, darkIronMat);
  guard.position.y = 0.22;
  swordGroup.add(guard);

  const gripGeo = track(new THREE.CylinderGeometry(0.03, 0.034, 0.36, 8));
  const grip = new THREE.Mesh(gripGeo, leatherMat);
  grip.position.y = 0.02;
  swordGroup.add(grip);

  const pommelGeo = track(new THREE.OctahedronGeometry(0.065, 0));
  const pommel = new THREE.Mesh(pommelGeo, silverTrimMat);
  pommel.position.y = -0.18;
  swordGroup.add(pommel);

  // Flowing Velvet Cloak
  const cloakGeo = track(new THREE.PlaneGeometry(1.16, 1.72, 14, 18));
  const cloakAttr = cloakGeo.attributes.position;
  const cloakBasePos = new Float32Array(cloakAttr.array.length);
  for (let i = 0; i < cloakAttr.count; i++) {
    const x = cloakAttr.getX(i);
    const y = cloakAttr.getY(i);
    const normY = (0.86 - y) / 1.72;
    const widthScale = 0.55 + normY * 0.75;
    const zCurve = -0.18 - normY * 0.45;
    const hemY = normY > 0.88 ? y + Math.sin(x * 11) * 0.055 : y;
    cloakAttr.setXYZ(i, x * widthScale, hemY, zCurve);
  }
  cloakBasePos.set(cloakAttr.array as Float32Array);
  cloakGeo.computeVertexNormals();

  const cloakMesh = new THREE.Mesh(cloakGeo, cloakMat);
  cloakMesh.position.set(0, -0.24, -0.1);
  cloakMesh.castShadow = !isSoftwareGl;
  upperTorso.add(cloakMesh);

  // --- Floating Embers & Moonlit Dust Particles ---
  const particleCount = 150;
  const pPos = new Float32Array(particleCount * 3);
  const pCol = new Float32Array(particleCount * 3);
  const pSpeed = new Float32Array(particleCount);
  const pPhase = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 11.5;
    pPos[i * 3 + 1] = Math.random() * 5.2;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 9.0;
    pSpeed[i] = 0.18 + Math.random() * 0.5;
    pPhase[i] = Math.random() * Math.PI * 2;

    const isEmber = i % 3 !== 0;
    if (isEmber) {
      pCol[i * 3] = 1.0;
      pCol[i * 3 + 1] = 0.42 + Math.random() * 0.3;
      pCol[i * 3 + 2] = 0.14;
    } else {
      pCol[i * 3] = 0.78;
      pCol[i * 3 + 1] = 0.86;
      pCol[i * 3 + 2] = 1.0;
    }
  }

  const pGeo = track(new THREE.BufferGeometry());
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));

  const pMat = track(
    new THREE.PointsMaterial({
      size: 0.12,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // --- Animation & Interactive Orbit State ---
  let targetTiltX = 0;
  let targetTiltY = 0;
  let curTiltX = 0;
  let curTiltY = 0;
  let targetOrbitY = 0.14;
  let curOrbitY = 0.14;
  let flourishTimer = 0;
  let disposed = false;
  let frameId = 0;
  const clock = new THREE.Clock();

  const onLost = (e: Event) => {
    e.preventDefault();
    onContextLost?.();
  };
  const onRestored = () => {
    onContextRestored?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', onLost);
  renderer.domElement.addEventListener('webglcontextrestored', onRestored);

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  const updateScene = (dt: number, elapsed: number) => {
    curTiltX = THREE.MathUtils.damp(curTiltX, targetTiltX, 4.5, dt);
    curTiltY = THREE.MathUtils.damp(curTiltY, targetTiltY, 4.5, dt);
    // Gently return dragged orbit toward heroic 3/4 pose when idle
    targetOrbitY = THREE.MathUtils.damp(targetOrbitY, 0.14, 0.45, dt);
    curOrbitY = THREE.MathUtils.damp(curOrbitY, targetOrbitY, 5.5, dt);

    // Cinematic camera hover
    const camX = Math.sin(elapsed * 0.32) * 0.09 + curTiltX * 0.25;
    const camY = 1.84 + Math.sin(elapsed * 0.48) * 0.035 - curTiltY * 0.12;
    camera.position.set(camX, camY, 5.45);
    _tmpVec.set(curTiltX * 0.08, 1.4 - curTiltY * 0.05, 0);
    camera.lookAt(_tmpVec);

    if (flourishTimer > 0) {
      flourishTimer = Math.max(0, flourishTimer - dt);
    }
    const flourishAmt = flourishTimer > 0 ? Math.sin((flourishTimer / 0.65) * Math.PI) : 0;

    // Knight Smooth Idle Animation (Breathing, Head Scan, Sword Poise + Flourish)
    knightRig.rotation.y = curOrbitY + Math.sin(elapsed * 0.55) * 0.03 + flourishAmt * 0.24;
    upperTorso.position.y = 1.18 + Math.sin(elapsed * 1.5) * 0.015 + flourishAmt * 0.035;
    upperTorso.rotation.x = Math.sin(elapsed * 1.5) * 0.016 - flourishAmt * 0.08;
    headGroup.rotation.y = Math.sin(elapsed * 0.72) * 0.09 - flourishAmt * 0.12;
    headGroup.rotation.x = 0.03 + Math.sin(elapsed * 1.15) * 0.025;
    rightArm.rotation.x = -0.44 + Math.sin(elapsed * 1.5 - 0.5) * 0.035 - flourishAmt * 0.55;
    leftArm.rotation.x = 0.16 + Math.sin(elapsed * 1.5 + 0.4) * 0.025 + flourishAmt * 0.22;

    // Cloak breeze wave
    const cAttr = cloakGeo.attributes.position;
    for (let i = 0; i < cAttr.count; i++) {
      const bx = cloakBasePos[i * 3];
      const by = cloakBasePos[i * 3 + 1];
      const bz = cloakBasePos[i * 3 + 2];
      const normY = Math.max(0, (0.86 - by) / 1.72);
      const wave =
        Math.sin(elapsed * 2.1 - normY * 4.2 + bx * 2.4) * 0.1 * normY * normY +
        Math.cos(elapsed * 1.4 + bx * 3.0) * 0.03 * normY;
      cAttr.setXYZ(i, bx + wave * 0.2, by, bz + wave);
    }
    cAttr.needsUpdate = true;

    // Castle banners gentle sway
    const bAttr = bannerGeo.attributes.position;
    for (let i = 0; i < bAttr.count; i++) {
      const bx = bannerBasePos[i * 3];
      const by = bannerBasePos[i * 3 + 1];
      const bz = bannerBasePos[i * 3 + 2];
      const drop = Math.max(0, (1.175 - by) / 2.35);
      const sway = Math.sin(elapsed * 1.9 - drop * 3.5 + bx) * 0.08 * drop;
      bAttr.setXYZ(i, bx, by, bz + sway);
    }
    bAttr.needsUpdate = true;

    // Torch flicker
    const flickerL = 5.6 + Math.sin(elapsed * 11.3) * 0.7 + Math.cos(elapsed * 19.7) * 0.4;
    const flickerR = 5.6 + Math.cos(elapsed * 10.7) * 0.7 + Math.sin(elapsed * 17.9) * 0.4;
    leftTorchLight.intensity = flickerL;
    rightTorchLight.intensity = flickerR;
    flameMeshes.forEach((fm, idx) => {
      const s = 0.9 + Math.sin(elapsed * 13.0 + idx * 1.7) * 0.16;
      fm.scale.set(0.95 + (1 - s) * 0.2, s, 0.95 + (1 - s) * 0.2);
    });

    // Hero accent glow pulse
    const auraPulse = 0.88 + Math.sin(elapsed * 2.3) * 0.16;
    heroAccentMat.emissiveIntensity = 2.6 * auraPulse;
    weaponRuneMat.emissiveIntensity = 2.9 * auraPulse;
    heroAuraLight.intensity = 2.3 * auraPulse;

    // Rising embers & dust motes
    const pAttr = pGeo.attributes.position;
    for (let i = 0; i < particleCount; i++) {
      const idx = i * 3;
      let y = pPos[idx + 1] + pSpeed[i] * dt;
      let x = pPos[idx] + Math.sin(elapsed * 1.1 + pPhase[i]) * 0.12 * dt;
      if (y > 5.3) {
        y = 0.08;
        x = (Math.random() - 0.5) * 11.5;
      }
      pPos[idx] = x;
      pPos[idx + 1] = y;
    }
    pAttr.needsUpdate = true;
  };

  const tick = () => {
    if (disposed) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();
    updateScene(dt, elapsed);
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  };

  tick();

  return {
    setHeroTheme(heroHex: string, weaponHex?: string | null) {
      heroAccentMat.color.set(heroHex);
      heroAccentMat.emissive.set(heroHex);
      heroAuraLight.color.set(heroHex);
      const wHex = weaponHex || heroHex;
      weaponRuneMat.color.set(wHex);
      weaponRuneMat.emissive.set(wHex);
    },
    setPointerTilt(nx: number, ny: number) {
      targetTiltX = THREE.MathUtils.clamp(nx, -1, 1);
      targetTiltY = THREE.MathUtils.clamp(ny, -1, 1);
    },
    addOrbitImpulse(deltaRadians: number) {
      targetOrbitY = THREE.MathUtils.clamp(targetOrbitY + deltaRadians, -1.65, 1.65);
    },
    triggerShowcasePose() {
      flourishTimer = 0.65;
    },
    resize(width: number, height: number) {
      if (disposed) return;
      const w = Math.max(1, width);
      const h = Math.max(1, height);
      camera.aspect = w / h;
      camera.fov = w / h < 1.55 ? 44 : 40;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
      for (const d of disposables) {
        d.dispose();
      }
      renderer.dispose();
    },
  };
}
