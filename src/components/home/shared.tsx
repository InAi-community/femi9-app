import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { ARTICLES, type TIPS } from '@/data/content';
import { fmtFull } from '@/lib/dates';
import { useOnline } from '@/lib/use-online';
import { lastSeven } from '@/state/selectors';
import { useApp, useToday } from '@/state/store';
import { paint } from '@/styles/tokens';
import { Banner, Fine, Float, glass, Hello, Icon, type ImageName, Pic, Press, Section, T, TextLink, useSheet, WeekDots } from '@/ui';

export function Greeting() {
  const name = useApp((s) => s.profile.name);
  const teen = useApp((s) => s.stage === 'teen');
  const online = useOnline();
  const { open } = useSheet();
  return (
    <>
      <Hello name={name} line={fmtFull(useToday())} right={!teen && (
        <Press onPress={() => open('leaving')} style={[glass, { height: 44, borderRadius: 22, paddingRight: 16, paddingLeft: 12, flexDirection: 'row', alignItems: 'center', gap: 7 }]}><Icon name="shop" /><T w={600}>Shop</T></Press>
      )} />
      {!online && <Banner>You’re offline. Your logs still save on this phone.</Banner>}
    </>
  );
}

/** Food for today: the daily tip. Save and Not useful are inside it. */
export function TipCard({ tip, sub }: { tip: (typeof TIPS)[keyof typeof TIPS]; sub?: string }) {
  return (
    <Press href={`/articles/${tip.article}?tip=${tip.id}`} style={[glass, { borderRadius: 26, minHeight: 112, justifyContent: 'center', paddingVertical: 16, paddingRight: 128, paddingLeft: 20, marginTop: 2 }]}>
      {/* The picture is cut by its own box: cutting the card itself would cut its shadow too. */}
      <View style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 150, borderTopRightRadius: 25, borderBottomRightRadius: 25, overflow: 'hidden' }}><Pic name="food-card" fit="cover" style={{ width: '100%', height: '100%' }} /></View>
      <T c="ink3" style={{ fontSize: 14, lineHeight: 18 }}>Food for today</T>
      <T w={600} style={{ fontSize: 17.5, lineHeight: 23, marginTop: 3, marginBottom: 4 }}>{tip.title}</T>
      <T c="ink3" style={{ fontSize: 14, lineHeight: 18 }}>{sub ?? tip.sub}</T>
    </Press>
  );
}

export function CheckedIn() {
  const days = lastSeven(useApp(), useToday());
  return <Section title={`Checked in ${days.filter(Boolean).length} of the last 7 days`}><View style={{ marginTop: 2 }}><WeekDots days={days} /></View></Section>;
}

/** A row of things that scrolls sideways, out to the edges of the phone. */
export const SideScroll = ({ children, gap = 14 }: { children: ReactNode; gap?: number }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -24, flexGrow: 0 }} contentContainerStyle={{ gap, paddingHorizontal: 24, paddingTop: 4, paddingBottom: 14 }}>{children}</ScrollView>
);

export function StageArticles() {
  return (
    <Section title="For your stage" right={<TextLink href="/articles">See all</TextLink>}>
      <SideScroll>
        {ARTICLES.slice(1, 4).map((a) => (
          <Press key={a.id} href={`/articles/${a.id}`} style={[glass, { width: 220, padding: 20, borderRadius: 28 }]}>
            <T v="rowTitle" w={700} style={{ minHeight: 69 }}>{a.title}</T><Fine>{`${a.minutes} min read`}</Fine>
          </Press>
        ))}
      </SideScroll>
    </Section>
  );
}

/** The baby in its bubble. */
export const BabyBubble = ({ image, alt, size, pic }: { image: ImageName; alt?: string; size: number; pic: number }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#fff', backgroundImage: paint.baby, boxShadow: '0px 0px 0px 9px rgba(255,255,255,0.22), 0px 26px 50px -14px rgba(74,44,140,0.55), inset 0px -14px 34px rgba(150,118,226,0.35)' }}>
    <Float drift={4}><Pic name={image} alt={alt} style={{ width: pic, height: pic }} /></Float>
  </View>
);
/** One big line on Home, with small words under it. */
export const Big = ({ children, line, style }: { children: string; line?: string; style?: import('react-native').TextStyle }) => (
  <View style={{ marginTop: 14 }}>
    <T v="hero" center style={style}>{children}</T>{line && <T v="body" c="ink3" center style={{ marginTop: 12 }}>{line}</T>}
  </View>
);
