import type { SceneKey } from '@/content';

import { fractionsScene } from './fractions';
import { globeMapScene } from './globe-map';
import { magnetsScene } from './magnets';
import type { SceneDefinition } from './types';

/** Every scene the app can draw, keyed by the `scene` field in animations.json. */
export const SCENES: Record<SceneKey, SceneDefinition> = {
  fractions: fractionsScene,
  magnets: magnetsScene,
  'globe-map': globeMapScene,
};

export type { SceneDefinition, SceneProps } from './types';
