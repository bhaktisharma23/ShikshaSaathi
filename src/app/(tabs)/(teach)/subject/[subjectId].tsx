import { Stack, useLocalSearchParams, useRouter } from 'expo-router';

import { Badge, EmptyState, ListRow, Screen, Section, Text } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { loadContent, useLocalize, type Chapter } from '@/content';
import { ContentErrorScreen, groupChapters, subjectStyle, type ChapterGroup } from '@/features/browse';
import { useT } from '@/i18n';

/**
 * One subject's full syllabus: every textbook chapter, grouped like the book
 * (Part 1 / Part 2, and History / Civics / Geography for Social Science).
 * A chapter with exactly one lesson guide opens that guide directly (2 taps from Home);
 * otherwise it opens the chapter screen.
 */
export default function SubjectScreen() {
  const { subjectId } = useLocalSearchParams<{ subjectId: string }>();
  const t = useT();
  const L = useLocalize();
  const router = useRouter();
  const content = loadContent();

  if (!content.ok) return <ContentErrorScreen error={content.error} topInset={false} />;
  const { store } = content;

  const subject = store.getSubject(subjectId);
  if (!subject) {
    return (
      <Screen topInset={false}>
        <EmptyState
          icon="error"
          title={t('subject.notFound.title')}
          message={t('subject.notFound.message')}
          action={{ label: t('common.goBack'), icon: 'arrow_back', onPress: () => router.back() }}
        />
      </Screen>
    );
  }

  const style = subjectStyle(subject.id);
  const chapters = store.getChaptersForSubject(subject.id);

  const groupTitle = (group: ChapterGroup) =>
    group.section
      ? `${t('subject.part', { n: group.part })} · ${t(`subject.section.${group.section}`)}`
      : t('subject.part', { n: group.part });

  const openChapter = (chapter: Chapter) => {
    const guides = store.getTopicsForChapter(chapter.id);
    if (guides.length === 1) {
      router.push({ pathname: '/topic/[topicId]', params: { topicId: guides[0].id } });
    } else {
      router.push({ pathname: '/chapter/[chapterId]', params: { chapterId: chapter.id } });
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: L(subject.title) }} />
      <Screen topInset={false} testID={`subject-${subject.id}`}>
        <Text variant="caption" color={Colors.inkMuted}>
          {t('subject.textbook', { title: L(subject.textbook.title) })}
        </Text>
        {chapters.length === 0 ? (
          <EmptyState icon={style.icon} title={t('subject.empty.title')} message={t('subject.empty.message')} />
        ) : (
          groupChapters(chapters).map((group) => (
            <Section key={group.key} title={groupTitle(group)}>
              {group.chapters.map((chapter) => {
                const hasGuide = store.getTopicsForChapter(chapter.id).length > 0;
                const hasAnimation = store.getAnimationsForChapter(chapter.id).length > 0;
                return (
                  <ListRow
                    key={chapter.id}
                    icon={style.icon}
                    iconColor={hasGuide || hasAnimation ? style.main : Colors.inkMuted}
                    iconBackground={hasGuide || hasAnimation ? style.soft : Colors.paper}
                    title={L(chapter.title)}
                    subtitle={t('chapter.number', { n: chapter.number })}
                    trailing={
                      hasGuide ? (
                        <Badge label={t('chapter.guideReady')} tone="success" icon="check_circle" />
                      ) : hasAnimation ? (
                        <Badge label={t('animation.badge')} tone="info" icon="play_circle" />
                      ) : undefined
                    }
                    onPress={() => openChapter(chapter)}
                    testID={`chapter-row-${chapter.id}`}
                  />
                );
              })}
            </Section>
          ))
        )}
      </Screen>
    </>
  );
}
