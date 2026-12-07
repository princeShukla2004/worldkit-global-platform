import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface GlobeHub {
  name: string;
  country: string;
  cca2: string;
  lat: number;
  lng: number;
  timezone: string;
}

export const GLOBAL_HUBS: GlobeHub[] = [
  { name: 'New York', country: 'United States', cca2: 'US', lat: 40.7128, lng: -74.006, timezone: 'America/New_York' },
  { name: 'London', country: 'United Kingdom', cca2: 'GB', lat: 51.5074, lng: -0.1278, timezone: 'Europe/London' },
  { name: 'Berlin', country: 'Germany', cca2: 'DE', lat: 52.52, lng: 13.405, timezone: 'Europe/Berlin' },
  { name: 'Dubai', country: 'United Arab Emirates', cca2: 'AE', lat: 25.2048, lng: 55.2708, timezone: 'Asia/Dubai' },
  { name: 'New Delhi', country: 'India', cca2: 'IN', lat: 28.6139, lng: 77.209, timezone: 'Asia/Kolkata' },
  { name: 'Singapore', country: 'Singapore', cca2: 'SG', lat: 1.3521, lng: 103.8198, timezone: 'Asia/Singapore' },
  { name: 'Tokyo', country: 'Japan', cca2: 'JP', lat: 35.6762, lng: 139.6503, timezone: 'Asia/Tokyo' },
  { name: 'São Paulo', country: 'Brazil', cca2: 'BR', lat: -23.5505, lng: -46.6333, timezone: 'America/Sao_Paulo' },
  { name: 'Nairobi', country: 'Kenya', cca2: 'KE', lat: -1.2921, lng: 36.8219, timezone: 'Africa/Nairobi' },
  { name: 'Sydney', country: 'Australia', cca2: 'AU', lat: -33.8688, lng: 151.2093, timezone: 'Australia/Sydney' },
];

function latLngToVec3(lat: number, lng: number, radius: number, target = new THREE.Vector3()): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  target.x = -radius * Math.sin(phi) * Math.cos(theta);
  target.y = radius * Math.cos(phi);
  target.z = radius * Math.sin(phi) * Math.sin(theta);
  return target;
}

