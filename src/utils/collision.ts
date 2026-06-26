import * as THREE from "three";
import { CollisionBox, GameConfig } from "../types/game";
import { SpatialGrid } from "./SpatialGrid";

/**
 * Creates a collision box for a 3D object
 */
export function createCollisionBox(
  centerX: number,
  centerZ: number,
  width: number,
  depth: number,
  height: number = 5
): THREE.Box3 {
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  return new THREE.Box3(
    new THREE.Vector3(centerX - halfWidth, 0, centerZ - halfDepth),
    new THREE.Vector3(centerX + halfWidth, height, centerZ + halfDepth)
  );
}

/**
 * Checks if a point would collide with any collision boxes
 * Uses a more accurate sphere-box intersection test
 */
export function wouldCollide(
  point: THREE.Vector3,
  colliders: CollisionBox[],
  playerRadius: number
): boolean {
  const testPoint = new THREE.Vector3(point.x, 1, point.z);
  
  for (const collider of colliders) {
    const expanded = collider.box.clone().expandByScalar(playerRadius);
    if (expanded.containsPoint(testPoint)) {
      return true;
    }
  }
  return false;
}

/**
 * Improved collision detection that prevents corner clipping
 * Tests the entire movement vector, not just axis-aligned components
 */
export function canMoveTo(
  currentPosition: THREE.Vector3,
  nextPosition: THREE.Vector3,
  colliders: CollisionBox[],
  playerRadius: number,
  config: GameConfig,
  spatialGrid?: SpatialGrid
): THREE.Vector3 {
  const result = nextPosition.clone();
  
  // Create a sphere for the player at next position
  const playerSphere = new THREE.Sphere(nextPosition.clone().setY(1), playerRadius);
  
  // Use spatial grid if available for optimized collision detection
  const collidersToCheck = spatialGrid
    ? spatialGrid.getNearby(nextPosition.x, nextPosition.z)
    : colliders;
  
  // Check if the sphere intersects with any expanded collision boxes
  for (const collider of collidersToCheck) {
    const expandedBox = collider.box.clone().expandByScalar(playerRadius);
    
    if (sphereIntersectsBox(playerSphere, expandedBox)) {
      // If collision detected, try axis-aligned resolution
      // First try X-axis only
      const testX = new THREE.Vector3(nextPosition.x, 1, currentPosition.z);
      if (!wouldCollide(testX, collidersToCheck, playerRadius)) {
        result.z = currentPosition.z;
        continue;
      }

      // Then try Z-axis only
      const testZ = new THREE.Vector3(currentPosition.x, 1, nextPosition.z);
      if (!wouldCollide(testZ, collidersToCheck, playerRadius)) {
        result.x = currentPosition.x;
        continue;
      }
      
      // If both axes collide, stay at current position
      return currentPosition;
    }
  }
  
  // Clamp to world bounds
  result.x = THREE.MathUtils.clamp(result.x, config.worldBounds.minX, config.worldBounds.maxX);
  result.z = THREE.MathUtils.clamp(result.z, config.worldBounds.minZ, config.worldBounds.maxZ);
  
  return result;
}

/**
 * Checks if a sphere intersects with a box
 */
export function sphereIntersectsBox(sphere: THREE.Sphere, box: THREE.Box3): boolean {
  const center = sphere.center;
  const radius = sphere.radius;
  
  // Find the closest point on the box to the sphere center
  const closestX = THREE.MathUtils.clamp(center.x, box.min.x, box.max.x);
  const closestY = THREE.MathUtils.clamp(center.y, box.min.y, box.max.y);
  const closestZ = THREE.MathUtils.clamp(center.z, box.min.z, box.max.z);
  
  // Calculate distance from sphere center to closest point on box
  const distanceX = center.x - closestX;
  const distanceY = center.y - closestY;
  const distanceZ = center.z - closestZ;
  
  const distanceSquared = distanceX * distanceX + distanceY * distanceY + distanceZ * distanceZ;
  
  return distanceSquared < (radius * radius);
}

/**
 * Creates collision boxes for all houses
 */
export function createHouseColliders(
  housePositions: Array<[number, number, number, number, number]>,
  baseSize: number = 3.25
): CollisionBox[] {
  const colliders: CollisionBox[] = [];
  
  for (let i = 0; i < housePositions.length; i++) {
    const [x, z, , scale, ] = housePositions[i];
    const half = baseSize * scale;
    colliders.push({
      box: new THREE.Box3(
        new THREE.Vector3(x - half, 0, z - half),
        new THREE.Vector3(x + half, 5, z + half)
      ),
      id: `house-${i}`,
    });
  }
  
  return colliders;
}

/**
 * Gets all colliders for the well
 */
export function createWellCollider(): CollisionBox {
  return {
    box: new THREE.Box3(
      new THREE.Vector3(-1.75, 0, -49.75),
      new THREE.Vector3(1.75, 2.7, -46.25)
    ),
    id: "well",
  };
}
