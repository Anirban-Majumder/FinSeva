import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  mergeGeometries,
  toCreasedNormals,
} from "three/examples/jsm/utils/BufferGeometryUtils.js";

// One set of coins plays three parts as the page scrolls:
//   pile  - physics, in the hero
//   tower - tax under each regime, stacked over the [data-tower] elements
//   tick  - the check mark in the logo, drawn over the [data-tick] element

export type CoinScene = NonNullable<
  Awaited<ReturnType<typeof createCoinScene>>
>;

// All counts are in coins.
export type Money = { coins: number; newTax: number; oldTax: number };

export type Anchors = {
  regimes: HTMLElement;
  towerNew: HTMLElement;
  towerOld: HTMLElement;
  finale: HTMLElement;
  tick: HTMLElement;
};

const MAX_COINS = 500;
const TICK_COINS = 87;
const VIEW_HEIGHT = 10; // world units visible at z = 0
const TILT = THREE.MathUtils.degToRad(20);
const PILE_DEPTH = 1.5;
const THICKNESS = 0.3; // relative to the radius

const WHITE = new THREE.Color("#f3f6f0");
const INK = new THREE.Color("#07230a");
const GREEN = new THREE.Color("#37b50c");
const MARIGOLD = new THREE.Color("#ffb81c");

const { clamp, damp, lerp, smoothstep } = THREE.MathUtils;
const UP = new THREE.Vector3(0, 1, 0);
const RIGHT = new THREE.Vector3(1, 0, 0);

// Stack positions for 1 to 7 stacks, in coin diameters.
const CLUSTERS = [
  [[0, 0]],
  [[-0.5, 0], [0.5, 0]],
  [[-0.5, 0.3], [0.5, 0.3], [0, -0.57]],
  [[-0.5, 0.43], [0.5, 0.43], [-1, -0.43], [0, -0.43]],
  [[-0.5, 0.43], [0.5, 0.43], [-1, -0.43], [0, -0.43], [1, -0.43]],
  [[-1, 0.43], [0, 0.43], [1, 0.43], [-0.5, -0.43], [0.5, -0.43], [1.5, -0.43]],
  [[-0.5, 0.87], [0.5, 0.87], [-1, 0], [0, 0], [1, 0], [-0.5, -0.87], [0.5, -0.87]],
];

function coinBody() {
  const h = THICKNESS / 2;
  const profile = [
    [0, -h * 0.7], [0.8, -h * 0.7], [0.83, -h], [0.95, -h], [1, -h * 0.72],
    [1, h * 0.72], [0.95, h], [0.83, h], [0.8, h * 0.7], [0, h * 0.7],
  ].map(([x, y]) => new THREE.Vector2(x, y));

  return toCreasedNormals(new THREE.LatheGeometry(profile, 44), 0.45);
}

// The rupee sign, built from strokes to match the one in the logo.
function coinSymbol() {
  const w = 0.075; // half stroke width
  const stroke = (x1: number, y1: number, x2: number, y2: number) => {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const shape = new THREE.Shape();

    shape.absarc(x2, y2, w, angle - Math.PI / 2, angle + Math.PI / 2, false);
    shape.absarc(x1, y1, w, angle + Math.PI / 2, angle + Math.PI * 1.5, false);

    return shape;
  };
  const bowl = new THREE.Shape();

  bowl.absarc(-0.06, 0.2, 0.24 + w, -Math.PI / 2, Math.PI / 2, false);
  bowl.absarc(-0.06, 0.2, 0.24 - w, Math.PI / 2, -Math.PI / 2, true);

  const shapes = [
    stroke(-0.36, 0.44, 0.36, 0.44),
    stroke(-0.36, 0.2, 0.36, 0.2),
    stroke(-0.36, -0.04, -0.06, -0.04),
    stroke(-0.2, -0.04, 0.2, -0.5),
    bowl,
  ];
  const h = THICKNESS / 2;
  const top = new THREE.ExtrudeGeometry(shapes, {
    depth: h * 0.3,
    bevelEnabled: false,
    curveSegments: 7,
  });

  top.rotateX(-Math.PI / 2).translate(0, h * 0.68, 0);
  const bottom = top.clone().rotateX(Math.PI);

  return mergeGeometries([top, bottom])!;
}

