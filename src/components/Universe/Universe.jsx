import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import Panel from "./Panel";
import "./Universe.css";

// ── NODE DATA ──────────────────────────────────────────────────────────────
const NODES = [
  {
    id: "about",
    label: "ABOUT ME",
    sub: "The Human Behind The Code",
    pos: [0, 0, -14],
    color: 0xd4537e,
    hexStr: "#D4537E",
    r: 1.6,
    cat: "WHO IS KAREEM",
    title: "About Me",
    body: `I'm <b>Kareem Abdelkhalek</b> — a full-stack developer from Cairo, Egypt with a relentless obsession for building things that make people feel something.<br><br>I went from zero to shipping real client work in under a year. Completely self-taught. 50+ projects built. I believe great code and great design are inseparable.<br><br><b>50+ Projects · 1+ Year Exp · 100% Dedication</b>`,
    tags: ["Cairo, Egypt", "Freelancer", "Self-Taught", "2024–Present"],
    link: null,
  },
  {
    id: "projects",
    label: "PROJECTS",
    sub: "Selected Work",
    pos: [14, 0, 0],
    color: 0x7f77dd,
    hexStr: "#7F77DD",
    r: 2.0,
    cat: "SELECTED WORK",
    title: "Projects",
    body: `<b>ASCENCIO GROUP</b><br>Marketing agency for aesthetic clinics. React + GSAP + Backend.<br><small>ascencio-group.vercel.app</small><br><br><b>BUILTBYHIMA</b><br>Fitness trainer website. Clean, fast, conversion-focused.<br><small>builtbyhima.vercel.app</small><br><br><b>NOVAPULSE PRO</b><br>AI smartwatch landing page with countdown + exit-intent popup.<br><br><b>ANALYTICS DASHBOARD</b><br>Dark dashboard with real-time Chart.js data visualization.<br><br><b>YOUTUBE CLONE</b><br>Pixel-perfect YouTube UI. Flexbox + Grid mastery.`,
    tags: ["React", "GSAP", "Node.js", "CSS3", "JavaScript", "Chart.js"],
    link: "https://github.com/Kareem-Abdelkhalek",
  },
  {
    id: "skills",
    label: "SKILLS",
    sub: "What I Master",
    pos: [-14, 0, 0],
    color: 0x1d9e75,
    hexStr: "#1D9E75",
    r: 1.5,
    cat: "TECH STACK",
    title: "Expertise",
    body: `Every skill earned through real projects — not just tutorials.<br><br>`,
    tags: [
      "HTML5",
      "CSS3",
      "JavaScript",
      "React",
      "TypeScript",
      "Tailwind",
      "Node.js",
      "Express",
      "GSAP",
      "Git",
      "UI/UX",
      "Responsive",
    ],
    link: null,
  },
  {
    id: "contact",
    label: "CONTACT",
    sub: "Let's Build Something",
    pos: [0, 0, 14],
    color: 0x378add,
    hexStr: "#378ADD",
    r: 1.4,
    cat: "GET IN TOUCH",
    title: "Let's Talk",
    body: `Available for <b>freelance work</b> and exciting collaborations.<br><br>Whether you need a full website, a landing page, or want to talk about a wild idea — I'm in.<br><br><b>Response time:</b> Usually same day.`,
    tags: ["Freelance", "Web Dev", "UI/UX", "Open To Work"],
    link: "https://www.linkedin.com/in/kareem-abdelkhalek-0a8777382/",
  },
  {
    id: "services",
    label: "SERVICES",
    sub: "What I Offer",
    pos: [10, 0, -10],
    color: 0xef9f27,
    hexStr: "#EF9F27",
    r: 1.3,
    cat: "WHAT I DO",
    title: "Services",
    body: `<b>01 — Web Development</b><br>Custom websites built with cutting-edge tech, optimized for peak performance.<br><br><b>02 — Responsive Design</b><br>Flawless on every device. Mobile-first, always.<br><br><b>03 — UI/UX Design</b><br>Interfaces that feel as good as they look.`,
    tags: ["Web Dev", "Design", "Performance", "Mobile-First"],
    link: null,
  },
  {
    id: "exp",
    label: "EXPERIENCE",
    sub: "The Journey",
    pos: [-10, 0, -10],
    color: 0xc44a6e,
    hexStr: "#c44a6e",
    r: 1.2,
    cat: "MY JOURNEY",
    title: "Experience",
    body: `<b>2025 – Present · Freelance Developer</b><br>Building custom websites and web apps for clients globally. Real deadlines, real results.<br><br><b>2024 – 2025 · Web Dev Bootcamp</b><br>Intensive self-learning. 50+ projects built. Certifications earned. Went from curious to dangerous in 12 months.`,
    tags: ["Freelance", "50+ Projects", "Self-Taught", "Certified"],
    link: null,
  },
];

