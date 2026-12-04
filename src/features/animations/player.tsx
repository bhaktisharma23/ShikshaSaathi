/**
 * Plays one animation step by step. The teacher controls the pace with Previous / Next,
 * so the class can discuss each step before moving on.
 */
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { Button, Card, Text } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useLocalize, type Animation } from '@/content';
import { useT } from '@/i18n';

import { SceneMotionContext } from './motion';
import { SCENES } from './scenes';
import { Stage } from './stage';

export function AnimationPlayer({ animation }: { animation: Animation }) {
  const t = useT();
  const L = useLocalize();
  const systemReduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const scene = SCENES[animation.scene];
  const total = animation.steps.length;
  const isLast = step === total - 1;
  const caption = L(animation.steps[step].caption);

  const label = useCallback(
    (key: string) => {
      const text = animation.labels[key];
      return text ? L(text) : key;
    },
    [animation.labels, L],
  );
  const motion = useMemo(() => ({ reduceMotion: systemReduceMotion }), [systemReduceMotion]);
  const SceneComponent = scene.Component;

  return (
    <View style={styles.player}>
      <SceneMotionContext.Provider value={motion}>
        <Stage accessibilityLabel={caption}>
          <SceneComponent step={step} label={label} />
        </Stage>
      </SceneMotionContext.Provider>

      <Card>
        <View style={styles.captionBody}>
          <View style={styles.stepRow}>
            <Text variant="caption" weight="semibold" color={Colors.inkMuted} testID="animation-step">
              {t('animation.step', { n: step + 1, total })}
            </Text>
            <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {animation.steps.map((_, i) => (
                <View key={i} style={[styles.dot, i === step && styles.dotActive, i < step && styles.dotDone]} />
              ))}
            </View>
          </View>
          <Text variant="bodyStrong" accessibilityLiveRegion="polite" testID="animation-caption">
            {caption}
          </Text>
        </View>
      </Card>

      <View style={styles.controls}>
        <Button
          label={t('animation.previous')}
          icon="arrow_back"
          variant="secondary"
          disabled={step === 0}
          onPress={() => setStep((s) => Math.max(0, s - 1))}
          style={styles.control}
          testID="animation-previous"
        />
        <Button
          label={isLast ? t('animation.restart') : t('animation.next')}
          icon={isLast ? 'replay' : 'arrow_forward'}
          onPress={() => setStep((s) => (s >= total - 1 ? 0 : s + 1))}
          style={styles.control}
          testID="animation-next"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  player: {
    gap: Spacing.md,
  },
  captionBody: {
    gap: Spacing.sm,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.line,
  },
  dotDone: {
    backgroundColor: Colors.primarySoft,
  },
  dotActive: {
    width: 20,
    backgroundColor: Colors.primary,
  },
  controls: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  control: {
    flex: 1,
  },
});
