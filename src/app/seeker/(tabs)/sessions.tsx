import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { View, type ScrollViewInstance } from 'react-native';

import { ApprovalBanner } from '@/components/dash';
import { PersonRow } from '@/components/person-row';
import { useRequestForm } from '@/components/request-form';
import { TaskList } from '@/components/tasks';
import { Button, Empty, ErrorText, Screen, SectionHeader } from '@/components/ui';
import { useResource, type Person, type Task } from '@/lib/platform';

type SectionName = 'request' | 'experts' | 'companies' | 'sessions';

/** How many profiles each list shows here; "See All" opens the searchable directory. */
const PREVIEW = 3;

/** Mock interviews, experts, companies and my sessions on one page. */
export default function ExpertHub() {
  // `section` is where the home shortcuts want to land; `at` makes each tap a new request.
  const { section, at } = useLocalSearchParams<{ section?: SectionName; at?: string }>();
  const experts = useResource<{ people: Person[] }>('/directory?role=interviewer&q=');
  const companies = useResource<{ people: Person[] }>('/directory?role=company&q=');
  const sessions = useResource<{ tasks: Task[] }>('/tasks');
  const { fields, submit, label } = useRequestForm({
    onPosted: (task) => {
      sessions.reload();
      router.push({ pathname: '/hub/task/[id]', params: { id: task.id } });
    },
  });

  const scroll = useRef<ScrollViewInstance>(null);
  const handled = useRef<string | undefined>(undefined);
  const [offsets, setOffsets] = useState<Partial<Record<SectionName, number>>>({});
  const target = section ? offsets[section] : undefined;
  const loading = experts.loading || companies.loading;
  useEffect(() => {
    if (target === undefined || handled.current === at) return;
    scroll.current?.scrollTo({ y: target, animated: true });
    // The lists above push lower sections down as they load, so keep following until they have.
    if (!loading) handled.current = at;
  }, [target, at, loading]);

  const block = (name: SectionName, children: ReactNode) => (
    <View
      style={{ gap: 12 }}
      onLayout={(e) => {
        const { y } = e.nativeEvent.layout;
        setOffsets((o) => (o[name] === y ? o : { ...o, [name]: y }));
      }}>
      {children}
    </View>
  );

  const people = (list: typeof experts, emptyTitle: string) => (
    <>
      <ErrorText>{list.error}</ErrorText>
      {list.data?.people.length ? (
        list.data.people.slice(0, PREVIEW).map((p) => <PersonRow key={p.id} person={p} />)
      ) : list.error ? null : (
        <Empty title={emptyTitle} loading={list.loading} skeleton="row" />
      )}
    </>
  );

  return (
    <Screen scrollRef={scroll} onRefresh={() => Promise.all([experts.reload(), companies.reload(), sessions.reload()])}>
      <ApprovalBanner />
      {block(
        'request',
        <>
          <SectionHeader title="Request an Expert" />
          {fields}
          <Button label={label} onPress={submit} />
        </>,
      )}
      {block(
        'experts',
        <>
          <SectionHeader title="Available Experts" action="See All" onAction={() => router.push('/hub/people')} />
          {people(experts, 'No experts yet')}
        </>,
      )}
      {block(
        'companies',
        <>
          <SectionHeader title="Companies" action="See All" onAction={() => router.push({ pathname: '/hub/people', params: { role: 'company' } })} />
          {people(companies, 'No companies yet')}
        </>,
      )}
      {block(
        'sessions',
        <>
          <SectionHeader title="My Sessions" />
          <TaskList
            tasks={sessions.data?.tasks}
            loading={sessions.loading}
            error={sessions.error}
            emptyHint="Book a mock interview or resume help from a domain expert."
          />
        </>,
      )}
    </Screen>
  );
}
