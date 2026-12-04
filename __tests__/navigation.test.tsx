/// <reference types="node" />
/**
 * Loads the real route files from src/app and checks that screens resolve,
 * show real content (or honest empty states), and that a teacher can reach a lesson
 * guide from Home in two taps.
 */
import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import path from 'node:path';

const APP_DIR = path.resolve(__dirname, '../src/app');

// The first render compiles every route file, which can take a while on a cold cache.
jest.setTimeout(60_000);

describe('tabs', () => {
  it('opens the Teach tab at "/" with the three Karnataka State Board subjects', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/' });
    expect(await screen.findByTestId('teach-home')).toBeTruthy();
    expect(screen.getByText('Karnataka State Board · Class 6 · 2026-27')).toBeTruthy();
    for (const id of ['maths', 'science', 'social-science']) {
      expect(screen.getByTestId(`subject-card-${id}`)).toBeTruthy();
    }
    expect(screen.queryByTestId('subject-card-english')).toBeNull();
    expect(screen.getByText('10 chapters')).toBeTruthy();
    expect(screen.getByText('12 chapters')).toBeTruthy();
    expect(screen.getByText('24 chapters')).toBeTruthy();
    // Only real, written lesson guides are counted.
    expect(screen.getByText('1 lesson guide ready')).toBeTruthy();
    expect(screen.getAllByText('Lesson guides coming soon').length).toBe(2);
  });

  it.each([
    ['/classes', 'classes-home', 'No classes added yet'],
    ['/insights', 'insights-home', 'No results recorded yet'],
    ['/more', 'more-home', 'App language'],
  ])('resolves %s', async (url, testID, text) => {
    await renderRouter(APP_DIR, { initialUrl: url });
    expect(await screen.findByTestId(testID)).toBeTruthy();
    expect(screen.getByText(text)).toBeTruthy();
  });

  it('opens the developer UI kit from More', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/more/ui-kit' });
    expect(await screen.findByText('Typography')).toBeTruthy();
  });
});

describe('teach flow', () => {
  it('reaches a lesson guide from Home in two taps', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/' });
    await fireEvent.press(await screen.findByTestId('subject-card-science'));
    await fireEvent.press(await screen.findByTestId('chapter-row-sci-ch04'));
    expect(await screen.findByTestId('topic-sci-magnets')).toBeTruthy();
  });

  it('lists every Social Science chapter grouped by part and section', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/subject/social-science' });
    expect(await screen.findByText('Part 1 · History')).toBeTruthy();
    expect(screen.getByText('Part 1 · Civics')).toBeTruthy();
    expect(screen.getByText('Part 2 · Geography')).toBeTruthy();
    expect(screen.getByTestId('chapter-row-sst-ch01')).toBeTruthy();
    expect(screen.getByTestId('chapter-row-sst-ch24')).toBeTruthy();
  });

  it('opens a chapter without a guide and says so honestly', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/subject/maths' });
    await fireEvent.press(await screen.findByTestId('chapter-row-math-ch07'));
    expect(await screen.findByTestId('chapter-math-ch07')).toBeTruthy();
    expect(screen.getByText('Fractions')).toBeTruthy();
    expect(screen.getByTestId('guide-pending')).toBeTruthy();
  });

  it('shows the topic hub with sample notice, objectives and real counts', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/topic/sci-magnets' });
    expect(await screen.findByTestId('sample-notice')).toBeTruthy();
    expect(screen.getByText('Learning objectives')).toBeTruthy();
    expect(screen.getByText('10 teaching steps · 8 materials')).toBeTruthy();
    expect(screen.getByText('4 assessments · 18 questions')).toBeTruthy();
  });

  it('opens the Fractions animation from the Maths chapter list', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/subject/maths' });
    expect(screen.getByText('Animation')).toBeTruthy();
    await fireEvent.press(await screen.findByTestId('chapter-row-math-ch07'));
    await fireEvent.press(await screen.findByTestId('animation-row-math-ch07-anim1'));
    expect(await screen.findByTestId('animation-math-ch07-anim1')).toBeTruthy();
    expect(screen.getByText('Step 1 of 6')).toBeTruthy();
  });

  it('opens the Magnets animation from the topic hub', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/topic/sci-magnets' });
    expect(await screen.findByText('1 animation')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('open-visuals'));
    expect(await screen.findByTestId('animation-sci-ch04-anim1')).toBeTruthy();
  });

  it('opens the Globe and Maps animation directly', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/animation/sst-ch10-anim1' });
    expect(await screen.findByTestId('animation-sst-ch10-anim1')).toBeTruthy();
    expect(screen.getByText('From the globe to a map')).toBeTruthy();
  });

  it('handles an unknown topic or subject without crashing', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/topic/does-not-exist' });
    expect(await screen.findByText('Topic not found')).toBeTruthy();
    await renderRouter(APP_DIR, { initialUrl: '/subject/astronomy' });
    expect(await screen.findByText('Subject not found')).toBeTruthy();
    await renderRouter(APP_DIR, { initialUrl: '/chapter/sci-ch99' });
    expect(await screen.findByText('Chapter not found')).toBeTruthy();
    await renderRouter(APP_DIR, { initialUrl: '/animation/sci-ch99-anim1' });
    expect(await screen.findByText('Animation not found')).toBeTruthy();
  });
});
