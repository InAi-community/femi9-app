import { useState } from 'react';
import { View } from 'react-native';
import { Pill } from '@/components/daily/parts';
import { SideScroll } from '@/components/home/shared';
import { ARTICLES } from '@/data/content';
import { useApp } from '@/state/store';
import { Row, Rows, Screen, Title, TopBar } from '@/ui';

const TOPICS = ['All', 'Food', 'Movement', 'Feelings', 'Your body'];

/** C22 */
export default function Articles() {
  const stage = useApp((s) => s.stage);
  const [topic, setTopic] = useState('All');
  const list = ARTICLES.filter((a) => (!a.stages || (stage && a.stages.includes(stage))) && (topic === 'All' || a.topic === topic));
  return (
    <Screen tab="Home">
      <TopBar back="/home" />
      <Title sub="Short reads for where you are now.">For your stage</Title>
      <View style={{ marginTop: -12, marginBottom: -4 }}><SideScroll gap={10}>{TOPICS.map((t) => <Pill key={t} on={t === topic} onPress={() => setTopic(t)}>{t}</Pill>)}</SideScroll></View>
      <Rows>{list.map((a) => <Row key={a.id} title={a.title} sub={`${a.minutes} min read`} href={`/articles/${a.id}`} />)}</Rows>
    </Screen>
  );
}
