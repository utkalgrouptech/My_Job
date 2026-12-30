import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AppState } from 'react-native';

import { api, ApiError, setToken } from './api';

/** company = the owner account, hr = a team member the owner has given access to. */
export type Role = 'seeker' | 'company' | 'hr' | 'college' | 'interviewer';
export type JobType = 'Full Time' | 'Part Time' | 'Remote';
/** pending = Applied, approved = Offer */
export type AppStatus = 'pending' | 'viewed' | 'interview' | 'approved' | 'rejected';

export const JOB_TYPES: JobType[] = ['Full Time', 'Part Time', 'Remote'];
export const JOB_CATEGORIES = [
  'IT & Tech',
  'Marketing',
  'Design',
  'Finance',
  'Sales',
  'Healthcare',
  'Education',
  'Engineering',
  'HR',
  'Customer Support',
  'Other',
] as const;
export const EXPERIENCE_LEVELS = ['Fresher', '1-3 years', '3-5 years', '5+ years'] as const;

/** One job in a seeker's work history. Dates are "YYYY-MM" (or "YYYY" for older data). */
export interface Experience {
  title: string;
  company: string;
  location: string;
  start: string;
  /** Empty while `current` is true. */
  end: string;
  current: boolean;
  description: string;
}

/** One degree / course in a seeker's education. Same date format as Experience. */
export interface Education {
  degree: string;
  school: string;
  field: string;
  grade: string;
  start: string;
  /** Empty while `current` is true; may be in the future (expected graduation). */
  end: string;
  current: boolean;
  description: string;
}

/** A personal, academic or work project. Same date format as Experience. */
export interface Project {
  name: string;
  /** e.g. "Lead developer" or "Team of 4 · Frontend". */
  role: string;
  /** Comma-separated technologies / tools, like skills. */
  tech: string;
  /** Link to the live project or repository (http/https), optional. */
  url: string;
  start: string;
  /** Empty while `current` (ongoing) is true. */
  end: string;
  current: boolean;
  description: string;
}

/** An award, honour, competition result, etc. `date` is "YYYY-MM" (or "YYYY"). */
export interface Achievement {
  title: string;
  /** Who gave it / where it happened, e.g. "Smart India Hackathon". */
  issuer: string;
  date: string;
  /** Link to proof or a write-up (http/https), optional. */
  url: string;
  description: string;
}

/** A certificate or licence. Dates are "YYYY-MM" (or "YYYY"). */
export interface Certification {
  name: string;
  issuer: string;
  issued: string;
  /** Empty when `noExpiry` is true. */
  expires: string;
  noExpiry: boolean;
  credentialId: string;
  /** Link to verify the credential (http/https), optional. */
  url: string;
  description: string;
}

export interface User {
  id: string;
  role: Role;
  /** Person name for seekers, company name for companies. */
  name: string;
  email: string;
  phone: string;
  location: string;
  about: string;
  // seeker
  headline: string;
  skills: string;
  /** Comma-separated, like skills. */
  languages: string;
  /** Legacy free-text summary, kept in sync with `experiences`. */
  experience: string;
  experiences: Experience[];
  /** Legacy free-text summary, kept in sync with `educations`. */
  education: string;
  educations: Education[];
  certifications: Certification[];
  projects: Project[];
  achievements: Achievement[];
  // company
  industry: string;
  size: string;
  website: string;
  savedJobs: string[];
  /** Cloudinary URL (or a bundled demo photo key). The company logo for company accounts. */
  avatar: string;
  /** Cloudinary URL of the profile cover / banner photo. */
  cover: string;
  notifications: boolean;
  /** hr only: the owner account this member works for. */
  companyId: string;
  /** hr only: false once the owner has revoked access. */
  active: boolean;
  /** New accounts stay 'pending' until the super admin approves them. */
  approval: 'pending' | 'approved' | 'rejected';
  /** Spent on unlocking contacts and posting tasks. */
  points: number;
  /** seeker only: their college. */
  collegeId: string;
  collegeName: string;
  /** college only: the code students enter. */
  collegeCode: string;
  /** interviewer only. */
  hourlyRate: number;
  services: string[];
}