// ── SPARK HELPER ──────────────────────────────────────────────────────────
function spawnSparks(color) {
  for (let i = 0; i < 18; i++) {
    const s = document.createElement("div");
    s.className = "spark";
    s.style.left = "50%";
    s.style.top = "50%";
    s.style.background = color;
    const angle = Math.random() * Math.PI * 2;
    const dist = 60 + Math.random() * 120;
    s.style.setProperty("--dx", Math.cos(angle) * dist + "px");
    s.style.setProperty("--dy", Math.sin(angle) * dist + "px");
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1000);
  }
}

// ══════════════════════════════════════════════════════════════════════════
export default function Universe() {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    active: false,
    locked: false,
    panelOpen: false,
    yaw: 0,
    pitch: 0,
    keys: {},
    nodeMeshes: [],
    nearNode: null,
    lastHovered: null,
    animId: null,
  });

  const [introVisible, setIntroVisible] = useState(true);
  const [showHud, setShowHud] = useState(false);
  const [introAnim, setIntroAnim] = useState(false);
  const [nearLabel, setNearLabel] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);

  // ── THREE SETUP ─────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    const S = stateRef.current;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000005, 0.014);
    scene.background = new THREE.Color(0x000005);

    const camera = new THREE.PerspectiveCamera(
      70,
      window.innerWidth / window.innerHeight,
      0.1,
      300,
    );
    camera.position.set(0, 1.7, 0);

    // Lights
    scene.add(new THREE.AmbientLight(0x080820, 1));
    const sun = new THREE.DirectionalLight(0xffffff, 0.3);
    sun.position.set(10, 20, 10);
    scene.add(sun);

    // Galaxy stars
    const starGeo = new THREE.BufferGeometry();
    const starPos = [],
      starCol = [];
    const c1 = new THREE.Color("#D4537E"),
      c2 = new THREE.Color("#7F77DD"),
      c3 = new THREE.Color("#1D9E75");
    for (let i = 0; i < 6000; i++) {
      const r = 25 + Math.random() * 120;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi),
      );
      const mix = Math.random();
      const c = mix < 0.33 ? c1 : mix < 0.66 ? c2 : c3;
      starCol.push(c.r, c.g, c.b);
    }
    starGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(starPos, 3),
    );
    starGeo.setAttribute("color", new THREE.Float32BufferAttribute(starCol, 3));
    scene.add(
      new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({
          size: 0.22,
          vertexColors: true,
          transparent: true,
          opacity: 0.8,
        }),
      ),
    );

    // Nebula rings
    const rings = [0xd4537e, 0x7f77dd, 0x378add].map((c, i) => {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(18 + i * 4, 0.1, 8, 120),
        new THREE.MeshBasicMaterial({
          color: c,
          transparent: true,
          opacity: 0.055,
          side: THREE.DoubleSide,
        }),
      );
      m.rotation.x = Math.PI / 2 + (i - 1) * 0.3;
      m.position.y = (i - 1) * 0.6;
      scene.add(m);
      return m;
    });

    // Grid
    const grid = new THREE.GridHelper(60, 40, 0x111128, 0x080818);
    grid.position.y = -0.02;
    scene.add(grid);

    // Center gem
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.7, 0),
      new THREE.MeshStandardMaterial({
        color: 0xf5eee6,
        emissive: 0xf5eee6,
        emissiveIntensity: 0.6,
        metalness: 1,
        roughness: 0,
      }),
    );
    core.position.y = 3;
    scene.add(core);
    const coreLight = new THREE.PointLight(0xf5eee6, 3, 12);
    coreLight.position.y = 3;
    scene.add(coreLight);

    // Pillar
    scene.add(
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 6, 8),
        new THREE.MeshBasicMaterial({
          color: 0xf5eee6,
          transparent: true,
          opacity: 0.1,
        }),
      ),
    );

    // Build nodes
    S.nodeMeshes = [];
    NODES.forEach((nd) => {
      const g = new THREE.Group();
      g.position.set(...nd.pos);
      g.userData = nd;

      const t1 = new THREE.Mesh(
        new THREE.TorusGeometry(nd.r * 1.3, 0.035, 16, 80),
        new THREE.MeshBasicMaterial({
          color: nd.color,
          transparent: true,
          opacity: 0.4,
        }),
      );
      t1.rotation.x = Math.PI / 2;
      g.add(t1);

      const t2 = new THREE.Mesh(
        new THREE.TorusGeometry(nd.r * 0.85, 0.02, 16, 60),
        new THREE.MeshBasicMaterial({
          color: nd.color,
          transparent: true,
          opacity: 0.25,
        }),
      );
      t2.rotation.x = Math.PI / 3;
      g.add(t2);

      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(nd.r * 0.38, 32, 32),
        new THREE.MeshStandardMaterial({
          color: nd.color,
          emissive: nd.color,
          emissiveIntensity: 0.5,
          metalness: 0.9,
          roughness: 0.1,
          transparent: true,
          opacity: 0.95,
        }),
      );
      g.add(sphere);

      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(nd.r * 0.85, 16, 16),
        new THREE.MeshBasicMaterial({
          color: nd.color,
          transparent: true,
          opacity: 0.05,
          side: THREE.BackSide,
        }),
      );
      g.add(halo);

      // Orbit dots
      const orbPos = [];
      for (let j = 0; j < 30; j++) {
        const angle = (j / 30) * Math.PI * 2;
        const noise = (Math.random() - 0.5) * 0.4;
        orbPos.push(
          Math.cos(angle) * (nd.r * 1.3 + noise),
          noise * 0.3,
          Math.sin(angle) * (nd.r * 1.3 + noise),
        );
      }
      const orbGeo = new THREE.BufferGeometry();
      orbGeo.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(orbPos, 3),
      );
      g.add(
        new THREE.Points(
          orbGeo,
          new THREE.PointsMaterial({
            color: nd.color,
            size: 0.06,
            transparent: true,
            opacity: 0.6,
          }),
        ),
      );

      const pl = new THREE.PointLight(nd.color, 2, 10);
      g.add(pl);

      // Line to center
      const lGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0.3, 0),
        new THREE.Vector3(-nd.pos[0], 3 - nd.pos[1], -nd.pos[2]),
      ]);
      scene.add(
        new THREE.Line(
          lGeo,
          new THREE.LineBasicMaterial({
            color: nd.color,
            transparent: true,
            opacity: 0.08,
          }),
        ),
      );

      scene.add(g);
      S.nodeMeshes.push({
        g,
        sphere,
        t1,
        t2,
        halo,
        pl,
        data: nd,
        hovered: false,
      });
    });

    // ── RAYCASTER ────────────────────────────────────────────────────────
    const ray = new THREE.Raycaster();
    const center2d = new THREE.Vector2(0, 0);

    function checkRay() {
      ray.setFromCamera(center2d, camera);
      const hits = ray.intersectObjects(S.nodeMeshes.map((n) => n.sphere));
      S.nodeMeshes.forEach((n) => (n.hovered = false));
      S.nearNode = null;
      if (hits.length) {
        const hit = S.nodeMeshes.find((n) => n.sphere === hits[0].object);
        if (hit) {
          hit.hovered = true;
          S.nearNode = hit.data;
        }
      }
    }

    // ── ANIMATION LOOP ───────────────────────────────────────────────────
    const clock = new THREE.Clock();
    const euler = new THREE.Euler(0, 0, 0, "YXZ");
    let t = 0;

    function tick() {
      S.animId = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.04);
      t += dt;

      // Player movement
      if (S.active && !S.panelOpen) {
        euler.set(S.pitch, S.yaw, 0, "YXZ");
        camera.quaternion.setFromEuler(euler);
        const dir = new THREE.Vector3();
        if (S.keys["KeyW"] || S.keys["ArrowUp"]) dir.z -= 1;
        if (S.keys["KeyS"] || S.keys["ArrowDown"]) dir.z += 1;
        if (S.keys["KeyA"] || S.keys["ArrowLeft"]) dir.x -= 1;
        if (S.keys["KeyD"] || S.keys["ArrowRight"]) dir.x += 1;
        if (dir.length()) {
          dir.normalize().applyEuler(new THREE.Euler(0, S.yaw, 0, "YXZ"));
          camera.position.addScaledVector(dir, 5 * dt);
          camera.position.y = 1.7;
          camera.position.x = Math.max(-24, Math.min(24, camera.position.x));
          camera.position.z = Math.max(-24, Math.min(24, camera.position.z));
        }
      }

      // Node animations
      S.nodeMeshes.forEach((n, i) => {
        const spd = n.hovered ? 4 : 0.5;
        n.t1.rotation.z += dt * spd * 0.4;
        n.t2.rotation.z -= dt * spd * 0.25;
        n.t2.rotation.x += dt * spd * 0.15;
        n.g.position.y = Math.sin(t * 0.7 + i * 1.1) * 0.25;

        if (n.hovered) {
          n.sphere.material.emissiveIntensity = 0.9 + Math.sin(t * 5) * 0.1;
          n.halo.material.opacity = 0.15 + Math.sin(t * 3) * 0.05;
          n.pl.intensity = 3 + Math.sin(t * 4);
          n.sphere.scale.setScalar(1.12 + Math.sin(t * 3) * 0.04);
          n.t1.material.opacity = 0.7;
        } else {
          n.sphere.material.emissiveIntensity = 0.35 + Math.sin(t + i) * 0.1;
          n.halo.material.opacity = 0.05;
          n.pl.intensity = 1.5 + Math.sin(t + i) * 0.5;
          n.sphere.scale.setScalar(1);
          n.t1.material.opacity = 0.35;
        }

        // Proximity sparks
        const dist = camera.position.distanceTo(n.g.position);
        if (dist < 3 && S.lastHovered !== n.data.id) {
          S.lastHovered = n.data.id;
          spawnSparks(n.data.hexStr);
        }
        if (dist >= 3 && S.lastHovered === n.data.id) S.lastHovered = null;
      });

      // Core
      core.rotation.y += dt * 0.9;
      core.rotation.x += dt * 0.4;
      coreLight.intensity = 2 + Math.sin(t * 2.5);

      // Rings
      rings.forEach((r, i) => {
        r.rotation.z += dt * 0.05 * (i % 2 ? 1 : -1);
      });

      // Raycasting
      checkRay();
      setNearLabel(S.nearNode && !S.panelOpen ? S.nearNode : null);

      renderer.render(scene, camera);
    }
    tick();

    // ── EVENTS ───────────────────────────────────────────────────────────
    const onKey = (e, val) => {
      S.keys[e.code] = val;
    };
    const onKeyDown = (e) => {
      onKey(e, true);
      if (e.code === "Escape" && S.panelOpen) {
        S.panelOpen = false;
        setSelectedNode(null);
      }
    };
    const onKeyUp = (e) => onKey(e, false);
    const onLockChange = () => {
      S.locked = !!document.pointerLockElement;
    };
    const onMouseMove = (e) => {
      if (!S.locked || !S.active) return;
      S.yaw -= e.movementX * 0.0022;
      S.pitch = Math.max(-1, Math.min(1, S.pitch - e.movementY * 0.0022));
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    const onClick = () => {
      if (S.panelOpen) {
        S.panelOpen = false;
        setSelectedNode(null);
        return;
      }
      if (S.nearNode) {
        spawnSparks(S.nearNode.hexStr);
        S.panelOpen = true;
        setSelectedNode(S.nearNode);
        return;
      }
      if (S.active && !S.locked) canvas.requestPointerLock();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    document.addEventListener("pointerlockchange", onLockChange);
    document.addEventListener("mousemove", onMouseMove);
    window.addEventListener("resize", onResize);
    canvas.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(S.animId);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("pointerlockchange", onLockChange);
      document.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("click", onClick);
      renderer.dispose();
    };
  }, []);

  // Intro sequence
  useEffect(() => {
    const t1 = setTimeout(() => setIntroAnim(true), 300);
    return () => clearTimeout(t1);
  }, []);

  const launch = useCallback(() => {
    stateRef.current.active = true;
    setIntroVisible(false);
    setShowHud(true);
    setTimeout(() => canvasRef.current?.requestPointerLock(), 1000);
  }, []);

  const closePanel = useCallback(() => {
    stateRef.current.panelOpen = false;
    setSelectedNode(null);
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="universe-canvas" />

      {/* INTRO */}
      <div className={`intro${!introVisible ? " fade" : ""}`}>
        <div className="intro-scan" />
        <div className={`intro-name${introAnim ? " show" : ""}`}>KAREEM</div>
        <div className={`intro-sub${introAnim ? " show" : ""}`}>
          Full-Stack Developer &nbsp;·&nbsp; Cairo, Egypt &nbsp;·&nbsp;
          Available for Work
        </div>
        <button
          className={`intro-btn${introAnim ? " show" : ""}`}
          onClick={launch}
        >
          Enter The Universe
        </button>
      </div>

      {/* HUD */}
      <div className={`hud-logo${showHud ? " show" : ""}`}>KAREEM.DEV</div>
      <div className={`hud-status${showHud ? " show" : ""}`}>
        <span className="status-dot" />
        ONLINE · CAIRO, EG
      </div>
      <div className={`crosshair${showHud ? " show" : ""}`} />
      <div className={`crosshair-dot${showHud ? " show" : ""}`} />
      <div className={`hud-controls${showHud ? " show" : ""}`}>
        <div className="ctrl-key">W A S D — Move</div>
        <div className="ctrl-key">Mouse — Look</div>
        <div className="ctrl-key">Click Orb — Explore</div>
        <div className="ctrl-key">ESC — Menu</div>
      </div>

      {/* Node hover label */}
      <div className={`node-label${nearLabel ? " show" : ""}`}>
        <div className="node-label-title">{nearLabel?.label}</div>
        <div className="node-label-sub">{nearLabel?.sub}</div>
        <div className="node-label-hint">Click to explore</div>
      </div>

      {/* Panel */}
      <Panel node={selectedNode} onClose={closePanel} />
    </>
  );
}
