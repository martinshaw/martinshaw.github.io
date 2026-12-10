import * as CANNON from 'cannon-es';
import {
  BoxGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';

type DvdState = {
  vx: number;
  vy: number;
  halfW: number;
  halfH: number;
  colorIndex: number;
  material: MeshBasicMaterial;
};

type Toy = {
  mesh: Mesh;
  body: CANNON.Body | null;
  dvd?: DvdState;
};

let started = false;

const FABRIC = 0x2e2f30;
const FABRIC_MID = 0x474849;
const FABRIC_DEEP = 0x191a1a;
const INK = 0xa7a8a8;
const PLAY_Z = 0;
const WALL_THICKNESS = 0.6;
const WALL_DEPTH = 8;
const DVD_COLORS = [0x00ffff, 0xff00ff, 0xffff00, 0x00ff00, 0xff0000, 0x0000ff, 0xff8800, 0xffffff];

export function initPhysicsToys() {
  if (started) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const mount = document.querySelector<HTMLElement>('[data-physics-toys]');
  const footer = document.querySelector<HTMLElement>('.footer');
  if (!mount) return;
  started = true;
  mount.hidden = false;

  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.1, 100);
  // Face the play plane so screen edges map cleanly into world X/Y.
  camera.position.set(0, 0, 28);
  camera.lookAt(0, 0, PLAY_Z);

  const renderer = new WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  mount.appendChild(renderer.domElement);

  const world = new CANNON.World({
    gravity: new CANNON.Vec3(0, -22, 0),
  });
  world.broadphase = new CANNON.SAPBroadphase(world);
  world.allowSleep = true;

  const groundMaterial = new CANNON.Material('ground');
  const toyMaterial = new CANNON.Material('toy');
  world.addContactMaterial(
    new CANNON.ContactMaterial(groundMaterial, toyMaterial, {
      friction: 0.42,
      restitution: 0.42,
    }),
  );
  world.addContactMaterial(
    new CANNON.ContactMaterial(toyMaterial, toyMaterial, {
      friction: 0.35,
      restitution: 0.36,
    }),
  );

  const floorBody = new CANNON.Body({
    type: CANNON.Body.STATIC,
    material: groundMaterial,
  });
  floorBody.addShape(new CANNON.Box(new CANNON.Vec3(20, WALL_THICKNESS / 2, WALL_DEPTH / 2)));
  world.addBody(floorBody);

  const ceilingBody = new CANNON.Body({
    type: CANNON.Body.STATIC,
    material: groundMaterial,
  });
  ceilingBody.addShape(new CANNON.Box(new CANNON.Vec3(20, WALL_THICKNESS / 2, WALL_DEPTH / 2)));
  world.addBody(ceilingBody);

  const leftWall = new CANNON.Body({
    type: CANNON.Body.STATIC,
    material: groundMaterial,
  });
  leftWall.addShape(new CANNON.Box(new CANNON.Vec3(WALL_THICKNESS / 2, 20, WALL_DEPTH / 2)));
  world.addBody(leftWall);

  const rightWall = new CANNON.Body({
    type: CANNON.Body.STATIC,
    material: groundMaterial,
  });
  rightWall.addShape(new CANNON.Box(new CANNON.Vec3(WALL_THICKNESS / 2, 20, WALL_DEPTH / 2)));
  world.addBody(rightWall);

  // Shallow front/back stoppers so pieces stay near the play plane.
  const backWall = new CANNON.Body({
    type: CANNON.Body.STATIC,
    material: groundMaterial,
  });
  backWall.addShape(new CANNON.Box(new CANNON.Vec3(40, 40, WALL_THICKNESS / 2)));
  world.addBody(backWall);

  const frontWall = new CANNON.Body({
    type: CANNON.Body.STATIC,
    material: groundMaterial,
  });
  frontWall.addShape(new CANNON.Box(new CANNON.Vec3(40, 40, WALL_THICKNESS / 2)));
  world.addBody(frontWall);

  const scratch = new Vector3();
  const scratchDir = new Vector3();
  const screenToPlayPlane = (clientX: number, clientY: number, target = scratch) => {
    const ndcX = (clientX / window.innerWidth) * 2 - 1;
    const ndcY = -(clientY / window.innerHeight) * 2 + 1;
    scratchDir.set(ndcX, ndcY, 0.5).unproject(camera).sub(camera.position).normalize();
    const distance = (PLAY_Z - camera.position.z) / scratchDir.z;
    return target.copy(camera.position).addScaledVector(scratchDir, distance);
  };

  const resizeWallShape = (body: CANNON.Body, halfExtents: CANNON.Vec3) => {
    body.shapes.length = 0;
    body.shapeOffsets.length = 0;
    body.shapeOrientations.length = 0;
    body.addShape(new CANNON.Box(halfExtents));
    body.aabbNeedsUpdate = true;
  };

  let floorY = -8;
  let ceilingY = 8;
  let leftX = -12;
  let rightX = 12;
  let boundsReady = false;
  const toys: Toy[] = [];

  const syncBounds = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, true);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const left = screenToPlayPlane(0, height * 0.5, new Vector3());
    const right = screenToPlayPlane(width, height * 0.5, new Vector3());
    const top = screenToPlayPlane(width * 0.5, 0, new Vector3());

    const footerTop = footer?.getBoundingClientRect().top ?? height;
    const floorScreenY = Math.min(Math.max(footerTop, 0), height);
    const floor = screenToPlayPlane(width * 0.5, floorScreenY, new Vector3());

    const nextLeftX = left.x;
    const nextRightX = right.x;
    const nextFloorY = floor.y;
    const nextCeilingY = top.y;

    // Keep toys glued to the moving floor/walls so scroll/resize
    // doesn't create collision impulses.
    if (boundsReady) {
      const dy = nextFloorY - floorY;
      const dx = (nextLeftX + nextRightX) / 2 - (leftX + rightX) / 2;
      if (dy !== 0 || dx !== 0) {
        for (const toy of toys) {
          if (toy.body) {
            toy.body.position.x += dx;
            toy.body.position.y += dy;
            toy.body.aabbNeedsUpdate = true;
          } else {
            toy.mesh.position.x += dx;
            toy.mesh.position.y += dy;
          }
        }
        grabBody.position.x += dx;
        grabBody.position.y += dy;
      }
    }

    leftX = nextLeftX;
    rightX = nextRightX;
    floorY = nextFloorY;
    ceilingY = nextCeilingY;
    boundsReady = true;

    const spanX = Math.max(2, rightX - leftX);
    const spanY = Math.max(2, ceilingY - floorY);

    resizeWallShape(
      floorBody,
      new CANNON.Vec3(spanX / 2 + 2, WALL_THICKNESS / 2, WALL_DEPTH / 2),
    );
    floorBody.position.set((leftX + rightX) / 2, floorY - WALL_THICKNESS / 2, PLAY_Z);

    resizeWallShape(
      ceilingBody,
      new CANNON.Vec3(spanX / 2 + 2, WALL_THICKNESS / 2, WALL_DEPTH / 2),
    );
    ceilingBody.position.set((leftX + rightX) / 2, ceilingY + WALL_THICKNESS / 2, PLAY_Z);

    resizeWallShape(
      leftWall,
      new CANNON.Vec3(WALL_THICKNESS / 2, spanY / 2 + 4, WALL_DEPTH / 2),
    );
    leftWall.position.set(leftX - WALL_THICKNESS / 2, (ceilingY + floorY) / 2, PLAY_Z);

    resizeWallShape(
      rightWall,
      new CANNON.Vec3(WALL_THICKNESS / 2, spanY / 2 + 4, WALL_DEPTH / 2),
    );
    rightWall.position.set(rightX + WALL_THICKNESS / 2, (ceilingY + floorY) / 2, PLAY_Z);

    backWall.position.set(0, (ceilingY + floorY) / 2, PLAY_Z - WALL_DEPTH / 2);
    frontWall.position.set(0, (ceilingY + floorY) / 2, PLAY_Z + WALL_DEPTH / 2);
  };

  const toyGroup = new Group();
  scene.add(toyGroup);

  const solid = (hex: number, opacity = 0.32) =>
    new MeshBasicMaterial({
      color: new Color(hex),
      transparent: true,
      opacity,
    });

  // Preprocessed white-with-alpha logo; material.color supplies the bounce tint.
  const dvdTexture = new TextureLoader().load(
    `${import.meta.env.BASE_URL}textures/dvd-logo.png`,
  );
  dvdTexture.colorSpace = SRGBColorSpace;
  dvdTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const makeToy = (
    mesh: Mesh,
    shape: CANNON.Shape,
    mass: number,
    position: [number, number, number],
  ) => {
    const edges = new LineSegments(
      new EdgesGeometry(mesh.geometry),
      new LineBasicMaterial({
        color: new Color(INK),
        transparent: true,
        opacity: 0.55,
      }),
    );
    mesh.add(edges);

    const body = new CANNON.Body({
      mass,
      shape,
      position: new CANNON.Vec3(...position),
      material: toyMaterial,
      linearDamping: 0.1 + Math.min(mass, 6) * 0.02,
      angularDamping: 0.14 + Math.min(mass, 6) * 0.02,
      allowSleep: true,
    });

    world.addBody(body);
    toyGroup.add(mesh);
    toys.push({ mesh, body });
    mesh.userData.toyIndex = toys.length - 1;
  };

  const bumpDvdColor = (dvd: DvdState) => {
    dvd.colorIndex = (dvd.colorIndex + 1) % DVD_COLORS.length;
    dvd.material.color.setHex(DVD_COLORS[dvd.colorIndex]);
  };

  // Initial renderer size before first bound sync / spawn.
  syncBounds();

  const spanX = Math.max(4, rightX - leftX);
  const margin = Math.min(1.6, spanX * 0.06);
  const topY = screenToPlayPlane(0, 0, new Vector3()).y;
  const usableHeight = Math.max(4, topY - floorY - 2);
  // Spread across the full play width with staggered drop heights.
  const xAt = (t: number) => leftX + margin + t * (spanX - margin * 2);
  const yAt = (t: number) => floorY + 1.2 + t * usableHeight * 0.72;

  makeToy(
    new Mesh(new SphereGeometry(0.7, 24, 16), solid(FABRIC_MID, 0.34)),
    new CANNON.Sphere(0.7),
    0.7,
    [xAt(0.08), yAt(0.15), PLAY_Z],
  );
  makeToy(
    new Mesh(new BoxGeometry(1.4, 1.4, 1.4), solid(FABRIC, 0.36)),
    new CANNON.Box(new CANNON.Vec3(0.7, 0.7, 0.7)),
    2.2,
    [xAt(0.28), yAt(0.42), PLAY_Z],
  );
  makeToy(
    new Mesh(new BoxGeometry(2.2, 0.7, 1.2), solid(FABRIC_DEEP, 0.42)),
    new CANNON.Box(new CANNON.Vec3(1.1, 0.35, 0.6)),
    6.5,
    [xAt(0.52), yAt(0.22), PLAY_Z],
  );
  makeToy(
    new Mesh(new CylinderGeometry(0.55, 0.55, 1.6, 20), solid(FABRIC_MID, 0.34)),
    new CANNON.Cylinder(0.55, 0.55, 1.6, 16),
    1.8,
    [xAt(0.72), yAt(0.55), PLAY_Z],
  );
  makeToy(
    new Mesh(new BoxGeometry(1.1, 1.1, 1.1), solid(FABRIC, 0.32)),
    new CANNON.Box(new CANNON.Vec3(0.55, 0.55, 0.55)),
    1.3,
    [xAt(0.9), yAt(0.35), PLAY_Z],
  );
  makeToy(
    new Mesh(new SphereGeometry(0.95, 24, 16), solid(FABRIC_DEEP, 0.38)),
    new CANNON.Sphere(0.95),
    3.8,
    [xAt(0.18), yAt(0.68), PLAY_Z],
  );
  makeToy(
    new Mesh(new SphereGeometry(0.45, 20, 14), solid(FABRIC_MID, 0.3)),
    new CANNON.Sphere(0.45),
    0.35,
    [xAt(0.4), yAt(0.08), PLAY_Z],
  );
  makeToy(
    new Mesh(new BoxGeometry(0.45, 2.4, 0.45), solid(FABRIC, 0.34)),
    new CANNON.Box(new CANNON.Vec3(0.225, 1.2, 0.225)),
    1.1,
    [xAt(0.62), yAt(0.78), PLAY_Z],
  );
  makeToy(
    new Mesh(new ConeGeometry(0.7, 1.5, 20), solid(FABRIC_DEEP, 0.36)),
    new CANNON.Cylinder(0.02, 0.7, 1.5, 16),
    2.6,
    [xAt(0.82), yAt(0.18), PLAY_Z],
  );
  makeToy(
    new Mesh(new BoxGeometry(1.8, 0.35, 1.8), solid(FABRIC_MID, 0.4)),
    new CANNON.Box(new CANNON.Vec3(0.9, 0.175, 0.9)),
    4.2,
    [xAt(0.0), yAt(0.48), PLAY_Z],
  );
  makeToy(
    new Mesh(new CylinderGeometry(0.85, 0.85, 0.5, 24), solid(FABRIC, 0.33)),
    new CANNON.Cylinder(0.85, 0.85, 0.5, 20),
    2.0,
    [xAt(1.0), yAt(0.62), PLAY_Z],
  );

  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const hitPoint = new Vector3();

  let dragging: Toy | null = null;
  let dragConstraint: CANNON.PointToPointConstraint | null = null;
  const grabBody = new CANNON.Body({ mass: 0 });
  world.addBody(grabBody);

  let pressToy: Toy | null = null;
  let pressX = 0;
  let pressY = 0;
  let clickToy: Toy | null = null;
  let clickCount = 0;
  let clickTimer: number | null = null;

  const setPointer = (clientX: number, clientY: number) => {
    pointer.x = (clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(clientY / window.innerHeight) * 2 + 1;
  };

  const pickToy = () => {
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(
      toys.map((toy) => toy.mesh),
      false,
    );
    if (!hits.length) return null;
    const index = hits[0].object.userData.toyIndex as number;
    hitPoint.copy(hits[0].point);
    return toys[index] ?? null;
  };

  const becomeDvd = (toy: Toy) => {
    if (toy.dvd) return;

    if (dragging === toy) endDrag();

    const x = toy.body?.position.x ?? toy.mesh.position.x;
    const y = toy.body?.position.y ?? toy.mesh.position.y;

    if (toy.body) {
      world.removeBody(toy.body);
      toy.body = null;
    }

    toyGroup.remove(toy.mesh);
    toy.mesh.geometry.dispose();
    const oldMat = toy.mesh.material;
    if (Array.isArray(oldMat)) oldMat.forEach((m) => m.dispose());
    else oldMat.dispose();

    const halfW = 0.95;
    const halfH = halfW * (132 / 300);
    const material = new MeshBasicMaterial({
      map: dvdTexture,
      color: new Color(DVD_COLORS[0]),
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      alphaTest: 0.05,
    });
    const mesh = new Mesh(new PlaneGeometry(halfW * 2, halfH * 2), material);
    mesh.position.set(x, y, PLAY_Z);
    mesh.userData.toyIndex = toys.indexOf(toy);
    toyGroup.add(mesh);
    toy.mesh = mesh;

    const speed = 5.5;
    const angle = Math.PI / 4 + (Math.random() - 0.5) * 0.35;
    const signX = Math.random() < 0.5 ? -1 : 1;
    const signY = Math.random() < 0.5 ? -1 : 1;
    toy.dvd = {
      vx: Math.cos(angle) * speed * signX,
      vy: Math.sin(angle) * speed * signY,
      halfW,
      halfH,
      colorIndex: 0,
      material,
    };
  };

  const endDrag = () => {
    if (!dragging) return;
    if (dragConstraint) {
      world.removeConstraint(dragConstraint);
      dragConstraint = null;
    }
    if (dragging.body) dragging.body.allowSleep = true;
    dragging = null;
    document.documentElement.style.cursor = '';
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('a, button, input, textarea, [data-header]')) return;

    setPointer(event.clientX, event.clientY);
    const toy = pickToy();
    if (!toy) return;

    pressToy = toy;
    pressX = event.clientX;
    pressY = event.clientY;

    // DVD logos keep bouncing; physics toys stay draggable.
    if (toy.dvd || !toy.body) return;

    event.preventDefault();
    dragging = toy;
    toy.body.wakeUp();
    toy.body.allowSleep = false;
    toy.body.velocity.setZero();
    toy.body.angularVelocity.setZero();

    const localPivot = toy.body.pointToLocalFrame(
      new CANNON.Vec3(hitPoint.x, hitPoint.y, hitPoint.z),
    );
    grabBody.position.set(hitPoint.x, hitPoint.y, PLAY_Z);
    dragConstraint = new CANNON.PointToPointConstraint(
      toy.body,
      localPivot,
      grabBody,
      new CANNON.Vec3(0, 0, 0),
    );
    world.addConstraint(dragConstraint);
    document.documentElement.style.cursor = 'grabbing';
  };

  const onPointerMove = (event: PointerEvent) => {
    setPointer(event.clientX, event.clientY);

    if (!dragging) {
      const over = pickToy();
      document.documentElement.style.cursor = over && !over.dvd ? 'grab' : '';
      return;
    }

    const point = screenToPlayPlane(event.clientX, event.clientY, new Vector3());
    const minX = leftX + 0.4;
    const maxX = rightX - 0.4;
    const minY = floorY + 0.4;
    const maxY = ceilingY - 0.4;
    grabBody.position.set(
      Math.min(maxX, Math.max(minX, point.x)),
      Math.min(maxY, Math.max(minY, point.y)),
      PLAY_Z,
    );
  };

  const onPointerUp = (event: PointerEvent) => {
    const toy = pressToy;
    const moved = Math.hypot(event.clientX - pressX, event.clientY - pressY) > 10;

    endDrag();
    pressToy = null;

    // Stationary taps count toward the DVD screensaver easter egg.
    if (!toy || toy.dvd || moved) return;

    if (clickToy !== toy) {
      clickToy = toy;
      clickCount = 0;
    }
    clickCount += 1;
    if (clickTimer) window.clearTimeout(clickTimer);
    clickTimer = window.setTimeout(() => {
      clickToy = null;
      clickCount = 0;
    }, 700);

    if (clickCount >= 3) {
      clickCount = 0;
      clickToy = null;
      becomeDvd(toy);
    }
  };

  window.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', endDrag);
  window.addEventListener('resize', syncBounds);
  window.addEventListener('scroll', syncBounds, { passive: true });

  let frame = 0;
  let running = true;
  let last = performance.now();

  const tick = (now: number) => {
    frame = window.requestAnimationFrame(tick);
    if (!running) return;

    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    world.step(1 / 60, dt, 5);

    for (const toy of toys) {
      if (toy.dvd) {
        const dvd = toy.dvd;
        toy.mesh.position.x += dvd.vx * dt;
        toy.mesh.position.y += dvd.vy * dt;

        let bounced = false;
        if (toy.mesh.position.x - dvd.halfW <= leftX) {
          toy.mesh.position.x = leftX + dvd.halfW;
          dvd.vx = Math.abs(dvd.vx);
          bounced = true;
        } else if (toy.mesh.position.x + dvd.halfW >= rightX) {
          toy.mesh.position.x = rightX - dvd.halfW;
          dvd.vx = -Math.abs(dvd.vx);
          bounced = true;
        }
        if (toy.mesh.position.y - dvd.halfH <= floorY) {
          toy.mesh.position.y = floorY + dvd.halfH;
          dvd.vy = Math.abs(dvd.vy);
          bounced = true;
        } else if (toy.mesh.position.y + dvd.halfH >= ceilingY) {
          toy.mesh.position.y = ceilingY - dvd.halfH;
          dvd.vy = -Math.abs(dvd.vy);
          bounced = true;
        }
        if (bounced) bumpDvdColor(dvd);
        continue;
      }

      if (!toy.body) continue;
      toy.mesh.position.set(toy.body.position.x, toy.body.position.y, toy.body.position.z);
      toy.mesh.quaternion.set(
        toy.body.quaternion.x,
        toy.body.quaternion.y,
        toy.body.quaternion.z,
        toy.body.quaternion.w,
      );
    }

    renderer.render(scene, camera);
  };

  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) {
      last = performance.now();
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(tick);
    }
  });

  frame = window.requestAnimationFrame(tick);
}
