import type { ThreeElements } from '@react-three/fiber';
import type { LabelResource } from './sceneKit';

type LabelProps = { resource: LabelResource; height: number } & Omit<ThreeElements['sprite'], 'material' | 'scale'>;

/** World-space text sprite. Decorative only: every label also exists as HTML text. */
export function Label({ resource, height, ...props }: LabelProps) {
  return <sprite material={resource.material} scale={[height * resource.aspect, height, 1]} renderOrder={10} {...props} />;
}
