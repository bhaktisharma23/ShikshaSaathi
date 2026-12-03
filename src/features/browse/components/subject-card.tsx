import { StyleSheet, View } from 'react-native';

import { Card, Icon, Text } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useLocalize, type Subject } from '@/content';
import { useT } from '@/i18n';

import { subjectStyle } from '../subject-style';

export type SubjectCardProps = {
  subject: Subject;
  /** Number of textbook chapters (the whole syllabus). */
  chapterCount: number;
  /** Number of written lesson guides — only real, existing ones. */
  guideCount: number;
  onPress: () => void;
};

export function SubjectCard({ subject, chapterCount, guideCount, onPress }: SubjectCardProps) {
  const t = useT();
  const L = useLocalize();
  const style = subjectStyle(subject.id);
  const chapterLabel = t('subject.chapterCount', { count: chapterCount });
  const guideLabel =
    guideCount === 0
      ? t('subject.guideCount.none')
      : guideCount === 1
        ? t('subject.guideCount.one')
        : t('subject.guideCount.other', { count: guideCount });

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${L(subject.title)}. ${chapterLabel}. ${guideLabel}`}
      style={styles.card}
      testID={`subject-card-${subject.id}`}>
      <View style={[styles.iconWrap, { backgroundColor: style.soft }]}>
        <Icon name={style.icon} size={30} color={style.main} />
      </View>
      <Text variant="heading" numberOfLines={2}>
        {L(subject.title)}
      </Text>
      <Text variant="caption" color={style.main} weight="semibold">
        {chapterLabel}
      </Text>
      <Text variant="caption" color={Colors.inkMuted}>
        {guideLabel}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.xs,
    minHeight: 150,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
});
