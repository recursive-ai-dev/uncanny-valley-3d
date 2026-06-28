import * as THREE from "three";
import { seededRandom } from "./objects";

self.onmessage = (e) => {
  const { count, seed = 7 } = e.data;
  const random = seededRandom(seed);
  const dummy = new THREE.Object3D();
  const matrices = new Float32Array(count * 16);

  for (let index = 0; index < count; index++) {
    const x = random() * 160 - 80;
    const z = random() * 130 - 84;
    const nearPath = Math.abs(x) < 3.1 && z < 22 && z > -72;
    const villageSquare = Math.hypot(x, z + 48) < 17.2;
    dummy.position.set(x, 0.025, z);
    dummy.rotation.set(0, random() * Math.PI, (random() - 0.5) * 0.16);
    const height = nearPath || villageSquare ? 0.22 + random() * 0.26 : 0.52 + random() * 1.25;
    dummy.scale.set(0.8 + random() * 1.8, height, 0.8 + random() * 0.6);
    dummy.updateMatrix();

    // Copy dummy matrix to Float32Array
    dummy.matrix.toArray(matrices, index * 16);
  }

  self.postMessage({ matrices }, [matrices.buffer]);
};