export interface Job {
  id: string;
  companyId: string;
  title: string;
  location: string;
  type: JobType;
  salary: string;
  description: string;
  requirements: string;
  /** Optional extra label such as Remote / Hybrid. */
  mode: string;
  /** User id of whoever posted it (owner or an HR member). */
  postedBy: string;
  category: string;
  experience: string;
  skills: string;
  status: 'open' | 'closed';
  createdAt: number;
}

export interface Application {
  id: string;
  jobId: string;
  seekerId: string;
  note: string;
  status: AppStatus;
  /** Every status the application has been in, oldest first. */
  history: { status: AppStatus; at: number }[];
  createdAt: number;
  updatedAt: number;
}

export type NotifType = 'application' | 'status' | 'job' | 'team' | 'task' | 'system';
export type NotifLink =
  | { to: 'seeker-application' | 'company-application' | 'seeker-job' | 'task'; id: string }
  | { to: 'team' | 'none' };

export interface AppNotification {
  id: string;
  userId: string;
  type: NotifType;
  title: string;
  body: string;
  link: NotifLink;
  createdAt: number;
  read: boolean;
}

export type Result = { ok: true } | { ok: false; error: string };

const TOKEN_KEY = 'myjob.token';
const ONBOARD_KEY = 'myjob.onboarded';
const REFRESH_MS = 30000;

/** Fills in the fields the server leaves out of partial user summaries (e.g. a job's company). */
const toUser = (p: Partial<User> & { id: string }): User => ({
  role: 'seeker',
  name: '',
  email: '',
  phone: '',
  location: '',
  about: '',
  headline: '',
  skills: '',
  languages: '',
  experience: '',
  experiences: [],
  education: '',
  educations: [],
  certifications: [],
  projects: [],
  achievements: [],
  industry: '',
  size: '',
  website: '',
  savedJobs: [],
  avatar: '',
  cover: '',
  notifications: true,
  active: true,
  approval: 'approved',
  points: 100,
  collegeName: '',
  collegeCode: '',
  hourlyRate: 0,
  services: [],
  ...p,
  // The server sends null for "no company" / "no college".
  companyId: p.companyId ?? '',
  collegeId: p.collegeId ?? '',
});

const fail = (e: unknown): Result => ({
  ok: false,
  error: e instanceof Error ? e.message : 'Something went wrong.',
});

interface Store {
  ready: boolean;
  onboarded: boolean;
  finishOnboarding: () => void;
  user: User | null;
  /** The company (owner) account the signed-in recruiter or HR works for. */
  orgId: string | null;
  /** True for the company owner, false for HR members and seekers. */
  isOwner: boolean;
  /** HR members of the signed-in owner's company. */
  team: User[];
  /** Every user the signed-in account can see (self, companies, applicants, team). */
  users: User[];
  jobs: Job[];
  applications: Application[];
  /** The signed-in user's notifications, newest first. */
  notifications: AppNotification[];
  unreadCount: number;
  /** True while the first download after sign-in / launch is still running (show skeletons). */
  loading: boolean;
  /** Re-downloads jobs, applications and notifications from the server. */
  refresh: () => Promise<void>;
  markRead: (id: string) => void;
  markAllRead: () => void;
  clearNotifications: () => void;
  register: (input: { role: Exclude<Role, 'hr'>; name: string; email: string; password: string; collegeCode?: string }) => Promise<Result>;
  login: (email: string, password: string, role: Exclude<Role, 'hr'>) => Promise<Result>;
  /** Seekers: links to a college by its code; '' leaves it. */
  joinCollege: (code: string) => Promise<Result>;
  logout: () => void;
  updateProfile: (patch: Partial<User>) => void;
  /** Saves (url) or removes ('') the profile photo / company logo ('avatar') or cover photo. */
  setPhoto: (kind: 'avatar' | 'cover', url: string) => Promise<Result>;
  saveJob: (input: Omit<Job, 'id' | 'companyId' | 'postedBy' | 'createdAt' | 'status'> & { id?: string }) => Promise<Result>;
  setJobStatus: (id: string, status: Job['status']) => void;
  deleteJob: (id: string) => void;
  apply: (jobId: string, note: string) => Promise<Result>;
  toggleSave: (jobId: string) => void;
  setApplicationStatus: (id: string, status: AppStatus) => void;
  withdrawApplication: (id: string) => void;
  changePassword: (current: string, next: string) => Promise<Result>;
  deleteAccount: () => void;
  addTeamMember: (input: { name: string; email: string; password: string }) => Promise<Result>;
  setMemberActive: (id: string, active: boolean) => void;
  removeMember: (id: string) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const [team, setTeam] = useState<User[]>([]);
  const [others, setOthers] = useState<Record<string, User>>({});
  const userRef = useRef<User | null>(null);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const clearSession = useCallback(() => {
    setToken(null);
    AsyncStorage.removeItem(TOKEN_KEY).catch(() => {});
    setUser(null);
    setJobs([]);
    setApplications([]);
    setNotifications([]);
    setTeam([]);
    setOthers({});
    setLoading(false);
  }, []);