export async function createCoinScene(
  canvas: HTMLCanvasElement,
  anchors: Anchors,
  cancelled: () => boolean,
) {
  await RAPIER.init();
  if (cancelled()) return;

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let money: Money = { coins: 0, newTax: 0, oldTax: 0 };
  let radius = 0.6;
  let halfWidth = 8;

  // Rendering

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });

  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);

  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  scene.add(new THREE.HemisphereLight("#ffffff", "#37b50c", 0.75));

  const camera = new THREE.PerspectiveCamera(20, 1, 1, 100);
  const distance = VIEW_HEIGHT / 2 / Math.tan(THREE.MathUtils.degToRad(10));

  camera.position.set(0, Math.sin(TILT) * distance, Math.cos(TILT) * distance);
  camera.lookAt(0, 0, 0);

  const sun = new THREE.DirectionalLight("#fffaf0", 1.75);

  sun.position.set(-7, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, {
    left: -13, right: 13, top: 11, bottom: -11, near: 1, far: 45,
  });
  scene.add(sun);

  const shadowMaterial = new THREE.ShadowMaterial({
    color: "#0b4400",
    opacity: 0.42,
  });
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    shadowMaterial,
  );

  ground.receiveShadow = true;
  scene.add(ground);

  const enamel = new THREE.MeshPhysicalMaterial({
    roughness: 0.45,
    clearcoat: 0.5,
    clearcoatRoughness: 0.3,
  });
  const bodies = new THREE.InstancedMesh(coinBody(), enamel, MAX_COINS);
  const symbols = new THREE.InstancedMesh(coinSymbol(), enamel, MAX_COINS);

  for (const mesh of [bodies, symbols]) {
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    mesh.instanceColor = new THREE.InstancedBufferAttribute(
      new Float32Array(MAX_COINS * 3).fill(1),
      3,
    );
    scene.add(mesh);
  }
  bodies.castShadow = true;

  // Coins

  const coins = Array.from({ length: MAX_COINS }, (_, i) => {
    // Repeatable per-coin randomness, so nothing jumps between frames.
    const rand = (n: number) => {
      const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;

      return x - Math.floor(x);
    };

    return {
      body: null as RAPIER.RigidBody | null,
      pilePos: new THREE.Vector3(0, -20, 0),
      pileQuat: new THREE.Quaternion(),
      towerPos: new THREE.Vector3(), // relative to the new-regime tower
      size: 0,
      tilt: 0, // toward the pointer, in the tick
      color: WHITE.clone(),
      symbol: GREEN.clone(),
      r: [rand(1), rand(2), rand(3), rand(4), rand(5)],
    };
  });

  // Physics

  let world: RAPIER.World;
  let hand: RAPIER.RigidBody;
  let floorY = -4;

  function buildWorld() {
    world?.free();
    world = new RAPIER.World({ x: 0, y: -26, z: 0 });
    for (const coin of coins) coin.body = null;

    const wall = (x: number, y: number, z: number, hx: number, hy: number, hz: number) =>
      world.createCollider(
        RAPIER.ColliderDesc.cuboid(hx, hy, hz).setTranslation(x, y, z).setFriction(0.5),
      );

    wall(0, floorY - 1, 0, 40, 1, 10);
    wall(-halfWidth - 1, 0, 0, 1, 40, 10);
    wall(halfWidth + 1, 0, 0, 1, 40, 10);
    wall(0, 0, -PILE_DEPTH - 1, 40, 40, 1);
    wall(0, 0, PILE_DEPTH + 1, 40, 40, 1);

    hand = world.createRigidBody(
      RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, 30, 0),
    );
    world.createCollider(RAPIER.ColliderDesc.ball(radius * 1.7), hand);
  }

  function drop(i: number, height: number) {
    const coin = coins[i];
    const [a, b, c, d, e] = coin.r;
    // Two random numbers averaged: more coins land mid-screen, so they heap up.
    const x = (a + b - 1) * (halfWidth - radius) * 0.95;
    const spin = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(c * 6, d * 6, e * 6),
    );

    coin.body = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(x, height, (c - 0.5) * PILE_DEPTH)
        .setRotation(spin)
        .setAngvel({ x: d * 8 - 4, y: 0, z: e * 8 - 4 }),
    );
    world.createCollider(
      RAPIER.ColliderDesc.cylinder((THICKNESS / 2) * radius, radius)
        .setRestitution(0.25)
        .setFriction(0.45),
      coin.body,
    );
  }

  let live = 0; // coins currently in the physics world

  function syncCoins(perStep: number) {
    for (let n = 0; n < perStep && live < money.coins; n++, live++)
      drop(live, 7 + coins[live].r[4] * 3);
    while (live > money.coins) {
      live--;
      world.removeRigidBody(coins[live].body!);
      coins[live].body = null;
    }
  }

  function readPile() {
    let awake = false;

    for (let i = 0; i < live; i++) {
      const body = coins[i].body!;

      if (body.isSleeping()) continue;
      awake = true;
      coins[i].pilePos.copy(body.translation() as THREE.Vector3);
      coins[i].pileQuat.copy(body.rotation() as THREE.Quaternion);
    }

    return awake;
  }

  // Screen to world

  const raycaster = new THREE.Raycaster();
  const front = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const facing = new THREE.Plane(
    camera.getWorldDirection(new THREE.Vector3()).negate(),
    0,
  );
  const ndc = new THREE.Vector2();

  function toWorld(x: number, y: number, out: THREE.Vector3, plane = front) {
    ndc.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2);
    raycaster.setFromCamera(ndc, camera);
    raycaster.ray.intersectPlane(plane, out);

    return out;
  }

  // Pointer

  const pointer = new THREE.Vector3(0, 30, 0);
  const pointerFacing = new THREE.Vector3(0, 90, 0);
  let pointerMoved = 0;

  function onPointer(event: PointerEvent) {
    toWorld(event.clientX, event.clientY, pointer);
    toWorld(event.clientX, event.clientY, pointerFacing, facing);
    pointerMoved = 1;
  }
  if (!calm) addEventListener("pointermove", onPointer, { passive: true });

  // Tick, as [x, y] points in units of the anchor element, traced from the logo

  const TICK_PATH = [[0.13, 0.14], [0.49, 0.84], [1.5, -1.38]];

  function tickPoint(i: number, rect: DOMRect, out: THREE.Vector3) {
    const [a, b, c] = TICK_PATH.map(([u, v]) => [
      rect.left + u * rect.width,
      rect.top + v * rect.height,
    ]);
    const first = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const second = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const rows = 3;
    const t = (Math.floor(i / rows) / (TICK_COINS / rows - 1)) * (first + second);
    const [p, q, s] = t < first ? [a, b, t / first] : [b, c, (t - first) / second];
    const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const side = ((i % rows) - 1) * rect.height * 0.092;

    toWorld(
      lerp(p[0], q[0], s) - ((q[1] - p[1]) / length) * side,
      lerp(p[1], q[1], s) + ((q[0] - p[0]) / length) * side,
      out,
      facing,
    );

    return t / (first + second);
  }

  // Frame

  const matrix = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const target = new THREE.Vector3();
  const targetQuat = new THREE.Quaternion();
  const spin = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const baseNew = new THREE.Vector3();
  const baseOld = new THREE.Vector3();
  const faceCamera = new THREE.Quaternion().setFromAxisAngle(
    RIGHT,
    Math.PI / 2 - TILT,
  );
  let last = 0;
  let debt = 0;
  let lastScroll = -1;
  let dirty = true;
  let settling = 0;
  let raf = 0;

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);

    last = now;

    const vh = innerHeight;
    const regimes = anchors.regimes.getBoundingClientRect();
    const finale = anchors.finale.getBoundingClientRect();
    const inFinale = finale.top < vh;
    // Between the regimes and the finale, the paper section covers the canvas.
    if (!inFinale && regimes.bottom < 0) return;

    let flight = clamp(1 - regimes.top / vh, 0, 1);

    if (calm) flight = Math.round(flight);

    let awake = false;

    if (flight < 0.02) {
      debt = Math.min(debt + dt, 1 / 30);
      while (debt >= 1 / 60) {
        debt -= 1 / 60;
        syncCoins(4);
        const at = hand.translation();
        const follow = 0.3;

        hand.setNextKinematicTranslation({
          x: lerp(at.x, pointer.x, follow),
          y: lerp(at.y, pointer.y, follow),
          z: 0,
        });
        world.step();
      }
      awake = readPile() || live !== money.coins;
    } else if (live !== money.coins) {
      syncCoins(MAX_COINS);
      readPile();
    }

    if (awake || dirty || pointerMoved || scrollY !== lastScroll) settling = 1.2;
    settling -= dt;
    dirty = false;
    pointerMoved = 0;
    lastScroll = scrollY;
    if (settling < 0) return;

    if (inFinale) drawTick(clamp((vh - finale.top) / (vh * 1.7), 0, 1), dt);
    else drawMoney(flight, dt);

    for (const mesh of [bodies, symbols]) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor!.needsUpdate = true;
    }
    renderer.render(scene, camera);
  }

  function place(i: number, size: number, body: THREE.Color, symbol: THREE.Color) {
    matrix.compose(pos, quat, scale.setScalar(Math.max(size, 1e-5)));
    bodies.setMatrixAt(i, matrix);
    symbols.setMatrixAt(i, matrix);
    bodies.setColorAt(i, body);
    symbols.setColorAt(i, symbol);
  }

  function drawMoney(flight: number, dt: number) {
    const { newTax, oldTax } = money;
    const cheaper = Math.min(newTax, oldTax);
    const taller = Math.max(newTax, oldTax);
    const rectNew = anchors.towerNew.getBoundingClientRect();
    const rectOld = anchors.towerOld.getBoundingClientRect();

    toWorld(rectNew.left + rectNew.width / 2, rectNew.bottom, baseNew);
    toWorld(rectOld.left + rectOld.width / 2, rectOld.bottom, baseOld);

    // As few stacks as fit the height; both towers use the same number, so
    // their heights stay comparable.
    const perPixel = VIEW_HEIGHT / innerHeight;
    const room = (rectNew.height * perPixel) / Math.cos(TILT);
    const wide = rectNew.width * perPixel;
    let size = Math.min(radius, wide / 4.4);
    let stacks = 1;

    while (stacks < 7 && Math.ceil(taller / stacks) * size * THICKNESS > room)
      stacks++;
    if (stacks > 3) size = Math.min(size, wide / 6.4);
    const levels = Math.ceil(taller / stacks);

    size = Math.min(size, room / (levels * THICKNESS));

    ground.quaternion.setFromAxisAngle(RIGHT, -Math.PI / 2);
    ground.position.set(0, lerp(floorY, baseNew.y, smoothstep(flight, 0.1, 0.8)), 0);

    for (let i = 0; i < MAX_COINS; i++) {
      const coin = coins[i];
      // Counting from the last coin dropped, so the dark ones sit on the heap.
      const rank = money.coins - 1 - i;
      const isNew = rank >= 0 && rank < newTax;
      const isOld = rank >= newTax && rank < newTax + oldTax;
      const slot = isNew ? rank : rank - newTax;
      const level = Math.floor(slot / stacks);
      let order = coin.r[0];

      if (isNew || isOld) {
        const [cx, cz] = CLUSTERS[stacks - 1][slot % stacks];

        order = level / levels;
        target.set(
          cx * size * 2.06 + (coin.r[1] - 0.5) * size * 0.1,
          (level + 0.5) * size * THICKNESS,
          cz * size * 2.06 + (coin.r[2] - 0.5) * size * 0.1,
        );
        if (isOld) target.x += baseOld.x - baseNew.x;
      } else {
        // Everything you keep drops out of view, below the screen.
        target.copy(coin.pilePos).setY(floorY - 4 - coin.r[3] * 3).sub(baseNew);
      }

      if (flight < 0.02 || calm) coin.towerPos.copy(target);
      else {
        const rate = 9 - order * 4;

        coin.towerPos.set(
          damp(coin.towerPos.x, target.x, rate, dt),
          damp(coin.towerPos.y, target.y, rate, dt),
          damp(coin.towerPos.z, target.z, rate, dt),
        );
      }

      const t = smoothstep(flight * 1.7 - order * 0.7, 0, 1);
      const inTower = isNew || isOld;

      target.copy(coin.towerPos).add(baseNew);
      pos.lerpVectors(coin.pilePos, target, t);
      if (inTower) pos.y += Math.sin(t * Math.PI) * (2.5 + coin.r[3] * 3.5);

      targetQuat.setFromAxisAngle(UP, (coin.r[4] - 0.5) * 2.4);
      quat.slerpQuaternions(coin.pileQuat, targetQuat, t);
      if (inTower) quat.multiply(spin.setFromAxisAngle(RIGHT, t * Math.PI * 2));

      // In the pile, dark coins are the tax you'd actually pay. In the towers,
      // marigold ones are what the dearer regime costs on top.
      const taxed = t < 0.35 ? rank >= 0 && rank < cheaper : inTower;
      const extra = t >= 0.35 && inTower && slot >= cheaper;
      const ease = 1 - Math.exp(-10 * dt);

      coin.color.lerp(extra ? MARIGOLD : taxed ? INK : WHITE, ease);
      coin.symbol.lerp(extra ? INK : GREEN, ease);
      coin.size = damp(coin.size, i < live ? 1 : 0, 14, dt);
      place(i, coin.size * lerp(radius, inTower ? size : radius, t), coin.color, coin.symbol);
    }
  }

  function drawTick(progress: number, dt: number) {
    const rect = anchors.tick.getBoundingClientRect();
    const size = (rect.height / innerHeight) * VIEW_HEIGHT * 0.094;

    ground.quaternion.copy(camera.quaternion);
    ground.position.copy(facing.normal).multiplyScalar(-size * 0.5);

    for (let i = 0; i < MAX_COINS; i++) {
      const coin = coins[i];

      if (i >= TICK_COINS) {
        place(i, 0, WHITE, GREEN);
        continue;
      }
      const along = tickPoint(i, rect, target);
      const t = calm ? 1 : clamp((progress * 1.45 - along * 0.75) / 0.42, 0, 1);
      const ease = 1 - (1 - t) ** 3;
      const [a, b, c, d, e] = coin.r;

      // Overlapping layers, like coins laid down by hand.
      target.addScaledVector(facing.normal, ((i % 3) * 0.22 + d * 0.1) * size);
      pos.set(target.x + (a - 0.5) * 9, target.y + 8 + b * 5, target.z + 3 + c * 3);
      pos.lerp(target, ease);

      const near = 1 - smoothstep(target.distanceTo(pointerFacing), 0.2, 1.5);

      coin.tilt = damp(coin.tilt, near, 7, dt);
      quat.copy(faceCamera);
      quat.multiply(spin.setFromAxisAngle(RIGHT, (1 - ease) * (6 + d * 8) + coin.tilt * 0.8 + 0.2 + (e - 0.5) * 0.14));
      quat.multiply(spin.setFromAxisAngle(UP, (a - 0.5) * 0.5));
      place(i, size, WHITE, GREEN);
    }
  }

  // Size

  function resize() {
    const width = innerWidth;
    const height = innerHeight;
    const aspect = width / height;

    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    const nextHalf = (VIEW_HEIGHT * aspect) / 2;

    // Mobile browsers resize the height as their toolbar hides; ignore that.
    if (world && Math.abs(nextHalf - halfWidth) < 0.8) return void (dirty = true);
    halfWidth = nextHalf;
    radius = 0.6 * clamp(Math.sqrt(aspect / 1.6), 0.55, 1.05);
    floorY = toWorld(width / 2, height * 0.955, new THREE.Vector3()).y;
    live = 0;
    buildWorld();
    if (calm) settle();
    dirty = true;
  }

  // For reduced motion: run the fall before anything is drawn.
  function settle() {
    for (let i = 0; i < 300; i++) {
      syncCoins(4);
      world.step();
    }
    readPile();
  }

  resize();
  addEventListener("resize", resize);
  raf = requestAnimationFrame((now) => {
    last = now;
    frame(now);
  });

  return {
    setMoney(next: Money) {
      money = next;
      if (calm && live === 0) settle();
      dirty = true;
    },
    dispose() {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onPointer);
      world.free();
      for (const mesh of [bodies, symbols]) {
        mesh.geometry.dispose();
        mesh.dispose();
      }
      ground.geometry.dispose();
      shadowMaterial.dispose();
      enamel.dispose();
      pmrem.dispose();
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}