function createProceduralEarthTextures() {
  const width = 1024;
  const height = 512;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const ctx = albedoCanvas.getContext('2d')!;

  // Deep ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#07142b');
  oceanGrad.addColorStop(0.5, '#091f42');
  oceanGrad.addColorStop(1, '#07142b');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Latitude/Longitude grid lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 12; i++) {
    const y = (height / 12) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  for (let i = 1; i < 24; i++) {
    const x = (width / 24) * i;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  // Stylized procedural continental landmasses (approximate geographic polygons)
  const continents: Array<Array<[number, number]>> = [
    // North America
    [[-168, 65], [-140, 70], [-100, 72], [-75, 62], [-55, 48], [-75, 35], [-82, 24], [-97, 25], [-105, 19], [-85, 10], [-95, 16], [-115, 32], [-125, 48], [-150, 60]],
    // South America
    [[-80, 10], [-62, 10], [-35, -6], [-40, -22], [-55, -35], [-68, -54], [-74, -45], [-71, -18], [-81, -4]],
    // Europe
    [[-10, 36], [0, 43], [-5, 50], [5, 58], [18, 69], [32, 69], [45, 65], [50, 48], [38, 42], [24, 37], [12, 42], [2, 39]],
    // Africa
    [[-17, 15], [-6, 35], [10, 36], [33, 31], [43, 12], [51, 12], [40, -10], [32, -26], [19, -35], [12, -16], [8, 4], [-8, 5]],
    // Asia
    [[35, 42], [55, 68], [95, 75], [140, 70], [170, 66], [155, 52], [140, 38], [122, 32], [118, 22], [104, 2], [96, 16], [78, 8], [67, 24], [56, 26], [42, 16]],
    // Australia
    [[114, -22], [130, -12], [142, -11], [153, -27], [147, -38], [132, -33], [115, -34]],
    // Greenland
    [[-52, 60], [-22, 70], [-18, 81], [-58, 81], [-62, 72]],
  ];

  const toXY = (lng: number, lat: number): [number, number] => [
    ((lng + 180) / 360) * width,
    ((90 - lat) / 180) * height,
  ];

  ctx.fillStyle = '#17386b';
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.55)';
  ctx.lineWidth = 2;
  for (const poly of continents) {
    ctx.beginPath();
    poly.forEach(([lng, lat], i) => {
      const [x, y] = toXY(lng, lat);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // City night-light emissive texture
  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const eCtx = emissiveCanvas.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, width, height);

  for (const hub of GLOBAL_HUBS) {
    const [x, y] = toXY(hub.lng, hub.lat);
    const grad = eCtx.createRadialGradient(x, y, 0, x, y, 16);
    grad.addColorStop(0, 'rgba(96, 165, 250, 1)');
    grad.addColorStop(0.5, 'rgba(139, 92, 246, 0.45)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    eCtx.fillStyle = grad;
    eCtx.beginPath();
    eCtx.arc(x, y, 16, 0, Math.PI * 2);
    eCtx.fill();
  }

  const albedoTex = new THREE.CanvasTexture(albedoCanvas);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  const emissiveTex = new THREE.CanvasTexture(emissiveCanvas);
  emissiveTex.colorSpace = THREE.SRGBColorSpace;

  return { albedoTex, emissiveTex };
}

function buildRobotMascot(): {
  group: THREE.Group;
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  antennaTip: THREE.Mesh;
} {
  const group = new THREE.Group();

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.25,
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.15,
  });
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.85,
    roughness: 0.28,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x060b19,
    metalness: 0.1,
    roughness: 0.1,
    clearcoat: 1.0,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x7c3aed,
    emissive: 0x6d28d9,
    emissiveIntensity: 1.1,
    roughness: 0.3,
    metalness: 0.4,
  });

  // 1. Torso capsule
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.34, 8, 24), shellMat);
  torso.position.y = 0;
  group.add(torso);

  // 2. Titanium collar ring
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 12, 32), titaniumMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.28;
  group.add(collar);

  // 3. Chest core medallion
  const chestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 24), accentMat);
  chestCore.rotation.x = Math.PI / 2;
  chestCore.position.set(0, 0.04, 0.31);
  group.add(chestCore);

  // 4. Head sphere
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.54;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 24), shellMat);
  head.scale.set(1.12, 0.92, 1.0);
  headGroup.add(head);

  // 5. Dark visor shield
  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(0.255, 24, 18, -Math.PI * 0.38, Math.PI * 0.76, Math.PI * 0.28, Math.PI * 0.44),
    visorMat,
  );
  visor.position.set(0, -0.01, 0.05);
  visor.rotation.y = Math.PI * 0.5;
  headGroup.add(visor);

  // 6 & 7. Blinking Eyes
  const eyeGeo = new THREE.CapsuleGeometry(0.028, 0.05, 6, 12);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.085, 0.01, 0.27);
  headGroup.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.085, 0.01, 0.27);
  headGroup.add(rightEye);

  // 8. Antenna stem & beacon tip
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.18, 12), titaniumMat);
  stem.position.set(0, 0.31, 0);
  headGroup.add(stem);

  const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 16), eyeMat);
  antennaTip.position.set(0, 0.41, 0);
  headGroup.add(antennaTip);

  group.add(headGroup);

  // 9. Left & Right articulated arms
  const makeArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.42, 0.14, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), titaniumMat);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 6, 16), shellMat);
    forearm.position.set(side * 0.03, -0.16, 0.04);
    forearm.rotation.z = side * 0.22;
    arm.add(shoulder, forearm);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  group.add(leftArm, rightArm);

  // 10. Hover thruster ring
  const thruster = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.18, 24), titaniumMat);
  thruster.rotation.x = Math.PI;
  thruster.position.y = -0.4;
  group.add(thruster);

  return { group, leftEye, rightEye, leftArm, rightArm, antennaTip };
}

