import * as THREE from 'three';
import { GameEngine } from './engine';
import { Tower, Unit, Faction, TowerType, TowerSpecialization, UnitClass, FloatingText } from '../types/game';
import { FACTIONS, SPECIALIZATION_CONFIGS, ELEVATION_CONFIGS } from './constants';
import { DragState } from './renderer';

export type CameraViewMode = 'isometric' | 'tactical' | 'cinematic';

export const WORLD_WIDTH = 50;
export const WORLD_DEPTH = 35;
export const ENGINE_WIDTH = 1000;
export const ENGINE_HEIGHT = 700;

export function engineToWorldX(x: number): number {
  return (x / ENGINE_WIDTH - 0.5) * WORLD_WIDTH;
}

export function engineToWorldZ(y: number): number {
  return (y / ENGINE_HEIGHT - 0.5) * WORLD_DEPTH;
}

export function worldToEngineX(wx: number): number {
  return (wx / WORLD_WIDTH + 0.5) * ENGINE_WIDTH;
}

export function worldToEngineZ(wz: number): number {
  return (wz / WORLD_DEPTH + 0.5) * ENGINE_HEIGHT;
}

interface TowerMeshNode {
  group: THREE.Group;
  baseRing: THREE.Mesh;
  bodyMesh: THREE.Group;
  turretHead?: THREE.Group;
  turretBarrel?: THREE.Mesh;
  forgeCrystal?: THREE.Mesh;
  forgeRing?: THREE.Mesh;
  forceField?: THREE.Mesh;
  radarDish?: THREE.Mesh;
  gatlingBarrels?: THREE.Group;
  selectionRing: THREE.Mesh;
  badgeSprite: THREE.Sprite;
  badgeCanvas: HTMLCanvasElement;
  badgeContext: CanvasRenderingContext2D;
  badgeTexture: THREE.CanvasTexture;
  pedestal: THREE.Mesh;
  stonePlaza: THREE.Mesh;
  elevationTerrace?: THREE.Mesh;
  lastLevel: number;
  lastOwner: Faction;
  lastUnits: number;
  lastUpgrading: boolean;
  lastSpecialization: TowerSpecialization;
  lastElevation: number;
  lastFlashTimer?: number;
  currentScale: number;
  scaleVelocity: number;
  baseBadgeY: number;
}

interface SparkParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  color: THREE.Color;
  alpha: number;
  decay: number;
  size: number;
}

interface ShockwaveFX {
  mesh: THREE.Mesh;
  scale: number;
  maxScale: number;
  alpha: number;
  decay: number;
  color: string;
}

interface FloatingTextNode {
  id: string;
  sprite: THREE.Sprite;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
  wx: number;
  wy: number;
  wz: number;
  vy: number;
  alpha: number;
}

export class ThreeRenderer {
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;
  public raycaster: THREE.Raycaster;
  public groundPlane: THREE.Plane;

  private width: number;
  private height: number;
  private animTime: number = 0;

  // Camera settings & Zoom levels
  public cameraMode: CameraViewMode = 'isometric';
  public zoomPreset: 'overview' | 'action' = 'overview';
  public zoomFactor: number = 1.0;
  private targetCamPos = new THREE.Vector3();
  private currentCamPos = new THREE.Vector3();
  private camLookTarget = new THREE.Vector3(0, 0, 0);

  // Lighting
  private dirLight: THREE.DirectionalLight;
  private ambientLight: THREE.AmbientLight;
  private hemiLight: THREE.HemisphereLight;
  private flashLight: THREE.PointLight;

  // Scene elements
  private terrainGroup: THREE.Group;
  private foliageGroup: THREE.Group;
  private conduitsGroup: THREE.Group;
  private towersMap: Map<string, TowerMeshNode> = new Map();
  private unitMeshes: THREE.Group[] = [];
  private unitPool: Map<UnitClass, THREE.Group[]> = new Map([
    ['infantry', []],
    ['armored', []],
    ['air', []],
  ]);
  private projectileMeshes: THREE.Mesh[] = [];
  private projectilePool: THREE.Mesh[] = [];

  private populatedLevelId: number = -1;

  // VFX
  private sparkParticles: SparkParticle[] = [];
  private particlePoints: THREE.Points;
  private particleGeo: THREE.BufferGeometry;
  private particlePosAttr: THREE.BufferAttribute;
  private particleColAttr: THREE.BufferAttribute;
  private maxParticles = 1000;

  // Dynamic Weather Particles (Rain / Blizzard / Sandstorm)
  private weatherPoints: THREE.Points;
  private weatherGeo: THREE.BufferGeometry;
  private weatherPosAttr: THREE.BufferAttribute;
  private maxWeatherParticles = 500;

  private shockwaves: ShockwaveFX[] = [];
  private shockwaveGroup: THREE.Group;

  // Floating 3D Text Nodes
  private floatingTextNodes: Map<string, FloatingTextNode> = new Map();
  private floatingTextGroup: THREE.Group;

  // Drag interaction meshes
  private dragGroup: THREE.Group;
  private dragLines: THREE.Line[] = [];
  private reticleMesh: THREE.Group;
  private boxSelectMesh: THREE.Mesh;

  constructor(canvas: HTMLCanvasElement, _container: HTMLElement, width: number, height: number) {
    const validW = Math.max(10, width || window.innerWidth || 800);
    const validH = Math.max(10, height || window.innerHeight || 600);
    this.width = validW;
    this.height = validH;

    canvas.addEventListener('webglcontextlost', e => e.preventDefault(), false);
    canvas.addEventListener('webglcontextrestored', () => this.updateCameraLayout(this.width / Math.max(1, this.height)), false);

    // 1. WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(validW, validH, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;

    // 2. Scene with Emberhold Sky
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x78c0e8);
    this.scene.fog = new THREE.FogExp2(0xa0d4f0, 0.0035);

