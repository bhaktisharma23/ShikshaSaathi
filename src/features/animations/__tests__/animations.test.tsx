/**
 * Animations: content and scene code must agree, every word must be translated,
 * and the player must step through every scene without crashing.
 */
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { buildContentStore, countMissingTranslations, type Animation } from '@/content';
import { rawAnimations, rawChapters, rawSubjects, rawTopics } from '@/content/registry';
import { AnimationPlayer, SCENES } from '@/features/animations';
import { SceneMotionContext } from '@/features/animations/motion';
import { Stage } from '@/features/animations/stage';
import { LanguageProvider, type Language } from '@/i18n';

const store = buildContentStore(rawSubjects, rawChapters, rawTopics, rawAnimations);

function renderWithLanguage(node: ReactNode, language: Language = 'en') {
  return render(<LanguageProvider initialLanguage={language}>{node}</LanguageProvider>);
}

describe('animation content', () => {
  it('has one animation each for Fractions, Exploring Magnets, and Globe and Maps', () => {
    expect(store.getAnimationsForChapter('math-ch07').map((a) => a.scene)).toEqual(['fractions']);
    expect(store.getAnimationsForChapter('sci-ch04').map((a) => a.scene)).toEqual(['magnets']);
    expect(store.getAnimationsForChapter('sst-ch10').map((a) => a.scene)).toEqual(['globe-map']);
  });

  it.each(store.animations.map((a) => [a.id, a] as const))('%s matches its scene code', (_id, animation) => {
    const scene = SCENES[animation.scene];
    expect(animation.steps).toHaveLength(scene.stepCount);
    for (const key of scene.labelKeys) {
      expect(animation.labels[key]).toBeDefined();
    }
  });

  it.each(store.animations.map((a) => [a.id, a] as const))('%s is fully translated into Kannada and Hindi', (_id, animation) => {
    expect(countMissingTranslations(animation, 'kn')).toBe(0);
    expect(countMissingTranslations(animation, 'hi')).toBe(0);
  });
});

describe('<AnimationPlayer>', () => {
  const magnets = store.getAnimation('sci-ch04-anim1')!;

  it('steps forward and back through the captions', async () => {
    await renderWithLanguage(<AnimationPlayer animation={magnets} />);
    expect(screen.getByTestId('animation-caption')).toHaveTextContent(magnets.steps[0].caption.en);
    expect(screen.getByText('Step 1 of 6')).toBeTruthy();
    expect(screen.getByTestId('animation-previous')).toBeDisabled();

    await fireEvent.press(screen.getByTestId('animation-next'));
    expect(screen.getByTestId('animation-caption')).toHaveTextContent(magnets.steps[1].caption.en);
    expect(screen.getByText('Step 2 of 6')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('animation-previous'));
    expect(screen.getByText('Step 1 of 6')).toBeTruthy();
  });

  it('offers "Start again" on the last step and goes back to the start', async () => {
    await renderWithLanguage(<AnimationPlayer animation={magnets} />);
    for (let i = 0; i < 5; i++) await fireEvent.press(screen.getByTestId('animation-next'));
    expect(screen.getByText('Step 6 of 6')).toBeTruthy();
    expect(screen.getByText('Start again')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('animation-next'));
    expect(screen.getByText('Step 1 of 6')).toBeTruthy();
  });

  it('shows Kannada captions and describes the picture for TalkBack', async () => {
    await renderWithLanguage(<AnimationPlayer animation={magnets} />, 'kn');
    expect(screen.getByTestId('animation-caption')).toHaveTextContent(magnets.steps[0].caption.kn!);
    expect(screen.getByTestId('animation-stage').props.accessibilityLabel).toBe(magnets.steps[0].caption.kn);
    expect(screen.getByText('ಹಂತ 1 / 6')).toBeTruthy();
  });
});

describe('scenes', () => {
  const cases = store.animations.flatMap((animation: Animation) =>
    [false, true].map((reduceMotion) => [animation.scene, reduceMotion, animation] as const),
  );

  it.each(cases)('%s renders every step (reduce motion: %s)', async (_scene, reduceMotion, animation) => {
    const Scene = SCENES[animation.scene].Component;
    const label = (key: string) => animation.labels[key]?.en ?? key;
    for (let step = 0; step < animation.steps.length; step++) {
      await render(
        <SceneMotionContext.Provider value={{ reduceMotion }}>
          <Stage accessibilityLabel="scene">
            <Scene step={step} label={label} />
          </Stage>
        </SceneMotionContext.Provider>,
      );
      expect(screen.getByTestId('animation-stage')).toBeTruthy();
    }
  });
});
