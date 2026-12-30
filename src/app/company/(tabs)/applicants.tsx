import { useState } from 'react';

import { ApplicantRow } from '@/components/applicant-row';
import { Chip, Chips, Empty, Screen } from '@/components/ui';
import { useStore, type AppStatus } from '@/lib/store';

export default function Applicants() {
  const { orgId, jobs, applications, loading } = useStore();
  const [filter, setFilter] = useState<AppStatus | null>(null);
  const ids = new Set(jobs.filter((j) => j.companyId === orgId).map((j) => j.id));
  const all = applications.filter((a) => ids.has(a.jobId));
  const shown = all.filter((a) => !filter || a.status === filter);

  return (
    <Screen refreshable>
      <Chips>
        <Chip label={`All (${all.length})`} active={!filter} onPress={() => setFilter(null)} />
        <Chip label="Applied" active={filter === 'pending'} onPress={() => setFilter('pending')} />
        <Chip label="Interview" active={filter === 'interview'} onPress={() => setFilter('interview')} />
        <Chip label="Offer" active={filter === 'approved'} onPress={() => setFilter('approved')} />
        <Chip label="Rejected" active={filter === 'rejected'} onPress={() => setFilter('rejected')} />
      </Chips>
      {shown.length === 0 ? (
        <Empty title="No applicants" loading={loading} skeleton="row" hint="Candidates who apply will appear here." />
      ) : (
        shown.map((a) => <ApplicantRow key={a.id} app={a} />)
      )}
    </Screen>
  );
}