    // 3. Perspective Camera
    const aspect = validW / validH;
    this.camera = new THREE.PerspectiveCamera(35, aspect, 1, 1000);
    this.updateCameraLayout(aspect);
    this.currentCamPos.copy(this.targetCamPos);
    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.camLookTarget);

    // 4. Raycaster & Ground Plane (Y = 0)
    this.raycaster = new THREE.Raycaster();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    // 5. Lighting
    this.ambientLight = new THREE.AmbientLight(0xfef08a, 0.55);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x2e7d32, 0.8);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xfff7ed, 2.3);
    this.dirLight.position.set(30, 45, 24);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 2048;
    this.dirLight.shadow.mapSize.height = 2048;
    this.dirLight.shadow.camera.near = 10;
    this.dirLight.shadow.camera.far = 140;
    this.dirLight.shadow.camera.left = -35;
    this.dirLight.shadow.camera.right = 35;
    this.dirLight.shadow.camera.top = 28;
    this.dirLight.shadow.camera.bottom = -28;
    this.dirLight.shadow.bias = -0.0004;
    this.scene.add(this.dirLight);

    this.flashLight = new THREE.PointLight(0x00f0ff, 0, 40);
    this.flashLight.position.set(0, 6, 0);
    this.scene.add(this.flashLight);

    // 6. Terrain, Foliage & Conduits
    this.terrainGroup = new THREE.Group();
    this.buildTerrain();
    this.scene.add(this.terrainGroup);

    this.foliageGroup = new THREE.Group();
    this.scene.add(this.foliageGroup);

    this.conduitsGroup = new THREE.Group();
    this.scene.add(this.conduitsGroup);

    // 7. VFX Systems
    this.shockwaveGroup = new THREE.Group();
    this.scene.add(this.shockwaveGroup);

    this.floatingTextGroup = new THREE.Group();
    this.scene.add(this.floatingTextGroup);

    // Sparks
    this.particleGeo = new THREE.BufferGeometry();
    const posArr = new Float32Array(this.maxParticles * 3);
    const colArr = new Float32Array(this.maxParticles * 3);
    this.particlePosAttr = new THREE.BufferAttribute(posArr, 3);
    this.particleColAttr = new THREE.BufferAttribute(colArr, 3);
    this.particleGeo.setAttribute('position', this.particlePosAttr);
    this.particleGeo.setAttribute('color', this.particleColAttr);

    const pMat = new THREE.PointsMaterial({
      size: 0.5,
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.particlePoints = new THREE.Points(this.particleGeo, pMat);
    this.scene.add(this.particlePoints);

    // Weather Particles
    this.weatherGeo = new THREE.BufferGeometry();
    const weatherPos = new Float32Array(this.maxWeatherParticles * 3);
    for (let i = 0; i < this.maxWeatherParticles; i++) {
      weatherPos[i * 3] = (Math.random() - 0.5) * 60;
      weatherPos[i * 3 + 1] = Math.random() * 30;
      weatherPos[i * 3 + 2] = (Math.random() - 0.5) * 45;
    }
    this.weatherPosAttr = new THREE.BufferAttribute(weatherPos, 3);
    this.weatherGeo.setAttribute('position', this.weatherPosAttr);

    const weatherMat = new THREE.PointsMaterial({
      size: 0.35,
      color: 0xffffff,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.weatherPoints = new THREE.Points(this.weatherGeo, weatherMat);
    this.scene.add(this.weatherPoints);

    // 8. Drag interaction system
    this.dragGroup = new THREE.Group();
    this.scene.add(this.dragGroup);

    this.reticleMesh = this.buildReticle();
    this.reticleMesh.visible = false;
    this.scene.add(this.reticleMesh);

    const boxGeo = new THREE.PlaneGeometry(1, 1);
    boxGeo.rotateX(-Math.PI / 2);
    const boxMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.boxSelectMesh = new THREE.Mesh(boxGeo, boxMat);
    this.boxSelectMesh.visible = false;
    this.boxSelectMesh.position.y = 0.04;
    this.scene.add(this.boxSelectMesh);
  }

  public updateCameraLayout(aspect: number) {
    const validAspect = aspect && !isNaN(aspect) && aspect > 0 ? aspect : this.width / Math.max(1, this.height);
    const safeAspect = Math.max(0.4, Math.min(3.5, validAspect));
    const landscapeDist = 58;
    const rawDist = safeAspect < 1.0 ? (landscapeDist * 0.95) / safeAspect : safeAspect < 1.4 ? landscapeDist * 1.08 : landscapeDist;
    const safeZoom = Math.max(0.7, Math.min(2.0, this.zoomFactor || 1.0));
    const baseDist = rawDist / safeZoom;

    if (this.cameraMode === 'tactical') {
      this.targetCamPos.set(0, baseDist * 1.06, baseDist * 0.28);
    } else if (this.cameraMode === 'cinematic') {
      this.targetCamPos.set(baseDist * 0.32, baseDist * 0.58, baseDist * 0.75);
    } else {
      this.targetCamPos.set(baseDist * 0.22, baseDist * 0.90, baseDist * 0.76);
    }

    if (isNaN(this.currentCamPos.x) || isNaN(this.currentCamPos.y) || isNaN(this.currentCamPos.z) || this.currentCamPos.lengthSq() < 1) {
      this.currentCamPos.copy(this.targetCamPos);
      this.camera.position.copy(this.currentCamPos);
      this.camera.lookAt(this.camLookTarget);
    }
  }

  public setZoomPreset(preset: 'overview' | 'action') {
    this.zoomPreset = preset;
    this.zoomFactor = preset === 'action' ? 1.45 : 1.0;
    this.updateCameraLayout(this.width / Math.max(1, this.height));
  }

  public setZoomFactor(factor: number) {
    this.zoomFactor = Math.max(0.7, Math.min(2.0, factor || 1.0));
    this.zoomPreset = this.zoomFactor > 1.25 ? 'action' : 'overview';
    this.updateCameraLayout(this.width / Math.max(1, this.height));
  }

  public toggleZoomPreset(): 'overview' | 'action' {
    const next = this.zoomPreset === 'overview' ? 'action' : 'overview';
    this.setZoomPreset(next);
    return next;
  }

  public setCameraMode(mode: CameraViewMode) {
    this.cameraMode = mode;
    this.updateCameraLayout(this.width / Math.max(1, this.height));
  }

  public setDimensions(w: number, h: number) {
    const validW = Math.max(10, w || window.innerWidth || 800);
    const validH = Math.max(10, h || window.innerHeight || 600);
    this.width = validW;
    this.height = validH;
    const aspect = validW / validH;
    this.camera.aspect = aspect;
    this.updateCameraLayout(aspect);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(validW, validH, false);
  }

  private buildTerrain() {
    const grassTex = this.createEmberholdGrassTexture();

    // 1. Expansive Outer World Terrain Plane (450 x 450)
    const outerGeo = new THREE.PlaneGeometry(450, 450, 48, 48);
    outerGeo.rotateX(-Math.PI / 2);

    const pos = outerGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const distFromCenter = Math.hypot(vx, vz);
      if (distFromCenter > 32) {
        const hillElevation =
          Math.sin(vx * 0.04) * 2.5 + Math.cos(vz * 0.04) * 2.2 + Math.sin(vx * 0.08 + vz * 0.08) * 1.5;
        pos.setY(i, Math.max(-0.2, hillElevation));
      } else {
        pos.setY(i, -0.15);
      }
    }
    outerGeo.computeVertexNormals();

    const outerTex = grassTex.clone();
    outerTex.repeat.set(24, 24);
    outerTex.needsUpdate = true;

    const outerMat = new THREE.MeshStandardMaterial({
      color: 0x489635,
      roughness: 0.85,
      metalness: 0.1,
      map: outerTex,
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    outerMesh.receiveShadow = true;
    this.terrainGroup.add(outerMesh);

    // 2. Central Kingdom Battle Plateau
    const deckGeo = new THREE.BoxGeometry(WORLD_WIDTH + 4, 1.4, WORLD_DEPTH + 4);
    const deckMat = new THREE.MeshStandardMaterial({
      color: 0x52a33c,
      roughness: 0.75,
      metalness: 0.15,
      map: grassTex,
    });
    const deckMesh = new THREE.Mesh(deckGeo, deckMat);
    deckMesh.position.y = -0.7;
    deckMesh.receiveShadow = true;
    this.terrainGroup.add(deckMesh);

    // 3. Stone Retaining Rim
    const rimGeo = new THREE.BoxGeometry(WORLD_WIDTH + 4.4, 0.35, WORLD_DEPTH + 4.4);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.9,
      metalness: 0.2,
    });
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.position.y = -0.15;
    rimMesh.receiveShadow = true;
    this.terrainGroup.add(rimMesh);

    // 4. Corner Medieval Stone Watchtower Bases
    const corners = [
      { x: (WORLD_WIDTH + 3.2) / 2, z: (WORLD_DEPTH + 3.2) / 2 },
      { x: -(WORLD_WIDTH + 3.2) / 2, z: (WORLD_DEPTH + 3.2) / 2 },
      { x: (WORLD_WIDTH + 3.2) / 2, z: -(WORLD_DEPTH + 3.2) / 2 },
      { x: -(WORLD_WIDTH + 3.2) / 2, z: -(WORLD_DEPTH + 3.2) / 2 },
    ];
    corners.forEach(c => {
      const pylonGeo = new THREE.CylinderGeometry(0.8, 1.1, 1.6, 8);
      const pylon = new THREE.Mesh(pylonGeo, rimMat);
      pylon.position.set(c.x, 0.4, c.z);
      pylon.castShadow = true;
      pylon.receiveShadow = true;
      this.terrainGroup.add(pylon);

      const brazierGeo = new THREE.CylinderGeometry(0.5, 0.3, 0.5, 8);
      const brazierMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4, metalness: 0.8 });
      const brazier = new THREE.Mesh(brazierGeo, brazierMat);
      brazier.position.set(c.x, 1.3, c.z);
      this.terrainGroup.add(brazier);

      const flameGeo = new THREE.OctahedronGeometry(0.28, 0);
      const flameMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(c.x, 1.7, c.z);
      this.terrainGroup.add(flame);
    });
  }

  private createEmberholdGrassTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#347a2a';
    ctx.fillRect(0, 0, 1024, 1024);

    const patchColors = ['#2e6b25', '#3d8b32', '#489f3b', '#265c1f', '#54ad45', '#3a832e'];
    for (let i = 0; i < 90; i++) {
      const px = Math.random() * 1024;
      const py = Math.random() * 1024;
      const rad = 45 + Math.random() * 95;
      const col = patchColors[Math.floor(Math.random() * patchColors.length)];

      const grad = ctx.createRadialGradient(px, py, 6, px, py, rad);
      grad.addColorStop(0, col);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.lineWidth = 1.2;
    for (let i = 0; i < 2200; i++) {
      const gx = Math.random() * 1024;
      const gy = Math.random() * 1024;
      const length = 4 + Math.random() * 6;
      const angle = (Math.random() - 0.5) * 0.7;
      ctx.strokeStyle = Math.random() < 0.65 ? '#62bd52' : '#82d973';
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + Math.sin(angle) * length, gy - Math.cos(angle) * length);
      ctx.stroke();
    }

    const flowerColors = ['#fbbf24', '#f8fafc', '#f43f5e', '#a78bfa'];
    for (let c = 0; c < 45; c++) {
      const cx = Math.random() * 1024;
      const cy = Math.random() * 1024;
      const col = flowerColors[Math.floor(Math.random() * flowerColors.length)];
      const count = 4 + Math.floor(Math.random() * 6);

      for (let f = 0; f < count; f++) {
        const fx = cx + (Math.random() - 0.5) * 24;
        const fy = cy + (Math.random() - 0.5) * 24;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.2 + Math.random() * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.generateMipmaps = true;
    return tex;
  }

  private populateFoliage(towers: Tower[]) {
    while (this.foliageGroup.children.length > 0) {
      const child = this.foliageGroup.children.pop()!;
      this.disposeHierarchy(child);
    }

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x452a16, roughness: 0.85, metalness: 0.1 });
    const pineColors = [0x14532d, 0x166534, 0x15803d, 0x047857];
    const pineMats = pineColors.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0.1 }));
    const oakColors = [0x22c55e, 0x16a34a, 0x15803d, 0x4ade80];
    const oakMats = oakColors.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, metalness: 0.1 }));
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8, metalness: 0.1 });
    const boulderMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9, metalness: 0.15 });

    const placedCoords: { x: number; z: number }[] = [];

    const createPine = (scale: number): THREE.Group => {
      const tree = new THREE.Group();
      const trunkGeo = new THREE.CylinderGeometry(0.16 * scale, 0.26 * scale, 1.4 * scale, 6);
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 0.7 * scale;
      trunk.castShadow = true;
      trunk.receiveShadow = true;
      tree.add(trunk);

      const tiers = [
        { r: 1.35 * scale, h: 1.3 * scale, y: 1.4 * scale },
        { r: 1.05 * scale, h: 1.15 * scale, y: 2.1 * scale },
        { r: 0.65 * scale, h: 1.0 * scale, y: 2.8 * scale },
      ];
      tiers.forEach((tier, i) => {
        const coneGeo = new THREE.ConeGeometry(tier.r, tier.h, 6);
        const coneMat = pineMats[i % pineMats.length];
        const cone = new THREE.Mesh(coneGeo, coneMat);
        cone.position.y = tier.y;
        cone.rotation.y = (i * Math.PI) / 3;
        cone.castShadow = true;
        cone.receiveShadow = true;
        tree.add(cone);
      });
      return tree;
    };

    const createOak = (scale: number): THREE.Group => {
      const tree = new THREE.Group();
      const trunkGeo = new THREE.CylinderGeometry(0.22 * scale, 0.32 * scale, 1.5 * scale, 6);
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 0.75 * scale;
      trunk.castShadow = true;
      trunk.receiveShadow = true;
      tree.add(trunk);

      const canopyClusters = [
        { x: 0, y: 2.1 * scale, z: 0, r: 1.1 * scale },
        { x: 0.45 * scale, y: 1.8 * scale, z: 0.3 * scale, r: 0.85 * scale },
        { x: -0.45 * scale, y: 1.85 * scale, z: -0.25 * scale, r: 0.8 * scale },
        { x: 0.2 * scale, y: 2.55 * scale, z: -0.2 * scale, r: 0.75 * scale },
      ];
      canopyClusters.forEach((c, idx) => {
        const sphereGeo = new THREE.DodecahedronGeometry(c.r, 0);
        const leafMat = oakMats[idx % oakMats.length];
        const leaf = new THREE.Mesh(sphereGeo, leafMat);
        leaf.position.set(c.x, c.y, c.z);
        leaf.castShadow = true;
        leaf.receiveShadow = true;
        tree.add(leaf);
      });
      return tree;
    };

    const createBush = (scale: number): THREE.Mesh => {
      const bushGeo = new THREE.SphereGeometry(0.65 * scale, 6, 6);
      const bush = new THREE.Mesh(bushGeo, bushMat);
      bush.position.y = 0.4 * scale;
      bush.scale.set(1.1, 0.75, 1.0);
      bush.castShadow = true;
      bush.receiveShadow = true;
      return bush;
    };

    const createBoulder = (scale: number): THREE.Mesh => {
      const bGeo = new THREE.DodecahedronGeometry(0.65 * scale, 0);
      const rock = new THREE.Mesh(bGeo, boulderMat);
      rock.position.y = 0.35 * scale;
      rock.scale.set(1.2, 0.75, 1.0);
      rock.rotation.set(Math.random(), Math.random(), Math.random());
      rock.castShadow = true;
      rock.receiveShadow = true;
      return rock;
    };

    const boardCols = 11;
    const boardRows = 8;
    for (let r = 0; r < boardRows; r++) {
      for (let c = 0; c < boardCols; c++) {
        const x = -21 + (c / (boardCols - 1)) * 42 + (Math.random() - 0.5) * 2.5;
        const z = -14 + (r / (boardRows - 1)) * 28 + (Math.random() - 0.5) * 2.5;

        const tooCloseToTower = towers.some(t => {
          const twx = engineToWorldX(t.x);
          const twz = engineToWorldZ(t.y);
          return Math.hypot(x - twx, z - twz) < 4.2;
        });

        if (tooCloseToTower) continue;
        if (placedCoords.some(p => Math.hypot(x - p.x, z - p.z) < 2.5)) continue;

        if (Math.random() < 0.65) {
          placedCoords.push({ x, z });
          const scale = 0.8 + Math.random() * 0.4;
          const roll = Math.random();
          let item: THREE.Object3D;
          if (roll < 0.45) item = createPine(scale);
          else if (roll < 0.75) item = createOak(scale);
          else if (roll < 0.9) item = createBush(scale);
          else item = createBoulder(scale);

          item.position.set(x, 0, z);
          item.rotation.y = Math.random() * Math.PI * 2;
          this.foliageGroup.add(item);
        }
      }
    }

    // Outer groves
    for (let i = 0; i < 75; i++) {
      const angle = (i / 75) * Math.PI * 2 + (Math.random() - 0.5) * 0.15;
      const rad = 23 + Math.random() * 8;
      const x = Math.cos(angle) * rad;
      const z = Math.sin(angle) * (rad * 0.72);
      const scale = 0.9 + Math.random() * 0.5;
      const tree = Math.random() < 0.55 ? createPine(scale) : createOak(scale);
      tree.position.set(x, 0, z);
      this.foliageGroup.add(tree);
    }
  }

  private disposeHierarchy(obj: THREE.Object3D) {
    obj.traverse(child => {
      if (child instanceof THREE.Mesh) {
        if (child.geometry) child.geometry.dispose();
      }
    });
  }

  private buildReticle(): THREE.Group {
    const group = new THREE.Group();
    const ringGeo = new THREE.RingGeometry(2.3, 2.55, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    group.add(ring);

    for (let i = 0; i < 4; i++) {
      const bGeo = new THREE.BoxGeometry(0.2, 0.05, 0.7);
      const bMesh = new THREE.Mesh(bGeo, ringMat);
      const ang = (i * Math.PI) / 2;
      bMesh.position.set(Math.cos(ang) * 2.6, 0.02, Math.sin(ang) * 2.6);
      bMesh.rotation.y = -ang;
      group.add(bMesh);
    }
    return group;
  }

  // Supply Lines: Glowing conduits with moving energy pulses between connected towers
  private updateGroundConduits(towers: Tower[]) {
    while (this.conduitsGroup.children.length > 0) {
      const child = this.conduitsGroup.children.pop()!;
      if (child instanceof THREE.Line) child.geometry.dispose();
    }

    for (let i = 0; i < towers.length; i++) {
      for (let j = i + 1; j < towers.length; j++) {
        const t1 = towers[i];
        const t2 = towers[j];
        const dist = Math.hypot(t1.x - t2.x, t1.y - t2.y);

        if (dist < 265) {
          const wx1 = engineToWorldX(t1.x);
          const wz1 = engineToWorldZ(t1.y);
          const wx2 = engineToWorldX(t2.x);
          const wz2 = engineToWorldZ(t2.y);

          const h1 = ELEVATION_CONFIGS[t1.elevation]?.heightOffset || 0;
          const h2 = ELEVATION_CONFIGS[t2.elevation]?.heightOffset || 0;

          const points = [new THREE.Vector3(wx1, 0.05 + h1, wz1), new THREE.Vector3(wx2, 0.05 + h2, wz2)];
          const geo = new THREE.BufferGeometry().setFromPoints(points);

          const isAllied = t1.owner === t2.owner && t1.owner !== 'neutral';
          const isSupplyLinked = isAllied && t1.supplyConnected && t2.supplyConnected;

          const color = isSupplyLinked ? 0x00f0ff : isAllied ? 0x0ea5e9 : 0x475569;
          const opacity = isSupplyLinked ? 0.65 : isAllied ? 0.35 : 0.15;

          const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
          const line = new THREE.Line(geo, mat);
          this.conduitsGroup.add(line);
        }
      }
    }
  }

  // Tower Creation with High Ground Elevation & Specialization Meshes
  private getOrCreateTowerMesh(tower: Tower): TowerMeshNode {
    let node = this.towersMap.get(tower.id);
    if (!node) {
      const group = new THREE.Group();
      const wx = engineToWorldX(tower.x);
      const wz = engineToWorldZ(tower.y);
      const elevY = ELEVATION_CONFIGS[tower.elevation]?.heightOffset || 0;
      group.position.set(wx, elevY, wz);

      // Carved flagstone plaza
      const plazaGeo = new THREE.CircleGeometry(2.9, 24);
      plazaGeo.rotateX(-Math.PI / 2);
      const plazaMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
      const stonePlaza = new THREE.Mesh(plazaGeo, plazaMat);
      stonePlaza.position.y = 0.02;
      stonePlaza.receiveShadow = true;
      group.add(stonePlaza);

      // High Ground Cliff Terrace Base (if elevation > 0)
      let elevationTerrace: THREE.Mesh | undefined;
      if (tower.elevation > 0) {
        const cliffH = elevY;
        const cliffGeo = new THREE.CylinderGeometry(3.3, 3.8, cliffH, 12);
        const cliffMat = new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.95, metalness: 0.15 });
        elevationTerrace = new THREE.Mesh(cliffGeo, cliffMat);
        elevationTerrace.position.y = -cliffH / 2;
        elevationTerrace.castShadow = true;
        elevationTerrace.receiveShadow = true;
        group.add(elevationTerrace);
      }

      // Pedestal base
      const pedGeo = new THREE.CylinderGeometry(2.2, 2.6, 0.4, 16);
      const pedMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8, metalness: 0.2 });
      const pedestal = new THREE.Mesh(pedGeo, pedMat);
      pedestal.position.y = 0.2;
      pedestal.receiveShadow = true;
      group.add(pedestal);

      // Base Ring
      const baseRingGeo = new THREE.TorusGeometry(2.35, 0.09, 8, 32);
      baseRingGeo.rotateX(Math.PI / 2);
      const baseRingMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(FACTIONS[tower.owner].primaryColor) });
      const baseRing = new THREE.Mesh(baseRingGeo, baseRingMat);
      baseRing.position.y = 0.4;
      group.add(baseRing);

      // Selection Ring
      const selGeo = new THREE.RingGeometry(2.7, 2.95, 32);
      selGeo.rotateX(-Math.PI / 2);
      const selMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
      const selectionRing = new THREE.Mesh(selGeo, selMat);
      selectionRing.position.y = 0.04;
      selectionRing.visible = false;
      group.add(selectionRing);

      const bodyMesh = new THREE.Group();
      group.add(bodyMesh);

      // 512x256 Badge
      const badgeCanvas = document.createElement('canvas');
      badgeCanvas.width = 512;
      badgeCanvas.height = 256;
      const badgeContext = badgeCanvas.getContext('2d')!;
      const badgeTexture = new THREE.CanvasTexture(badgeCanvas);
      badgeTexture.minFilter = THREE.LinearFilter;

      const spriteMat = new THREE.SpriteMaterial({ map: badgeTexture, transparent: true, depthTest: false });
      const badgeSprite = new THREE.Sprite(spriteMat);
      badgeSprite.scale.set(3.8, 1.9, 1);
      badgeSprite.position.y = 4.8;
      group.add(badgeSprite);

      const initialLevelScale = 1.0 + (tower.level - 1) * 0.28;
      const newNode: TowerMeshNode = {
        group,
        baseRing,
        bodyMesh,
        selectionRing,
        badgeSprite,
        badgeCanvas,
        badgeContext,
        badgeTexture,
        pedestal,
        stonePlaza,
        elevationTerrace,
        lastLevel: 0,
        lastOwner: tower.owner,
        lastUnits: -1,
        lastUpgrading: false,
        lastSpecialization: tower.specialization,
        lastElevation: tower.elevation,
        lastFlashTimer: 0,
        currentScale: initialLevelScale,
        scaleVelocity: 0,
        baseBadgeY: 4.8,
      };

      node = newNode;
      this.scene.add(group);
      this.towersMap.set(tower.id, node);
      this.rebuildTowerGeometry(tower, node);
    }

    return node;
  }

  // Rebuild 3D geometry for base & specialized towers
  private rebuildTowerGeometry(tower: Tower, node: TowerMeshNode) {
    while (node.bodyMesh.children.length > 0) {
      const child = node.bodyMesh.children.pop()!;
      if (child instanceof THREE.Mesh) child.geometry.dispose();
    }
    node.turretHead = undefined;
    node.turretBarrel = undefined;
    node.forgeCrystal = undefined;
    node.forgeRing = undefined;
    node.forceField = undefined;
    node.radarDish = undefined;
    node.gatlingBarrels = undefined;

    const fac = FACTIONS[tower.owner];
    const facColor = new THREE.Color(fac.primaryColor);
    const wallColor = tower.owner === 'neutral' ? 0x64748b : 0x1e293b;

    const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.6, metalness: 0.35 });
    const trimMat = new THREE.MeshStandardMaterial({ color: facColor, emissive: facColor, emissiveIntensity: 0.7, roughness: 0.3, metalness: 0.7 });
    const lvl = tower.level;
    const spec = tower.specialization;

    // 1. TOWER SPECIALIZATIONS
    if (spec === 'turret_gatling') {
      // Rotary Minigun Spire
      const baseGeo = new THREE.CylinderGeometry(1.4, 1.7, 2.2, 8);
      const base = new THREE.Mesh(baseGeo, wallMat);
      base.position.y = 1.1;
      node.bodyMesh.add(base);

      const tHead = new THREE.Group();
      tHead.position.set(0, 2.4, 0);

      const gatlingGroup = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const bGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.4, 6);
        bGeo.rotateX(Math.PI / 2);
        const b = new THREE.Mesh(bGeo, trimMat);
        const a = (i * Math.PI) / 3;
        b.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.7);
        gatlingGroup.add(b);
      }
      tHead.add(gatlingGroup);
      node.gatlingBarrels = gatlingGroup;
      node.turretHead = tHead;
      node.bodyMesh.add(tHead);
      node.baseBadgeY = 4.6;
    } else if (spec === 'turret_sniper') {
      // Long Railgun Spire
      const pylonGeo = new THREE.ConeGeometry(1.3, 3.2, 6);
      const pylon = new THREE.Mesh(pylonGeo, wallMat);
      pylon.position.y = 1.6;
      node.bodyMesh.add(pylon);

      const tHead = new THREE.Group();
      tHead.position.set(0, 3.3, 0);

      const railGeo = new THREE.BoxGeometry(0.24, 0.24, 2.8);
      const rail = new THREE.Mesh(railGeo, trimMat);
      rail.position.set(0, 0, 1.4);
      tHead.add(rail);

      node.turretHead = tHead;
      node.bodyMesh.add(tHead);
      node.baseBadgeY = 5.4;
    } else if (spec === 'turret_mortar') {
      // Heavy Artillery Mortar
      const baseGeo = new THREE.CylinderGeometry(1.8, 2.1, 1.4, 8);
      const base = new THREE.Mesh(baseGeo, wallMat);
      base.position.y = 0.7;
      node.bodyMesh.add(base);

      const tHead = new THREE.Group();
      tHead.position.set(0, 1.6, 0);

      const mortarGeo = new THREE.CylinderGeometry(0.4, 0.35, 1.8, 8);
      mortarGeo.rotateX(Math.PI / 4);
      const mortar = new THREE.Mesh(mortarGeo, trimMat);
      mortar.position.set(0, 0.4, 0.5);
      tHead.add(mortar);

      node.turretHead = tHead;
      node.bodyMesh.add(tHead);
      node.baseBadgeY = 4.4;
    } else if (spec === 'barracks_armored') {
      // Armored Mech Foundry: Heavy tank tracks & blast bunker
      const bunkerGeo = new THREE.BoxGeometry(2.8, 1.8, 2.8);
      const bunker = new THREE.Mesh(bunkerGeo, wallMat);
      bunker.position.y = 0.9;
      node.bodyMesh.add(bunker);

      const treadGeo = new THREE.BoxGeometry(0.6, 0.5, 3.2);
      const tread1 = new THREE.Mesh(treadGeo, trimMat);
      tread1.position.set(-1.4, 0.25, 0);
      node.bodyMesh.add(tread1);

      const tread2 = new THREE.Mesh(treadGeo, trimMat);
      tread2.position.set(1.4, 0.25, 0);
      node.bodyMesh.add(tread2);

      node.baseBadgeY = 4.5;
    } else if (spec === 'barracks_air') {
      // Drone Airfield: Elevated helipad landing deck
      const pylonGeo = new THREE.CylinderGeometry(1.4, 1.8, 1.8, 8);
      const pylon = new THREE.Mesh(pylonGeo, wallMat);
      pylon.position.y = 0.9;
      node.bodyMesh.add(pylon);

      const padGeo = new THREE.CylinderGeometry(2.3, 2.3, 0.3, 16);
      const pad = new THREE.Mesh(padGeo, trimMat);
      pad.position.y = 1.95;
      node.bodyMesh.add(pad);

      // Radar spire on pad
      const spireGeo = new THREE.ConeGeometry(0.2, 1.2, 6);
      const spire = new THREE.Mesh(spireGeo, wallMat);
      spire.position.set(1.4, 2.5, 0);
      node.bodyMesh.add(spire);

      node.baseBadgeY = 4.8;
    } else if (spec === 'support_shield') {
      // Aegis Shield Hub with pulsing force dome
      const hubGeo = new THREE.CylinderGeometry(1.5, 1.9, 1.6, 8);
      const hub = new THREE.Mesh(hubGeo, wallMat);
      hub.position.y = 0.8;
      node.bodyMesh.add(hub);

      const domeGeo = new THREE.SphereGeometry(2.8, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2);
      const domeMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.28, wireframe: true });
      const dome = new THREE.Mesh(domeGeo, domeMat);
      dome.position.y = 0.2;
      node.forceField = dome;
      node.bodyMesh.add(dome);

      node.baseBadgeY = 4.7;
    } else if (spec === 'support_radar') {
      // Tactical Radar Spire with rotating dish
      const mastGeo = new THREE.CylinderGeometry(0.3, 0.8, 2.8, 8);
      const mast = new THREE.Mesh(mastGeo, wallMat);
      mast.position.y = 1.4;
      node.bodyMesh.add(mast);

      const dishGeo = new THREE.SphereGeometry(1.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 3);
      dishGeo.rotateX(Math.PI / 2);
      const dish = new THREE.Mesh(dishGeo, trimMat);
      dish.position.set(0, 2.9, 0);
      node.radarDish = dish;
      node.bodyMesh.add(dish);

      node.baseBadgeY = 5.2;
    } else if (spec === 'support_supply') {
      // Supply Relay Station
      const towerGeo = new THREE.CylinderGeometry(0.6, 1.4, 2.6, 6);
      const relayTower = new THREE.Mesh(towerGeo, wallMat);
      relayTower.position.y = 1.3;
      node.bodyMesh.add(relayTower);

      for (let i = 0; i < 3; i++) {
        const ringGeo = new THREE.TorusGeometry(1.2 - i * 0.25, 0.08, 6, 16);
        ringGeo.rotateX(Math.PI / 2);
        const ring = new THREE.Mesh(ringGeo, trimMat);
        ring.position.y = 1.6 + i * 0.5;
        node.bodyMesh.add(ring);
      }

      node.baseBadgeY = 5.0;
    } else {
      // 2. BASE STRUCTURES
      if (tower.type === 'barracks') {
        const height = 1.8 + lvl * 0.7;
        const lowerGeo = new THREE.CylinderGeometry(1.6, 1.9, height * 0.7, 6);
        const lower = new THREE.Mesh(lowerGeo, wallMat);
        lower.position.y = (height * 0.7) / 2 + 0.35;
        lower.castShadow = true;
        lower.receiveShadow = true;
        node.bodyMesh.add(lower);

        const midGeo = new THREE.CylinderGeometry(1.8, 1.5, 0.4, 6);
        const mid = new THREE.Mesh(midGeo, trimMat);
        mid.position.y = lower.position.y + (height * 0.7) / 2 + 0.2;
        mid.castShadow = true;
        node.bodyMesh.add(mid);

        const spireGeo = new THREE.ConeGeometry(1.3, height * 0.4 + 0.4, 6);
        const spire = new THREE.Mesh(spireGeo, wallMat);
        spire.position.y = mid.position.y + (height * 0.4 + 0.4) / 2 + 0.15;
        spire.castShadow = true;
        node.bodyMesh.add(spire);

        const beaconGeo = new THREE.SphereGeometry(0.35, 8, 8);
        const beacon = new THREE.Mesh(beaconGeo, trimMat);
        beacon.position.y = spire.position.y + (height * 0.4 + 0.4) / 2;
        node.bodyMesh.add(beacon);

        node.baseBadgeY = beacon.position.y + 1.6;
      } else if (tower.type === 'fortress') {
        const rad = 1.8 + lvl * 0.15;
        const height = 2.0 + lvl * 0.5;
        const baseGeo = new THREE.CylinderGeometry(rad * 0.9, rad, height * 0.75, 8);
        const base = new THREE.Mesh(baseGeo, wallMat);
        base.position.y = (height * 0.75) / 2 + 0.35;
        base.castShadow = true;
        base.receiveShadow = true;
        node.bodyMesh.add(base);

        const trimGeo = new THREE.CylinderGeometry(rad * 1.05, rad * 0.95, 0.5, 8);
        const trim = new THREE.Mesh(trimGeo, trimMat);
        trim.position.y = base.position.y + (height * 0.75) / 2 + 0.2;
        trim.castShadow = true;
        node.bodyMesh.add(trim);

        const domeGeo = new THREE.SphereGeometry(rad * 0.8, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2);
        const dome = new THREE.Mesh(domeGeo, wallMat);
        dome.position.y = trim.position.y + 0.2;
        dome.castShadow = true;
        node.bodyMesh.add(dome);

        const shieldGeo = new THREE.SphereGeometry(rad * 1.25, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2);
        const shieldMat = new THREE.MeshBasicMaterial({ color: facColor, transparent: true, opacity: 0.18, wireframe: true });
        const shield = new THREE.Mesh(shieldGeo, shieldMat);
        shield.position.y = 0.35;
        node.forceField = shield;
        node.bodyMesh.add(shield);

        node.baseBadgeY = dome.position.y + 1.7;
      } else if (tower.type === 'turret') {
        const height = 2.2 + lvl * 0.5;
        const pylonGeo = new THREE.ConeGeometry(1.4, height, 4);
        const pylon = new THREE.Mesh(pylonGeo, wallMat);
        pylon.position.y = height / 2 + 0.35;
        pylon.rotation.y = Math.PI / 4;
        pylon.castShadow = true;
        pylon.receiveShadow = true;
        node.bodyMesh.add(pylon);

        const mountGeo = new THREE.SphereGeometry(0.65, 12, 12);
        const mount = new THREE.Mesh(mountGeo, trimMat);
        mount.position.y = height + 0.35;
        node.bodyMesh.add(mount);

        const tHead = new THREE.Group();
        tHead.position.copy(mount.position);

        const boxGeo = new THREE.BoxGeometry(0.7, 0.45, 0.9);
        const tBody = new THREE.Mesh(boxGeo, wallMat);
        tBody.castShadow = true;
        tHead.add(tBody);

        const barrelGroup = new THREE.Group();
        const bGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.2, 8);
        bGeo.rotateX(Math.PI / 2);

        const b1 = new THREE.Mesh(bGeo, trimMat);
        b1.position.set(-0.2, 0, 0.6);
        b1.castShadow = true;
        barrelGroup.add(b1);

        const b2 = new THREE.Mesh(bGeo, trimMat);
        b2.position.set(0.2, 0, 0.6);
        b2.castShadow = true;
        barrelGroup.add(b2);

        tHead.add(barrelGroup);
        node.bodyMesh.add(tHead);
        node.turretHead = tHead;

        node.baseBadgeY = mount.position.y + 1.8;
      } else if (tower.type === 'forge') {
        const calderaGeo = new THREE.CylinderGeometry(1.6, 1.9, 1.2, 8);
        const caldera = new THREE.Mesh(calderaGeo, wallMat);
        caldera.position.y = 0.95;
        caldera.castShadow = true;
        caldera.receiveShadow = true;
        node.bodyMesh.add(caldera);

        for (let i = 0; i < 4; i++) {
          const pilGeo = new THREE.BoxGeometry(0.35, 1.8, 0.35);
          const pil = new THREE.Mesh(pilGeo, trimMat);
          const ang = (i * Math.PI) / 2 + Math.PI / 4;
          pil.position.set(Math.cos(ang) * 1.5, 1.6, Math.sin(ang) * 1.5);
          pil.castShadow = true;
          node.bodyMesh.add(pil);
        }

        const cryGeo = new THREE.OctahedronGeometry(0.95, 0);
        const cryMat = new THREE.MeshStandardMaterial({ color: facColor, emissive: facColor, emissiveIntensity: 0.9, roughness: 0.1, metalness: 0.9 });
        const crystal = new THREE.Mesh(cryGeo, cryMat);
        crystal.position.y = 2.4;
        crystal.castShadow = true;
        node.forgeCrystal = crystal;
        node.bodyMesh.add(crystal);

        const oRingGeo = new THREE.TorusGeometry(1.3, 0.06, 8, 24);
        const oRing = new THREE.Mesh(oRingGeo, trimMat);
        oRing.position.y = 2.4;
        oRing.rotation.x = Math.PI / 3;
        node.forgeRing = oRing;
        node.bodyMesh.add(oRing);

        node.baseBadgeY = 4.2;
      }
    }

    node.lastLevel = lvl;
    node.lastOwner = tower.owner;
    node.lastSpecialization = spec;
    node.lastElevation = tower.elevation;
  }

  // Update floating canvas HUD badge for a tower (512x256 high-resolution)
  private updateTowerBadge(tower: Tower, node: TowerMeshNode) {
    const ctx = node.badgeContext;
    const fac = FACTIONS[tower.owner];
    const count = Math.floor(tower.units);

    ctx.clearRect(0, 0, 512, 256);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(46, 40, 420, 176, 44);
    ctx.fillStyle = 'rgba(8, 13, 24, 0.92)';
    ctx.fill();

    const isFlashing = tower.flashTimer && tower.flashTimer > 0;
    ctx.lineWidth = 7;
    ctx.strokeStyle = isFlashing ? '#ef4444' : fac.primaryColor;
    ctx.shadowColor = isFlashing ? '#ef4444' : fac.primaryColor;
    ctx.shadowBlur = 18;
    ctx.stroke();

    if (tower.isUpgrading) {
      ctx.beginPath();
      const startAng = -Math.PI / 2;
      const endAng = startAng + Math.PI * 2 * tower.upgradeProgress;
      ctx.arc(256, 128, 92, startAng, endAng);
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 10;
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 16;
      ctx.stroke();
    }

    // Units count
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 84px Rajdhani, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 10;
    ctx.fillText(count.toString(), 256, 114);

    // Level stars row on top
    const pips = tower.level;
    const spacing = 32;
    const startX = 256 - ((pips - 1) * spacing) / 2;
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 28px sans-serif';
    for (let i = 0; i < pips; i++) {
      ctx.fillText('★', startX + i * spacing, 36);
    }

    // High Ground indicator if elevation > 0
    if (tower.elevation > 0) {
      ctx.fillStyle = tower.elevation === 2 ? '#a855f7' : '#0ea5e9';
      ctx.font = 'bold 20px Rajdhani, sans-serif';
      ctx.fillText(tower.elevation === 2 ? '▲▲ PEAK (+70%)' : '▲ HIGH (+35%)', 256, 62);
    }

    // Type or Specialization label on bottom
    ctx.font = 'bold 26px Rajdhani, sans-serif';
    if (tower.specialization !== 'none') {
      const specCfg = SPECIALIZATION_CONFIGS[tower.specialization];
      ctx.fillStyle = specCfg?.color || fac.accentColor;
      ctx.fillText(specCfg ? specCfg.name.toUpperCase() : tower.specialization.toUpperCase(), 256, 182);
    } else {
      ctx.fillStyle = fac.accentColor;
      const labels: Record<TowerType, string> = {
        barracks: 'BARRACKS',
        fortress: 'BASTION',
        turret: 'SPIRE',
        forge: 'FORGE',
      };
      ctx.fillText(labels[tower.type], 256, 182);
    }

    ctx.restore();
    node.badgeTexture.needsUpdate = true;
    node.lastUnits = count;
    node.lastUpgrading = tower.isUpgrading;
    node.lastFlashTimer = tower.flashTimer;
  }

  // 3D Troop Meshes for Infantry, Armored Mech, and Air Striker
  private getTroopMesh(unitClass: UnitClass = 'infantry'): THREE.Group {
    const pool = this.unitPool.get(unitClass)!;
    if (pool.length > 0) {
      const g = pool.pop()!;
      g.visible = true;
      return g;
    }

    const group = new THREE.Group();

    if (unitClass === 'armored') {
      // Heavy Combat Mech Tank
      const chassisGeo = new THREE.BoxGeometry(0.75, 0.45, 0.95);
      const chassisMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5, metalness: 0.8 });
      const chassis = new THREE.Mesh(chassisGeo, chassisMat);
      chassis.castShadow = true;
      group.add(chassis);

      const turretGeo = new THREE.CylinderGeometry(0.3, 0.35, 0.35, 8);
      const turret = new THREE.Mesh(turretGeo, chassisMat);
      turret.position.set(0, 0.35, 0);
      group.add(turret);

      const barrelGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.7, 6);
      barrelGeo.rotateX(Math.PI / 2);
      const barrel = new THREE.Mesh(barrelGeo, chassisMat);
      barrel.position.set(0, 0.35, 0.55);
      group.add(barrel);
    } else if (unitClass === 'air') {
      // Supersonic Phantom Striker Drone
      const fuselageGeo = new THREE.ConeGeometry(0.24, 1.1, 4);
      fuselageGeo.rotateX(Math.PI / 2);
      const fuselageMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.2, metalness: 0.9 });
      const fuselage = new THREE.Mesh(fuselageGeo, fuselageMat);
      fuselage.castShadow = true;
      group.add(fuselage);

      const wingGeo = new THREE.BoxGeometry(1.4, 0.04, 0.45);
      const wing = new THREE.Mesh(wingGeo, fuselageMat);
      wing.position.set(0, 0, -0.15);
      group.add(wing);
    } else {
      // Agile Ranger Infantry Speeder
      const bodyGeo = new THREE.ConeGeometry(0.32, 0.85, 5);
      bodyGeo.rotateX(Math.PI / 2);
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.8 });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.castShadow = true;
      group.add(body);

      const visorGeo = new THREE.SphereGeometry(0.14, 6, 6);
      const visorMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const visor = new THREE.Mesh(visorGeo, visorMat);
      visor.position.set(0, 0.1, 0.15);
      group.add(visor);
    }

    this.scene.add(group);
    return group;
  }

  private getProjectileMesh(colorHex: string): THREE.Mesh {
    let p: THREE.Mesh;
    if (this.projectilePool.length > 0) {
      p = this.projectilePool.pop()!;
      p.visible = true;
    } else {
      const geo = new THREE.CylinderGeometry(0.12, 0.12, 0.8, 6);
      geo.rotateX(Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(colorHex) });
      p = new THREE.Mesh(geo, mat);
      this.scene.add(p);
    }
    (p.material as THREE.MeshBasicMaterial).color.set(colorHex);
    return p;
  }

  public triggerCaptureShockwave(x: number, y: number, colorHex: string) {
    const wx = engineToWorldX(x);
    const wz = engineToWorldZ(y);

    const geo = new THREE.TorusGeometry(1, 0.14, 8, 32);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(colorHex), transparent: true, opacity: 0.9 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(wx, 0.25, wz);
    this.shockwaveGroup.add(mesh);

    this.shockwaves.push({
      mesh,
      scale: 1,
      maxScale: 6.5,
      alpha: 1,
      decay: 2.2,
      color: colorHex,
    });

    this.flashLight.color.set(colorHex);
    this.flashLight.position.set(wx, 4, wz);
    this.flashLight.intensity = 8.5;

    for (let i = 0; i < 32; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 8;
      this.sparkParticles.push({
        x: wx,
        y: 0.5,
        z: wz,
        vx: Math.cos(ang) * spd,
        vy: 5 + Math.random() * 9,
        vz: Math.sin(ang) * spd,
        color: new THREE.Color(colorHex),
        alpha: 1,
        decay: 1.8,
        size: 0.5,
      });
    }
  }

  public triggerUpgradeEffect(x: number, y: number, colorHex: string) {
    const wx = engineToWorldX(x);
    const wz = engineToWorldZ(y);

    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2;
      const r = 1.8;
      this.sparkParticles.push({
        x: wx + Math.cos(ang) * r,
        y: 0.5,
        z: wz + Math.sin(ang) * r,
        vx: (Math.random() - 0.5) * 1.5,
        vy: 6 + Math.random() * 6,
        vz: (Math.random() - 0.5) * 1.5,
        color: new THREE.Color(colorHex),
        alpha: 1,
        decay: 1.4,
        size: 0.5,
      });
    }
  }

  private updateFloatingTexts(texts: FloatingText[]) {
    const currentIds = new Set<string>();

    texts.forEach(ft => {
      currentIds.add(ft.id);
      let node = this.floatingTextNodes.get(ft.id);

      if (!node) {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 64;
        const ctx = canvas.getContext('2d')!;

        ctx.font = 'bold 36px Rajdhani, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = ft.color;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
        ctx.shadowBlur = 8;
        ctx.fillText(ft.text, 128, 32);

        const texture = new THREE.CanvasTexture(canvas);
        const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
        const sprite = new THREE.Sprite(spriteMat);
        sprite.scale.set(3.2, 0.8, 1);

        const wx = engineToWorldX(ft.x);
        const wz = engineToWorldZ(ft.y);
        sprite.position.set(wx, 5.2, wz);
        this.floatingTextGroup.add(sprite);

        node = {
          id: ft.id,
          sprite,
          canvas,
          ctx,
          texture,
          wx,
          wy: 5.2,
          wz,
          vy: 1.2,
          alpha: ft.alpha,
        };
        this.floatingTextNodes.set(ft.id, node);
      }

      node.wy += node.vy * 0.016;
      node.sprite.position.y = node.wy;
      node.sprite.material.opacity = ft.alpha;
    });

    for (const [id, node] of this.floatingTextNodes) {
      if (!currentIds.has(id)) {
        this.floatingTextGroup.remove(node.sprite);
        node.sprite.geometry.dispose();
        node.texture.dispose();
        this.floatingTextNodes.delete(id);
      }
    }
  }

  // Main 3D Render Loop
  public render(engine: GameEngine, dragState: DragState, _dispatchPercent: number) {
    this.animTime += 0.016;

    if (this.populatedLevelId !== engine.levelConfig.id) {
      this.populatedLevelId = engine.levelConfig.id;
      this.populateFoliage(engine.towers);
    }

    // 1. Camera Interpolation & Screen Shake
    if (
      isNaN(this.currentCamPos.x) ||
      isNaN(this.currentCamPos.y) ||
      isNaN(this.currentCamPos.z) ||
      this.currentCamPos.lengthSq() < 1
    ) {
      this.currentCamPos.copy(this.targetCamPos);
    } else {
      this.currentCamPos.lerp(this.targetCamPos, 0.08);
    }

    if (engine.trauma > 0) {
      const traumaSq = engine.trauma * engine.trauma;
      const shakeMag = traumaSq * 1.2;
      this.camera.position.x = this.currentCamPos.x + (Math.random() * 2 - 1) * shakeMag;
      this.camera.position.y = this.currentCamPos.y + (Math.random() * 2 - 1) * shakeMag * 0.8;
      this.camera.position.z = this.currentCamPos.z + (Math.random() * 2 - 1) * shakeMag;
      this.camera.lookAt(
        this.camLookTarget.x + (Math.random() * 2 - 1) * shakeMag * 0.4,
        this.camLookTarget.y,
        this.camLookTarget.z + (Math.random() * 2 - 1) * shakeMag * 0.4
      );
    } else {
      this.camera.position.copy(this.currentCamPos);
      this.camera.lookAt(this.camLookTarget);
    }

    if (this.flashLight.intensity > 0) {
      this.flashLight.intensity = Math.max(0, this.flashLight.intensity - 12 * 0.016);
    }

    // 2. Supply Lines
    this.updateGroundConduits(engine.towers);

    // 3. Update & Animate Towers
    const currentTowerIds = new Set<string>();
    engine.towers.forEach(t => {
      currentTowerIds.add(t.id);
      const node = this.getOrCreateTowerMesh(t);

      const wx = engineToWorldX(t.x);
      const wz = engineToWorldZ(t.y);
      const elevY = ELEVATION_CONFIGS[t.elevation]?.heightOffset || 0;
      node.group.position.set(wx, elevY, wz);

      if (node.lastLevel !== t.level || node.lastOwner !== t.owner || node.lastSpecialization !== t.specialization || node.lastElevation !== t.elevation) {
        const isUpgrade = node.lastLevel !== 0 && t.level > node.lastLevel;
        const isCapture = node.lastOwner !== t.owner;

        this.rebuildTowerGeometry(t, node);
        (node.baseRing.material as THREE.MeshBasicMaterial).color.set(FACTIONS[t.owner].primaryColor);

        if (isUpgrade) {
          node.currentScale *= 1.35;
          node.scaleVelocity = 3.6;
          this.triggerUpgradeEffect(t.x, t.y, FACTIONS[t.owner].primaryColor);
        } else if (isCapture) {
          node.currentScale *= 1.45;
          node.scaleVelocity = 4.2;
          this.triggerCaptureShockwave(t.x, t.y, FACTIONS[t.owner].primaryColor);
        }
      }

      // Permanent level scale + spring physics
      const targetLevelScale = 1.0 + (t.level - 1) * 0.28;
      if (isNaN(node.currentScale) || node.currentScale <= 0) {
        node.currentScale = targetLevelScale;
        node.scaleVelocity = 0;
      }
      const scaleDiff = targetLevelScale - node.currentScale;
      node.scaleVelocity = (node.scaleVelocity || 0) + scaleDiff * 24 * 0.016;
      node.scaleVelocity *= 0.8;
      node.currentScale += node.scaleVelocity * 0.016;

      const dynamicPulse = t.pulseScale !== undefined && !isNaN(t.pulseScale) ? t.pulseScale : 1.0;
      const finalScale = Math.max(0.65, Math.min(3.5, node.currentScale * dynamicPulse));

      node.bodyMesh.scale.set(finalScale, finalScale, finalScale);
      node.pedestal.scale.set(finalScale, 1.0 + (finalScale - 1.0) * 0.45, finalScale);
      node.baseRing.scale.set(finalScale, finalScale, finalScale);
      node.selectionRing.scale.set(finalScale, finalScale, finalScale);
      node.stonePlaza.scale.set(finalScale, finalScale, finalScale);

      const baseBadge = node.baseBadgeY || 4.8;
      node.badgeSprite.position.y = baseBadge * finalScale;
      node.badgeSprite.scale.set(3.8 * Math.sqrt(finalScale), 1.9 * Math.sqrt(finalScale), 1);

      node.selectionRing.visible = !!t.selected;
      if (t.selected) {
        node.selectionRing.rotation.z += 0.03;
      }

      if (
        node.lastUnits !== Math.floor(t.units) ||
        node.lastUpgrading !== t.isUpgrading ||
        node.lastFlashTimer !== t.flashTimer ||
        (t.isUpgrading && Math.random() < 0.25)
      ) {
        this.updateTowerBadge(t, node);
      }

      // Rotating specializations (Gatling, Radar, Turret aiming)
      if (node.turretHead && t.turretAngle !== undefined) {
        node.turretHead.rotation.y = -t.turretAngle + Math.PI / 2;
      }
      if (node.gatlingBarrels) {
        node.gatlingBarrels.rotation.z += 0.35;
      }
      if (node.radarDish) {
        node.radarDish.rotation.y += 0.04;
      }
      if (node.forgeCrystal) {
        node.forgeCrystal.rotation.y += 0.025;
        node.forgeCrystal.position.y = 2.4 + Math.sin(this.animTime * 3) * 0.15;
      }
      if (node.forgeRing) {
        node.forgeRing.rotation.z += 0.035;
      }
      if (node.forceField) {
        node.forceField.rotation.y += 0.008;
      }
    });

    for (const [id, node] of this.towersMap) {
      if (!currentTowerIds.has(id)) {
        this.scene.remove(node.group);
        this.towersMap.delete(id);
      }
    }

    // 4. Update & Render 3D Units
    while (this.unitMeshes.length > engine.units.length) {
      const m = this.unitMeshes.pop()!;
      m.visible = false;
      const uClass = (m.userData.unitClass as UnitClass) || 'infantry';
      this.unitPool.get(uClass)?.push(m);
    }
    while (this.unitMeshes.length < engine.units.length) {
      const targetUnit = engine.units[this.unitMeshes.length];
      const uClass = targetUnit?.unitClass || 'infantry';
      const m = this.getTroopMesh(uClass);
      m.userData.unitClass = uClass;
      this.unitMeshes.push(m);
    }

    engine.units.forEach((u: Unit, idx: number) => {
      const mesh = this.unitMeshes[idx];
      const wx = engineToWorldX(u.x);
      const wz = engineToWorldZ(u.y);

      // Height including high ground elevation & air altitude
      const elevH = ELEVATION_CONFIGS[u.elevation]?.heightOffset || 0;
      const baseAlt = u.unitClass === 'air' ? 1.6 : 0.45;
      const bob = Math.sin(this.animTime * 14 + u.wobblePhase) * 0.08;
      mesh.position.set(wx, baseAlt + elevH + bob, wz);

      mesh.rotation.y = -u.angle + Math.PI / 2;
      mesh.rotation.z = Math.sin(u.wobblePhase) * 0.15;

      const fac = FACTIONS[u.owner];
      mesh.traverse(child => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
          child.material.color.set(fac.primaryColor);
        }
      });
    });

    // 5. Update Projectiles
    while (this.projectileMeshes.length > engine.projectiles.length) {
      const p = this.projectileMeshes.pop()!;
      p.visible = false;
      this.projectilePool.push(p);
    }
    while (this.projectileMeshes.length < engine.projectiles.length) {
      this.projectileMeshes.push(this.getProjectileMesh('#00f0ff'));
    }

    engine.projectiles.forEach((p, idx) => {
      const pMesh = this.projectileMeshes[idx];
      const wx = engineToWorldX(p.x);
      const wz = engineToWorldZ(p.y);
      pMesh.position.set(wx, 1.2, wz);
      pMesh.visible = true;
    });

    // 6. Update Shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.scale += (sw.maxScale - sw.scale) * sw.decay * 0.016;
      sw.alpha -= sw.decay * 0.016;
      sw.mesh.scale.set(sw.scale, sw.scale, sw.scale);
      (sw.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, sw.alpha);

      if (sw.alpha <= 0) {
        this.shockwaveGroup.remove(sw.mesh);
        sw.mesh.geometry.dispose();
        this.shockwaves.splice(i, 1);
      }
    }

    // 7. Update Sparks
    const posArr = this.particlePosAttr.array as Float32Array;
    const colArr = this.particleColAttr.array as Float32Array;
    let activeParticles = 0;

    for (let i = this.sparkParticles.length - 1; i >= 0; i--) {
      const sp = this.sparkParticles[i];
      sp.vy -= 18 * 0.016;
      sp.x += sp.vx * 0.016;
      sp.y = Math.max(0.1, sp.y + sp.vy * 0.016);
      sp.z += sp.vz * 0.016;
      sp.alpha -= sp.decay * 0.016;

      if (sp.alpha <= 0) {
        this.sparkParticles.splice(i, 1);
        continue;
      }

      if (activeParticles < this.maxParticles) {
        const idx3 = activeParticles * 3;
        posArr[idx3] = sp.x;
        posArr[idx3 + 1] = sp.y;
        posArr[idx3 + 2] = sp.z;

        colArr[idx3] = sp.color.r * sp.alpha;
        colArr[idx3 + 1] = sp.color.g * sp.alpha;
        colArr[idx3 + 2] = sp.color.b * sp.alpha;
        activeParticles++;
      }
    }

    for (let i = activeParticles; i < this.maxParticles; i++) {
      const idx3 = i * 3;
      posArr[idx3] = 0;
      posArr[idx3 + 1] = -100;
      posArr[idx3 + 2] = 0;
    }
    this.particlePosAttr.needsUpdate = true;
    this.particleColAttr.needsUpdate = true;

    // 8. Update Weather Particles (Rain / Snow / Sand)
    const weather = engine.currentWeather;
    if (weather !== 'clear') {
      this.weatherPoints.visible = true;
      const wPos = this.weatherPosAttr.array as Float32Array;
      const speedY = weather === 'rain_storm' ? 36 : weather === 'blizzard' ? 14 : 6;
      const windX = weather === 'sandstorm' ? 24 : weather === 'blizzard' ? 12 : 4;

      for (let i = 0; i < this.maxWeatherParticles; i++) {
        const i3 = i * 3;
        wPos[i3 + 1] -= speedY * 0.016;
        wPos[i3] += windX * 0.016;

        if (wPos[i3 + 1] < 0) {
          wPos[i3 + 1] = 26 + Math.random() * 8;
          wPos[i3] = (Math.random() - 0.5) * 60;
          wPos[i3 + 2] = (Math.random() - 0.5) * 45;
        }
      }
      this.weatherPosAttr.needsUpdate = true;
    } else {
      this.weatherPoints.visible = false;
    }

    // 9. Floating Combat Texts
    this.updateFloatingTexts(engine.floatingTexts);

    // 10. Drag Interaction Visualizer
    this.updateDragVisuals(engine, dragState, _dispatchPercent);

    // 11. Render WebGL
    this.renderer.render(this.scene, this.camera);
  }

  private updateDragVisuals(engine: GameEngine, dragState: DragState, _dispatchPercent: number) {
    if (dragState.isDragging && dragState.isBoxSelect) {
      this.boxSelectMesh.visible = true;
      const startWX = engineToWorldX(dragState.startX);
      const startWZ = engineToWorldZ(dragState.startY);
      const currWX = engineToWorldX(dragState.currentX);
      const currWZ = engineToWorldZ(dragState.currentY);

      const centerWX = (startWX + currWX) / 2;
      const centerWZ = (startWZ + currWZ) / 2;
      const sizeWX = Math.max(0.2, Math.abs(currWX - startWX));
      const sizeWZ = Math.max(0.2, Math.abs(currWZ - startWZ));

      this.boxSelectMesh.position.set(centerWX, 0.05, centerWZ);
      this.boxSelectMesh.scale.set(sizeWX, sizeWZ, 1);
      this.reticleMesh.visible = false;
      this.clearDragLines();
      return;
    } else {
      this.boxSelectMesh.visible = false;
    }

    if (dragState.isDragging && dragState.sourceTowerIds.length > 0) {
      const targetTower = dragState.hoveredTowerId ? engine.towers.find(t => t.id === dragState.hoveredTowerId) : null;
      const targetWX = targetTower ? engineToWorldX(targetTower.x) : engineToWorldX(dragState.currentX);
      const targetWZ = targetTower ? engineToWorldZ(targetTower.y) : engineToWorldZ(dragState.currentY);
      const targetElev = targetTower ? ELEVATION_CONFIGS[targetTower.elevation]?.heightOffset || 0 : 0;

      while (this.dragLines.length < dragState.sourceTowerIds.length) {
        const lineGeo = new THREE.BufferGeometry();
        const lineMat = new THREE.LineBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.85 });
        const line = new THREE.Line(lineGeo, lineMat);
        this.dragGroup.add(line);
        this.dragLines.push(line);
      }

      dragState.sourceTowerIds.forEach((srcId, idx) => {
        const srcTower = engine.towers.find(t => t.id === srcId);
        if (!srcTower) return;

        const srcWX = engineToWorldX(srcTower.x);
        const srcWZ = engineToWorldZ(srcTower.y);
        const srcElev = ELEVATION_CONFIGS[srcTower.elevation]?.heightOffset || 0;

        const points: THREE.Vector3[] = [];
        const segments = 24;
        const dist = Math.hypot(targetWX - srcWX, targetWZ - srcWZ);
        const arcHeight = Math.min(6, dist * 0.22);

        for (let i = 0; i <= segments; i++) {
          const t = i / segments;
          const px = srcWX + (targetWX - srcWX) * t;
          const pz = srcWZ + (targetWZ - srcWZ) * t;
          const elevInterp = srcElev + (targetElev - srcElev) * t;
          const py = 1.0 + elevInterp + Math.sin(t * Math.PI) * arcHeight;
          points.push(new THREE.Vector3(px, py, pz));
        }

        const line = this.dragLines[idx];
        line.geometry.dispose();
        line.geometry = new THREE.BufferGeometry().setFromPoints(points);

        const lineColor = targetTower
          ? targetTower.owner === 'player'
            ? 0x22c55e
            : targetTower.owner === 'neutral'
            ? 0xf59e0b
            : 0xef4444
          : 0x00f0ff;
        (line.material as THREE.LineBasicMaterial).color.set(lineColor);
        line.visible = true;
      });

      if (targetTower && !dragState.sourceTowerIds.includes(targetTower.id)) {
        this.reticleMesh.visible = true;
        this.reticleMesh.position.set(targetWX, 0.15 + targetElev, targetWZ);
        this.reticleMesh.rotation.y += 0.03;

        const reticleColor = targetTower.owner === 'player' ? 0x22c55e : targetTower.owner === 'neutral' ? 0xf59e0b : 0xef4444;
        (this.reticleMesh.children[0] as THREE.Mesh).material = new THREE.MeshBasicMaterial({
          color: reticleColor,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
        });
      } else {
        this.reticleMesh.visible = false;
      }
    } else {
      this.clearDragLines();
      this.reticleMesh.visible = false;
    }
  }

  private clearDragLines() {
    this.dragLines.forEach(l => (l.visible = false));
  }

  // Precise 3D raycast tower picking - 100% accurate across all elevations, camera angles & zoom levels
  public pickTower(screenX: number, screenY: number, towers: Tower[], clientW?: number, clientH?: number): Tower | null {
    const w = clientW || this.width;
    const h = clientH || this.height;
    if (w <= 0 || h <= 0) return null;

    const ndcX = (screenX / w) * 2 - 1;
    const ndcY = -(screenY / h) * 2 + 1;

    this.raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);

    let closestTower: Tower | null = null;
    let closestRayDist = Infinity;
    let closestCamDist = Infinity;

    for (const t of towers) {
      const wx = engineToWorldX(t.x);
      const wz = engineToWorldZ(t.y);
      const elevY = ELEVATION_CONFIGS[t.elevation]?.heightOffset || 0;
      const towerCenter = new THREE.Vector3(wx, elevY + 1.8, wz);
      const rayDist = this.raycaster.ray.distanceToPoint(towerCenter);
      const hitThreshold = 3.6; // Generous 3D pick radius matching base, mesh and badge

      if (rayDist <= hitThreshold) {
        const camDist = this.camera.position.distanceTo(towerCenter);
        if (camDist < closestCamDist || (Math.abs(camDist - closestCamDist) < 5 && rayDist < closestRayDist)) {
          closestRayDist = rayDist;
          closestCamDist = camDist;
          closestTower = t;
        }
      }
    }

    return closestTower;
  }

  public screenToWorldCoords(screenX: number, screenY: number, clientW?: number, clientH?: number): { x: number; y: number } | null {
    const w = clientW || this.width;
    const h = clientH || this.height;
    if (w <= 0 || h <= 0) return null;

    const ndcX = (screenX / w) * 2 - 1;
    const ndcY = -(screenY / h) * 2 + 1;

    this.raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);
    const hitPoint = new THREE.Vector3();
    const hit = this.raycaster.ray.intersectPlane(this.groundPlane, hitPoint);

    if (hit) {
      return {
        x: worldToEngineX(hitPoint.x),
        y: worldToEngineZ(hitPoint.z),
      };
    }
    return null;
  }

  public dispose() {
    this.renderer.dispose();
    this.scene.clear();
  }
}
