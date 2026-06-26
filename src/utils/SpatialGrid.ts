import * as THREE from "three";
import { CollisionBox } from "../types/game";

/**
 * Spatial grid for efficient collision detection
 * Divides world into cells for O(1) collision box lookup
 */
export class SpatialGrid {
  private cellSize: number;
  private grid: Map<string, CollisionBox[]>;
  private minX: number;
  private minZ: number;

  constructor(config: {
    cellSize: number;
    worldBounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  }) {
    this.cellSize = config.cellSize;
    this.minX = config.worldBounds.minX;
    this.minZ = config.worldBounds.minZ;
    this.grid = new Map();
  }

  /**
   * Convert world position to grid coordinates
   */
  private positionToGrid(x: number, z: number): { col: number; row: number } {
    const col = Math.floor((x - this.minX) / this.cellSize);
    const row = Math.floor((z - this.minZ) / this.cellSize);
    return { col, row };
  }

  /**
   * Get grid key for cell coordinates
   */
  private getKey(col: number, row: number): string {
    return `${col},${row}`;
  }

  /**
   * Add a collision box to the spatial grid
   */
  add(collider: CollisionBox): void {
    const box = collider.box;
    const center = box.getCenter(new THREE.Vector3());
    const { col, row } = this.positionToGrid(center.x, center.z);
    const key = this.getKey(col, row);
    
    if (!this.grid.has(key)) {
      this.grid.set(key, []);
    }
    this.grid.get(key)?.push(collider);
  }

  /**
   * Get collision boxes in the same cell as position
   */
  getNearby(x: number, z: number): CollisionBox[] {
    const { col, row } = this.positionToGrid(x, z);
    const result: CollisionBox[] = [];
    for (let c = col - 1; c <= col + 1; c++) {
      for (let r = row - 1; r <= row + 1; r++) {
        const adjacentKey = this.getKey(c, r);
        if (this.grid.has(adjacentKey)) {
          result.push(...this.grid.get(adjacentKey)!);
        }
      }
    }
    
    return result;
  }

  /**
   * Clear the spatial grid
   */
  clear(): void {
    this.grid.clear();
  }

  /**
   * Get debug info about grid
   */
  getDebugInfo(): { cells: number; objects: number } {
    let objectCount = 0;
    this.grid.forEach(cells => objectCount += cells.length);
    return {
      cells: this.grid.size,
      objects: objectCount
    };
  }
}