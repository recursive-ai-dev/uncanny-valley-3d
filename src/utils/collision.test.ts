import { describe, it, expect } from "vitest";
import * as THREE from "three";
import { canMoveTo, sphereIntersectsBox } from "./collision";
import { DEFAULT_CONFIG } from "../types/game";

describe("collision", () => {
  it("allows movement when no colliders present", () => {
    const from = new THREE.Vector3(0, DEFAULT_CONFIG.player.height, 0);
    const to = new THREE.Vector3(5, DEFAULT_CONFIG.player.height, 5);
    const result = canMoveTo(from, to, [], DEFAULT_CONFIG.player.radius, DEFAULT_CONFIG);
    expect(result).toEqual(to);
  });

  it("blocks movement into a collider", () => {
    const box = new THREE.Box3(new THREE.Vector3(-2, 0, -2), new THREE.Vector3(2, 5, 2));
    const colliders = [{ box }];
    const from = new THREE.Vector3(0, DEFAULT_CONFIG.player.height, 0);
    const to = new THREE.Vector3(0, DEFAULT_CONFIG.player.height, 0);
    const result = canMoveTo(from, to, colliders, DEFAULT_CONFIG.player.radius, DEFAULT_CONFIG);
    expect(result).toEqual(from);
  });

  it("slides along wall on X axis", () => {
    const box = new THREE.Box3(new THREE.Vector3(2, 0, -2), new THREE.Vector3(4, 5, 2));
    const colliders = [{ box }];
    const from = new THREE.Vector3(0, DEFAULT_CONFIG.player.height, 0);
    const to = new THREE.Vector3(3, DEFAULT_CONFIG.player.height, 0);
    const result = canMoveTo(from, to, colliders, DEFAULT_CONFIG.player.radius, DEFAULT_CONFIG);
    expect(result.x).toBeCloseTo(from.x);
    expect(result.z).toBeCloseTo(from.z);
  });

  it("sliding along wall on Z axis", () => {
    const box = new THREE.Box3(new THREE.Vector3(-2, 0, 2), new THREE.Vector3(2, 5, 4));
    const colliders = [{ box }];
    const from = new THREE.Vector3(0, DEFAULT_CONFIG.player.height, 0);
    const to = new THREE.Vector3(0, DEFAULT_CONFIG.player.height, 3);
    const result = canMoveTo(from, to, colliders, DEFAULT_CONFIG.player.radius, DEFAULT_CONFIG);
    expect(result.x).toBeCloseTo(from.x);
    expect(result.z).toBeCloseTo(from.z);
  });

  it("clamps to world bounds", () => {
    const from = new THREE.Vector3(0, DEFAULT_CONFIG.player.height, 0);
    const to = new THREE.Vector3(100, DEFAULT_CONFIG.player.height, 100);
    const result = canMoveTo(from, to, [], DEFAULT_CONFIG.player.radius, DEFAULT_CONFIG);
    expect(result.x).toBeCloseTo(DEFAULT_CONFIG.worldBounds.maxX);
    expect(result.z).toBeCloseTo(DEFAULT_CONFIG.worldBounds.maxZ);
  });

  it("detects sphere-box intersection", () => {
    const sphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 1);
    const box = new THREE.Box3(new THREE.Vector3(-0.5, 0, -0.5), new THREE.Vector3(0.5, 2, 0.5));
    expect(sphereIntersectsBox(sphere, box)).toBe(true);
  });

  it("no intersection when separated", () => {
    const sphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 0.5);
    const box = new THREE.Box3(new THREE.Vector3(2, 0, 2), new THREE.Vector3(3, 2, 3));
    expect(sphereIntersectsBox(sphere, box)).toBe(false);
  });
});
