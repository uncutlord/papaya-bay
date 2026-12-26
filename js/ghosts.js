// The same person seen several times at once, for turnarounds. Every copy shares one body, one skeleton and one face,
// so four views cost four draws and nothing else. The original stands at the origin, hidden.
import * as THREE from 'three';

export class Ghosts {
  constructor(n) { this.root = new THREE.Group(); this.list = Array.from({ length: n }, () => { const g = new THREE.Group(); this.root.add(g); return { g, m: new Map() }; }); this.inv = new THREE.Matrix4(); }
  /** Match the original's parts, then follow its pose. Call after the original has updated. */
  sync(av) {
    av.group.updateMatrixWorld(true); this.inv.copy(av.group.matrixWorld).invert(); const parts = [...Object.values(av.parts), av.mHead, av.mug.mesh];
    for (const c of this.list) {
      for (const [src, m] of c.m) if (!parts.includes(src)) { c.g.remove(m); c.m.delete(src); }
      for (const src of parts) { let m = c.m.get(src); if (!m) { if (src.isSkinnedMesh) { m = new THREE.SkinnedMesh(src.geometry, src.material); m.bindMode = 'detached'; m.bind(src.skeleton, src.bindMatrix); m.boundingSphere = src.boundingSphere; } else { m = new THREE.Mesh(src.geometry, src.material); m.matrixAutoUpdate = false; } m.castShadow = src.castShadow; m.receiveShadow = src.receiveShadow; m.renderOrder = src.renderOrder; m.frustumCulled = false; c.g.add(m); c.m.set(src, m); } if (!src.isSkinnedMesh) m.matrix.multiplyMatrices(this.inv, src.matrixWorld); }
    }
  }
}