  /** Downloads everything the signed-in account needs. */
  const load = useCallback(
    async (u: User, initial = false) => {
      if (initial) setLoading(true);
      try {
        const seeker = u.role === 'seeker';
        // Colleges and interviewers have no jobs or applications of their own.
        const hiring = seeker || u.role === 'company' || u.role === 'hr';
        const [j, a, n, t] = await Promise.all([
          hiring ? api<{ jobs: any[] }>(seeker ? '/jobs?limit=100' : '/jobs?mine=1&limit=100') : Promise.resolve({ jobs: [] as any[] }),
          hiring ? api<{ applications: any[] }>('/applications') : Promise.resolve({ applications: [] as any[] }),
          api<{ notifications: any[] }>('/notifications'),
          u.role === 'company' ? api<{ team: any[] }>('/team') : Promise.resolve({ team: [] as any[] }),
        ]);

        const people: Record<string, User> = {};
        const jobMap = new Map<string, Job>();
        const addJob = (raw: any) => {
          const { company, ...job } = raw;
          if (company) people[company.id] = toUser({ ...company, role: 'company' });
          jobMap.set(job.id, job as Job);
        };
        j.jobs.forEach(addJob);

        const apps = a.applications.map((raw) => {
          const { job, seeker: s, ...app } = raw;
          if (job) addJob(job);
          if (s) people[s.id] = toUser(s);
          return app as Application;
        });

        const members = t.team.map((m) => toUser(m));
        setJobs([...jobMap.values()].sort((x, y) => y.createdAt - x.createdAt));
        setApplications(apps);
        setNotifications(n.notifications as AppNotification[]);
        setTeam(members);
        setOthers(people);
      } catch (e) {
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) clearSession();
      } finally {
        setLoading(false);
      }
    },
    [clearSession],
  );

  const refresh = useCallback(async () => {
    const u = userRef.current;
    if (!u) return;
    try {
      const me = await api<{ user: any }>('/auth/me');
      const fresh = toUser(me.user);
      setUser(fresh);
      await load(fresh);
    } catch (e) {
      if (e instanceof ApiError && (e.status === 401 || e.status === 403)) clearSession();
    }
  }, [load, clearSession]);

  // Restore the saved session on launch.
  useEffect(() => {
    (async () => {
      try {
        setOnboarded((await AsyncStorage.getItem(ONBOARD_KEY)) === '1');
      } catch {}
      try {
        const saved = await AsyncStorage.getItem(TOKEN_KEY);
        if (saved) {
          setToken(saved);
          const me = await api<{ user: any }>('/auth/me');
          const u = toUser(me.user);
          setUser(u);
          load(u, true); // keep going: screens show skeletons until the data arrives
        }
      } catch (e) {
        // Only forget the session when the server says it is invalid, not when offline.
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) clearSession();
      }
      setReady(true);
    })();
  }, [load, clearSession]);

  // Keep data fresh while signed in: every 30s and whenever the app returns to the foreground.
  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    const timer = setInterval(refresh, REFRESH_MS);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [userId, refresh]);

  /** Runs a server call in the background; if it fails, resync with the server. */
  const bg = useCallback(
    (p: Promise<unknown>) => {
      p.catch(() => refresh());
    },
    [refresh],
  );

  const startSession = useCallback(
    async (path: string, payload: unknown): Promise<Result> => {
      try {
        const r = await api<{ token: string; user: any }>(path, { method: 'POST', body: payload });
        setToken(r.token);
        await AsyncStorage.setItem(TOKEN_KEY, r.token).catch(() => {});
        const u = toUser(r.user);
        setUser(u);
        load(u, true);
        api<{ user: any }>('/auth/me').then((me) => setUser(toUser(me.user)), () => {});
        return { ok: true };
      } catch (e) {
        return fail(e);
      }
    },
    [load],
  );

  const users = useMemo(() => {
    const all = new Map<string, User>();
    Object.values(others).forEach((u) => all.set(u.id, u));
    team.forEach((u) => all.set(u.id, u));
    if (user) all.set(user.id, user);
    return [...all.values()];
  }, [others, team, user]);

  const orgId = user ? (user.role === 'hr' ? user.companyId : user.role === 'company' ? user.id : null) : null;
  const isOwner = user?.role === 'company';
  const sortedNotifs = useMemo(() => [...notifications].sort((a, b) => b.createdAt - a.createdAt), [notifications]);

  const value = useMemo<Store>(
    () => ({
      ready,
      onboarded,
      finishOnboarding: () => {
        setOnboarded(true);
        AsyncStorage.setItem(ONBOARD_KEY, '1').catch(() => {});
      },
      user,
      orgId,
      isOwner,
      team,
      users,
      jobs,
      applications,
      notifications: sortedNotifs,
      unreadCount: sortedNotifs.filter((n) => !n.read).length,
      loading,
      refresh,

      markRead: (id) => {
        setNotifications((l) => l.map((n) => (n.id === id ? { ...n, read: true } : n)));
        bg(api(`/notifications/${id}`, { method: 'PATCH' }));
      },
      markAllRead: () => {
        setNotifications((l) => l.map((n) => ({ ...n, read: true })));
        bg(api('/notifications', { method: 'PATCH' }));
      },
      clearNotifications: () => {
        setNotifications([]);
        bg(api('/notifications', { method: 'DELETE' }));
      },

      register: ({ role, name, email, password, collegeCode }) =>
        startSession('/auth/register', { role, name: name.trim(), email: email.trim(), password, collegeCode }),
      login: (email, password, role) => startSession('/auth/login', { email: email.trim(), password, role }),
      joinCollege: async (code) => {
        try {
          const r = await api<{ user: any }>('/auth/me', { method: 'PATCH', body: { collegeCode: code.trim() } });
          setUser(toUser(r.user));
          return { ok: true };
        } catch (e) {
          return fail(e);
        }
      },
      logout: clearSession,

      updateProfile: (patch) => {
        setUser((u) => (u ? { ...u, ...patch, id: u.id, role: u.role, email: u.email } : u));
        const { id: _id, role: _role, email: _email, savedJobs: _saved, ...editable } = patch;
        bg(api('/auth/me', { method: 'PATCH', body: editable }));
      },

      setPhoto: async (kind, url) => {
        try {
          // '' removes the image (also from Cloudinary); otherwise save the uploaded image's URL.
          const r = url
            ? await api<{ user: any }>('/auth/me', { method: 'PATCH', body: { [kind]: url } })
            : await api<{ user: any }>(`/uploads?kind=${kind}`, { method: 'DELETE' });
          setUser(toUser(r.user));
          return { ok: true };
        } catch (e) {
          return fail(e);
        }
      },

      saveJob: async ({ id, ...fields }) => {
        try {
          if (id) await api(`/jobs/${id}`, { method: 'PATCH', body: fields });
          else await api('/jobs', { method: 'POST', body: fields });
          await refresh();
          return { ok: true };
        } catch (e) {
          return fail(e);
        }
      },

      setJobStatus: (id, status) => {
        setJobs((l) => l.map((j) => (j.id === id ? { ...j, status } : j)));
        bg(api(`/jobs/${id}`, { method: 'PATCH', body: { status } }));
      },

      deleteJob: (id) => {
        setJobs((l) => l.filter((j) => j.id !== id));
        setApplications((l) => l.filter((a) => a.jobId !== id));
        bg(api(`/jobs/${id}`, { method: 'DELETE' }));
      },

      apply: async (jobId, note) => {
        try {
          const r = await api<{ application: any }>('/applications', { method: 'POST', body: { jobId, note } });
          const { job: _job, seeker: _seeker, ...app } = r.application;
          setApplications((l) => [app as Application, ...l]);
          return { ok: true };
        } catch (e) {
          return fail(e);
        }
      },

      toggleSave: (jobId) => {
        setUser((u) =>
          u
            ? {
                ...u,
                savedJobs: u.savedJobs.includes(jobId)
                  ? u.savedJobs.filter((x) => x !== jobId)
                  : [...u.savedJobs, jobId],
              }
            : u,
        );
        bg(api(`/jobs/${jobId}/save`, { method: 'POST' }));
      },

      setApplicationStatus: (id, status) => {
        setApplications((l) =>
          l.map((a) => {
            if (a.id !== id || a.status === status) return a;
            const at = Date.now();
            return { ...a, status, history: [...a.history, { status, at }], updatedAt: at };
          }),
        );
        // The server ignores no-op status changes, so it is safe to always send.
        bg(api(`/applications/${id}`, { method: 'PATCH', body: { status } }));
      },

      withdrawApplication: (id) => {
        setApplications((l) => l.filter((a) => a.id !== id));
        bg(api(`/applications/${id}`, { method: 'DELETE' }));
      },

      changePassword: async (current, next) => {
        if (next.length < 6) return { ok: false, error: 'New password must be at least 6 characters.' };
        if (next === current) return { ok: false, error: 'New password must be different.' };
        try {
          await api('/auth/change-password', { method: 'POST', body: { current, next } });
          return { ok: true };
        } catch (e) {
          return fail(e);
        }
      },

      addTeamMember: async ({ name, email, password }) => {
        try {
          const r = await api<{ member: any }>('/team', {
            method: 'POST',
            body: { name: name.trim(), email: email.trim(), password },
          });
          setTeam((l) => [toUser(r.member), ...l]);
          return { ok: true };
        } catch (e) {
          return fail(e);
        }
      },

      setMemberActive: (id, active) => {
        setTeam((l) => l.map((m) => (m.id === id ? { ...m, active } : m)));
        bg(api(`/team/${id}`, { method: 'PATCH', body: { active } }));
      },

      removeMember: (id) => {
        setTeam((l) => l.filter((m) => m.id !== id));
        bg(api(`/team/${id}`, { method: 'DELETE' }));
      },

      deleteAccount: () => {
        api('/auth/me', { method: 'DELETE' }).then(clearSession, () => {});
      },
    }),
    [ready, onboarded, user, orgId, isOwner, team, users, jobs, applications, sortedNotifs, loading, refresh, bg, startSession, clearSession],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}

export function timeAgo(ts: number): string {
  const m = Math.floor((Date.now() - ts) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return d < 30 ? `${d}d ago` : new Date(ts).toLocaleDateString();
}

/** Groups timestamps for lists: Today / Yesterday / Earlier. */
export function dayLabel(ts: number): 'Today' | 'Yesterday' | 'Earlier' {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const day = 86400000;
  if (ts >= start.getTime()) return 'Today';
  if (ts >= start.getTime() - day) return 'Yesterday';
  return 'Earlier';
}
