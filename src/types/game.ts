import * as THREE from "three";

// Target types for interactive objects
export type TargetKind = "villager" | "sign" | "well" | "door";

// Game target definition
export interface GameTarget {
  id: string;
  label: string;
  kind: TargetKind;
  object: THREE.Group;
  radius: number;
  used: boolean;
  responses: string[];
}

// Player progress tracking
export interface Progress {
  villagers: number;
  signRead: boolean;
  wellSeen: boolean;
  doorFound: boolean;
}

// Collision box with metadata
export interface CollisionBox {
  box: THREE.Box3;
  id?: string;
}

// Player state
export interface PlayerState {
  position: THREE.Vector3;
  rotation: number;
  pitch: number;
}

// Game configuration
export interface GameConfig {
  worldBounds: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  };
  player: {
    radius: number;
    height: number;
    normalSpeed: number;
    runSpeed: number;
  };
  fog: {
    color: number;
    density: number;
  };
}

// Default game configuration
export const DEFAULT_CONFIG: GameConfig = {
  worldBounds: {
    minX: -82,
    maxX: 82,
    minZ: -84,
    maxZ: 42,
  },
  player: {
    radius: 0.55,
    height: 1.65,
    normalSpeed: 3.8,
    runSpeed: 6.2,
  },
  fog: {
    color: 0x9fae9f,
    density: 0.018,
  },
};

// Message system types
export interface GameMessage {
  id: string;
  text: string;
  timestamp: number;
}

// Input state
export interface InputState {
  keys: Set<string>;
  mouseMovement: { x: number; y: number };
}
