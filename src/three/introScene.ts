import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface IntroSceneController {
  setPointerTilt: (nx: number, ny: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

export interface IntroSceneOptions {
  container: HTMLElement;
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

function createBrushedMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 900; i++) {
      const y = Math.random() * 256;
      const x = Math.random() * 256;
      const len = 12 + Math.random() * 64;
      const v = 90 + Math.floor(Math.random() * 85);
      ctx.strokeStyle = `rgba(${v}, ${v}, ${v}, 0.16)`;
      ctx.lineWidth = 0.6 + Math.random() * 1.1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo((x + len) % 256, y + (Math.random() - 0.5) * 1.8);
      ctx.stroke();
    }

    // Subtle battle-worn diagonal nicks
    for (let i = 0; i < 45; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const dx = (Math.random() - 0.5) * 24;
      const dy = (Math.random() - 0.5) * 24;
      ctx.strokeStyle = 'rgba(40, 40, 48, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + dx, y + dy);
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

function createObsidianFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#09080d';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 1600; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = 1 + Math.random() * 3.5;
      const shade = 10 + Math.floor(Math.random() * 22);
      ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade + 5})`;
      ctx.fillRect(x, y, r, r);
    }

    // Fractured stone lines
    ctx.strokeStyle = 'rgba(255, 38, 60, 0.22)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 16; i++) {
      let cx = Math.random() * 512;
      let cy = Math.random() * 512;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 5; s++) {
        cx += (Math.random() - 0.5) * 70;
        cy += (Math.random() - 0.5) * 70;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.25, 'rgba(255, 220, 220, 0.85)');
    grad.addColorStop(0.6, 'rgba(255, 64, 96, 0.25)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEclipseTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);

    // Outer crimson atmospheric corona
    const outer = ctx.createRadialGradient(256, 256, 86, 256, 256, 252);
    outer.addColorStop(0, 'rgba(255, 34, 62, 0.65)');
    outer.addColorStop(0.28, 'rgba(220, 24, 52, 0.28)');
    outer.addColorStop(0.6, 'rgba(130, 14, 34, 0.08)');
    outer.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = outer;
    ctx.fillRect(0, 0, 512, 512);

    // Silver eclipse ring
    const ring = ctx.createRadialGradient(256, 256, 94, 256, 256, 126);
    ring.addColorStop(0, 'rgba(0, 0, 0, 0)');
    ring.addColorStop(0.32, 'rgba(235, 242, 255, 0.92)');
    ring.addColorStop(0.55, 'rgba(255, 68, 92, 0.72)');
    ring.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = ring;
    ctx.fillRect(0, 0, 512, 512);

    // Dark obsidian eclipse core
    ctx.fillStyle = '#050308';
    ctx.beginPath();
    ctx.arc(256, 256, 96, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function mountShadowKnightIntroScene(options: IntroSceneOptions): IntroSceneController {
  const { container, onContextLost, onContextRestored } = options;

  const isSoftwareGl = detectSoftwareWebGL();
  const initialW = Math.max(1, container.clientWidth || window.innerWidth || 960);
  const initialH = Math.max(1, container.clientHeight || window.innerHeight || 540);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050308);
  scene.fog = new THREE.FogExp2(0x06040a, 0.072);

  const camera = new THREE.PerspectiveCamera(39, initialW / initialH, 0.1, 60);
  camera.position.set(-0.35, 1.72, 5.15);
  camera.lookAt(0.78, 1.52, 0);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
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

  // Studio environment reflection for realistic PBR steel and silver bevels
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.85;
  roomEnv.dispose();
  pmremGenerator.dispose();
  track(envTarget);

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);
  const brushedMetalTex = track(createBrushedMetalTexture(maxAniso));
  const floorTex = track(createObsidianFloorTexture(maxAniso));
  const glowTex = track(createGlowSpriteTexture());
  const eclipseTex = track(createEclipseTexture());

  // --- Shared PBR Materials ---
  const darkArmorMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x161922,
      metalness: 0.9,
      roughness: 0.28,
      roughnessMap: brushedMetalTex,
      bumpMap: brushedMetalTex,
      bumpScale: 0.015,
      clearcoat: 0.35,
      clearcoatRoughness: 0.26,
      anisotropy: 0.65,
    })
  );

  const obsidianPlateMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0e1017,
      metalness: 0.82,
      roughness: 0.42,
      bumpMap: brushedMetalTex,
      bumpScale: 0.02,
      clearcoat: 0.22,
      clearcoatRoughness: 0.38,
    })
  );

  const silverTrimMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd9e1f2,
      metalness: 0.97,
      roughness: 0.14,
      roughnessMap: brushedMetalTex,
      clearcoat: 0.55,
      clearcoatRoughness: 0.12,
      anisotropy: 0.85,
    })
  );

  const leatherMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1b1114,
      metalness: 0.08,
      roughness: 0.78,
    })
  );

  const capeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x14070b,
      metalness: 0.06,
      roughness: 0.84,
      side: THREE.DoubleSide,
    })
  );

  const crimsonGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xff203c,
      emissive: 0xff1635,
      emissiveIntensity: 3.4,
      roughness: 0.2,
      metalness: 0.15,
    })
  );

  const silverRuneMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe6eeff,
      emissive: 0x9eb8ff,
      emissiveIntensity: 1.8,
      roughness: 0.2,
      metalness: 0.4,
    })
  );

  // --- Lighting Rig (Glowing Silver & Red Cinematic Contrast) ---
  const hemiLight = new THREE.HemisphereLight(0x7c8eb8, 0x24050c, 0.75);
  scene.add(hemiLight);

  // Cool silver moonlight key light
  const silverKeyLight = new THREE.DirectionalLight(0xdbe6ff, 2.8);
  silverKeyLight.position.set(-3.8, 5.6, 4.2);
  silverKeyLight.target.position.set(1.0, 1.3, 0);
  if (!isSoftwareGl) {
    silverKeyLight.castShadow = true;
    silverKeyLight.shadow.mapSize.set(1024, 1024);
    silverKeyLight.shadow.camera.near = 1;
    silverKeyLight.shadow.camera.far = 16;
    silverKeyLight.shadow.camera.left = -4;
    silverKeyLight.shadow.camera.right = 4;
    silverKeyLight.shadow.camera.top = 4;
    silverKeyLight.shadow.camera.bottom = -4;
    silverKeyLight.shadow.bias = -0.0004;
    silverKeyLight.shadow.normalBias = 0.02;
  }
  scene.add(silverKeyLight);
  scene.add(silverKeyLight.target);

  // Fierce crimson rim spotlight sculpting the silhouette from behind
  const crimsonRimLight = new THREE.SpotLight(0xff1e3c, 22, 16, Math.PI * 0.28, 0.72, 1.4);
  crimsonRimLight.position.set(2.4, 3.6, -2.8);
  crimsonRimLight.target.position.set(1.05, 1.45, 0);
  scene.add(crimsonRimLight);
  scene.add(crimsonRimLight.target);

  // Pulsing red aura near knight's chest & runesword
  const crimsonCoreLight = new THREE.PointLight(0xff2040, 3.2, 6.5, 1.6);
  crimsonCoreLight.position.set(0.65, 1.55, 0.9);
  scene.add(crimsonCoreLight);

  // Crisp silver edge fill from camera-left
  const silverEdgeLight = new THREE.PointLight(0xcddcff, 2.6, 8, 1.5);
  silverEdgeLight.position.set(-1.3, 2.2, 2.5);
  scene.add(silverEdgeLight);

  // --- Environment: Obsidian Ground, Pedestal Dais, Gothic Ruins & Blood Eclipse ---
  const floorGeo = track(new THREE.PlaneGeometry(36, 28));
  const floorMat = track(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.72,
      metalness: 0.28,
    })
  );
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.receiveShadow = !isSoftwareGl;
  scene.add(floor);

  // Contact shadow disc under dais
  const contactGeo = track(new THREE.PlaneGeometry(4.4, 4.4));
  const contactMat = track(
    new THREE.MeshBasicMaterial({
      map: glowTex,
      color: 0x000000,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    })
  );
  const contactPlane = new THREE.Mesh(contactGeo, contactMat);
  contactPlane.rotation.x = -Math.PI / 2;
  contactPlane.position.set(1.08, 0.015, 0);
  scene.add(contactPlane);

  // Blood Moon Eclipse backdrop behind the knight
  const eclipseGeo = track(new THREE.PlaneGeometry(6.8, 6.8));
  const eclipseMat = track(
    new THREE.MeshBasicMaterial({
      map: eclipseTex,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
      fog: false,
    })
  );
  const eclipseMesh = new THREE.Mesh(eclipseGeo, eclipseMat);
  eclipseMesh.position.set(1.25, 2.45, -7.8);
  scene.add(eclipseMesh);

  // Ruined Gothic Cathedral Monoliths in background fog
  const ruinMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0b0a10,
      roughness: 0.85,
      metalness: 0.15,
    })
  );
  const ruinConfigs = [
    { x: -3.2, z: -5.4, w: 0.72, h: 4.8, ry: 0.18 },
    { x: -1.4, z: -6.2, w: 0.55, h: 3.6, ry: -0.1 },
    { x: 3.4, z: -5.0, w: 0.84, h: 5.2, ry: -0.22 },
    { x: 5.1, z: -4.2, w: 0.7, h: 3.9, ry: 0.14 },
  ];
  for (const cfg of ruinConfigs) {
    const colGeo = track(new THREE.BoxGeometry(cfg.w, cfg.h, cfg.w * 0.85));
    const colMesh = new THREE.Mesh(colGeo, ruinMat);
    colMesh.position.set(cfg.x, cfg.h * 0.5 - 0.1, cfg.z);
    colMesh.rotation.y = cfg.ry;
    scene.add(colMesh);

    const capGeo = track(new THREE.ConeGeometry(cfg.w * 0.65, 0.75, 4));
    const capMesh = new THREE.Mesh(capGeo, ruinMat);
    capMesh.position.set(cfg.x, cfg.h + 0.15, cfg.z);
    capMesh.rotation.y = cfg.ry + Math.PI * 0.25;
    scene.add(capMesh);
  }

  // --- Composite 3D Shadow Knight Assembly (Bottom-center grounded on Dais) ---
  const knightStage = new THREE.Group();
  knightStage.position.set(1.08, 0, 0);
  knightStage.rotation.y = -0.26;
  scene.add(knightStage);

  // Stone Pedestal Dais
  const daisBaseGeo = track(new THREE.CylinderGeometry(1.18, 1.38, 0.18, 10));
  const daisBase = new THREE.Mesh(daisBaseGeo, obsidianPlateMat);
  daisBase.position.y = 0.09;
  daisBase.receiveShadow = !isSoftwareGl;
  knightStage.add(daisBase);

  const daisRingGeo = track(new THREE.TorusGeometry(1.06, 0.016, 8, 48));
  const daisRing = new THREE.Mesh(daisRingGeo, crimsonGlowMat);
  daisRing.rotation.x = Math.PI / 2;
  daisRing.position.y = 0.185;
  knightStage.add(daisRing);

  const daisSilverRingGeo = track(new THREE.TorusGeometry(0.88, 0.012, 8, 48));
  const daisSilverRing = new THREE.Mesh(daisSilverRingGeo, silverTrimMat);
  daisSilverRing.rotation.x = Math.PI / 2;
  daisSilverRing.position.y = 0.186;
  knightStage.add(daisSilverRing);

  // Knight Root (stands atop dais y = 0.18)
  const knightBody = new THREE.Group();
  knightBody.position.y = 0.18;
  knightStage.add(knightBody);

  // 1. Boots & Greaves (Left & Right)
  const makeLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.23, 0, side === -1 ? 0.06 : -0.06);
    leg.rotation.y = side * -0.14;

    // Sabaton (armored boot)
    const bootGeo = track(new THREE.BoxGeometry(0.16, 0.11, 0.3));
    const boot = new THREE.Mesh(bootGeo, darkArmorMat);
    boot.position.set(0, 0.055, 0.05);
    boot.castShadow = !isSoftwareGl;
    leg.add(boot);

    const toeGeo = track(new THREE.ConeGeometry(0.08, 0.14, 4));
    const toe = new THREE.Mesh(toeGeo, silverTrimMat);
    toe.rotation.x = Math.PI / 2;
    toe.rotation.z = Math.PI / 4;
    toe.position.set(0, 0.05, 0.22);
    leg.add(toe);

    // Greave (shin armor)
    const shinGeo = track(new THREE.CylinderGeometry(0.105, 0.085, 0.52, 8));
    const shin = new THREE.Mesh(shinGeo, darkArmorMat);
    shin.position.set(0, 0.36, 0);
    shin.castShadow = !isSoftwareGl;
    leg.add(shin);

    // Knee poleyn with silver spike
    const kneeGeo = track(new THREE.OctahedronGeometry(0.11, 1));
    const knee = new THREE.Mesh(kneeGeo, silverTrimMat);
    knee.scale.set(0.95, 1.15, 0.9);
    knee.position.set(0, 0.64, 0.05);
    leg.add(knee);

    // Thigh cuisse
    const thighGeo = track(new THREE.CylinderGeometry(0.135, 0.105, 0.44, 8));
    const thigh = new THREE.Mesh(thighGeo, obsidianPlateMat);
    thigh.position.set(0, 0.86, 0);
    thigh.castShadow = !isSoftwareGl;
    leg.add(thigh);

    return leg;
  };
  knightBody.add(makeLeg(-1));
  knightBody.add(makeLeg(1));

  // 2. Pelvis, Belt & Armored Tassets
  const waistGeo = track(new THREE.CylinderGeometry(0.28, 0.32, 0.24, 8));
  const waist = new THREE.Mesh(waistGeo, leatherMat);
  waist.position.y = 1.08;
  knightBody.add(waist);

  const beltGeo = track(new THREE.BoxGeometry(0.58, 0.09, 0.38));
  const belt = new THREE.Mesh(beltGeo, obsidianPlateMat);
  belt.position.y = 1.13;
  knightBody.add(belt);

  const buckleGeo = track(new THREE.OctahedronGeometry(0.075, 0));
  const buckle = new THREE.Mesh(buckleGeo, crimsonGlowMat);
  buckle.scale.set(1, 1.3, 0.55);
  buckle.position.set(0, 1.13, 0.2);
  knightBody.add(buckle);

  for (const side of [-1, 1] as const) {
    const tassetGeo = track(new THREE.BoxGeometry(0.22, 0.34, 0.06));
    const tasset = new THREE.Mesh(tassetGeo, darkArmorMat);
    tasset.position.set(side * 0.26, 0.96, 0.14);
    tasset.rotation.z = side * -0.18;
    tasset.rotation.x = -0.14;
    knightBody.add(tasset);
  }

  // 3. Upper Torso (Animated breathing sub-group)
  const upperTorso = new THREE.Group();
  upperTorso.position.y = 1.18;
  knightBody.add(upperTorso);

  // Beveled Cuirass using ExtrudeGeometry
  const chestShape = new THREE.Shape();
  chestShape.moveTo(-0.31, 0);
  chestShape.lineTo(0.31, 0);
  chestShape.lineTo(0.42, 0.44);
  chestShape.lineTo(0.22, 0.62);
  chestShape.lineTo(-0.22, 0.62);
  chestShape.lineTo(-0.42, 0.44);
  chestShape.closePath();

  const chestGeo = track(
    new THREE.ExtrudeGeometry(chestShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.045,
      bevelSegments: 3,
    })
  );
  chestGeo.center();
  const chestMesh = new THREE.Mesh(chestGeo, darkArmorMat);
  chestMesh.position.set(0, 0.33, 0.02);
  chestMesh.castShadow = !isSoftwareGl;
  upperTorso.add(chestMesh);

  // Silver pectoral rib ridges
  for (const side of [-1, 1] as const) {
    const ribGeo = track(new THREE.BoxGeometry(0.24, 0.035, 0.05));
    const rib = new THREE.Mesh(ribGeo, silverTrimMat);
    rib.position.set(side * 0.18, 0.43, 0.24);
    rib.rotation.z = side * 0.28;
    rib.rotation.y = side * -0.22;
    upperTorso.add(rib);
  }

  // Glowing Crimson Core Rune embedded in chest plate
  const runeFrameGeo = track(new THREE.OctahedronGeometry(0.095, 0));
  const runeFrame = new THREE.Mesh(runeFrameGeo, silverTrimMat);
  runeFrame.scale.set(0.82, 1.35, 0.45);
  runeFrame.position.set(0, 0.4, 0.23);
  upperTorso.add(runeFrame);

  const runeCoreGeo = track(new THREE.OctahedronGeometry(0.062, 0));
  const runeCore = new THREE.Mesh(runeCoreGeo, crimsonGlowMat);
  runeCore.scale.set(0.75, 1.25, 0.55);
  runeCore.position.set(0, 0.4, 0.25);
  upperTorso.add(runeCore);

  // Gorget neck collar
  const gorgetGeo = track(new THREE.CylinderGeometry(0.17, 0.23, 0.14, 8));
  const gorget = new THREE.Mesh(gorgetGeo, obsidianPlateMat);
  gorget.position.set(0, 0.65, 0.01);
  upperTorso.add(gorget);

  // 4. Layered Gothic Pauldrons (Shoulders)
  for (const side of [-1, 1] as const) {
    const pauldronGroup = new THREE.Group();
    pauldronGroup.position.set(side * 0.48, 0.56, 0.01);
    pauldronGroup.rotation.z = side * -0.28;

    const mainPauldronGeo = track(
      new THREE.SphereGeometry(0.23, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62)
    );
    const mainPauldron = new THREE.Mesh(mainPauldronGeo, darkArmorMat);
    mainPauldron.scale.set(1.18, 0.92, 1.05);
    mainPauldron.castShadow = !isSoftwareGl;
    pauldronGroup.add(mainPauldron);

    const trimArcGeo = track(new THREE.TorusGeometry(0.23, 0.02, 8, 20, Math.PI));
    const trimArc = new THREE.Mesh(trimArcGeo, silverTrimMat);
    trimArc.rotation.y = Math.PI / 2;
    trimArc.position.y = 0.02;
    pauldronGroup.add(trimArc);

    const spikeGeo = track(new THREE.ConeGeometry(0.052, 0.28, 5));
    const spike = new THREE.Mesh(spikeGeo, silverTrimMat);
    spike.position.set(side * 0.14, 0.21, 0);
    spike.rotation.z = side * -0.55;
    pauldronGroup.add(spike);

    upperTorso.add(pauldronGroup);
  }

  // 5. Head, Armet Helmet, Curved Horns & Glowing Crimson Visor Eyes
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.84, 0.03);
  headGroup.rotation.y = 0.14;
  headGroup.rotation.x = 0.05;
  upperTorso.add(headGroup);

  const craniumGeo = track(new THREE.SphereGeometry(0.185, 14, 12));
  const cranium = new THREE.Mesh(craniumGeo, darkArmorMat);
  cranium.scale.set(0.92, 1.12, 1.05);
  cranium.castShadow = !isSoftwareGl;
  headGroup.add(cranium);

  // Angular Faceplate / Visor Snout
  const visorGeo = track(new THREE.ConeGeometry(0.175, 0.28, 6));
  const visor = new THREE.Mesh(visorGeo, obsidianPlateMat);
  visor.rotation.x = Math.PI * 0.45;
  visor.scale.set(0.92, 1.05, 0.95);
  visor.position.set(0, -0.02, 0.11);
  headGroup.add(visor);

  // Silver Helmet Crest Fin
  const crestGeo = track(new THREE.BoxGeometry(0.035, 0.12, 0.34));
  const crest = new THREE.Mesh(crestGeo, silverTrimMat);
  crest.position.set(0, 0.19, -0.02);
  crest.rotation.x = -0.18;
  headGroup.add(crest);

  // Twin Blazing Crimson Visor Eyes
  for (const side of [-1, 1] as const) {
    const eyeGeo = track(new THREE.BoxGeometry(0.068, 0.02, 0.04));
    const eye = new THREE.Mesh(eyeGeo, crimsonGlowMat);
    eye.position.set(side * 0.058, 0.022, 0.185);
    eye.rotation.z = side * -0.26;
    eye.rotation.y = side * 0.28;
    headGroup.add(eye);
  }

  // Sweeping Curved Helmet Horns
  for (const side of [-1, 1] as const) {
    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.13, 0.08, 0.02),
      new THREE.Vector3(side * 0.26, 0.22, -0.02),
      new THREE.Vector3(side * 0.3, 0.42, 0.06),
      new THREE.Vector3(side * 0.2, 0.56, 0.15),
    ]);
    const hornGeo = track(new THREE.TubeGeometry(hornCurve, 14, 0.036, 8, false));
    const horn = new THREE.Mesh(hornGeo, silverTrimMat);
    horn.castShadow = !isSoftwareGl;
    headGroup.add(horn);
  }

  // 6. Arms & Towering Planted Runesword Greatsword
  // Sword sits slightly in front-left of knight, blade planted in obsidian dais
  const swordGroup = new THREE.Group();
  swordGroup.position.set(-0.34, 0.02, 0.34);
  swordGroup.rotation.z = -0.14;
  swordGroup.rotation.x = 0.08;
  swordGroup.rotation.y = 0.22;
  knightBody.add(swordGroup);

  // Blade (tapered silver steel edge + dark obsidian core)
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.075, 0);
  bladeShape.lineTo(0.075, 0);
  bladeShape.lineTo(0.095, 1.32);
  bladeShape.lineTo(0, 1.44);
  bladeShape.lineTo(-0.095, 1.32);
  bladeShape.closePath();

  const bladeGeo = track(
    new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.014,
      bevelSegments: 2,
    })
  );
  bladeGeo.translate(0, 0, -0.011);
  const blade = new THREE.Mesh(bladeGeo, silverTrimMat);
  blade.position.y = 0.02;
  blade.castShadow = !isSoftwareGl;
  swordGroup.add(blade);

  // Glowing Crimson Rune Vein down blade center
  const runeVeinGeo = track(new THREE.BoxGeometry(0.022, 1.12, 0.052));
  const runeVein = new THREE.Mesh(runeVeinGeo, crimsonGlowMat);
  runeVein.position.y = 0.72;
  swordGroup.add(runeVein);

  // Winged Silver Crossguard
  const guardGeo = track(new THREE.BoxGeometry(0.56, 0.07, 0.09));
  const guard = new THREE.Mesh(guardGeo, darkArmorMat);
  guard.position.y = 1.44;
  swordGroup.add(guard);

  for (const side of [-1, 1] as const) {
    const quillonGeo = track(new THREE.ConeGeometry(0.045, 0.22, 4));
    const quillon = new THREE.Mesh(quillonGeo, silverTrimMat);
    quillon.position.set(side * 0.31, 1.46, 0);
    quillon.rotation.z = side * -1.2;
    swordGroup.add(quillon);
  }

  // Hilt Grip & Pommel
  const gripGeo = track(new THREE.CylinderGeometry(0.032, 0.036, 0.42, 8));
  const grip = new THREE.Mesh(gripGeo, leatherMat);
  grip.position.y = 1.66;
  swordGroup.add(grip);

  const pommelGeo = track(new THREE.OctahedronGeometry(0.075, 0));
  const pommel = new THREE.Mesh(pommelGeo, silverTrimMat);
  pommel.position.y = 1.9;
  swordGroup.add(pommel);

  const pommelGemGeo = track(new THREE.OctahedronGeometry(0.042, 0));
  const pommelGem = new THREE.Mesh(pommelGemGeo, crimsonGlowMat);
  pommelGem.position.set(0, 1.9, 0.04);
  swordGroup.add(pommelGem);

  // Left Arm reaching forward onto sword pommel/grip
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.46, 0.48, 0.05);
  leftArm.rotation.set(-0.42, 0.18, 0.22);
  upperTorso.add(leftArm);

  const lUpperGeo = track(new THREE.CylinderGeometry(0.095, 0.08, 0.34, 8));
  const lUpper = new THREE.Mesh(lUpperGeo, darkArmorMat);
  lUpper.position.y = -0.17;
  leftArm.add(lUpper);

  const lGauntletGeo = track(new THREE.CylinderGeometry(0.088, 0.068, 0.32, 8));
  const lGauntlet = new THREE.Mesh(lGauntletGeo, silverTrimMat);
  lGauntlet.position.set(0.06, -0.43, 0.14);
  lGauntlet.rotation.x = -0.68;
  lGauntlet.rotation.z = -0.25;
  leftArm.add(lGauntlet);

  // Right Arm poised vigilantly at side with armored gauntlet
  const rightArm = new THREE.Group();
  rightArm.position.set(0.47, 0.48, 0.02);
  rightArm.rotation.set(0.14, -0.12, -0.22);
  upperTorso.add(rightArm);

  const rUpperGeo = track(new THREE.CylinderGeometry(0.095, 0.08, 0.35, 8));
  const rUpper = new THREE.Mesh(rUpperGeo, darkArmorMat);
  rUpper.position.y = -0.17;
  rightArm.add(rUpper);

  const rGauntletGeo = track(new THREE.CylinderGeometry(0.088, 0.066, 0.34, 8));
  const rGauntlet = new THREE.Mesh(rGauntletGeo, darkArmorMat);
  rGauntlet.position.set(-0.02, -0.46, 0.08);
  rGauntlet.rotation.x = -0.34;
  rightArm.add(rGauntlet);

  const rClawGeo = track(new THREE.OctahedronGeometry(0.085, 0));
  const rClaw = new THREE.Mesh(rClawGeo, silverTrimMat);
  rClaw.position.set(-0.02, -0.64, 0.14);
  rightArm.add(rClaw);

  // 7. Billowing Tattered Cloak (Vertex-animated with zero loop allocations)
  const cloakGeo = track(new THREE.PlaneGeometry(1.18, 1.72, 16, 20));
  const cloakPosAttr = cloakGeo.attributes.position;
  const cloakBasePositions = new Float32Array(cloakPosAttr.array.length);
  for (let i = 0; i < cloakPosAttr.count; i++) {
    const x = cloakPosAttr.getX(i);
    const y = cloakPosAttr.getY(i);
    // Taper narrow at shoulders (top), flare wide at bottom
    const normY = (0.86 - y) / 1.72; // 0 at top, 1 at bottom
    const widthScale = 0.56 + normY * 0.78;
    const zCurve = -0.18 - normY * 0.52;
    // Slight tattered hem wave
    const hemY = normY > 0.88 ? y + Math.sin(x * 11) * 0.06 : y;
    cloakPosAttr.setXYZ(i, x * widthScale, hemY, zCurve);
  }
  cloakBasePositions.set(cloakPosAttr.array as Float32Array);
  cloakGeo.computeVertexNormals();

  const cloakMesh = new THREE.Mesh(cloakGeo, capeMat);
  cloakMesh.position.set(0, -0.24, -0.1);
  cloakMesh.castShadow = !isSoftwareGl;
  upperTorso.add(cloakMesh);

  // --- Rising Glowing Silver & Red Embers ---
  const emberCount = 140;
  const emberPositions = new Float32Array(emberCount * 3);
  const emberColors = new Float32Array(emberCount * 3);
  const emberSpeeds = new Float32Array(emberCount);
  const emberPhases = new Float32Array(emberCount);

  for (let i = 0; i < emberCount; i++) {
    emberPositions[i * 3] = (Math.random() - 0.35) * 9.5;
    emberPositions[i * 3 + 1] = Math.random() * 4.5;
    emberPositions[i * 3 + 2] = (Math.random() - 0.5) * 7.0;
    emberSpeeds[i] = 0.25 + Math.random() * 0.65;
    emberPhases[i] = Math.random() * Math.PI * 2;

    const isSilver = i % 4 === 0;
    if (isSilver) {
      emberColors[i * 3] = 0.85;
      emberColors[i * 3 + 1] = 0.9;
      emberColors[i * 3 + 2] = 1.0;
    } else {
      emberColors[i * 3] = 1.0;
      emberColors[i * 3 + 1] = 0.16 + Math.random() * 0.22;
      emberColors[i * 3 + 2] = 0.22;
    }
  }

  const emberGeo = track(new THREE.BufferGeometry());
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPositions, 3));
  emberGeo.setAttribute('color', new THREE.BufferAttribute(emberColors, 3));

  const emberMat = track(
    new THREE.PointsMaterial({
      size: 0.13,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const embers = new THREE.Points(emberGeo, emberMat);
  scene.add(embers);

  // --- Atmospheric Crimson Mist Ring at Dais ---
  const mistGeo = track(new THREE.RingGeometry(0.95, 2.55, 48));
  const mistMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xb81028,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const mistRing = new THREE.Mesh(mistGeo, mistMat);
  mistRing.rotation.x = -Math.PI / 2;
  mistRing.position.set(1.08, 0.025, 0);
  scene.add(mistRing);

  // Pre-compile shaders on hardware WebGL for silky first frame
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // --- Pointer Parallax & Animation Loop ---
  let targetTiltX = 0;
  let targetTiltY = 0;
  let currentTiltX = 0;
  let currentTiltY = 0;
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
    currentTiltX = THREE.MathUtils.damp(currentTiltX, targetTiltX, 4.2, dt);
    currentTiltY = THREE.MathUtils.damp(currentTiltY, targetTiltY, 4.2, dt);

    // Subtle cinematic camera breathing & pointer parallax
    const camDriftX = Math.sin(elapsed * 0.35) * 0.08 + currentTiltX * 0.24;
    const camDriftY = Math.sin(elapsed * 0.5) * 0.035 - currentTiltY * 0.14;
    camera.position.set(-0.35 + camDriftX, 1.72 + camDriftY, 5.15);
    _tmpVec.set(0.78 + currentTiltX * 0.08, 1.52 - currentTiltY * 0.05, 0);
    camera.lookAt(_tmpVec);

    // Knight heroic idle breathing & subtle turn
    upperTorso.position.y = 1.18 + Math.sin(elapsed * 1.45) * 0.012;
    headGroup.rotation.y = 0.14 + Math.sin(elapsed * 0.6) * 0.04 + currentTiltX * 0.08;
    headGroup.rotation.x = 0.05 + Math.sin(elapsed * 1.1) * 0.018 - currentTiltY * 0.05;

    // Cloak wind ripple
    const cloakAttr = cloakGeo.attributes.position;
    for (let i = 0; i < cloakAttr.count; i++) {
      const bx = cloakBasePositions[i * 3];
      const by = cloakBasePositions[i * 3 + 1];
      const bz = cloakBasePositions[i * 3 + 2];
      const normY = Math.max(0, (0.86 - by) / 1.72);
      const wave =
        Math.sin(elapsed * 2.2 - normY * 4.4 + bx * 2.5) * 0.12 * normY * normY +
        Math.cos(elapsed * 1.3 + bx * 3.1) * 0.04 * normY;
      cloakAttr.setXYZ(i, bx + wave * 0.25, by, bz + wave);
    }
    cloakAttr.needsUpdate = true;

    // Crimson & silver lighting pulse
    const pulse = 0.85 + Math.sin(elapsed * 2.4) * 0.18;
    crimsonGlowMat.emissiveIntensity = 3.1 * pulse;
    crimsonCoreLight.intensity = 3.0 * pulse;
    silverRuneMat.emissiveIntensity = 1.6 + Math.cos(elapsed * 1.7) * 0.25;
    mistMat.opacity = 0.1 + Math.sin(elapsed * 1.5) * 0.03;

    // Embers rise & swirl
    const eAttr = emberGeo.attributes.position;
    for (let i = 0; i < emberCount; i++) {
      const idx = i * 3;
      let y = emberPositions[idx + 1] + emberSpeeds[i] * dt;
      let x = emberPositions[idx] + Math.sin(elapsed * 1.3 + emberPhases[i]) * 0.14 * dt;
      if (y > 4.6) {
        y = 0.05;
        x = (Math.random() - 0.35) * 9.5;
      }
      emberPositions[idx] = x;
      emberPositions[idx + 1] = y;
    }
    eAttr.needsUpdate = true;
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
    setPointerTilt(nx: number, ny: number) {
      targetTiltX = THREE.MathUtils.clamp(nx, -1, 1);
      targetTiltY = THREE.MathUtils.clamp(ny, -1, 1);
    },
    resize(width: number, height: number) {
      if (disposed) return;
      const w = Math.max(1, width);
      const h = Math.max(1, height);
      camera.aspect = w / h;
      // Slightly pull camera back on narrower aspect ratios so knight stays well-framed
      camera.fov = w / h < 1.55 ? 43 : 39;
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
