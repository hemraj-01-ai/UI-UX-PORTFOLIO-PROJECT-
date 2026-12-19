import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CHAPTERS,
  FORMATIONS,
  THEMES,
  THEME_LIST,
  type ShelfFormation,
  type ThemeId,
} from '../data/portfolioData';
import {
  createCoverTexture,
  createFlyleafTexture,
  createPagesTexture,
  createSoftDiscTexture,
  createSpineTexture,
} from '../three/bookTextures';
import {
  computeFormationTarget,
  stepSpring,
  type SpringState,
} from '../utils/portfolioLogic';

interface BookShelfHeroProps {
  themeId: ThemeId;
  formation: ShelfFormation;
  onSelectTheme: (id: ThemeId) => void;
  onSelectFormation: (formation: ShelfFormation) => void;
  onOpenChapter: (id: string) => void;
}

interface BookRig {
  group: THREE.Group;
  body: THREE.Group;
  frontPivot: THREE.Group;
  ribbonPivot: THREE.Group;
  shadowMesh: THREE.Mesh;
  hitMesh: THREE.Mesh;
  index: number;
  delay: number;
  x: SpringState;
  y: SpringState;
  z: SpringState;
  rotX: SpringState;
  rotY: SpringState;
  rotZ: SpringState;
  coverAngle: SpringState;
  ribbonSwing: SpringState;
  kick: number;
}

