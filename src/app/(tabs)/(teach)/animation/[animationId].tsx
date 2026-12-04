import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Card, EmptyState, Icon, Screen, Text } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { loadContent, useLocalize } from '@/content';
import { AnimationPlayer } from '@/features/animations';
import { ContentErrorScreen, subjectStyle } from '@/features/browse';
import { useLanguage, useT } from '@/i18n';

/** Full-screen animated explainer for one chapter (offline, drawn in code). */
export default function AnimationScreen() {
  const { animationId } = useLocalSearchParams<{ animationId: string }>();
  const t = useT();
  const L = useLocalize();
  const { language } = useLanguage();
  const router = useRouter();
  const content = loadContent();

  if (!content.ok) return <ContentErrorScreen error={content.error} topInset={false} />;
  const { store } = content;

  const animation = store.getAnimation(animationId);
  const chapter = animation ? store.getChapter(animation.chapterId) : undefined;
  const subject = chapter ? store.getSubject(chapter.subjectId) : undefined;
  if (!animation || !chapter || !subject) {
    return (
      <Screen topInset={false}>
        <EmptyState
          icon="error"
          title={t('animation.notFound.title')}
          message={t('animation.notFound.message')}
          action={{ label: t('common.goBack'), icon: 'arrow_back', onPress: () => router.back() }}
        />
      </Screen>
    );
  }

  const style = subjectStyle(subject.id);
  const showTranslationNotice = language !== 'en' && !store.animationTranslationsVerified;

  return (
    <>
      <Stack.Screen options={{ title: L(animation.title) }} />
      <Screen topInset={false} testID={`animation-${animation.id}`}>
        <View style={styles.header}>
          <Text variant="caption" weight="semibold" color={style.main}>
            {`${L(subject.title)} · ${t('chapter.number', { n: chapter.number })} · ${L(chapter.title)}`}
          </Text>
          <Text variant="heading">{L(animation.title)}</Text>
        </View>

        <AnimationPlayer animation={animation} />

        {showTranslationNotice && (
          <Card style={styles.notice} testID="animation-translation-notice">
            <View style={styles.noticeRow}>
              <Icon name="translate" color={Colors.accentInk} />
              <Text variant="caption" color={Colors.ink} style={styles.flex}>
                {t('animation.translationNotice')}
              </Text>
            </View>
          </Card>
        )}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: Spacing.xs,
  },
  notice: {
    backgroundColor: Colors.accentSoft,
    borderColor: Colors.accent,
  },
  noticeRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  flex: {
    flex: 1,
  },
});
