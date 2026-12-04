import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Card, EmptyState, Icon, ListRow, Screen, Section, Text } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { loadContent, useLocalize } from '@/content';
import { ContentErrorScreen, subjectStyle, TopicStatusBadge } from '@/features/browse';
import { useLanguage, useT } from '@/i18n';

/**
 * One textbook chapter: where it is in the book, what it covers, its animations and its lesson guides.
 * Chapters whose guide is not written yet say so honestly instead of showing fake content.
 */
export default function ChapterScreen() {
  const { chapterId } = useLocalSearchParams<{ chapterId: string }>();
  const t = useT();
  const L = useLocalize();
  const { language } = useLanguage();
  const router = useRouter();
  const content = loadContent();

  if (!content.ok) return <ContentErrorScreen error={content.error} topInset={false} />;
  const { store } = content;

  const chapter = store.getChapter(chapterId);
  const subject = chapter ? store.getSubject(chapter.subjectId) : undefined;
  if (!chapter || !subject) {
    return (
      <Screen topInset={false}>
        <EmptyState
          icon="error"
          title={t('chapter.notFound.title')}
          message={t('chapter.notFound.message')}
          action={{ label: t('common.goBack'), icon: 'arrow_back', onPress: () => router.back() }}
        />
      </Screen>
    );
  }

  const style = subjectStyle(subject.id);
  const guides = store.getTopicsForChapter(chapter.id);
  const animations = store.getAnimationsForChapter(chapter.id);
  const showTranslationNotice = language !== 'en' && !store.chapterTranslationsVerified;

  return (
    <>
      <Stack.Screen options={{ title: t('chapter.number', { n: chapter.number }) }} />
      <Screen topInset={false} testID={`chapter-${chapter.id}`}>
        <View style={styles.header}>
          <Text variant="caption" weight="semibold" color={style.main}>
            {`${L(subject.title)} · ${t('chapter.number', { n: chapter.number })}`}
          </Text>
          <Text variant="title">{L(chapter.title)}</Text>
          <View style={styles.bookRow}>
            <Icon name="menu_book" size={18} color={Colors.inkMuted} />
            <Text variant="caption" color={Colors.inkMuted} style={styles.flex}>
              {t('chapter.bookPart', { book: L(subject.textbook.title), part: chapter.part })}
            </Text>
          </View>
        </View>

        <Card>
          <View style={styles.cardBody}>
            <Text variant="bodyStrong">{t('chapter.summary')}</Text>
            <Text>{L(chapter.summary)}</Text>
          </View>
        </Card>

        {showTranslationNotice && (
          <Card style={styles.notice} testID="translation-notice">
            <View style={styles.noticeRow}>
              <Icon name="translate" color={Colors.accentInk} />
              <Text variant="caption" color={Colors.ink} style={styles.flex}>
                {t('chapter.translationNotice')}
              </Text>
            </View>
          </Card>
        )}

        {animations.length > 0 && (
          <Section title={t('chapter.animations')}>
            {animations.map((animation) => (
              <ListRow
                key={animation.id}
                icon="play_circle"
                iconColor={style.main}
                iconBackground={style.soft}
                title={L(animation.title)}
                subtitle={L(animation.summary)}
                onPress={() => router.push({ pathname: '/animation/[animationId]', params: { animationId: animation.id } })}
                testID={`animation-row-${animation.id}`}
              />
            ))}
          </Section>
        )}

        {guides.length === 0 ? (
          <EmptyState icon="edit_note" title={t('chapter.pending.title')} message={t('chapter.pending.message')} testID="guide-pending" />
        ) : (
          <Section title={t('chapter.guides')}>
            {guides.map((meta) => (
              <ListRow
                key={meta.id}
                icon={style.icon}
                iconColor={style.main}
                iconBackground={style.soft}
                title={L(meta.title)}
                subtitle={t('topic.duration', { minutes: meta.suggestedDurationMinutes, periods: meta.periods })}
                trailing={<TopicStatusBadge meta={meta} />}
                onPress={() => router.push({ pathname: '/topic/[topicId]', params: { topicId: meta.id } })}
                testID={`topic-row-${meta.id}`}
              />
            ))}
          </Section>
        )}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: Spacing.sm,
  },
  bookRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  flex: {
    flex: 1,
  },
  cardBody: {
    gap: Spacing.sm,
  },
  notice: {
    backgroundColor: Colors.accentSoft,
    borderColor: Colors.accent,
  },
  noticeRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
});
