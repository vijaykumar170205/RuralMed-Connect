import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

/**
 * CapsuleScene
 * 3D animated hero capsule scene using Three.js (0.128.0) & GSAP.
 * 
 * Features:
 * - Main large capsule positioned at the absolute RIGHT-MOST edge of the viewport
 * - Dynamic viewport edge calculation: dynamically tracks camera aspect ratio so it stays on the far right on any resolution
 * - Tilted inward facing the central headline
 * - Smooth entrance -> top half glides up -> inner mini capsules float out -> soft mint light burst
 * - Multiple small 3D capsules and tablets floating with smooth, organic 3D tumbling & undulating motion
 * - Matching theme: lavender (#9C8FC7, #7666A6), mint accent (#A7D3A6), clinical white (#F5F3FA)
 * - Zero shaking or jitter: calm, steady floating physics
 * - Respects prefers-reduced-motion (shows final state immediately)
 * - Responsive camera & positioning across desktop, tablet, and mobile
 * - Canvas has pointer-events: none so it never blocks UI clicks or search inputs
 * - Capped pixel ratio at 1.5, paused rendering when tab is hidden, complete disposal on unmount
 */
const CapsuleScene = ({ className = '' }) => {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Check prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Dimensions
    let width = container.clientWidth || window.innerWidth || 1200;
    let height = container.clientHeight || window.innerHeight || 600;

    // Scene
    const scene = new THREE.Scene();

    // Camera - broad perspective viewing the hero canvas
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 9.5);
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0); // transparent background to blend seamlessly with hero gradient
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.pointerEvents = 'none';
    container.appendChild(renderer.domElement);

    // Track disposable resources for unmount cleanup
    const disposables = [];
    const registerDisposable = (item) => {
      if (item) disposables.push(item);
      return item;
    };

    // Helper: calculate visible width and height in Three.js world coordinates
    const getVisibleBounds = (aspect) => {
      const vHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      const vWidth = vHeight * aspect;
      return {
        halfWidth: vWidth / 2,
        halfHeight: vHeight / 2,
      };
    };

    // Calculate dynamic layout position (right-side with comfortable margin)
    const getLayoutConfig = (w, aspect) => {
      const bounds = getVisibleBounds(aspect);
      const hw = bounds.halfWidth;

      if (w >= 1350) {
        return { x: hw - 3.1, y: -0.55, z: 0.2, scale: 0.95, halfWidth: hw };
      } else if (w >= 1100) {
        return { x: hw - 2.85, y: -0.55, z: 0.2, scale: 0.9, halfWidth: hw };
      } else if (w >= 850) {
        return { x: hw - 2.45, y: -0.5, z: 0.1, scale: 0.8, halfWidth: hw };
      } else if (w >= 640) {
        return { x: hw - 2.05, y: -0.45, z: 0.0, scale: 0.68, halfWidth: hw };
      } else {
        // Mobile screen
        return { x: hw - 1.65, y: -0.45, z: -0.5, scale: 0.52, halfWidth: hw };
      }
    };

    let currentLayout = getLayoutConfig(width, camera.aspect);

    // Dynamic Lights anchored to illuminate the right-most capsule and scene
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.35);
    dirLight1.position.set(currentLayout.x + 2, 8, 7);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xA7D3A6, 0.95); // Mint accent light
    dirLight2.position.set(currentLayout.x - 4, -4, 3);
    scene.add(dirLight2);

    const purpleBackLight = new THREE.PointLight(0x9C8FC7, 2.0, 25);
    purpleBackLight.position.set(currentLayout.x + 1, 4, -4);
    scene.add(purpleBackLight);

    const rightAccentLight = new THREE.DirectionalLight(0xffffff, 0.9);
    rightAccentLight.position.set(currentLayout.x + 3, 6, 6);
    scene.add(rightAccentLight);

    // Theme color palette
    const lavenderColor = new THREE.Color(0x9C8FC7);
    const darkLavenderColor = new THREE.Color(0x7666A6);
    const mintColor = new THREE.Color(0xA7D3A6);
    const whiteColor = new THREE.Color(0xF5F3FA);

    // Materials
    const lavenderMaterial = registerDisposable(
      new THREE.MeshPhysicalMaterial({
        color: lavenderColor,
        roughness: 0.22,
        metalness: 0.08,
        clearcoat: 0.85,
        clearcoatRoughness: 0.15,
        reflectivity: 0.6,
        side: THREE.DoubleSide,
      })
    );

    const mintMaterial = registerDisposable(
      new THREE.MeshPhysicalMaterial({
        color: mintColor,
        roughness: 0.22,
        metalness: 0.08,
        clearcoat: 0.85,
        clearcoatRoughness: 0.15,
        reflectivity: 0.6,
        side: THREE.DoubleSide,
      })
    );

    const accentRingMaterial = registerDisposable(
      new THREE.MeshStandardMaterial({
        color: 0xECE8F5,
        roughness: 0.25,
        metalness: 0.2,
      })
    );

    const miniWhiteMat = registerDisposable(
      new THREE.MeshStandardMaterial({ color: whiteColor, roughness: 0.22, metalness: 0.08 })
    );
    const miniMintMat = registerDisposable(
      new THREE.MeshStandardMaterial({ color: mintColor, roughness: 0.22, metalness: 0.08 })
    );
    const miniLavenderMat = registerDisposable(
      new THREE.MeshStandardMaterial({ color: darkLavenderColor, roughness: 0.22, metalness: 0.08 })
    );
    const scoreLineMat = registerDisposable(
      new THREE.MeshStandardMaterial({ color: 0x8275A8, roughness: 0.4 })
    );

    // ==========================================
    // 1. MAIN LARGE CAPSULE (Positioned at RIGHT-MOST edge)
    // ==========================================
    const capsuleRoot = new THREE.Group();
    // Tilted gracefully inward facing towards the central content
    capsuleRoot.rotation.set(0.18, 0.32, -0.2);
    capsuleRoot.position.set(currentLayout.x, currentLayout.y, currentLayout.z);
    capsuleRoot.scale.set(currentLayout.scale, currentLayout.scale, currentLayout.scale);
    scene.add(capsuleRoot);

    // Soft Burst PointLight inside main capsule
    const burstLight = new THREE.PointLight(0xA7D3A6, prefersReducedMotion ? 1.0 : 0, 10);
    burstLight.position.set(0, 0.4, 0);
    capsuleRoot.add(burstLight);

    // Geometries for main capsule halves
    const shellRadius = 1.05;
    const halfHeight = 1.15;
    const radialSegments = 40;

    // --- TOP HALF (Lavender) ---
    const topGroup = new THREE.Group();
    const topCylGeo = registerDisposable(
      new THREE.CylinderGeometry(shellRadius, shellRadius, halfHeight, radialSegments, 1, true)
    );
    const topCylMesh = new THREE.Mesh(topCylGeo, lavenderMaterial);
    topCylMesh.position.y = halfHeight / 2;
    topGroup.add(topCylMesh);

    const topDomeGeo = registerDisposable(
      new THREE.SphereGeometry(shellRadius, radialSegments, 20, 0, Math.PI * 2, 0, Math.PI / 2)
    );
    const topDomeMesh = new THREE.Mesh(topDomeGeo, lavenderMaterial);
    topDomeMesh.position.y = halfHeight;
    topGroup.add(topDomeMesh);

    capsuleRoot.add(topGroup);

    // --- BOTTOM HALF (Mint-green accent) ---
    const bottomGroup = new THREE.Group();
    const botCylGeo = registerDisposable(
      new THREE.CylinderGeometry(shellRadius, shellRadius, halfHeight, radialSegments, 1, true)
    );
    const botCylMesh = new THREE.Mesh(botCylGeo, mintMaterial);
    botCylMesh.position.y = -halfHeight / 2;
    bottomGroup.add(botCylMesh);

    const botDomeGeo = registerDisposable(
      new THREE.SphereGeometry(shellRadius, radialSegments, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)
    );
    const botDomeMesh = new THREE.Mesh(botDomeGeo, mintMaterial);
    botDomeMesh.position.y = -halfHeight;
    bottomGroup.add(botDomeMesh);

    const ringGeo = registerDisposable(
      new THREE.TorusGeometry(shellRadius + 0.015, 0.035, 16, 48)
    );
    const ringMesh = new THREE.Mesh(ringGeo, accentRingMaterial);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = -0.01;
    bottomGroup.add(ringMesh);

    capsuleRoot.add(bottomGroup);

    // Inner glow halo
    const haloGeo = registerDisposable(new THREE.SphereGeometry(0.75, 24, 24));
    const haloMat = registerDisposable(
      new THREE.MeshBasicMaterial({
        color: mintColor,
        transparent: true,
        opacity: prefersReducedMotion ? 0.12 : 0,
        blending: THREE.AdditiveBlending,
      })
    );
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.position.set(0, 0.45, 0);
    capsuleRoot.add(haloMesh);

    // ==========================================
    // 2. HELPER FUNCTIONS TO BUILD MEDICINE MESHES
    // ==========================================

    // Helper: Mini 2-tone Capsule
    const createMiniCapsuleMesh = (radius, cylLength, matA, matB) => {
      const g = new THREE.Group();
      const halfCyl = cylLength / 2;

      // Top half
      const c1Geo = registerDisposable(new THREE.CylinderGeometry(radius, radius, halfCyl, 16));
      const c1 = new THREE.Mesh(c1Geo, matA);
      c1.position.y = halfCyl / 2;
      g.add(c1);

      const d1Geo = registerDisposable(new THREE.SphereGeometry(radius, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2));
      const d1 = new THREE.Mesh(d1Geo, matA);
      d1.position.y = halfCyl;
      g.add(d1);

      // Bottom half
      const c2Geo = registerDisposable(new THREE.CylinderGeometry(radius, radius, halfCyl, 16));
      const c2 = new THREE.Mesh(c2Geo, matB);
      c2.position.y = -halfCyl / 2;
      g.add(c2);

      const d2Geo = registerDisposable(new THREE.SphereGeometry(radius, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2));
      const d2 = new THREE.Mesh(d2Geo, matB);
      d2.position.y = -halfCyl;
      g.add(d2);

      return g;
    };

    // Helper: 3D Pharmaceutical Tablet Pill (Disc with beveled edges & center score line)
    const createTabletMesh = (radius, height, material, hasScoreLine = true) => {
      const g = new THREE.Group();

      // Main cylinder body
      const cylGeo = registerDisposable(new THREE.CylinderGeometry(radius, radius, height, 32));
      const body = new THREE.Mesh(cylGeo, material);
      g.add(body);

      // Top slightly convex cap
      const topCapGeo = registerDisposable(
        new THREE.SphereGeometry(radius, 32, 10, 0, Math.PI * 2, 0, Math.PI * 0.16)
      );
      const topCap = new THREE.Mesh(topCapGeo, material);
      topCap.position.y = height / 2 - 0.015;
      g.add(topCap);

      // Bottom slightly convex cap
      const botCapGeo = registerDisposable(
        new THREE.SphereGeometry(radius, 32, 10, 0, Math.PI * 2, Math.PI - Math.PI * 0.16, Math.PI * 0.16)
      );
      const botCap = new THREE.Mesh(botCapGeo, material);
      botCap.position.y = -height / 2 + 0.015;
      g.add(botCap);

      // Score line across top face (standard breakable medicine tablet groove)
      if (hasScoreLine) {
        const lineGeo = registerDisposable(new THREE.BoxGeometry(radius * 1.7, 0.02, 0.025));
        const scoreLine = new THREE.Mesh(lineGeo, scoreLineMat);
        scoreLine.position.y = height / 2 + 0.018;
        g.add(scoreLine);
      }

      return g;
    };

    // ==========================================
    // 3. INNER BURST ELEMENTS (From inside main capsule)
    // ==========================================
    const innerBurstGroup = new THREE.Group();
    capsuleRoot.add(innerBurstGroup);

    const burstConfigs = [
      { type: 'capsule', r: 0.14, len: 0.30, target: [0.3, 1.15, 0.45], rot: [0.4, 0.6, -0.3], mat1: miniMintMat, mat2: miniWhiteMat },
      { type: 'capsule', r: 0.12, len: 0.26, target: [-0.4, 1.45, 0.25], rot: [-0.5, 0.3, 0.8], mat1: miniLavenderMat, mat2: miniMintMat },
      { type: 'capsule', r: 0.13, len: 0.28, target: [0.55, 1.7, -0.15], rot: [0.8, -0.4, 0.4], mat1: miniMintMat, mat2: miniLavenderMat },
      { type: 'capsule', r: 0.11, len: 0.24, target: [-0.2, 1.95, -0.3], rot: [-0.3, 0.7, -0.5], mat1: miniWhiteMat, mat2: miniLavenderMat },
      { type: 'capsule', r: 0.13, len: 0.28, target: [0.1, 2.2, 0.15], rot: [0.6, 0.2, 0.3], mat1: miniMintMat, mat2: miniWhiteMat },
      { type: 'capsule', r: 0.11, len: 0.22, target: [-0.55, 1.05, -0.25], rot: [-0.6, -0.5, 0.2], mat1: miniLavenderMat, mat2: miniWhiteMat },
      // Luminous pearl spheres
      { type: 'sphere', r: 0.14, target: [-0.15, 0.95, 0.5], mat: miniMintMat },
      { type: 'sphere', r: 0.12, target: [0.35, 0.8, -0.4], mat: miniWhiteMat },
      { type: 'sphere', r: 0.15, target: [-0.35, 0.7, -0.15], mat: miniLavenderMat },
      { type: 'sphere', r: 0.11, target: [0.05, 1.6, 0.5], mat: miniMintMat },
    ];

    const innerBurstItems = [];
    burstConfigs.forEach((cfg) => {
      let mesh;
      if (cfg.type === 'capsule') {
        mesh = createMiniCapsuleMesh(cfg.r, cfg.len, cfg.mat1, cfg.mat2);
      } else {
        const sGeo = registerDisposable(new THREE.SphereGeometry(cfg.r, 20, 16));
        mesh = new THREE.Mesh(sGeo, cfg.mat);
      }

      if (prefersReducedMotion) {
        mesh.position.set(...cfg.target);
        if (cfg.rot) mesh.rotation.set(...cfg.rot);
        mesh.scale.set(1, 1, 1);
      } else {
        mesh.position.set(0, 0.1, 0);
        mesh.scale.set(0.01, 0.01, 0.01);
      }

      innerBurstGroup.add(mesh);
      innerBurstItems.push({
        mesh,
        targetPos: cfg.target,
        targetRot: cfg.rot || [0, 0, 0],
        initialY: cfg.target[1],
        floatSpeed: 0.8 + Math.random() * 0.6,
        floatOffset: Math.random() * Math.PI * 2,
      });
    });

    // ==========================================
    // 4. AMBIENT FLOATING 3D CAPSULES & TABLETS
    // ==========================================
    const ambientGroup = new THREE.Group();
    scene.add(ambientGroup);

    // Array of ambient floating medicines distributed across the hero scene
    // Items anchored dynamically around the right-most main capsule position
    const ambientConfigs = [
      // Right-most cluster surrounding main capsule
      {
        kind: 'capsule',
        r: 0.16,
        len: 0.38,
        matA: miniMintMat,
        matB: miniWhiteMat,
        getRelPos: (layout) => [layout.x + 0.9, 1.5, 0.4],
        rot: [0.6, 0.8, -0.4],
        rotSpeed: { x: 0.005, y: 0.007, z: 0.003 },
        floatSpeed: 0.85,
        floatAmp: 0.14,
        swaySpeed: 0.45,
        swayAmp: 0.08,
      },
      {
        kind: 'capsule',
        r: 0.15,
        len: 0.34,
        matA: miniLavenderMat,
        matB: miniMintMat,
        getRelPos: (layout) => [layout.x + 0.6, -1.6, 0.8],
        rot: [-0.5, 0.4, 0.6],
        rotSpeed: { x: -0.004, y: 0.006, z: -0.005 },
        floatSpeed: 1.1,
        floatAmp: 0.16,
        swaySpeed: 0.55,
        swayAmp: 0.09,
      },
      {
        kind: 'capsule',
        r: 0.14,
        len: 0.32,
        matA: miniWhiteMat,
        matB: miniLavenderMat,
        getRelPos: (layout) => [layout.x - 1.2, 2.1, -0.5],
        rot: [0.3, -0.7, 0.5],
        rotSpeed: { x: 0.006, y: -0.004, z: 0.004 },
        floatSpeed: 0.95,
        floatAmp: 0.13,
        swaySpeed: 0.4,
        swayAmp: 0.07,
      },
      {
        kind: 'capsule',
        r: 0.13,
        len: 0.28,
        matA: miniMintMat,
        matB: miniLavenderMat,
        getRelPos: (layout) => [layout.x - 1.3, -1.8, 0.5],
        rot: [0.8, 0.3, -0.5],
        rotSpeed: { x: 0.004, y: 0.008, z: -0.003 },
        floatSpeed: 1.2,
        floatAmp: 0.15,
        swaySpeed: 0.6,
        swayAmp: 0.08,
      },
      {
        kind: 'capsule',
        r: 0.16,
        len: 0.36,
        matA: miniLavenderMat,
        matB: miniWhiteMat,
        getRelPos: (layout) => [layout.x + 1.2, -0.3, -0.7],
        rot: [-0.4, 0.9, 0.3],
        rotSpeed: { x: -0.005, y: 0.005, z: 0.006 },
        floatSpeed: 0.75,
        floatAmp: 0.12,
        swaySpeed: 0.35,
        swayAmp: 0.07,
      },

      // Floating 3D Tablets on the right side
      {
        kind: 'tablet',
        r: 0.28,
        h: 0.13,
        mat: miniWhiteMat,
        scored: true,
        getRelPos: (layout) => [layout.x + 0.3, 2.2, 0.3],
        rot: [0.8, 0.5, 0.2],
        rotSpeed: { x: 0.006, y: 0.005, z: -0.004 },
        floatSpeed: 0.9,
        floatAmp: 0.13,
        swaySpeed: 0.5,
        swayAmp: 0.08,
      },
      {
        kind: 'tablet',
        r: 0.26,
        h: 0.12,
        mat: miniMintMat,
        scored: true,
        getRelPos: (layout) => [layout.x + 1.0, 0.4, 0.6],
        rot: [-0.6, 0.8, 0.4],
        rotSpeed: { x: -0.005, y: 0.007, z: 0.004 },
        floatSpeed: 1.05,
        floatAmp: 0.15,
        swaySpeed: 0.48,
        swayAmp: 0.09,
      },
      {
        kind: 'tablet',
        r: 0.26,
        h: 0.12,
        mat: miniLavenderMat,
        scored: false,
        getRelPos: (layout) => [layout.x - 0.2, -2.1, -0.4],
        rot: [0.5, -0.6, 0.8],
        rotSpeed: { x: 0.004, y: -0.006, z: 0.005 },
        floatSpeed: 0.95,
        floatAmp: 0.14,
        swaySpeed: 0.52,
        swayAmp: 0.08,
      },
      {
        kind: 'tablet',
        r: 0.22,
        h: 0.11,
        mat: miniWhiteMat,
        scored: true,
        getRelPos: (layout) => [layout.x - 1.2, 0.8, -1.0],
        rot: [0.4, 0.4, -0.6],
        rotSpeed: { x: 0.007, y: 0.004, z: -0.005 },
        floatSpeed: 1.15,
        floatAmp: 0.12,
        swaySpeed: 0.42,
        swayAmp: 0.06,
      },

      // Outer left margin floating accents (far to the left, adding aesthetic depth across the entire hero)
      {
        kind: 'capsule',
        r: 0.15,
        len: 0.34,
        matA: miniMintMat,
        matB: miniWhiteMat,
        getRelPos: (layout) => [-layout.halfWidth + 1.4, 1.8, -0.8],
        rot: [0.5, -0.6, 0.4],
        rotSpeed: { x: 0.004, y: 0.006, z: 0.003 },
        floatSpeed: 0.85,
        floatAmp: 0.14,
        swaySpeed: 0.45,
        swayAmp: 0.07,
      },
      {
        kind: 'tablet',
        r: 0.28,
        h: 0.13,
        mat: miniMintMat,
        scored: true,
        getRelPos: (layout) => [-layout.halfWidth + 0.9, 0.5, 0.2],
        rot: [0.7, 0.4, -0.3],
        rotSpeed: { x: -0.005, y: 0.005, z: 0.004 },
        floatSpeed: 0.95,
        floatAmp: 0.15,
        swaySpeed: 0.5,
        swayAmp: 0.08,
      },
      {
        kind: 'tablet',
        r: 0.24,
        h: 0.11,
        mat: miniLavenderMat,
        scored: true,
        getRelPos: (layout) => [-layout.halfWidth + 1.6, -1.6, -0.5],
        rot: [-0.4, 0.7, 0.5],
        rotSpeed: { x: 0.006, y: -0.004, z: -0.005 },
        floatSpeed: 1.1,
        floatAmp: 0.13,
        swaySpeed: 0.55,
        swayAmp: 0.07,
      },
      {
        kind: 'capsule',
        r: 0.14,
        len: 0.30,
        matA: miniLavenderMat,
        matB: miniMintMat,
        getRelPos: (layout) => [-layout.halfWidth + 0.6, -1.0, 0.5],
        rot: [-0.7, 0.3, -0.4],
        rotSpeed: { x: -0.004, y: 0.007, z: 0.005 },
        floatSpeed: 1.0,
        floatAmp: 0.15,
        swaySpeed: 0.46,
        swayAmp: 0.08,
      },
    ];

    const ambientFloatingItems = [];
    ambientConfigs.forEach((cfg) => {
      let mesh;
      if (cfg.kind === 'capsule') {
        mesh = createMiniCapsuleMesh(cfg.r, cfg.len, cfg.matA, cfg.matB);
      } else {
        mesh = createTabletMesh(cfg.r, cfg.h, cfg.mat, cfg.scored);
      }

      const basePos = cfg.getRelPos(currentLayout);
      mesh.position.set(...basePos);
      mesh.rotation.set(...cfg.rot);

      if (prefersReducedMotion) {
        mesh.scale.set(1, 1, 1);
      } else {
        mesh.scale.set(0.01, 0.01, 0.01);
      }

      ambientGroup.add(mesh);
      ambientFloatingItems.push({
        mesh,
        cfg,
        baseX: basePos[0],
        baseY: basePos[1],
        baseZ: basePos[2],
        floatSpeed: cfg.floatSpeed,
        floatAmp: cfg.floatAmp,
        swaySpeed: cfg.swaySpeed,
        swayAmp: cfg.swayAmp,
        rotSpeed: cfg.rotSpeed,
        phase: Math.random() * Math.PI * 2,
      });
    });

    // ==========================================
    // 5. GSAP TIMELINE ENTRANCE ANIMATION
    // ==========================================
    let timeline = null;

    if (!prefersReducedMotion) {
      topGroup.position.y = 0;
      capsuleRoot.scale.set(0.4, 0.4, 0.4);
      capsuleRoot.position.y = currentLayout.y - 0.5;
      lavenderMaterial.opacity = 0;
      lavenderMaterial.transparent = true;
      mintMaterial.opacity = 0;
      mintMaterial.transparent = true;

      timeline = gsap.timeline({
        defaults: { ease: 'power2.out' },
      });

      // Step 1: Main capsule smoothly rises and scales in at the absolute RIGHT-MOST edge
      timeline.to(
        capsuleRoot.scale,
        {
          x: currentLayout.scale,
          y: currentLayout.scale,
          z: currentLayout.scale,
          duration: 1.4,
          ease: 'power3.out',
        },
        0
      );

      timeline.to(
        capsuleRoot.position,
        {
          x: currentLayout.x,
          y: currentLayout.y,
          z: currentLayout.z,
          duration: 1.4,
          ease: 'power3.out',
        },
        0
      );

      timeline.to(
        [lavenderMaterial, mintMaterial],
        {
          opacity: 1,
          duration: 0.9,
          ease: 'power1.out',
          onComplete: () => {
            lavenderMaterial.transparent = false;
            mintMaterial.transparent = false;
          },
        },
        0
      );

      // Step 2: Top half glides up smoothly (NO shaking)
      timeline.to(
        topGroup.position,
        {
          y: 1.9,
          duration: 1.6,
          ease: 'power2.inOut',
        },
        0.7
      );

      // Step 3: Inner mini capsules burst out gracefully
      innerBurstItems.forEach((item, index) => {
        const delay = 1.0 + index * 0.06;
        timeline.to(
          item.mesh.position,
          {
            x: item.targetPos[0],
            y: item.targetPos[1],
            z: item.targetPos[2],
            duration: 1.5,
            ease: 'power2.out',
          },
          delay
        );

        timeline.to(
          item.mesh.scale,
          {
            x: 1,
            y: 1,
            z: 1,
            duration: 1.2,
            ease: 'back.out(1.4)',
          },
          delay
        );

        if (item.targetRot) {
          timeline.to(
            item.mesh.rotation,
            {
              x: item.targetRot[0],
              y: item.targetRot[1],
              z: item.targetRot[2],
              duration: 1.8,
              ease: 'power1.out',
            },
            delay
          );
        }
      });

      // Step 4: Ambient floating capsules and tablets bloom in
      ambientFloatingItems.forEach((item, index) => {
        const delay = 0.5 + index * 0.08;
        timeline.to(
          item.mesh.scale,
          {
            x: 1,
            y: 1,
            z: 1,
            duration: 1.3,
            ease: 'back.out(1.2)',
          },
          delay
        );
      });

      // Step 5: Soft mint light burst follows
      timeline.to(
        burstLight,
        {
          intensity: 2.2,
          duration: 0.6,
          ease: 'power1.in',
        },
        1.1
      );

      timeline.to(
        haloMat,
        {
          opacity: 0.28,
          duration: 0.6,
          ease: 'power1.in',
        },
        1.1
      );

      // Settle light burst to calm ambient glow
      timeline.to(
        burstLight,
        {
          intensity: 1.0,
          duration: 1.2,
          ease: 'power2.out',
        },
        1.7
      );

      timeline.to(
        haloMat,
        {
          opacity: 0.12,
          duration: 1.2,
          ease: 'power2.out',
        },
        1.7
      );
    } else {
      topGroup.position.y = 1.9;
      capsuleRoot.position.set(currentLayout.x, currentLayout.y, currentLayout.z);
      capsuleRoot.scale.set(currentLayout.scale, currentLayout.scale, currentLayout.scale);
    }

    // ==========================================
    // 6. CONTINUOUS AMBIENT ANIMATION LOOP
    // ==========================================
    let animationFrameId = null;
    let isPaused = false;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      if (isPaused) return;

      const t = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        // Calm, steady breathing float for main capsule at right-most edge (NO shaking)
        capsuleRoot.position.y = currentLayout.y + Math.sin(t * 0.8) * 0.08;
        capsuleRoot.rotation.y = 0.32 + Math.sin(t * 0.4) * 0.06;

        // Top cap gentle floating
        topGroup.position.y = 1.9 + Math.sin(t * 0.9) * 0.04;

        // Gentle floating for inner burst elements
        innerBurstItems.forEach((item) => {
          item.mesh.position.y =
            item.initialY + Math.sin(t * item.floatSpeed + item.floatOffset) * 0.05;
          item.mesh.rotation.y += 0.004;
        });

        // Continuous smooth 3D motion for floating capsules and tablets
        ambientFloatingItems.forEach((item) => {
          // Vertical undulating float
          item.mesh.position.y =
            item.baseY + Math.sin(t * item.floatSpeed + item.phase) * item.floatAmp;
          // Horizontal subtle sway
          item.mesh.position.x =
            item.baseX + Math.cos(t * item.swaySpeed + item.phase) * item.swayAmp;
          // Depth subtle sway
          item.mesh.position.z =
            item.baseZ + Math.sin(t * 0.45 + item.phase) * 0.06;

          // Continuous 3D tumbling rotation
          item.mesh.rotation.x += item.rotSpeed.x;
          item.mesh.rotation.y += item.rotSpeed.y;
          item.mesh.rotation.z += item.rotSpeed.z;
        });
      }

      renderer.render(scene, camera);
    };

    // Start render loop
    animate();

    // Pause rendering when tab is hidden to save battery & CPU
    const handleVisibilityChange = () => {
      if (document.hidden) {
        isPaused = true;
      } else {
        isPaused = false;
        clock.getDelta(); // reset delta to prevent time leaps
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Responsive resize handler
    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      if (newWidth === 0 || newHeight === 0) return;

      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

      // Update responsive positioning on window resize to track the right-most edge
      currentLayout = getLayoutConfig(newWidth, camera.aspect);
      capsuleRoot.position.x = currentLayout.x;
      capsuleRoot.position.z = currentLayout.z;
      capsuleRoot.scale.set(currentLayout.scale, currentLayout.scale, currentLayout.scale);

      // Update lights position to track right-most capsule
      dirLight1.position.set(currentLayout.x + 2, 8, 7);
      dirLight2.position.set(currentLayout.x - 4, -4, 3);
      purpleBackLight.position.set(currentLayout.x + 1, 4, -4);
      rightAccentLight.position.set(currentLayout.x + 3, 6, 6);

      // Re-anchor ambient items around the updated right-most position
      ambientFloatingItems.forEach((item) => {
        const newPos = item.cfg.getRelPos(currentLayout);
        item.baseX = newPos[0];
        item.baseY = newPos[1];
        item.baseZ = newPos[2];
      });
    };

    window.addEventListener('resize', handleResize);

    // Cleanup on unmount
    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }

      if (timeline) {
        timeline.kill();
      }

      // Dispose all registered geometries and materials
      disposables.forEach((d) => {
        if (d && typeof d.dispose === 'function') {
          try {
            d.dispose();
          } catch (e) {
            // ignore
          }
        }
      });

      // Dispose WebGL renderer
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className={`pointer-events-none select-none ${className}`}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    />
  );
};

export default CapsuleScene;