function detectSoftwareGl(): boolean {
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2') || probe.getContext('webgl');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param) || '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

const _v3 = new THREE.Vector3();
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _targetColorA = new THREE.Color();
const _targetColorB = new THREE.Color();
const _targetBg = new THREE.Color();
const _targetParticle = new THREE.Color();
const _targetKey = new THREE.Color();
const _targetSky = new THREE.Color();
const _targetGround = new THREE.Color();
const _targetShelf = new THREE.Color();

export function BookShelfHero({
  themeId,
  formation,
  onSelectTheme,
  onSelectFormation,
  onOpenChapter,
}: BookShelfHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef<ThemeId>(themeId);
  const formationRef = useRef<ShelfFormation>(formation);
  const openChapterRef = useRef(onOpenChapter);
  const forcedIdxRef = useRef<number>(-1);
  const [hoveredIdx, setHoveredIdx] = useState<number>(-1);
  const [contextLost, setContextLost] = useState(false);

  themeRef.current = themeId;
  formationRef.current = formation;
  openChapterRef.current = onOpenChapter;

  useEffect(() => {
    const heroEl = heroRef.current;
    const mountEl = mountRef.current;
    if (!heroEl || !mountEl) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

    const initialTheme = THEMES[themeRef.current];

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('data-testid', 'book-shelf-canvas');
    mountEl.appendChild(canvas);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.48;
    pmrem.dispose();

    const disposables: { dispose: () => void }[] = [envTarget];
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Lighting rig: warm key, cool/warm hemisphere, rim highlight
    const hemiLight = new THREE.HemisphereLight(
      new THREE.Color(initialTheme.hemiSky),
      new THREE.Color(initialTheme.hemiGround),
      initialTheme.isLight ? 1.15 : 0.65
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(
      new THREE.Color(initialTheme.keyLight),
      initialTheme.isLight ? 1.9 : 2.35
    );
    keyLight.position.set(-3.5, 7.5, 7.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -6;
      keyLight.shadow.camera.right = 6;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc2d4ff, 0.95);
    rimLight.position.set(6.5, 4.2, -5.0);
    scene.add(rimLight);

    // Subtle animated atmospheric shader backdrop (studio aurora + architectural contour rings)
    const bgUniforms = {
      uTime: { value: 0 },
      uBg: { value: new THREE.Color(initialTheme.sceneBg) },
      uColorA: { value: new THREE.Color(initialTheme.auroraA) },
      uColorB: { value: new THREE.Color(initialTheme.auroraB) },
      uLineColor: { value: new THREE.Color(initialTheme.shelfLine) },
      uIsLight: { value: initialTheme.isLight ? 1.0 : 0.0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    };

    const bgGeo = new THREE.PlaneGeometry(24, 16, 1, 1);
    const bgMat = new THREE.ShaderMaterial({
      uniforms: bgUniforms,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.SrcAlphaFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform vec3 uLineColor;
        uniform float uIsLight;
        uniform vec2 uPointer;

        void main() {
          vec2 p = vUv - 0.5;
          p.x *= 1.5;

          // Delicate drifting architectural contour arcs centered on the shelf
          float dist = length(p - vec2(uPointer.x * 0.06, -0.06 + uPointer.y * 0.03));
          float rings = abs(fract(dist * 5.2 - uTime * 0.024) - 0.5);
          float lineMask = smoothstep(0.490, 0.498, 1.0 - rings) * smoothstep(0.72, 0.08, dist);

          // Soft horizon glow strictly behind the book shelf with full edge fade
          float shelfGlow = exp(-pow((p.y + 0.06) * 8.5, 2.0)) * smoothstep(0.55, 0.05, abs(p.x));
          float edgeFade = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.78, vUv.y) *
                           smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);

          float alpha = clamp(
            (lineMask * (uIsLight > 0.5 ? 0.14 : 0.18) +
             shelfGlow * (uIsLight > 0.5 ? 0.05 : 0.08)) * edgeFade,
            0.0,
            0.22
          );
          gl_FragColor = vec4(uLineColor, alpha);
          #include <colorspace_fragment>
        }
      `,
    });
    const bgPlane = new THREE.Mesh(bgGeo, bgMat);
    bgPlane.position.set(0, 0.2, -5.2);
    scene.add(bgPlane);
    disposables.push(bgGeo, bgMat);

    // Subtle floating gallery dust particles
    const particleCount = 130;
    const pPositions = new Float32Array(particleCount * 3);
    const pPhases = new Float32Array(particleCount);
    const pSpeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 14.5;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 6.8;
      pPositions[i * 3 + 2] = -3.8 + Math.random() * 5.2;
      pPhases[i] = Math.random() * Math.PI * 2;
      pSpeeds[i] = 0.08 + Math.random() * 0.18;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const moteTex = createSoftDiscTexture(
      'rgba(255,255,255,0.95)',
      'rgba(255,255,255,0)'
    );
    const particleMat = new THREE.PointsMaterial({
      color: new THREE.Color(initialTheme.particleColor),
      map: moteTex,
      size: 0.095,
      transparent: true,
      opacity: initialTheme.isLight ? 0.44 : 0.58,
      depthWrite: false,
      blending: initialTheme.isLight
        ? THREE.NormalBlending
        : THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);
    disposables.push(particleGeo, particleMat, moteTex);

    // Shared geometries & materials for composite multi-part hardcover books
    const BOOK_W = 0.96;
    const BOOK_H = 1.44;
    const PAGE_D = 0.19;
    const BOARD_T = 0.026;
    const OVERHANG = 0.025;

    const pageSideTex = createPagesTexture(false);
    const pageTopTex = createPagesTexture(true);
    const pageSideMat = new THREE.MeshStandardMaterial({
      map: pageSideTex,
      roughness: 0.9,
      metalness: 0.02,
    });
    const pageTopMat = new THREE.MeshStandardMaterial({
      map: pageTopTex,
      roughness: 0.9,
      metalness: 0.02,
    });
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4b986,
      metalness: 0.88,
      roughness: 0.24,
      clearcoat: 0.3,
    });
    const shadowDiscTex = createSoftDiscTexture(
      'rgba(0,0,0,0.48)',
      'rgba(0,0,0,0)'
    );
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowDiscTex,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });

    const pagesGeo = new THREE.BoxGeometry(
      BOOK_W - OVERHANG,
      BOOK_H - OVERHANG * 2,
      PAGE_D
    );
    const boardGeo = new THREE.BoxGeometry(BOOK_W, BOOK_H, BOARD_T);
    const spineGeo = new THREE.BoxGeometry(
      BOARD_T * 1.15,
      BOOK_H,
      PAGE_D + BOARD_T * 2
    );
    const bandGeo = new THREE.BoxGeometry(
      BOARD_T * 1.32,
      0.018,
      PAGE_D + BOARD_T * 2.04
    );
    const cornerGeo = new THREE.BoxGeometry(0.085, 0.085, BOARD_T * 1.15);
    const ribbonGeo = new THREE.BoxGeometry(0.048, 0.26, 0.008);
    ribbonGeo.translate(0, -0.13, 0);
    const shadowGeo = new THREE.PlaneGeometry(1.36, 0.56);
    shadowGeo.rotateX(-Math.PI / 2);
    const hitGeo = new THREE.BoxGeometry(BOOK_W * 1.04, BOOK_H * 1.06, 0.36);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    disposables.push(
      pageSideTex,
      pageTopTex,
      pageSideMat,
      pageTopMat,
      brassMat,
      shadowDiscTex,
      shadowMat,
      pagesGeo,
      boardGeo,
      spineGeo,
      bandGeo,
      cornerGeo,
      ribbonGeo,
      shadowGeo,
      hitGeo,
      hitMat
    );

    const books: BookRig[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    CHAPTERS.forEach((ch, i) => {
      const coverTex = createCoverTexture(ch, maxAniso);
      const flyleafTex = createFlyleafTexture(ch, maxAniso);
      const spineTex = createSpineTexture(ch, maxAniso);

      const clothMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(ch.spine),
        roughness: 0.62,
        metalness: 0.04,
      });
      const coverFrontMat = new THREE.MeshPhysicalMaterial({
        map: coverTex,
        roughness: 0.38,
        metalness: 0.06,
        clearcoat: 0.42,
        clearcoatRoughness: 0.34,
      });
      const flyleafMat = new THREE.MeshStandardMaterial({
        map: flyleafTex,
        roughness: 0.88,
        metalness: 0.0,
      });
      const spineMat = new THREE.MeshPhysicalMaterial({
        map: spineTex,
        roughness: 0.48,
        clearcoat: 0.22,
      });
      const ribbonMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(ch.ribbon),
        roughness: 0.72,
        metalness: 0.08,
      });
      disposables.push(
        coverTex,
        flyleafTex,
        spineTex,
        clothMat,
        coverFrontMat,
        flyleafMat,
        spineMat,
        ribbonMat
      );

      const group = new THREE.Group();
      const body = new THREE.Group();
      group.add(body);

      // 1. Recessed cream page block + printed flyleaf on front face (+Z)
      const pagesMesh = new THREE.Mesh(pagesGeo, [
        pageSideMat,
        clothMat,
        pageTopMat,
        pageTopMat,
        flyleafMat,
        clothMat,
      ]);
      pagesMesh.position.set(-OVERHANG * 0.35, 0, 0);
      body.add(pagesMesh);

      // 2. Back hardcover board
      const backBoard = new THREE.Mesh(boardGeo, clothMat);
      backBoard.position.set(0, 0, -(PAGE_D / 2 + BOARD_T / 2));
      backBoard.receiveShadow = !isSoftwareGl;
      backBoard.castShadow = !isSoftwareGl;
      body.add(backBoard);

      // 3. Spine with raised gilt binding bands
      const spineMesh = new THREE.Mesh(spineGeo, [
        clothMat,
        spineMat,
        clothMat,
        clothMat,
        clothMat,
        clothMat,
      ]);
      spineMesh.position.set(-BOOK_W / 2 - BOARD_T * 0.45, 0, 0);
      spineMesh.castShadow = !isSoftwareGl;
      body.add(spineMesh);

      [-0.46, 0.46].forEach((bandY) => {
        const band = new THREE.Mesh(bandGeo, brassMat);
        band.position.set(-BOOK_W / 2 - BOARD_T * 0.48, bandY, 0);
        body.add(band);
      });

      // 4. Hinged Front Cover pivot along spine edge (opens on hover!)
      const frontPivot = new THREE.Group();
      frontPivot.position.set(-BOOK_W / 2, 0, PAGE_D / 2 + BOARD_T / 2);

      const frontBoard = new THREE.Mesh(boardGeo, [
        clothMat,
        clothMat,
        clothMat,
        clothMat,
        coverFrontMat,
        flyleafMat,
      ]);
      frontBoard.position.set(BOOK_W / 2, 0, 0);
      frontBoard.castShadow = !isSoftwareGl;
      frontBoard.receiveShadow = !isSoftwareGl;
      frontPivot.add(frontBoard);

      // 5. Subtle metallic corner protectors on outer corners of front cover
      const topCorner = new THREE.Mesh(cornerGeo, brassMat);
      topCorner.position.set(BOOK_W - 0.036, BOOK_H / 2 - 0.036, 0.002);
      frontPivot.add(topCorner);

      const botCorner = new THREE.Mesh(cornerGeo, brassMat);
      botCorner.position.set(BOOK_W - 0.036, -BOOK_H / 2 + 0.036, 0.002);
      frontPivot.add(botCorner);

      body.add(frontPivot);

      // 6. Swaying silk bookmark ribbon tucked at bottom edge
      const ribbonPivot = new THREE.Group();
      ribbonPivot.position.set(0.06, -BOOK_H / 2 + 0.04, 0.02);
      const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
      ribbonPivot.add(ribbonMesh);
      body.add(ribbonPivot);

      // 7. Grounded soft contact shadow plane beneath each volume
      const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
      shadowMesh.position.set(0, -0.9, 0.04);
      group.add(shadowMesh);

      // 8. Dedicated raycast proxy mesh
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData = { chapterIndex: i };
      body.add(hitMesh);
      hitMeshes.push(hitMesh);

      const pose = computeFormationTarget(
        formationRef.current,
        i,
        CHAPTERS.length
      );
      group.position.set(pose.x, -3.2, pose.z);
      group.rotation.set(pose.rotX, pose.rotY, pose.rotZ);
      scene.add(group);

      books.push({
        group,
        body,
        frontPivot,
        ribbonPivot,
        shadowMesh,
        hitMesh,
        index: i,
        delay: 0.14 + i * 0.065,
        x: { value: pose.x, velocity: 0 },
        y: { value: -2.6, velocity: 0 },
        z: { value: pose.z, velocity: 0 },
        rotX: { value: pose.rotX, velocity: 0 },
        rotY: { value: pose.rotY, velocity: 0 },
        rotZ: { value: pose.rotZ, velocity: 0 },
        coverAngle: { value: 0, velocity: 0 },
        ribbonSwing: { value: 0, velocity: 0 },
        kick: 0,
      });
    });

    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    let baseCamX = 0.32;
    let baseCamY = 0.92;
    let baseLookY = -0.5;
    const resize = () => {
      const w = Math.max(1, heroEl.clientWidth);
      const h = Math.max(1, heroEl.clientHeight);
      renderer.setSize(w, h, false);
      const aspect = w / h;
      camera.aspect = aspect;
      const isNarrow = aspect < 0.85;
      const dist = isNarrow ? 12.2 : 9.4;
      const neededHalfW = isNarrow ? 4.65 : 4.95;
      const vfovRad = 2 * Math.atan(neededHalfW / dist / Math.max(aspect, 0.42));
      camera.fov = Math.min(68, Math.max(25, THREE.MathUtils.radToDeg(vfovRad)));
      baseCamX = isNarrow ? 0 : 0.32;
      baseCamY = isNarrow ? 0.55 : 0.92;
      baseLookY = isNarrow ? -0.45 : -0.5;
      camera.position.set(baseCamX, baseCamY, dist);
      camera.lookAt(0, baseLookY, 0);
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    // Pre-compile shaders on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer wave + throttled raycast picking
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2(-10, -10);
    let px = -1e4;
    let py = -1e4;
    let pointerActive = false;
    let lastPointerTime = performance.now();
    let localHoveredIdx = -1;
    let lastRaycastTime = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      if (
        e.clientY >= r.top &&
        e.clientY <= r.bottom &&
        e.clientX >= r.left &&
        e.clientX <= r.right
      ) {
        px = e.clientX - r.left;
        py = e.clientY - r.top;
        ndc.x = (px / r.width) * 2 - 1;
        ndc.y = -(py / r.height) * 2 + 1;
        pointerActive = true;
        lastPointerTime = performance.now();
      } else {
        pointerActive = false;
        if (localHoveredIdx !== -1) {
          localHoveredIdx = -1;
          setHoveredIdx(-1);
          canvas.style.cursor = 'default';
        }
      }
    };

    const handleCanvasClick = () => {
      if (localHoveredIdx >= 0) {
        const rig = books[localHoveredIdx];
        if (rig) {
          rig.kick = 0.25;
        }
        openChapterRef.current(CHAPTERS[localHoveredIdx].id);
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('click', handleCanvasClick);
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const influence = (rig: BookRig, x: number, y: number, w: number, h: number) => {
      _v3.set(0, 0.1, 0).applyMatrix4(rig.body.matrixWorld).project(camera);
      const sx = ((_v3.x + 1) / 2) * w;
      const sy = ((1 - _v3.y) / 2) * h;
      const s = Math.max(w, h) * 0.115;
      const d2 = ((sx - x) ** 2 + ((sy - y) * 0.55) ** 2) / (s * s);
      return Math.exp(-d2);
    };

    let frameId = 0;
    let disposed = false;
    const t0 = performance.now();
    let prev = t0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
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

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      const t = (now - t0) / 1000;

      const rect = heroEl.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);

      // Smoothly interpolate theme colors across backdrop, fog, particles, and lighting
      const theme = THEMES[themeRef.current];
      const colorDamp = 1 - Math.exp(-4.5 * dt);

      _targetBg.set(theme.sceneBg);
      _targetColorA.set(theme.auroraA);
      _targetColorB.set(theme.auroraB);
      _targetParticle.set(theme.particleColor);
      _targetKey.set(theme.keyLight);
      _targetSky.set(theme.hemiSky);
      _targetGround.set(theme.hemiGround);
      _targetShelf.set(theme.shelfLine);

      bgUniforms.uBg.value.lerp(_targetBg, colorDamp);
      bgUniforms.uColorA.value.lerp(_targetColorA, colorDamp);
      bgUniforms.uColorB.value.lerp(_targetColorB, colorDamp);
      bgUniforms.uLineColor.value.lerp(_targetShelf, colorDamp);
      bgUniforms.uIsLight.value = THREE.MathUtils.damp(
        bgUniforms.uIsLight.value,
        theme.isLight ? 1.0 : 0.0,
        4.5,
        dt
      );
      bgUniforms.uTime.value = prefersReducedMotion ? 0 : t;
      bgUniforms.uPointer.value.x = THREE.MathUtils.damp(
        bgUniforms.uPointer.value.x,
        pointerActive ? ndc.x : Math.sin(t * 0.2) * 0.2,
        2.5,
        dt
      );
      bgUniforms.uPointer.value.y = THREE.MathUtils.damp(
        bgUniforms.uPointer.value.y,
        pointerActive ? ndc.y : Math.cos(t * 0.17) * 0.15,
        2.5,
        dt
      );

      particleMat.color.lerp(_targetParticle, colorDamp);
      particleMat.opacity = THREE.MathUtils.damp(
        particleMat.opacity,
        theme.isLight ? 0.34 : 0.44,
        4.5,
        dt
      );
      const nextBlend = theme.isLight
        ? THREE.NormalBlending
        : THREE.AdditiveBlending;
      if (particleMat.blending !== nextBlend) {
        particleMat.blending = nextBlend;
        particleMat.needsUpdate = true;
      }

      keyLight.color.lerp(_targetKey, colorDamp);
      keyLight.intensity = THREE.MathUtils.damp(
        keyLight.intensity,
        theme.isLight ? 1.9 : 2.35,
        4.5,
        dt
      );
      hemiLight.color.lerp(_targetSky, colorDamp);
      hemiLight.groundColor.lerp(_targetGround, colorDamp);
      hemiLight.intensity = THREE.MathUtils.damp(
        hemiLight.intensity,
        theme.isLight ? 1.15 : 0.65,
        4.5,
        dt
      );

      // Gentle ambient drift for gallery dust particles
      if (!prefersReducedMotion) {
        const posAttr = particleGeo.getAttribute(
          'position'
        ) as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          const baseY = posAttr.getY(i);
          const nextY = baseY + pSpeeds[i] * dt * 0.35;
          posAttr.setY(i, nextY > 3.4 ? -3.4 : nextY);
          const curX = posAttr.getX(i);
          posAttr.setX(i, curX + Math.sin(t * 0.35 + pPhases[i]) * dt * 0.035);
        }
        posAttr.needsUpdate = true;
      }

      // Skip heavy book work when scrolled completely past the hero
      if (rect.bottom > -80) {
        if (pointerActive && !isCoarsePointer && now - lastRaycastTime > 45) {
          lastRaycastTime = now;
          raycaster.setFromCamera(ndc, camera);
          const hits = raycaster.intersectObjects(hitMeshes, false);
          const nextIdx = hits.length
            ? (hits[0].object.userData.chapterIndex as number)
            : -1;
          if (nextIdx !== localHoveredIdx) {
            localHoveredIdx = nextIdx;
            if (forcedIdxRef.current < 0) {
              setHoveredIdx(nextIdx);
            }
            canvas.style.cursor = nextIdx >= 0 ? 'pointer' : 'default';
          }
        }

        // Determine wave focal point (hover link, pointer, or gentle ambient sweep)
        let wx = px;
        let wy = py;
        let waveOn = pointerActive;

        const forcedIdx = forcedIdxRef.current;
        if (forcedIdx >= 0 && books[forcedIdx]) {
          _v3.copy(books[forcedIdx].group.position).project(camera);
          wx = ((_v3.x + 1) / 2) * w;
          wy = ((1 - _v3.y) / 2) * h;
          waveOn = true;
        } else if (
          !prefersReducedMotion &&
          (isCoarsePointer || (!pointerActive && now - lastPointerTime > 3800))
        ) {
          const u = (Math.sin(t * 0.42) + 1) / 2;
          _vA.copy(books[0].group.position);
          _vB.copy(books[books.length - 1].group.position);
          _v3.lerpVectors(_vA, _vB, u).project(camera);
          wx = ((_v3.x + 1) / 2) * w;
          wy = ((1 - _v3.y) / 2) * h;
          waveOn = true;
        }

        const activeIdx = forcedIdx >= 0 ? forcedIdx : localHoveredIdx;
        const activeFormation = formationRef.current;

        for (let i = 0; i < books.length; i++) {
          const rig = books[i];
          const pose = computeFormationTarget(activeFormation, i, books.length);
          const entered = t > rig.delay || prefersReducedMotion;
          const isFocused = i === activeIdx;

          const waveBoost =
            entered && waveOn ? 0.48 * influence(rig, wx, wy, w, h) : 0;
          const focusBoost = isFocused ? 0.18 : 0;
          const breath =
            prefersReducedMotion ? 0 : Math.sin(t * 0.9 + i * 0.6) * 0.025;

          const targetX = pose.x;
          const targetY = entered
            ? pose.y + waveBoost + focusBoost + breath + rig.kick
            : -3.1;
          const targetZ =
            pose.z + (waveBoost + focusBoost) * 0.48 + (isFocused ? 0.38 : 0);
          const targetRotX = pose.rotX - rig.y.velocity * 0.015;
          const targetRotY = pose.rotY + (isFocused ? -0.26 : 0);
          const targetRotZ = pose.rotZ + (isFocused ? 0.015 : 0);
          // Hinged front cover physically swings open smoothly when focused!
          const targetCover = isFocused ? -0.68 : -0.025 * Math.max(0, waveBoost);
          const targetRibbon =
            Math.sin(t * 1.4 + i * 0.9) * 0.06 - rig.y.velocity * 0.14;

          rig.kick *= Math.exp(-8 * dt);

          rig.x = stepSpring(rig.x, targetX, 64, 12, dt);
          rig.y = stepSpring(rig.y, targetY, 72, 12.2, dt);
          rig.z = stepSpring(rig.z, targetZ, 68, 12, dt);
          rig.rotX = stepSpring(rig.rotX, targetRotX, 62, 11.5, dt);
          rig.rotY = stepSpring(rig.rotY, targetRotY, 64, 11.5, dt);
          rig.rotZ = stepSpring(rig.rotZ, targetRotZ, 60, 11.5, dt);
          rig.coverAngle = stepSpring(rig.coverAngle, targetCover, 78, 11.2, dt);
          rig.ribbonSwing = stepSpring(rig.ribbonSwing, targetRibbon, 54, 7.5, dt);

          rig.group.position.set(rig.x.value, rig.y.value, rig.z.value);
          rig.group.rotation.set(
            rig.rotX.value,
            rig.rotY.value,
            rig.rotZ.value
          );
          rig.frontPivot.rotation.y = rig.coverAngle.value;
          rig.ribbonPivot.rotation.z = rig.ribbonSwing.value;

          // Keep contact shadow anchored lower and softening as book lifts
          const liftAmt = Math.max(0, rig.y.value - pose.y);
          rig.shadowMesh.position.y = -0.88 - liftAmt * 0.72;
          const sScale = 1 + liftAmt * 0.35;
          rig.shadowMesh.scale.set(sScale, 1, sScale);
        }

        // Subtle camera parallax response
        const camTargetX = pointerActive ? baseCamX - ndc.x * 0.28 : baseCamX;
        const camTargetY = pointerActive ? baseCamY - ndc.y * 0.14 : baseCamY;
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          camTargetX,
          3.2,
          dt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          camTargetY,
          3.2,
          dt
        );
        camera.lookAt(0, baseLookY, 0);
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('click', handleCanvasClick);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (canvas.parentElement === mountEl) {
        mountEl.removeChild(canvas);
      }
    };
  }, []);

  const activeChapter = hoveredIdx >= 0 ? CHAPTERS[hoveredIdx] : null;
  const activeTheme = THEMES[themeId];

  return (
    <header
      id="top"
      ref={heroRef}
      data-theme-active={themeId}
      data-formation={formation}
      className="relative h-screen min-h-[680px] w-full overflow-hidden border-b border-[var(--faint)]"
      style={{
        backgroundColor: activeTheme.sceneBg,
        backgroundImage: [
          `radial-gradient(62% 58% at 24% 38%, ${activeTheme.auroraA}cc 0%, transparent 72%)`,
          `radial-gradient(58% 54% at 78% 66%, ${activeTheme.auroraB}cc 0%, transparent 74%)`,
          `radial-gradient(80% 42% at 50% 68%, ${activeTheme.shelfLine}1c 0%, transparent 70%)`,
        ].join(', '),
        transition: 'background-color 420ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Dedicated WebGL Mount Container */}
      <div
        ref={mountRef}
        className="absolute inset-0 z-1"
        aria-hidden="true"
      />

      {contextLost && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[var(--bg)] text-sm text-[var(--muted)]">
          3D preview paused — restoring graphics context.
        </div>
      )}

      {/* Monumental Display Wordmark */}
      <h1 className="hero-wordmark hero-wordmark-enter pointer-events-none absolute inset-x-0 z-2 text-center font-normal text-[var(--ink)] select-none">
        Portfolio
      </h1>

      {/* Single Compact Bottom Control Dock (no backdrop-filter over WebGL) */}
      <div
        className="absolute bottom-4 left-1/2 z-10 flex w-[min(1080px,95vw)] -translate-x-1/2 flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-[var(--faint)] px-4 py-2.5 shadow-sm"
        style={{ backgroundColor: 'var(--dock-bg)' }}
      >
        {/* Curated Theme Swatches (8 Editorial Palettes) */}
        <div
          className="flex flex-wrap items-center gap-2 shrink-0"
          role="group"
          aria-label="Background theme"
        >
          <span className="mr-1 text-[11px] font-medium tracking-wide text-[var(--muted)] whitespace-nowrap shrink-0">
            Theme
          </span>
          {THEME_LIST.map((theme) => {
            const active = theme.id === themeId;
            return (
              <button
                key={theme.id}
                type="button"
                aria-label={`${theme.label} theme`}
                aria-pressed={active}
                title={theme.label}
                onClick={() => onSelectTheme(theme.id)}
                className={`h-5 w-5 rounded-full transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                  active
                    ? 'scale-115 ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg)]'
                    : 'opacity-85 hover:scale-110 hover:opacity-100'
                }`}
                style={{
                  backgroundColor: theme.swatch,
                  border: `1.5px solid ${theme.swatchBorder}`,
                }}
              />
            );
          })}
        </div>

        {/* Quiet Active Volume Label */}
        <div className="hidden min-w-0 flex-1 text-center text-xs text-[var(--muted)] xl:block truncate">
          {activeChapter ? (
            <span>
              <strong className="font-medium text-[var(--ink)]">
                Vol. {activeChapter.num} — {activeChapter.title}
              </strong>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              Click book to open
            </span>
          ) : (
            <span>Hover any book to open · Choose theme or angle</span>
          )}
        </div>

        {/* Book Angle & Formation Switcher */}
        <div
          className="flex flex-wrap items-center gap-0.5 rounded-lg bg-[var(--surface-2)] p-0.5 shrink-0"
          role="group"
          aria-label="Book shelf angle and formation"
        >
          {FORMATIONS.map((item) => {
            const active = item.id === formation;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectFormation(item.id)}
                className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
                  active
                    ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
