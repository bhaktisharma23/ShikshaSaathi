import type { ComponentType } from 'react';

export type SceneProps = {
  /** Current step, starting at 0. */
  step: number;
  /** Translated word for a label key from animations.json (e.g. "equator"). */
  label: (key: string) => string;
};

export type SceneDefinition = {
  Component: ComponentType<SceneProps>;
  /** Must equal the number of captions in animations.json (checked by a test). */
  stepCount: number;
  /** Every label the scene draws; animations.json must translate each one (checked by a test). */
  labelKeys: readonly string[];
};
