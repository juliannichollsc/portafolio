import * as THREE from 'three';
import { createLabel, glowLineMaterial, lineGeometry, type LabelOptions } from './sceneKit';

type Disposable = { dispose: () => void };

export interface ZoneFrame {
  /** World-timeline time. */
  time: number;
  /** Shared shader clock (frozen in reduced-motion mode). */
  clock: number;
  reduced: boolean;
}

export interface Zone {
  root: THREE.Group;
  resources: Disposable[];
  update: (frame: ZoneFrame) => void;
}

/**
 * Imperative construction for the denser zones: builds Object3Ds once and
 * records every geometry/material/texture so the owning component can dispose
 * them on unmount. Per-frame work is a plain `update` function.
 */
export class ZoneBuilder {
  readonly root = new THREE.Group();
  readonly resources: Disposable[] = [];

  own<T extends Disposable>(resource: T): T {
    this.resources.push(resource);
    return resource;
  }

  group(parent: THREE.Object3D = this.root, position?: THREE.Vector3Tuple): THREE.Group {
    const g = new THREE.Group();
    if (position) g.position.set(...position);
    parent.add(g);
    return g;
  }

  mesh<M extends THREE.Material>(geometry: THREE.BufferGeometry, material: M, parent: THREE.Object3D = this.root, position?: THREE.Vector3Tuple) {
    this.own(geometry);
    this.own(material);
    const m = new THREE.Mesh(geometry, material);
    if (position) m.position.set(...position);
    parent.add(m);
    return m;
  }

  line(points: THREE.Vector3[], material: THREE.LineBasicMaterial, parent: THREE.Object3D = this.root) {
    const geometry = this.own(lineGeometry(points));
    this.own(material);
    const l = new THREE.Line(geometry, material);
    parent.add(l);
    return l;
  }

  edges(source: THREE.BufferGeometry, color: string, opacity: number, parent: THREE.Object3D = this.root, position?: THREE.Vector3Tuple) {
    const geometry = this.own(new THREE.EdgesGeometry(source));
    source.dispose();
    const material = this.own(glowLineMaterial(color, opacity));
    const l = new THREE.LineSegments(geometry, material);
    if (position) l.position.set(...position);
    parent.add(l);
    return l;
  }

  label(text: string, height: number, options: LabelOptions, parent: THREE.Object3D = this.root, position?: THREE.Vector3Tuple) {
    const { material, aspect } = createLabel(text, options);
    this.own(material);
    if (material.map) this.own(material.map);
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(height * aspect, height, 1);
    sprite.renderOrder = 10;
    if (position) sprite.position.set(...position);
    parent.add(sprite);
    return sprite;
  }

  build(update: Zone['update']): Zone {
    return { root: this.root, resources: this.resources, update };
  }
}

/** Sets opacity on a material that may be shared by several objects. */
export const fade = (object: THREE.Mesh | THREE.Line | THREE.Sprite | THREE.Points, opacity: number) => {
  const material = object.material as THREE.Material;
  material.opacity = opacity;
  object.visible = opacity > 0.004;
};
