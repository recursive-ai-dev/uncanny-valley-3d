import { useRef, useState, useCallback, useEffect } from "react";
import * as THREE from "three";
import { ErrorBoundary } from "./components/UI/ErrorBoundary";
import { LoadingScreen, HUD, Messages, StartScreen } from "./components/UI";
import { GameTarget, Progress, CollisionBox, DEFAULT_CONFIG } from "./types/game";
import { seededRandom, villagerResponses, makeHouse, makeVillager, makeTree, makeSign, makeWell, makeGround, makePath, makeSquare, makeReeds } from "./utils/objects";
import { canMoveTo } from "./utils/collision";
import { SpatialGrid } from "./utils/SpatialGrid";

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const [started, setStarted] = useState(false);
  const [locked, setLocked] = useState(false);
  const [prompt, setPrompt] = useState<string | null>(null);
  const [progress, setProgress] = useState<Progress>({ villagers: 0, signRead: false, wellSeen: false, doorFound: false });
  const [messages, setMessages] = useState<string[]>([
    "You wake in wet grass. The village is close enough to hear, but it makes no sound.",
  ]);
  const [targets, setTargets] = useState<GameTarget[]>([]);
  const [colliders, setColliders] = useState<CollisionBox[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingStatus, setLoadingStatus] = useState("Initializing...");

  const keysRef = useRef<Set<string>>(new Set());
  const yawRef = useRef<number>(0);
  const pitchRef = useRef<number>(0);
  const playerRef = useRef<THREE.Object3D | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const swayersRef = useRef<THREE.Object3D[]>([]);
  const lastPromptRef = useRef<string | null>(null);
  const lastTimeRef = useRef<number>(0);
  const animationIdRef = useRef<number>(0);
  const [performanceStats, setPerformanceStats] = useState<{
    fps: number;
    frameTime: number;
    collidersChecked: number;
    objectsCulled: number;
    memory: number;
  }>({ fps: 0, frameTime: 0, collidersChecked: 0, objectsCulled: 0, memory: 0 });
  
  const encounteredVillagersRef = useRef<Set<string>>(new Set());
  const signReadRef = useRef<boolean>(false);
  const wellSeenRef = useRef<boolean>(false);
  const activeTargetRef = useRef<GameTarget | null>(null);
  const targetsRef = useRef<GameTarget[]>([]);
  const collidersRef = useRef<CollisionBox[]>([]);
  const spatialGridRef = useRef<SpatialGrid | null>(null);
  const startedRef = useRef<boolean>(false);
  const lockedRef = useRef<boolean>(false);
  const doorGroupRef = useRef<THREE.Group | null>(null);
  const doorTargetRef = useRef<GameTarget | null>(null);
  const doorOpenedRef = useRef<boolean>(false);

  useEffect(() => { targetsRef.current = targets; }, [targets]);
  useEffect(() => { collidersRef.current = colliders; }, [colliders]);
  useEffect(() => { startedRef.current = started; }, [started]);
  useEffect(() => { lockedRef.current = locked; }, [locked]);

  // Add message to the log
  const addMessage = useCallback((text: string) => {
    setMessages((current) => [text, ...current].slice(0, 4));
  }, []);

  // Update progress
  const updateProgress = useCallback((newProgress: Partial<Progress>) => {
    setProgress((current) => ({ ...current, ...newProgress }));
  }, []);

  // Handle pointer lock changes
  const onPointerLockChange = useCallback(() => {
    setLocked(document.pointerLockElement === rendererRef.current?.domElement);
  }, []);

  // Handle mouse movement
  const onMouseMove = useCallback((event: MouseEvent) => {
    if (document.pointerLockElement !== rendererRef.current?.domElement) {
      return;
    }
    yawRef.current -= event.movementX * 0.0022;
    pitchRef.current -= event.movementY * 0.0022;
    pitchRef.current = Math.max(-1.25, Math.min(1.15, pitchRef.current));
    
    if (playerRef.current) {
      playerRef.current.rotation.y = yawRef.current;
    }
    if (cameraRef.current) {
      cameraRef.current.rotation.x = pitchRef.current;
    }
  }, []);

  // Find active target
  const findActiveTarget = useCallback((): GameTarget | null => {
    if (!playerRef.current) return null;

    let best: GameTarget | null = null;
    let bestDistance = Infinity;

    for (const target of targetsRef.current) {
      const position = new THREE.Vector3();
      target.object.getWorldPosition(position);
      const distance = Math.hypot(
        position.x - playerRef.current!.position.x,
        position.z - playerRef.current!.position.z
      );
      if (distance < target.radius && distance < bestDistance) {
        best = target;
        bestDistance = distance;
      }
    }
    return best;
  }, []);

  // Handle interaction
  const interact = useCallback(() => {
    const activeTarget = findActiveTarget();
    activeTargetRef.current = activeTarget;

    if (!activeTarget) {
      addMessage("You call out. The grass moves, but the village does not answer.");
      return;
    }

    setTargets((current) =>
      current.map((t) => (t.id === activeTarget.id ? { ...t, used: true } : t))
    );

    if (activeTarget.kind === "villager") {
      encounteredVillagersRef.current.add(activeTarget.id);
      addMessage(activeTarget.responses[0]);

      if (
        encounteredVillagersRef.current.size >= 4 &&
        signReadRef.current &&
        !doorOpenedRef.current
      ) {
        doorOpenedRef.current = true;
        addMessage("Four villagers have refused you. Somewhere inside the village, a door unlatches by itself.");
        if (doorGroupRef.current) {
          doorGroupRef.current.visible = true;
          if (doorTargetRef.current) {
            setTargets((current) => [...current, doorTargetRef.current!]);
          }
        }
      }

      updateProgress({ villagers: encounteredVillagersRef.current.size });
      return;
    }

    if (activeTarget.kind === "sign") {
      signReadRef.current = true;
      addMessage(activeTarget.responses[0]);
      updateProgress({ signRead: true });
      return;
    }

    if (activeTarget.kind === "well") {
      wellSeenRef.current = true;
      addMessage(activeTarget.responses[0]);
      updateProgress({ wellSeen: true });
      return;
    }

    if (activeTarget.kind === "door") {
      addMessage(activeTarget.responses[0]);
      updateProgress({ doorFound: true });
      setTimeout(() => {
        addMessage("The room behind the door is empty. It has always been empty. The village knows.");
      }, 4000);
      return;
    }
  }, [findActiveTarget, addMessage, updateProgress, setTargets]);

  // Handle key down
  const onKeyDown = useCallback((event: KeyboardEvent) => {
    keysRef.current.add(event.code);
    if (event.code === "KeyE" && startedRef.current) {
      interact();
    }
  }, [interact]);

  // Handle key up
  const onKeyUp = useCallback((event: KeyboardEvent) => {
    keysRef.current.delete(event.code);
  }, []);

  // Frustum for culling
  const frustumRef = useRef<THREE.Frustum | null>(null);

  // Handle window resize
  const onResize = useCallback(() => {
    const mount = mountRef.current;
    if (!mount || !cameraRef.current || !rendererRef.current) return;

    const width = mount.clientWidth;
    const height = mount.clientHeight;
    cameraRef.current.aspect = width / height;
    cameraRef.current.updateProjectionMatrix();
    rendererRef.current.setSize(width, height);
    
    // Update frustum when camera changes
    if (frustumRef.current) {
      const cameraViewProjection = cameraRef.current.projectionMatrix.clone().multiply(
        cameraRef.current.matrixWorldInverse
      );
      frustumRef.current.setFromProjectionMatrix(cameraViewProjection);
    }
  }, []);

  // Update prompt
  const updatePrompt = useCallback(() => {
    const activeTarget = findActiveTarget();
    activeTargetRef.current = activeTarget;

    const nextPrompt = activeTarget
      ? activeTarget.kind === "villager"
        ? `Press E to ask ${activeTarget.label}`
        : activeTarget.kind === "sign"
          ? "Press E to read the village sign"
          : activeTarget.kind === "well"
            ? "Press E to look into the well"
            : "Press E to open the door"
      : null;

    if (nextPrompt !== lastPromptRef.current) {
      lastPromptRef.current = nextPrompt;
      setPrompt(nextPrompt);
    }
  }, [findActiveTarget]);

  // Restart the experience
  const restart = useCallback(() => {
    setProgress({ villagers: 0, signRead: false, wellSeen: false, doorFound: false });
    setMessages(["You wake in wet grass. The village is close enough to hear, but it makes no sound."]);
    setTargets((current) =>
      current.map((t) => ({ ...t, used: false }))
    );
    setStarted(false);
    setLocked(false);
    setPrompt(null);
    encounteredVillagersRef.current.clear();
    signReadRef.current = false;
    wellSeenRef.current = false;
    doorOpenedRef.current = false;
    activeTargetRef.current = null;

    if (playerRef.current) {
      playerRef.current.position.set(0, DEFAULT_CONFIG.player.height, 18);
      yawRef.current = 0;
      pitchRef.current = 0;
    }
    if (doorGroupRef.current) {
      doorGroupRef.current.visible = false;
    }
    if (doorTargetRef.current) {
      doorTargetRef.current.used = false;
    }
    if (document.pointerLockElement === rendererRef.current?.domElement) {
      document.exitPointerLock();
    }
  }, [setProgress, setMessages, setTargets, setStarted, setLocked, setPrompt]);

  // Request pointer lock
  const requestPointerLock = useCallback(() => {
    setStarted(true);
    rendererRef.current?.domElement.requestPointerLock();
  }, []);

  // Main initialization and animation loop
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) {
      return;
    }

    const random = seededRandom(21);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(DEFAULT_CONFIG.fog.color);
    scene.fog = new THREE.FogExp2(DEFAULT_CONFIG.fog.color, DEFAULT_CONFIG.fog.density);

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      72,
      mount.clientWidth / mount.clientHeight,
      0.1,
      260
    );
    cameraRef.current = camera;

    // Player setup
    const player = new THREE.Object3D();
    player.position.set(0, DEFAULT_CONFIG.player.height, 18);
    player.add(camera);
    scene.add(player);
    playerRef.current = player;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;
    mount.appendChild(renderer.domElement);

    // Lighting
    const hemi = new THREE.HemisphereLight(0xcdd9c8, 0x1b241a, 2.2);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xf2d6ac, 2.9);
    sun.position.set(-32, 42, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -70;
    sun.shadow.camera.right = 70;
    sun.shadow.camera.top = 70;
    sun.shadow.camera.bottom = -70;
    scene.add(sun);

    // Audio setup
    const listener = new THREE.AudioListener();
    camera.add(listener);

    let audioContext: AudioContext | null = null;
    try {
      audioContext = listener.context;
      const noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 2, audioContext.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 3.5;
      }
      const wind = new THREE.Audio(listener);
      wind.setBuffer(noiseBuffer);
      wind.setLoop(true);
      wind.setVolume(0.12);
      wind.play();

      const drone = audioContext.createOscillator();
      drone.type = "sine";
      drone.frequency.value = 55;
      const droneGain = audioContext.createGain();
      droneGain.gain.value = 0.04;
      drone.connect(droneGain);
      droneGain.connect(audioContext.destination);
      drone.start();
    } catch (e) {
      console.warn("Audio initialization failed:", e);
    }

    // Create world with chunked loading to prevent lag
    const newTargets: GameTarget[] = [];
    const newColliders: CollisionBox[] = [];
    const newSwayers: THREE.Object3D[] = [];
    
    // Shared materials to reduce memory usage
    const sharedMaterials = {
      grass: new THREE.MeshStandardMaterial({
        color: 0x4e6b31,
        roughness: 1,
        side: THREE.DoubleSide,
      }),
      reed: new THREE.MeshStandardMaterial({
        color: 0x6f7d43,
        roughness: 1,
        side: THREE.DoubleSide,
      }),
      path: new THREE.MeshStandardMaterial({ color: 0x5d4d35, roughness: 1 }),
      ground: new THREE.MeshStandardMaterial({ color: 0x303f22, roughness: 1 }),
    } as const;
    
    // Use setTimeout to chunk the loading and allow UI updates
    // Chunk 1: Ground, paths, square (immediate)
    setLoadingProgress(5);
    setLoadingStatus("Creating ground...");
    const ground = makeGround(sharedMaterials.ground);
    scene.add(ground);
    // Use shared materials for path and square
    const path = makePath();
    path.material = sharedMaterials.path;
    scene.add(path);
    
    const square = makeSquare();
    square.material = sharedMaterials.path;
    scene.add(square);

    // Chunk 2: Grass - split into smaller chunks to prevent blocking
    // This is the most expensive operation (2600 instances)
    setTimeout(() => {
      setLoadingProgress(15);
      setLoadingStatus("Creating grass...");
      
      const grassGeometry = new THREE.PlaneGeometry(0.14, 1.05);
      grassGeometry.translate(0, 0.52, 0);
      const grass = new THREE.InstancedMesh(grassGeometry, sharedMaterials.grass, 2600);
      const dummy = new THREE.Object3D();
      
      // Process grass in chunks of 400
      const grassChunkSize = 400;
      for (let i = 0; i < 2600; i += grassChunkSize) {
        const end = Math.min(i + grassChunkSize, 2600);
        for (let index = i; index < end; index++) {
          const x = random() * 160 - 80;
          const z = random() * 130 - 84;
          const nearPath = Math.abs(x) < 3.1 && z < 22 && z > -72;
          const villageSquare = Math.hypot(x, z + 48) < 17.2;
          dummy.position.set(x, 0.025, z);
          dummy.rotation.set(0, random() * Math.PI, (random() - 0.5) * 0.16);
          const height = nearPath || villageSquare ? 0.22 + random() * 0.26 : 0.52 + random() * 1.25;
          dummy.scale.set(0.8 + random() * 1.8, height, 0.8 + random() * 0.6);
          dummy.updateMatrix();
          grass.setMatrixAt(index, dummy.matrix);
        }
        setLoadingProgress(15 + Math.round((end / 2600) * 10));
      }
      grass.instanceMatrix.needsUpdate = true;
      scene.add(grass);
    }, 0);

    // Chunk 3: Houses
    setTimeout(() => {
      setLoadingProgress(25);
      setLoadingStatus("Creating houses...");
      
      const houses = [
        [-12, -30, 0.22, 1.03, 0x756f5f],
        [11, -34, -0.38, 0.94, 0x686455],
        [-15, -44, -0.16, 1.08, 0x7a725e],
        [15, -47, 0.28, 1.16, 0x6d6657],
        [-8, -60, 0.45, 0.88, 0x746756],
        [8, -62, -0.46, 1.02, 0x645f52],
        [0, -70, 0.05, 1.12, 0x6b6555],
      ] as const;

      for (const [x, z, rotation, scale, color] of houses) {
        const house = makeHouse(x, z, rotation, scale, color);
        scene.add(house);
        const half = 3.25 * scale;
        newColliders.push({
          box: new THREE.Box3(
            new THREE.Vector3(x - half, 0, z - half),
            new THREE.Vector3(x + half, 5, z + half)
          ),
        });
      }
      setColliders([...newColliders]);
      
      // Initialize spatial grid after colliders are set
      setTimeout(() => {
        spatialGridRef.current = new SpatialGrid({
          cellSize: 15,
          worldBounds: DEFAULT_CONFIG.worldBounds
        });
        collidersRef.current.forEach(collider => {
          spatialGridRef.current?.add(collider);
        });
        console.log("Spatial grid initialized:", spatialGridRef.current?.getDebugInfo());
      }, 0);
      
      setLoadingProgress(30);
    }, 10);

    // Chunk 4: Trees
    setTimeout(() => {
      setLoadingProgress(35);
      setLoadingStatus("Creating trees...");
      
      for (let index = 0; index < 24; index += 1) {
        const angle = random() * Math.PI * 2;
        const radius = 28 + random() * 46;
        const x = Math.cos(angle) * radius + (random() - 0.5) * 12;
        const z = Math.sin(angle) * radius - 30;
        if (Math.abs(x) < 7 && z < 20 && z > -80) {
          continue;
        }
        scene.add(makeTree(x, z, 0.8 + random() * 1.15, (random() - 0.5) * 0.28));
      }
      setLoadingProgress(40);
    }, 20);

    // Chunk 5: Sign
    setTimeout(() => {
      setLoadingProgress(45);
      setLoadingStatus("Creating sign...");
      
      const sign = makeSign();
      scene.add(sign);
      newTargets.push({
        id: "sign",
        label: "the warped village sign",
        kind: "sign",
        object: sign,
        radius: 3,
        used: false,
        responses: ["The sign says MARROWBY. Beneath it, fresher words are scratched in: DO NOT ANSWER THEM."],
      });
      setLoadingProgress(50);
    }, 30);

    // Chunk 6: Well
    setTimeout(() => {
      setLoadingProgress(55);
      setLoadingStatus("Creating well...");
      
      const well = makeWell();
      scene.add(well);
      newTargets.push({
        id: "well",
        label: "the covered well",
        kind: "well",
        object: well,
        radius: 3.3,
        used: false,
        responses: ["The well reflects a night sky, though the sun is still above the field."],
      });
      newColliders.push({
        box: new THREE.Box3(
          new THREE.Vector3(-1.75, 0, -49.75),
          new THREE.Vector3(1.75, 2.7, -46.25)
        ),
      });
      setLoadingProgress(60);
    }, 40);

    // Chunk 7: Villagers
    setTimeout(() => {
      setLoadingProgress(65);
      setLoadingStatus("Creating villagers...");
      
      const villagerData = [
        ["the woman in gray", -4.2, -34.5, 0x3d4141],
        ["the tall man", 5.6, -40.5, 0x40343a],
        ["the child by the well", -5.7, -49.4, 0x4a4237],
        ["the old villager", 7.4, -54.8, 0x343a30],
        ["the person at the last house", 0, -61.4, 0x3b3844],
        ["the watcher near the road", -9.4, -38.2, 0x453a34],
        ["the villager with clean hands", 11.2, -58.6, 0x303840],
      ] as const;

      for (let index = 0; index < villagerData.length; index += 1) {
        const [label, x, z, color] = villagerData[index];
        const villager = makeVillager(label, x, z, color);
        villager.rotation.y = random() * Math.PI * 2;
        scene.add(villager);
        newTargets.push({
          id: `villager-${index}`,
          label,
          kind: "villager",
          object: villager,
          radius: 2.55,
          used: false,
          responses: [villagerResponses[index % villagerResponses.length]],
        });
      }
      setTargets([...newTargets]);
      setLoadingProgress(75);
    }, 50);

    // Chunk 8: Door (hidden initially)
    setTimeout(() => {
      const doorGroup = new THREE.Group();
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x3a2f24, roughness: 0.9 });
      const doorMat = new THREE.MeshStandardMaterial({ color: 0x211918, roughness: 0.8 });
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.6, 0.18), frameMat);
      frame.position.y = 1.3;
      doorGroup.add(frame);
      const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.4, 0.08), doorMat);
      doorLeaf.position.set(0.6, 1.2, 0.1);
      doorGroup.add(doorLeaf);
      doorGroup.position.set(0, 0, -66);
      doorGroup.visible = false;
      scene.add(doorGroup);
      doorGroupRef.current = doorGroup;
      doorTargetRef.current = {
        id: "door",
        label: "the open doorway",
        kind: "door",
        object: doorGroup,
        radius: 2.2,
        used: false,
        responses: ["The doorway opens onto nothing. The field does not extend this far inward."],
      };
    }, 60);

    // Chunk 9: Reeds
    setTimeout(() => {
      setLoadingProgress(80);
      setLoadingStatus("Creating reeds...");
      
      const reeds = makeReeds(random, 150, sharedMaterials.reed);
      reeds.forEach((reed) => scene.add(reed));
      newSwayers.push(...reeds);
      swayersRef.current = newSwayers;
      
      setLoadingProgress(100);
      setLoadingStatus("Ready to play!");
      
      // Finish loading
      setTimeout(() => {
        setLoading(false);
      }, 200);
    }, 70);

    // Add event listeners
    document.addEventListener("pointerlockchange", onPointerLockChange);
    document.addEventListener("mousemove", onMouseMove);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("resize", onResize);

    // Initialize frustum
    const cameraViewProjection = camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse);
    const frustum = new THREE.Frustum();
    frustum.setFromProjectionMatrix(cameraViewProjection);
    frustumRef.current = frustum;

    // Animation loop
    let frameCount = 0;
    const animate = (time: number) => {
      const delta = Math.min((time - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = time;
      
      // Update frustum every frame
      if (cameraRef.current) {
        const cameraViewProjection = cameraRef.current.projectionMatrix.clone().multiply(
          cameraRef.current.matrixWorldInverse
        );
        frustumRef.current?.setFromProjectionMatrix(cameraViewProjection);
      }

      // Performance monitoring
      const frameStart = performance.now();
      let collidersChecked = 0;
      let objectsCulled = 0;

      // Handle movement with improved collision detection
      if (playerRef.current && cameraRef.current && document.pointerLockElement === rendererRef.current?.domElement) {
        const movingForward = keysRef.current.has("KeyW") || keysRef.current.has("ArrowUp");
        const movingBackward = keysRef.current.has("KeyS") || keysRef.current.has("ArrowDown");
        const movingLeft = keysRef.current.has("KeyA") || keysRef.current.has("ArrowLeft");
        const movingRight = keysRef.current.has("KeyD") || keysRef.current.has("ArrowRight");

        const direction = new THREE.Vector3();
        const forward = new THREE.Vector3(Math.sin(yawRef.current), 0, -Math.cos(yawRef.current));
        const right = new THREE.Vector3(Math.cos(yawRef.current), 0, Math.sin(yawRef.current));

        if (movingForward) direction.add(forward);
        if (movingBackward) direction.sub(forward);
        if (movingRight) direction.add(right);
        if (movingLeft) direction.sub(right);

        if (direction.lengthSq() > 0) {
          direction.normalize();
          const speed = keysRef.current.has("ShiftLeft") || keysRef.current.has("ShiftRight")
            ? DEFAULT_CONFIG.player.runSpeed
            : DEFAULT_CONFIG.player.normalSpeed;
          
          const movement = direction.clone().multiplyScalar(speed * delta);
          const nextPosition = playerRef.current.position.clone().add(movement);
          
          // Use improved collision detection that prevents corner clipping
          // const startColliders = collidersRef.current.length;
          const resolvedPosition = canMoveTo(
            playerRef.current.position,
            nextPosition,
            collidersRef.current,
            DEFAULT_CONFIG.player.radius,
            DEFAULT_CONFIG,
            spatialGridRef.current || undefined
          );
          
          // Track how many colliders were actually checked
          if (spatialGridRef.current) {
            const nearbyColliders = spatialGridRef.current.getNearby(
              nextPosition.x, nextPosition.z
            );
            collidersChecked = nearbyColliders.length;
          } else {
            collidersChecked = collidersRef.current.length;
          }
          
          playerRef.current.position.copy(resolvedPosition);
        }
      }

      // Camera bob effect
      if (playerRef.current) {
        playerRef.current.position.y = DEFAULT_CONFIG.player.height + Math.sin(time * 0.002) * 0.012;
      }

      // Animate swaying objects with frustum culling
      for (let index = 0; index < swayersRef.current.length; index += 1) {
        const swayer = swayersRef.current[index];

        // Skip animation if object is outside frustum
        if (frustumRef.current && !frustumRef.current.intersectsObject(swayer)) {
          swayer.visible = false;
          objectsCulled++;
          continue;
        }
        
        swayer.visible = true;
        swayer.rotation.z = Math.sin(time * 0.0015 + index * 0.37) * 0.075;
      }

      // Animate villagers with frustum culling and distance-based activation
      for (const target of targetsRef.current) {
        if (target.kind !== "villager") continue;

        // Skip animation if object is outside frustum
        if (frustumRef.current && !frustumRef.current.intersectsObject(target.object)) {
          target.object.visible = false;
          objectsCulled++;
          continue;
        }
        
        // Skip complex animations for distant villagers
        if (playerRef.current) {
          const distance = playerRef.current.position.distanceTo(target.object.position);
          if (distance > 30) {
            // Simple animation for distant villagers
            target.object.position.y = (Number(target.object.userData.baseY) || 0) + 
              Math.sin(time * 0.001) * 0.015;
            target.object.visible = true;
            continue;
          }
        }
        
        target.object.visible = true;
        const baseY = Number(target.object.userData.baseY) || 0;
        target.object.position.y = baseY + Math.sin(time * 0.0018 + target.object.position.x) * 0.025;
        if (playerRef.current) {
          target.object.lookAt(
            playerRef.current.position.x,
            target.object.position.y + 1.25,
            playerRef.current.position.z
          );
        }
      }

      // Animate well water
      for (const target of targetsRef.current) {
        if (target.kind !== "well") continue;
        const material = target.object.userData.waterMaterial as THREE.ShaderMaterial | undefined;
        if (material) {
          material.uniforms.uTime.value = time * 0.001;
        }
      }

      updatePrompt();

      // Update performance stats every 10 frames
      frameCount++;
      if (frameCount % 10 === 0) {
        const frameEnd = performance.now();
        const frameTime = frameEnd - frameStart;
        const fps = Math.round(1000 / frameTime);
        const memory = (performance as any).memory?.usedJSHeapSize / 1048576 || 0;
        
        setPerformanceStats({
          fps,
          frameTime: Math.round(frameTime * 10) / 10,
          collidersChecked,
          objectsCulled,
          memory: Math.round(memory * 10) / 10
        });
      }

      // Render
      renderer.render(scene, camera);
      animationIdRef.current = window.requestAnimationFrame(animate);
    };

    animationIdRef.current = window.requestAnimationFrame(animate);

    // Cleanup
    return () => {
      window.cancelAnimationFrame(animationIdRef.current);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      document.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", onResize);

      if (document.pointerLockElement === renderer.domElement) {
        document.exitPointerLock();
      }

      mount.removeChild(renderer.domElement);
      rendererRef.current = null;

      // Dispose Three.js objects
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) {
          mesh.geometry.dispose();
        }
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) {
          material.forEach((item) => item.dispose());
        } else if (material) {
          material.dispose();
        }
      });
      
      // Clean up spatial grid
      spatialGridRef.current?.clear();
      spatialGridRef.current = null;
      
      renderer.dispose();

      // Stop any playing audio
      try {
        const audioListener = camera.children.find(
          (child) => child instanceof THREE.AudioListener
        ) as THREE.AudioListener | undefined;
        audioListener?.context.close();
      } catch {
        // ignore audio cleanup errors
      }

      playerRef.current = null;
      cameraRef.current = null;
    };
  }, [
    onPointerLockChange,
    onMouseMove,
    onKeyDown,
    onKeyUp,
    onResize,
  ]);

  // Handle click to start
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const handleClick = () => {
      if (started && rendererRef.current && document.pointerLockElement !== rendererRef.current.domElement) {
        requestPointerLock();
      }
    };

    mount.addEventListener("click", handleClick);
    return () => mount.removeEventListener("click", handleClick);
  }, [started, requestPointerLock]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#141913] text-stone-100">
      <ErrorBoundary>
        {/* Loading Screen */}
        {loading && (
          <LoadingScreen progress={loadingProgress / 100} status={loadingStatus} />
        )}

        {/* Canvas mount point */}
        <div
          ref={mountRef}
          className="absolute inset-0"
          onClick={() => started && !loading && requestPointerLock()}
        />

        {/* UI Components - Only show when not loading */}
        {!loading && (
          <>
            <HUD
              progress={progress}
              prompt={prompt}
              started={started}
              locked={locked}
              onRestart={restart}
              performanceStats={performanceStats}
              showPerformance={true}
            />
            
            <Messages messages={messages} />

            {/* Start Screen */}
            {!started && (
              <StartScreen onStart={() => {
                setStarted(true);
                requestPointerLock();
              }} />
            )}

            {/* Return button when pointer lock is lost */}
            {!locked && started && (
              <button
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border border-stone-100/35 bg-black/55 px-6 py-3 text-sm uppercase tracking-[0.22em] text-stone-100 backdrop-blur-md transition hover:bg-stone-100 hover:text-stone-950"
                onClick={requestPointerLock}
                type="button"
              >
                Click to return
              </button>
            )}
          </>
        )}
      </ErrorBoundary>
    </main>
  );
}
