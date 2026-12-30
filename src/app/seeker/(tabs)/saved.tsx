import { JobCard } from '@/components/job-card';
import { Empty, Screen } from '@/components/ui';
import { useStore } from '@/lib/store';

export default function Saved() {
  const { jobs, user, loading } = useStore();
  const list = jobs.filter((j) => user?.savedJobs.includes(j.id));
  return (
    <Screen refreshable>
      {list.length === 0 ? (
        <Empty title="No saved jobs" loading={loading} skeleton="job" hint="Tap the bookmark on a job to save it for later." />
      ) : (
        list.map((j) => <JobCard key={j.id} job={j} flat />)
      )}
    </Screen>
  );
}
