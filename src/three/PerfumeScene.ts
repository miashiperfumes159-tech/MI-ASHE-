import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { MIASHE_LOGO_URL, type Perfume } from '../data/perfumes';

export type LightingMood = 'obsidian' | 'champagne' | 'velvet';

export interface PerfumeSceneOptions {
  container: HTMLElement;
  initialPerfume: Perfume;
  mode: 'scroll' | 'inspect';
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

// Pre-allocated scratch helpers (zero GC inside animation loop)
const _targetColor = new THREE.Color();
const _targetAtten = new THREE.Color();
const _targetRim = new THREE.Color();
const _targetParticle = new THREE.Color();
const _dummy = new THREE.Object3D();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createMarbleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0E0D0C';
  ctx.fillRect(0, 0, size, size);

  // Subtle dark marble tonal variation
  for (let i = 0; i < 12; i++) {
    const g = ctx.createRadialGradient(
      (i * 97) % size,
      (i * 151) % size,
      10,
      (i * 97) % size,
      (i * 151) % size,
      140
    );
    g.addColorStop(0, 'rgba(38, 34, 28, 0.35)');
    g.addColorStop(1, 'rgba(14, 13, 12, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  // Fine gold & ivory Nero Marquina veins
  ctx.lineCap = 'round';
  for (let v = 0; v < 9; v++) {
    ctx.beginPath();
    let x = ((v * 73) % size);
    let y = 0;
    ctx.moveTo(x, y);
    for (let s = 0; s < 14; s++) {
      x += Math.sin(s * 0.9 + v * 2.1) * 28 + 14;
      y += size / 13;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = v % 3 === 0 ? 'rgba(212, 175, 55, 0.22)' : 'rgba(220, 212, 198, 0.08)';
    ctx.lineWidth = v % 3 === 0 ? 1.4 : 0.9;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.35)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowHaloTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 240, 210, 0.42)');
  grad.addColorStop(0.4, 'rgba(212, 175, 55, 0.14)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlassReflectionStripTexture(): THREE.CanvasTexture {
  const w = 64;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const hGrad = ctx.createLinearGradient(0, 0, w, 0);
  hGrad.addColorStop(0, 'rgba(255, 248, 228, 0)');
  hGrad.addColorStop(0.28, 'rgba(255, 246, 218, 0.28)');
  hGrad.addColorStop(0.5, 'rgba(255, 252, 240, 0.92)');
  hGrad.addColorStop(0.72, 'rgba(255, 232, 178, 0.32)');
  hGrad.addColorStop(1, 'rgba(255, 248, 228, 0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, w, h);

  // Softly fade top and bottom ends into the bevels
  ctx.globalCompositeOperation = 'destination-in';
  const vGrad = ctx.createLinearGradient(0, 0, 0, h);
  vGrad.addColorStop(0, 'rgba(255,255,255,0)');
  vGrad.addColorStop(0.14, 'rgba(255,255,255,0.92)');
  vGrad.addColorStop(0.52, 'rgba(255,255,255,1)');
  vGrad.addColorStop(0.88, 'rgba(255,255,255,0.75)');
  vGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGoldSheenTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);
  const grad = ctx.createLinearGradient(w * 0.25, 0, w * 0.75, h);
  grad.addColorStop(0, 'rgba(255, 234, 176, 0)');
  grad.addColorStop(0.38, 'rgba(255, 226, 150, 0)');
  grad.addColorStop(0.47, 'rgba(255, 238, 184, 0.34)');
  grad.addColorStop(0.5, 'rgba(255, 250, 226, 0.62)');
  grad.addColorStop(0.53, 'rgba(235, 194, 96, 0.30)');
  grad.addColorStop(0.62, 'rgba(255, 226, 150, 0)');
  grad.addColorStop(1, 'rgba(255, 234, 176, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(0.65, 1);
  return tex;
}

export class PerfumeSceneController {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls | null = null;
  private isSoftwareGl: boolean;
  private mode: 'scroll' | 'inspect';

  private rootGroup: THREE.Group;
  private bottleGroup: THREE.Group;
  private capGroup: THREE.Group;
  private collarGroup: THREE.Group;
  private atomizerGroup: THREE.Group;
  private liquidMat: THREE.MeshPhysicalMaterial;
  private glassMat: THREE.MeshPhysicalMaterial;
  private puntMat: THREE.MeshPhysicalMaterial;
  private rimLight: THREE.DirectionalLight;
  private goldRimLight: THREE.DirectionalLight;
  private goldSpecLight: THREE.PointLight;
  private backPointLight: THREE.PointLight;
  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private haloMat: THREE.MeshBasicMaterial;
  private labelSheenTex: THREE.CanvasTexture;
  private labelSheenMat: THREE.MeshBasicMaterial;
  private leftGlassSpecMat: THREE.MeshBasicMaterial;
  private rightGlassSpecMat: THREE.MeshBasicMaterial;
  private plinthGroup: THREE.Group;

  private labelCanvas: HTMLCanvasElement;
  private labelCtx: CanvasRenderingContext2D;
  private labelTexture: THREE.CanvasTexture;
  private logoImg: HTMLImageElement | null = null;
  private logoLoaded = false;

  private botanicalGroup: THREE.Group;
  private botanicalMeshes: Array<{
    mesh: THREE.Mesh;
    radius: number;
    angle: number;
    height: number;
    speed: number;
    tiltX: number;
    tiltZ: number;
    bobPhase: number;
  }> = [];

  private particleMesh: THREE.InstancedMesh;
  private particleData: Array<{
    angle: number;
    radius: number;
    y: number;
    speed: number;
    drift: number;
    scale: number;
  }> = [];

  private activePerfume: Perfume;
  private activeVolumeLabel = '100 ML';
  private scrollProgress = 0;
  private pointerX = 0;
  private pointerY = 0;
  private targetScale = 1.0;
  private currentScale = 1.0;
  private targetExplode = 0;
  private currentExplode = 0;
  private targetMood: LightingMood = 'obsidian';
  private currentCapSpin = 0;
  private disposed = false;
  private frameId = 0;
  private startTime = performance.now();
  private lastTime = performance.now();
  private resizeObserver: ResizeObserver;
  private maxAnisotropy: number;

  private disposables: Array<{ dispose: () => void }> = [];

  constructor(opts: PerfumeSceneOptions) {
    this.container = opts.container;
    this.activePerfume = opts.initialPerfume;
    this.mode = opts.mode;
    this.isSoftwareGl = detectSoftwareGl();

    // Renderer setup per modern Three.js directives
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x000000, 0);

    this.maxAnisotropy = Math.min(this.renderer.capabilities.getMaxAnisotropy(), 8);

    const width = Math.max(this.container.clientWidth, 300);
    const height = Math.max(this.container.clientHeight, 300);
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    // WebGL context safety handlers
    const onLost = (e: Event) => {
      e.preventDefault();
      opts.onContextLost?.();
    };
    const onRestored = () => {
      opts.onContextRestored?.();
    };
    this.renderer.domElement.addEventListener('webglcontextlost', onLost, false);
    this.renderer.domElement.addEventListener('webglcontextrestored', onRestored, false);

    // Scene & Studio Environment
    this.scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = envTarget.texture;
    this.disposables.push(envTarget);
    pmremGenerator.dispose();

    // Camera (framed boldly so the bottle commands the stage)
    this.camera = new THREE.PerspectiveCamera(this.mode === 'inspect' ? 31 : 33, width / height, 0.1, 60);
    if (this.mode === 'inspect') {
      this.camera.position.set(0.42, 1.38, 5.45);
    } else {
      this.camera.position.set(0, 1.24, 5.75);
    }
    this.camera.lookAt(0, 1.02, 0);

    // OrbitControls only in inspect mode
    if (this.mode === 'inspect') {
      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.target.set(0, 1.02, 0);
      this.controls.enablePan = false;
      this.controls.enableDamping = !this.isSoftwareGl;
      this.controls.dampingFactor = 0.06;
      this.controls.minDistance = 3.8;
      this.controls.maxDistance = 8.8;
      this.controls.minPolarAngle = Math.PI * 0.18;
      this.controls.maxPolarAngle = Math.PI * 0.56;
      this.controls.update();
    }

    // Studio 3-point Lighting + Softboxes
    this.hemiLight = new THREE.HemisphereLight(0xdce4f5, 0x261d14, 0.85);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff1d6, 2.4);
    this.keyLight.position.set(4.5, 6.5, 5.2);
    if (!this.isSoftwareGl) {
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.set(1024, 1024);
      this.keyLight.shadow.camera.near = 1;
      this.keyLight.shadow.camera.far = 20;
      const d = 3.6;
      this.keyLight.shadow.camera.left = -d;
      this.keyLight.shadow.camera.right = d;
      this.keyLight.shadow.camera.top = d;
      this.keyLight.shadow.camera.bottom = -d;
      this.keyLight.shadow.bias = -0.0005;
      this.keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(this.keyLight);

    const fillLight = new THREE.DirectionalLight(0xffe4b8, 0.9);
    fillLight.position.set(-4.5, 2.2, 3.8);
    this.scene.add(fillLight);

    this.rimLight = new THREE.DirectionalLight(this.activePerfume.visual.rimLightHex, 2.65);
    this.rimLight.position.set(-2.5, 3.4, -4.5);
    this.scene.add(this.rimLight);

    // Subtle champagne-gold grazing rim separating the right bevel from dark backdrops
    this.goldRimLight = new THREE.DirectionalLight(0xffe094, 1.45);
    this.goldRimLight.position.set(3.8, 1.5, -3.1);
    this.scene.add(this.goldRimLight);

    // Sweeping champagne-gold specular point light gliding across cap, collar & glass bevels
    this.goldSpecLight = new THREE.PointLight(0xffe9a6, 6.2, 12, 2);
    this.goldSpecLight.position.set(1.8, 2.6, 2.8);
    this.scene.add(this.goldSpecLight);

    this.backPointLight = new THREE.PointLight(this.activePerfume.visual.liquidHex, 8.8, 14, 2);
    this.backPointLight.position.set(0, 1.0, -2.2);
    this.scene.add(this.backPointLight);

    // Authentic elongated studio softbox reflections (GPU only)
    if (!this.isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const leftStrip = new THREE.RectAreaLight(0xfff7e6, 5.8, 0.9, 4.6);
      leftStrip.position.set(-3.4, 2.0, 2.1);
      leftStrip.lookAt(0, 1.0, 0);
      this.scene.add(leftStrip);

      const rightStrip = new THREE.RectAreaLight(0xffe6b8, 5.0, 0.65, 4.4);
      rightStrip.position.set(3.2, 2.1, 2.4);
      rightStrip.lookAt(0, 1.0, 0);
      this.scene.add(rightStrip);

      const topStrip = new THREE.RectAreaLight(0xfff3d1, 4.6, 3.2, 0.52);
      topStrip.position.set(0, 4.6, 1.6);
      topStrip.lookAt(0, 1.35, 0);
      this.scene.add(topStrip);
    }

    // Backlight luminous radial halo plane behind the flacon
    const haloTex = createGlowHaloTexture();
    this.disposables.push(haloTex);
    this.haloMat = new THREE.MeshBasicMaterial({
      map: haloTex,
      color: new THREE.Color(this.activePerfume.visual.liquidHex),
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const haloGeo = new THREE.PlaneGeometry(5.6, 5.6);
    const haloPlane = new THREE.Mesh(haloGeo, this.haloMat);
    haloPlane.position.set(0, 1.15, -1.75);
    this.scene.add(haloPlane);
    this.disposables.push(haloGeo, this.haloMat);

    // Hierarchy groups
    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    // Label texture setup (real Mia She logo painted onto ivory gold-framed foil label)
    this.labelCanvas = document.createElement('canvas');
    this.labelCanvas.width = 512;
    this.labelCanvas.height = 512;
    this.labelCtx = this.labelCanvas.getContext('2d')!;
    this.labelTexture = new THREE.CanvasTexture(this.labelCanvas);
    this.labelTexture.colorSpace = THREE.SRGBColorSpace;
    this.labelTexture.anisotropy = this.maxAnisotropy;
    this.disposables.push(this.labelTexture);

    // Load the real supplied Mia She logo image
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.logoImg = img;
      this.logoLoaded = true;
      this.redrawLabel();
    };
    img.src = MIASHE_LOGO_URL;
    this.redrawLabel();

    // Shared luxury materials with crisp champagne-gold specular highlights
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6bf5a,
      metalness: 0.98,
      roughness: 0.1,
      anisotropy: 0.85,
      anisotropyRotation: 0.25,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
      specularColor: new THREE.Color(0xfff3c8),
      specularIntensity: 1.0,
      envMapIntensity: 1.95,
    });
    const brushedGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xd1a843,
      metalness: 0.95,
      roughness: 0.21,
      anisotropy: 0.92,
      anisotropyRotation: Math.PI * 0.5,
      clearcoat: 0.45,
      clearcoatRoughness: 0.22,
      specularColor: new THREE.Color(0xffeaa8),
      specularIntensity: 0.95,
      envMapIntensity: 1.7,
    });
    const crimsonEnamelMat = new THREE.MeshPhysicalMaterial({
      color: 0x9b1818,
      metalness: 0.25,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      specularColor: new THREE.Color(0xffe8c0),
      specularIntensity: 0.95,
      envMapIntensity: 1.55,
    });
    this.liquidMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(this.activePerfume.visual.liquidHex),
      attenuationColor: new THREE.Color(this.activePerfume.visual.attenuationHex),
      attenuationDistance: 1.2,
      roughness: 0.05,
      metalness: 0.02,
      transmission: this.isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: this.isSoftwareGl ? 0.96 : 0.95,
      ior: 1.36,
      thickness: 0.9,
      clearcoat: 0.95,
      clearcoatRoughness: 0.04,
      specularColor: new THREE.Color(0xffecc0),
      specularIntensity: 0.9,
      envMapIntensity: 1.65,
    });
    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.03,
      metalness: 0.0,
      transmission: this.isSoftwareGl ? 0 : 0.95,
      transparent: true,
      opacity: this.isSoftwareGl ? 0.36 : 1.0,
      ior: 1.54,
      thickness: 1.45,
      attenuationColor: new THREE.Color(0xf8f3e8),
      attenuationDistance: 3.5,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      specularColor: new THREE.Color(0xfff5d8),
      specularIntensity: 1.0,
      iridescence: 0.16,
      iridescenceIOR: 1.32,
      iridescenceThicknessRange: [120, 380],
      depthWrite: false,
      envMapIntensity: 1.95,
    });
    this.puntMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4ece0,
      roughness: 0.05,
      metalness: 0.0,
      transmission: this.isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: this.isSoftwareGl ? 0.44 : 0.92,
      ior: 1.56,
      thickness: 1.8,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      specularColor: new THREE.Color(0xfff0c8),
      specularIntensity: 1.0,
      envMapIntensity: 1.75,
    });
    this.disposables.push(goldMat, brushedGoldMat, crimsonEnamelMat, this.liquidMat, this.glassMat, this.puntMat);

    // 1. Luxury Black Marble Plinth + Gold Bezel + Contact Shadow
    this.plinthGroup = new THREE.Group();
    const marbleTex = createMarbleTexture(this.maxAnisotropy);
    const marbleGeo = new THREE.CylinderGeometry(1.78, 1.86, 0.22, 64);
    const marbleMat = new THREE.MeshPhysicalMaterial({
      map: marbleTex,
      roughness: 0.18,
      metalness: 0.12,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    });
    const plinthMesh = new THREE.Mesh(marbleGeo, marbleMat);
    plinthMesh.position.y = -0.11;
    plinthMesh.receiveShadow = true;
    this.plinthGroup.add(plinthMesh);

    const bezelGeo = new THREE.TorusGeometry(1.785, 0.022, 20, 96);
    const bezelMesh = new THREE.Mesh(bezelGeo, goldMat);
    bezelMesh.rotation.x = Math.PI / 2;
    bezelMesh.position.y = -0.004;
    this.plinthGroup.add(bezelMesh);

    const lowerBezelGeo = new THREE.TorusGeometry(1.86, 0.018, 16, 96);
    const lowerBezel = new THREE.Mesh(lowerBezelGeo, brushedGoldMat);
    lowerBezel.rotation.x = Math.PI / 2;
    lowerBezel.position.y = -0.21;
    this.plinthGroup.add(lowerBezel);

    const contactGeo = new THREE.PlaneGeometry(2.55, 1.85);
    const contactTex = createContactShadowTexture();
    const contactMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const contactPlane = new THREE.Mesh(contactGeo, contactMat);
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = 0.006;
    this.plinthGroup.add(contactPlane);

    this.rootGroup.add(this.plinthGroup);
    this.disposables.push(marbleTex, marbleGeo, marbleMat, bezelGeo, lowerBezelGeo, contactGeo, contactTex, contactMat);

    // 2. Composite Multi-Part Perfume Bottle (12+ parts, grounded bottom-center at y = 0.01)
    this.bottleGroup = new THREE.Group();
    this.bottleGroup.position.y = 0.01;
    this.rootGroup.add(this.bottleGroup);

    // Part A: Thick recessed crystal base punt
    const puntGeo = new RoundedBoxGeometry(1.36, 0.28, 0.84, 5, 0.08);
    const puntMesh = new THREE.Mesh(puntGeo, this.puntMat);
    puntMesh.position.y = 0.14;
    puntMesh.renderOrder = 2;
    puntMesh.castShadow = true;
    this.bottleGroup.add(puntMesh);

    // Part B: Thin gold inlay trim hugging the base punt
    const baseBandGeo = new RoundedBoxGeometry(1.42, 0.035, 0.9, 3, 0.015);
    const baseBand = new THREE.Mesh(baseBandGeo, brushedGoldMat);
    baseBand.position.y = 0.025;
    baseBand.renderOrder = 3;
    this.bottleGroup.add(baseBand);

    // Part C: Inner glowing liquid chamber
    const liquidGeo = new RoundedBoxGeometry(1.22, 1.48, 0.7, 5, 0.1);
    const liquidMesh = new THREE.Mesh(liquidGeo, this.liquidMat);
    liquidMesh.position.y = 1.02;
    liquidMesh.renderOrder = 1;
    this.bottleGroup.add(liquidMesh);

    // Liquid top meniscus gleam plate
    const meniscusGeo = new RoundedBoxGeometry(1.2, 0.03, 0.68, 3, 0.012);
    const meniscusMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      metalness: 0.15,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    const meniscusMesh = new THREE.Mesh(meniscusGeo, meniscusMat);
    meniscusMesh.position.y = 1.76;
    meniscusMesh.renderOrder = 2;
    this.bottleGroup.add(meniscusMesh);

    // Part D: Internal delicate crystal/gold dip-tube
    const tubeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.98, 0),
      new THREE.Vector3(0.01, 1.35, 0.02),
      new THREE.Vector3(0.05, 0.55, 0.04),
      new THREE.Vector3(0.08, 0.28, 0.05),
    ]);
    const tubeGeo = new THREE.TubeGeometry(tubeCurve, 24, 0.014, 10, false);
    const tubeMat = new THREE.MeshPhysicalMaterial({
      color: 0xfaf0d7,
      roughness: 0.25,
      metalness: 0.45,
      transparent: true,
      opacity: 0.62,
    });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    tubeMesh.renderOrder = 2;
    this.bottleGroup.add(tubeMesh);

    // Part E: Outer heavy beveled crystal flacon shell
    const glassGeo = new RoundedBoxGeometry(1.48, 1.96, 0.96, 6, 0.16);
    const glassMesh = new THREE.Mesh(glassGeo, this.glassMat);
    glassMesh.position.y = 0.99;
    glassMesh.renderOrder = 4;
    glassMesh.castShadow = true;
    this.bottleGroup.add(glassMesh);

    // Subtle beveled vertical studio glass specular reflection strips
    const stripTex = createGlassReflectionStripTexture();
    const specStripGeo = new THREE.PlaneGeometry(0.11, 1.56);
    this.leftGlassSpecMat = new THREE.MeshBasicMaterial({
      map: stripTex,
      color: 0xfff6dd,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const leftGlassSpec = new THREE.Mesh(specStripGeo, this.leftGlassSpecMat);
    leftGlassSpec.position.set(-0.56, 0.99, 0.486);
    leftGlassSpec.renderOrder = 7;
    this.bottleGroup.add(leftGlassSpec);

    this.rightGlassSpecMat = new THREE.MeshBasicMaterial({
      map: stripTex,
      color: 0xffebb8,
      transparent: true,
      opacity: 0.19,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const rightGlassSpec = new THREE.Mesh(specStripGeo, this.rightGlassSpecMat);
    rightGlassSpec.scale.x = 0.68;
    rightGlassSpec.position.set(0.58, 0.99, 0.486);
    rightGlassSpec.renderOrder = 7;
    this.bottleGroup.add(rightGlassSpec);
    this.disposables.push(stripTex, specStripGeo, this.leftGlassSpecMat, this.rightGlassSpecMat);

    // Part F: Front embossed gold-bordered Mia She Label
    const labelBackingGeo = new THREE.PlaneGeometry(0.96, 0.96);
    const labelBackingMat = new THREE.MeshPhysicalMaterial({
      color: 0xe3be58,
      metalness: 0.96,
      roughness: 0.14,
      clearcoat: 0.65,
      clearcoatRoughness: 0.14,
      specularColor: new THREE.Color(0xfff2c2),
      specularIntensity: 1.0,
      envMapIntensity: 1.85,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const labelBacking = new THREE.Mesh(labelBackingGeo, labelBackingMat);
    labelBacking.position.set(0, 1.0, 0.483);
    labelBacking.renderOrder = 5;
    this.bottleGroup.add(labelBacking);

    const labelGeo = new THREE.PlaneGeometry(0.91, 0.91);
    const labelMat = new THREE.MeshStandardMaterial({
      map: this.labelTexture,
      roughness: 0.48,
      metalness: 0.14,
      envMapIntensity: 1.25,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.set(0, 1.0, 0.488);
    labelMesh.renderOrder = 6;
    this.bottleGroup.add(labelMesh);

    // Subtle animated diagonal champagne-gold foil specular sweep over the label
    this.labelSheenTex = createGoldSheenTexture();
    const sheenGeo = new THREE.PlaneGeometry(0.91, 0.91);
    this.labelSheenMat = new THREE.MeshBasicMaterial({
      map: this.labelSheenTex,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    const labelSheen = new THREE.Mesh(sheenGeo, this.labelSheenMat);
    labelSheen.position.set(0, 1.0, 0.491);
    labelSheen.renderOrder = 8;
    this.bottleGroup.add(labelSheen);
    this.disposables.push(this.labelSheenTex, sheenGeo, this.labelSheenMat);

    // Mirror subtle gold emblem plate on back face
    const backPlateGeo = new THREE.PlaneGeometry(0.58, 0.16);
    const backPlate = new THREE.Mesh(backPlateGeo, brushedGoldMat);
    backPlate.position.set(0, 0.42, -0.484);
    backPlate.rotation.y = Math.PI;
    backPlate.renderOrder = 5;
    this.bottleGroup.add(backPlate);

    // Part G: Stepped brushed-gold shoulder collar (LatheGeometry)
    this.collarGroup = new THREE.Group();
    const collarPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.32, 0.0),
      new THREE.Vector2(0.33, 0.04),
      new THREE.Vector2(0.285, 0.065),
      new THREE.Vector2(0.285, 0.13),
      new THREE.Vector2(0.255, 0.16),
      new THREE.Vector2(0.23, 0.25),
      new THREE.Vector2(0.25, 0.27),
      new THREE.Vector2(0.0, 0.27),
    ];
    const collarGeo = new THREE.LatheGeometry(collarPoints, 48);
    const collarMesh = new THREE.Mesh(collarGeo, goldMat);
    collarMesh.castShadow = true;
    this.collarGroup.add(collarMesh);

    const collarRingGeo = new THREE.TorusGeometry(0.295, 0.015, 16, 48);
    const collarRing = new THREE.Mesh(collarRingGeo, brushedGoldMat);
    collarRing.rotation.x = Math.PI / 2;
    collarRing.position.y = 0.11;
    this.collarGroup.add(collarRing);

    this.collarGroup.position.y = 1.96;
    this.bottleGroup.add(this.collarGroup);

    // Part H: Precision crimped spray atomizer (visible inside Exploded View!)
    this.atomizerGroup = new THREE.Group();
    const atomGeo = new THREE.CylinderGeometry(0.16, 0.175, 0.22, 32);
    const atomMesh = new THREE.Mesh(atomGeo, brushedGoldMat);
    atomMesh.position.y = 0.11;
    this.atomizerGroup.add(atomMesh);

    const nozzleRimGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.02, 18);
    const nozzleRim = new THREE.Mesh(nozzleRimGeo, goldMat);
    nozzleRim.rotation.x = Math.PI / 2;
    nozzleRim.position.set(0, 0.14, 0.16);
    this.atomizerGroup.add(nozzleRim);

    const nozzleDotGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.024, 14);
    const nozzleDotMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.7 });
    const nozzleDot = new THREE.Mesh(nozzleDotGeo, nozzleDotMat);
    nozzleDot.rotation.x = Math.PI / 2;
    nozzleDot.position.set(0, 0.14, 0.162);
    this.atomizerGroup.add(nozzleDot);

    this.atomizerGroup.position.y = 2.18;
    this.bottleGroup.add(this.atomizerGroup);

    // Part I: Iconic sculpted spherical gold luxury cap (echoes reference video!)
    this.capGroup = new THREE.Group();
    const capProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.25, 0.05),
      new THREE.Vector2(0.20, 0.09),
      new THREE.Vector2(0.29, 0.17),
      new THREE.Vector2(0.365, 0.29),
      new THREE.Vector2(0.38, 0.39),
      new THREE.Vector2(0.355, 0.50),
      new THREE.Vector2(0.28, 0.61),
      new THREE.Vector2(0.16, 0.69),
      new THREE.Vector2(0.0, 0.72),
    ];
    const capGeo = new THREE.LatheGeometry(capProfile, 56);
    const capMesh = new THREE.Mesh(capGeo, goldMat);
    capMesh.castShadow = true;
    this.capGroup.add(capMesh);

    const capBeltGeo = new THREE.TorusGeometry(0.382, 0.014, 14, 56);
    const capBelt = new THREE.Mesh(capBeltGeo, brushedGoldMat);
    capBelt.rotation.x = Math.PI / 2;
    capBelt.position.y = 0.39;
    this.capGroup.add(capBelt);

    // Signature Mia She crimson enamel teardrop cabochon on cap crown
    const jewelGeo = new THREE.SphereGeometry(0.068, 24, 24);
    jewelGeo.scale(1, 0.58, 1);
    const jewelMesh = new THREE.Mesh(jewelGeo, crimsonEnamelMat);
    jewelMesh.position.y = 0.72;
    this.capGroup.add(jewelMesh);

    const jewelBezelGeo = new THREE.TorusGeometry(0.072, 0.012, 12, 32);
    const jewelBezel = new THREE.Mesh(jewelBezelGeo, goldMat);
    jewelBezel.rotation.x = Math.PI / 2;
    jewelBezel.position.y = 0.708;
    this.capGroup.add(jewelBezel);

    this.capGroup.position.y = 2.18;
    this.bottleGroup.add(this.capGroup);

    this.disposables.push(
      puntGeo,
      baseBandGeo,
      liquidGeo,
      meniscusGeo,
      meniscusMat,
      tubeGeo,
      tubeMat,
      glassGeo,
      labelBackingGeo,
      labelBackingMat,
      labelGeo,
      labelMat,
      backPlateGeo,
      collarGeo,
      collarRingGeo,
      atomGeo,
      nozzleRimGeo,
      nozzleDotGeo,
      nozzleDotMat,
      capGeo,
      capBeltGeo,
      jewelGeo,
      jewelBezelGeo
    );

    // 3. Orbiting Botanical / Aromatic 3D Accents (morph per scent!)
    this.botanicalGroup = new THREE.Group();
    this.rootGroup.add(this.botanicalGroup);
    this.rebuildBotanicals(this.activePerfume.visual.botanicalStyle, this.activePerfume.visual.accentHex);

    // 4. Instanced Rising Golden Aroma Dust (52 delicate motes, 1 draw call)
    const moteGeo = new THREE.OctahedronGeometry(0.022, 0);
    const moteMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(this.activePerfume.visual.particleHex),
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const count = 52;
    this.particleMesh = new THREE.InstancedMesh(moteGeo, moteMat, count);
    this.particleMesh.frustumCulled = false;
    for (let i = 0; i < count; i++) {
      this.particleData.push({
        angle: (i / count) * Math.PI * 2 + Math.random() * 0.6,
        radius: 1.25 + Math.random() * 1.9,
        y: Math.random() * 3.4 - 0.1,
        speed: 0.14 + Math.random() * 0.24,
        drift: (Math.random() - 0.5) * 0.18,
        scale: 0.45 + Math.random() * 1.1,
      });
    }
    this.rootGroup.add(this.particleMesh);
    this.disposables.push(moteGeo, moteMat);

    // Pre-compile shaders on GPU for zero first-frame hitch
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // ResizeObserver keeps canvas razor-sharp on viewport changes
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    // Kick off render loop
    this.tick();
  }

  private rebuildBotanicals(style: Perfume['visual']['botanicalStyle'], accentHex: string) {
    // Clean old meshes
    for (const item of this.botanicalMeshes) {
      this.botanicalGroup.remove(item.mesh);
      item.mesh.geometry.dispose();
      (item.mesh.material as THREE.Material).dispose();
    }
    this.botanicalMeshes = [];

    const specs = [
      { radius: 1.75, angle: 0.45, height: 1.45, speed: 0.22, tiltX: 0.5, tiltZ: 0.35, phase: 0.0 },
      { radius: 2.05, angle: 2.35, height: 1.85, speed: 0.18, tiltX: -0.4, tiltZ: 0.6, phase: 1.4 },
      { radius: 1.82, angle: 3.75, height: 0.92, speed: 0.25, tiltX: 0.3, tiltZ: -0.5, phase: 2.6 },
      { radius: 2.15, angle: 5.2, height: 1.28, speed: 0.2, tiltX: -0.6, tiltZ: -0.25, phase: 3.9 },
      { radius: 1.65, angle: 1.35, height: 2.32, speed: 0.27, tiltX: 0.7, tiltZ: 0.2, phase: 5.1 },
    ];

    specs.forEach((sp, idx) => {
      let geo: THREE.BufferGeometry;
      let mat: THREE.MeshPhysicalMaterial;

      if (style === 'citrus') {
        // Stylized sculpted golden citrus wheel slices
        geo = idx % 2 === 0 ? new THREE.CylinderGeometry(0.24, 0.24, 0.04, 24) : new THREE.TorusGeometry(0.18, 0.032, 12, 24, Math.PI * 1.45);
        mat = new THREE.MeshPhysicalMaterial({
          color: idx % 2 === 0 ? new THREE.Color('#E3D66B') : new THREE.Color('#9EB442'),
          roughness: 0.32,
          metalness: 0.12,
          clearcoat: 0.65,
        });
      } else if (style === 'rose' || style === 'jasmine' || style === 'saffron') {
        // Sculpted curved botanical petals
        const petalShape = new THREE.Shape();
        petalShape.moveTo(0, -0.18);
        petalShape.bezierCurveTo(0.22, -0.12, 0.26, 0.18, 0, 0.26);
        petalShape.bezierCurveTo(-0.26, 0.18, -0.22, -0.12, 0, -0.18);
        geo = new THREE.ExtrudeGeometry(petalShape, {
          depth: 0.025,
          bevelEnabled: true,
          bevelSegments: 2,
          steps: 1,
          bevelSize: 0.014,
          bevelThickness: 0.012,
        });
        geo.center();
        const petalColor =
          style === 'rose'
            ? idx % 2 === 0
              ? '#D45779'
              : '#EE9BB2'
            : style === 'jasmine'
            ? idx % 2 === 0
              ? '#F3EBD8'
              : '#DFCA8A'
            : idx % 2 === 0
            ? '#A62323'
            : '#D4AF37';
        mat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(petalColor),
          roughness: 0.38,
          metalness: style === 'saffron' && idx % 2 === 1 ? 0.78 : 0.08,
          sheen: 0.8,
          sheenColor: new THREE.Color('#FFFFFF'),
        });
      } else if (style === 'amber') {
        // Faceted glowing amber resin crystals & vanilla pods
        if (idx % 2 === 0) {
          geo = new THREE.DodecahedronGeometry(0.18, 0);
          geo.scale(1, 0.82, 0.75);
          mat = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color('#E38B2B'),
            roughness: 0.14,
            metalness: 0.06,
            transmission: this.isSoftwareGl ? 0 : 0.65,
            transparent: true,
            opacity: this.isSoftwareGl ? 0.85 : 0.95,
            clearcoat: 1.0,
          });
        } else {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.32, -0.08, 0),
            new THREE.Vector3(0, 0.06, 0.04),
            new THREE.Vector3(0.32, -0.02, -0.03),
          ]);
          geo = new THREE.TubeGeometry(curve, 16, 0.024, 8, false);
          mat = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color('#2E1A11'),
            roughness: 0.48,
            metalness: 0.12,
          });
        }
      } else {
        // Oud wood sculptural shards & gilded accents
        geo = idx % 2 === 0 ? new THREE.BoxGeometry(0.46, 0.08, 0.18) : new THREE.OctahedronGeometry(0.14, 0);
        mat = new THREE.MeshPhysicalMaterial({
          color: idx % 2 === 0 ? new THREE.Color('#3B271A') : new THREE.Color(accentHex),
          roughness: idx % 2 === 0 ? 0.72 : 0.2,
          metalness: idx % 2 === 0 ? 0.05 : 0.9,
        });
      }

      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(sp.tiltX, sp.angle, sp.tiltZ);
      this.botanicalGroup.add(mesh);
      this.botanicalMeshes.push({
        mesh,
        radius: sp.radius,
        angle: sp.angle,
        height: sp.height,
        speed: sp.speed,
        tiltX: sp.tiltX,
        tiltZ: sp.tiltZ,
        bobPhase: sp.phase,
      });
    });
  }

  private redrawLabel() {
    const ctx = this.labelCtx;
    const w = this.labelCanvas.width;
    const h = this.labelCanvas.height;

    // Textured warm ivory/champagne label paper
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#FCF8EF');
    bgGrad.addColorStop(1, this.activePerfume.visual.labelTintHex);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle linen horizontal micro-grain
    ctx.fillStyle = 'rgba(180, 155, 110, 0.05)';
    for (let y = 0; y < h; y += 6) {
      ctx.fillRect(0, y, w, 1);
    }

    // Double gold hairline border
    ctx.strokeStyle = '#C9A45C';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.strokeStyle = 'rgba(176, 136, 50, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(28, 28, w - 56, h - 56);

    // Real Mia She Logo (prominent upper two-thirds)
    if (this.logoLoaded && this.logoImg) {
      const targetW = 365;
      const targetH = (this.logoImg.height / this.logoImg.width) * targetW;
      ctx.drawImage(this.logoImg, (w - targetW) / 2, 42, targetW, targetH);
    } else {
      ctx.fillStyle = '#9B1C1C';
      ctx.font = 'italic 600 66px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Mia She', w / 2, 188);
      ctx.fillStyle = '#1C1915';
      ctx.font = '500 18px sans-serif';
      ctx.fillText('LUXURY PERFUMES', w / 2, 224);
    }

    // Fine gold divider
    ctx.strokeStyle = '#C9A45C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(96, 304);
    ctx.lineTo(w - 96, 304);
    ctx.stroke();

    // Dynamic Perfume Title
    ctx.fillStyle = '#181410';
    ctx.textAlign = 'center';
    const upperName = this.activePerfume.name.toUpperCase();
    ctx.font = upperName.length > 10 ? '600 34px Georgia, serif' : '600 44px Georgia, serif';
    ctx.fillText(upperName, w / 2, 366);

    // Concentration & Volume
    ctx.fillStyle = '#6E5A35';
    ctx.font = '600 18px sans-serif';
    ctx.fillText('EAU DE PARFUM', w / 2, 412);
    ctx.fillStyle = '#332C22';
    ctx.font = '500 16px sans-serif';
    ctx.fillText(`${this.activeVolumeLabel}  ·  MIA SHE`, w / 2, 448);

    this.labelTexture.needsUpdate = true;
  }

  public setPerfume(perfume: Perfume, volumeLabel?: string) {
    const styleChanged = perfume.visual.botanicalStyle !== this.activePerfume.visual.botanicalStyle;
    this.activePerfume = perfume;
    if (volumeLabel) this.activeVolumeLabel = volumeLabel;
    this.redrawLabel();
    if (styleChanged) {
      this.rebuildBotanicals(perfume.visual.botanicalStyle, perfume.visual.accentHex);
    }
  }

  public setVolume(volumeLabel: string, scaleFactor: number) {
    this.activeVolumeLabel = volumeLabel;
    this.targetScale = scaleFactor;
    this.redrawLabel();
  }

  public setScrollProgress(progress: number) {
    this.scrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  public setPointer(normX: number, normY: number) {
    this.pointerX = THREE.MathUtils.clamp(normX, -1, 1);
    this.pointerY = THREE.MathUtils.clamp(normY, -1, 1);
  }

  public setExploded(exploded: boolean) {
    this.targetExplode = exploded ? 1 : 0;
  }

  public setLightingMood(mood: LightingMood) {
    this.targetMood = mood;
  }

  public resetCamera() {
    if (this.controls) {
      this.camera.position.set(0.42, 1.38, 5.45);
      this.controls.target.set(0, 1.02, 0);
      this.controls.update();
    }
  }

  private handleResize() {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 240);
    const height = Math.max(this.container.clientHeight, 240);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || !gl.fenceSync) {
      this.frameId = window.setTimeout(cb, 85);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 6);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 6);
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    const elapsed = (now - this.startTime) / 1000;
    this.lastTime = now;

    // 1. Smoothly damp liquid, attenuation, rim light & particle tint
    _targetColor.set(this.activePerfume.visual.liquidHex);
    _targetAtten.set(this.activePerfume.visual.attenuationHex);
    _targetRim.set(this.activePerfume.visual.rimLightHex);
    _targetParticle.set(this.activePerfume.visual.particleHex);

    const colorLambda = 4.2;
    const k = 1 - Math.exp(-colorLambda * dt);
    this.liquidMat.color.lerp(_targetColor, k);
    this.liquidMat.attenuationColor.lerp(_targetAtten, k);
    this.rimLight.color.lerp(_targetRim, k);
    this.backPointLight.color.lerp(_targetColor, k);
    this.haloMat.color.lerp(_targetColor, k);
    (this.particleMesh.material as THREE.MeshBasicMaterial).color.lerp(_targetParticle, k);

    // 2. Smooth lighting mood damping
    const keyTarget = this.targetMood === 'champagne' ? 3.2 : this.targetMood === 'velvet' ? 1.85 : 2.45;
    const hemiTarget = this.targetMood === 'champagne' ? 1.25 : this.targetMood === 'velvet' ? 0.58 : 0.88;
    const haloTarget = this.targetMood === 'champagne' ? 0.58 : this.targetMood === 'velvet' ? 0.54 : 0.44;
    const goldSpecTarget = this.targetMood === 'champagne' ? 8.0 : this.targetMood === 'velvet' ? 5.6 : 6.4;
    const goldRimTarget = this.targetMood === 'champagne' ? 1.85 : this.targetMood === 'velvet' ? 1.55 : 1.45;
    this.keyLight.intensity = THREE.MathUtils.damp(this.keyLight.intensity, keyTarget, 4, dt);
    this.hemiLight.intensity = THREE.MathUtils.damp(this.hemiLight.intensity, hemiTarget, 4, dt);
    this.haloMat.opacity = THREE.MathUtils.damp(this.haloMat.opacity, haloTarget, 4, dt);
    this.goldSpecLight.intensity = THREE.MathUtils.damp(this.goldSpecLight.intensity, goldSpecTarget, 4, dt);
    this.goldRimLight.intensity = THREE.MathUtils.damp(this.goldRimLight.intensity, goldRimTarget, 4, dt);

    // 2b. Subtle sweeping gold specular reflection & foil glint (zero GC)
    const specWave = elapsed * 0.55;
    this.goldSpecLight.position.set(
      Math.sin(specWave) * 2.15 + this.pointerX * 0.65,
      2.25 + Math.cos(specWave * 0.7) * 0.45 - this.pointerY * 0.25,
      2.65
    );
    const sheenPhase = (elapsed * 0.16) % 1.8;
    if (sheenPhase <= 1.0) {
      this.labelSheenTex.offset.x = -0.35 + sheenPhase * 1.1;
      this.labelSheenMat.opacity = Math.sin(sheenPhase * Math.PI) * 0.34;
    } else {
      this.labelSheenMat.opacity = 0;
    }
    const edgeShimmer = Math.sin(elapsed * 0.85 + this.pointerX * 1.4);
    this.leftGlassSpecMat.opacity = 0.22 + Math.max(0, edgeShimmer) * 0.14;
    this.rightGlassSpecMat.opacity = 0.16 + Math.max(0, -edgeShimmer) * 0.14;

    // 3. Smooth bottle scale (50ml / 100ml / 10ml travel)
    this.currentScale = THREE.MathUtils.damp(this.currentScale, this.targetScale, 6, dt);
    this.bottleGroup.scale.setScalar(this.currentScale);

    // 4. Exploded Cap Animation (Inspect mode)
    this.currentExplode = THREE.MathUtils.damp(this.currentExplode, this.targetExplode, 5.5, dt);
    this.capGroup.position.y = 2.18 + this.currentExplode * 0.92;
    this.atomizerGroup.position.y = 2.18 + this.currentExplode * 0.34;
    this.collarGroup.position.y = 1.96 + this.currentExplode * 0.1;
    this.currentCapSpin = THREE.MathUtils.damp(this.currentCapSpin, this.targetExplode * Math.PI * 0.35, 5, dt);
    this.capGroup.rotation.y = this.currentCapSpin;

    // 5. Scroll choreography vs Inspect orbit
    if (this.mode === 'scroll') {
      const targetRotY = -0.22 + Math.sin(elapsed * 0.42) * 0.12 + this.pointerX * 0.28 + Math.sin(this.scrollProgress * Math.PI * 2) * 0.32;
      const targetRotX = this.pointerY * 0.08 + Math.sin(elapsed * 0.3) * 0.025;
      this.rootGroup.rotation.y = THREE.MathUtils.damp(this.rootGroup.rotation.y, targetRotY, 4.5, dt);
      this.rootGroup.rotation.x = THREE.MathUtils.damp(this.rootGroup.rotation.x, targetRotX, 4.5, dt);
      // Delicate breathing hover without floating off plinth
      this.rootGroup.position.y = Math.sin(elapsed * 0.9) * 0.04;
    } else {
      this.controls?.update();
      this.rootGroup.position.y = Math.sin(elapsed * 0.75) * 0.025;
    }

    // 6. Orbiting botanical ingredients
    for (let i = 0; i < this.botanicalMeshes.length; i++) {
      const b = this.botanicalMeshes[i];
      const theta = b.angle + elapsed * b.speed + this.scrollProgress * 2.4;
      b.mesh.position.set(
        Math.cos(theta) * b.radius,
        b.height + Math.sin(elapsed * 1.1 + b.bobPhase) * 0.14,
        Math.sin(theta) * (b.radius * 0.62) - 0.18
      );
      b.mesh.rotation.y = theta * 0.8 + elapsed * 0.35;
      b.mesh.rotation.x = b.tiltX + Math.sin(elapsed * 0.6 + b.bobPhase) * 0.2;
    }

    // 7. Rising gilded aroma dust motes (InstancedMesh, zero allocations)
    for (let i = 0; i < this.particleData.length; i++) {
      const p = this.particleData[i];
      const cycleY = ((p.y + elapsed * p.speed) % 3.6) - 0.1;
      const ang = p.angle + elapsed * p.drift;
      const pulse = 0.7 + Math.sin(elapsed * 1.8 + i) * 0.3;
      _dummy.position.set(Math.cos(ang) * p.radius, cycleY, Math.sin(ang) * p.radius * 0.72);
      _dummy.rotation.set(elapsed * 0.5 + i, elapsed * 0.3 + i, 0);
      _dummy.scale.setScalar(p.scale * pulse);
      _dummy.updateMatrix();
      this.particleMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.resizeObserver.disconnect();
    this.controls?.dispose();

    for (const item of this.botanicalMeshes) {
      item.mesh.geometry.dispose();
      (item.mesh.material as THREE.Material).dispose();
    }
    this.disposables.forEach((d) => d.dispose());
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