interface HeroGlobeSceneProps {
  onSelectHub?: (hub: GlobeHub) => void;
  reducedMotion?: boolean;
  compact?: boolean;
}

export function HeroGlobeScene({ onSelectHub, reducedMotion = false, compact = false }: HeroGlobeSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelectHub);
  onSelectRef.current = onSelectHub;
  const [hoveredHub, setHoveredHub] = useState<GlobeHub | null>(null);
  const [webglLost, setWebglLost] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.6, compact ? 5.2 : 5.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // 3-Point studio lighting
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x1e1b4b, 0.85);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xf8fafc, 1.9);
    keyLight.position.set(5, 4, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x8b5cf6, 1.25);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);

    // Earth & Orbital Group
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const { albedoTex, emissiveTex } = createProceduralEarthTextures();
    albedoTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const earthGeo = new THREE.SphereGeometry(1.65, 48, 48);
    const earthMat = new THREE.MeshStandardMaterial({
      map: albedoTex,
      emissiveMap: emissiveTex,
      emissive: new THREE.Color(0x60a5fa),
      emissiveIntensity: 1.2,
      roughness: 0.55,
      metalness: 0.15,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    globeGroup.add(earthMesh);

    // Atmospheric Fresnel Halo
    const atmosGeo = new THREE.SphereGeometry(1.76, 48, 48);
    const atmosMat = new THREE.ShaderMaterial({
      uniforms: {
        glowColor: { value: new THREE.Color(0x3b82f6) },
      },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        uniform vec3 glowColor;
        void main() {
          float intensity = pow(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(glowColor, 1.0) * intensity * 0.9;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    globeGroup.add(atmosMesh);

    // Orbital Rings
    const ringMatA = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x2563eb,
      emissiveIntensity: 1.3,
      metalness: 0.85,
      roughness: 0.2,
      transparent: true,
      opacity: 0.72,
    });
    const ringMatB = new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      emissive: 0x7c3aed,
      emissiveIntensity: 1.2,
      metalness: 0.85,
      roughness: 0.2,
      transparent: true,
      opacity: 0.55,
    });

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.22, 0.014, 12, 96), ringMatA);
    ring1.rotation.set(Math.PI * 0.36, Math.PI * 0.14, 0);
    globeGroup.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.011, 12, 96), ringMatB);
    ring2.rotation.set(-Math.PI * 0.28, -Math.PI * 0.2, 0);
    globeGroup.add(ring2);

    // Clickable Hub Markers & Connection Arcs
    const markerMeshes: THREE.Mesh[] = [];
    const markerGeo = new THREE.SphereGeometry(0.055, 16, 16);
    const markerVectors: THREE.Vector3[] = [];

    GLOBAL_HUBS.forEach((hub) => {
      const pos = latLngToVec3(hub.lat, hub.lng, 1.68);
      markerVectors.push(pos.clone());
      const mat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.8,
        roughness: 0.2,
      });
      const pin = new THREE.Mesh(markerGeo, mat);
      pin.position.copy(pos);
      pin.userData = { hub };
      globeGroup.add(pin);
      markerMeshes.push(pin);
    });

    // Connection arcs linking adjacent hubs
    const arcPairs: Array<[number, number]> = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 9],
      [1, 8],
      [0, 7],
    ];
    const arcMat = new THREE.LineBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.52,
    });
    arcPairs.forEach(([a, b]) => {
      const startVec = markerVectors[a];
      const endVec = markerVectors[b];
      const mid = startVec.clone().add(endVec).multiplyScalar(0.5).normalize().multiplyScalar(2.12);
      const curve = new THREE.QuadraticBezierCurve3(startVec, mid, endVec);
      const pts = curve.getPoints(32);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(pts);
      globeGroup.add(new THREE.Line(arcGeo, arcMat));
    });

    // Starfield particles via InstancedMesh
    const starCount = 160;
    const starGeo = new THREE.SphereGeometry(0.018, 6, 6);
    const starMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd });
    const stars = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < starCount; i++) {
      const r = 4.2 + Math.random() * 5.0;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      dummy.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta),
      );
      const scale = 0.6 + Math.random() * 0.9;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      stars.setMatrixAt(i, dummy.matrix);
    }
    stars.instanceMatrix.needsUpdate = true;
    stars.computeBoundingSphere();
    scene.add(stars);

    // 3D Robot Mascot orbiting near the globe
    const robot = buildRobotMascot();
    robot.group.position.set(compact ? 1.85 : 2.15, 0.55, 0.85);
    robot.group.scale.setScalar(0.68);
    robot.group.rotation.y = -0.35;
    scene.add(robot.group);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 8.5;

    // Raycasting for hub clicks and hover
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let lastRaycast = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastRaycast < 60) return;
      lastRaycast = now;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(markerMeshes, false);
      if (hits.length > 0) {
        const hub = hits[0].object.userData.hub as GlobeHub;
        setHoveredHub(hub);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHoveredHub(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(markerMeshes, false);
      if (hits.length > 0) {
        const hub = hits[0].object.userData.hub as GlobeHub;
        onSelectRef.current?.(hub);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglLost(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Pre-warm shaders on GPU devices
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let blinkTimer = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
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

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      if (!reducedMotion) {
        globeGroup.rotation.y += delta * 0.14;
        ring1.rotation.z += delta * 0.25;
        ring2.rotation.z -= delta * 0.18;
        stars.rotation.y += delta * 0.015;

        // Robot idle hover & waving arms
        robot.group.position.y = 0.52 + Math.sin(elapsed * 2.1) * 0.12;
        robot.leftArm.rotation.x = Math.sin(elapsed * 2.4) * 0.22;
        robot.rightArm.rotation.x = -Math.sin(elapsed * 2.4) * 0.22;

        // Periodic blinking eyes
        blinkTimer += delta;
        const blinkCycle = blinkTimer % 4.2;
        const eyeScaleY = blinkCycle > 4.02 ? 0.12 : 1.0;
        robot.leftEye.scale.y = THREE.MathUtils.damp(robot.leftEye.scale.y, eyeScaleY, 18, delta);
        robot.rightEye.scale.y = THREE.MathUtils.damp(robot.rightEye.scale.y, eyeScaleY, 18, delta);
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      albedoTex.dispose();
      emissiveTex.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      atmosGeo.dispose();
      atmosMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [compact, reducedMotion]);

  return (
    <div className="relative w-full h-full min-h-[380px] select-none">
      {webglLost ? (
        <div className="flex h-full w-full items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900/90 p-8 text-center">
          <div>
            <p className="font-display text-lg font-semibold text-white">Interactive 3D Earth</p>
            <p className="mt-1 text-sm text-slate-400">
              Select a global hub below to inspect live timezones and regional data.
            </p>
          </div>
        </div>
      ) : (
        <div ref={mountRef} className="w-full h-full min-h-[380px]" aria-label="Interactive 3D Earth and WORLDKIT assistant mascot" />
      )}

      {hoveredHub && (
        <div className="pointer-events-none absolute bottom-4 left-4 rounded-xl border border-blue-500/30 bg-slate-950/90 px-3.5 py-2 text-xs text-slate-100 shadow-lg">
          <div className="font-display font-semibold text-white">
            {hoveredHub.name}, {hoveredHub.country}
          </div>
          <div className="font-mono text-blue-300 mt-0.5">{hoveredHub.timezone}</div>
        </div>
      )}
    </div>
  );
}
