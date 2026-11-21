import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Homework, HomeworkWithSubject, Subject } from '../types';
import { useAuth } from './useAuth';
import {
  createHomework,
  deleteHomework,
  listHomework,
  updateHomework,
  type HomeworkInput,
} from '../services/homeworkService';
import {
  createSubject,
  deleteSubject,
  listSubjects,
  updateSubject,
} from '../services/subjectService';

interface DataContextValue {
  homework: HomeworkWithSubject[];
  subjects: Subject[];
  loading: boolean;
  error: unknown;
  reload(): Promise<void>;
  addHomework(input: HomeworkInput): Promise<void>;
  editHomework(id: string, patch: Partial<HomeworkInput>): Promise<void>;
  toggleHomeworkStatus(homework: Homework): Promise<void>;
  removeHomework(id: string): Promise<void>;
  addSubject(input: { name: string; color: string; icon: string }): Promise<void>;
  editSubject(id: string, patch: Partial<Pick<Subject, 'name' | 'color' | 'icon'>>): Promise<void>;
  removeSubject(id: string): Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user, initializing } = useAuth();
  const [homework, setHomework] = useState<HomeworkWithSubject[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const userId = user?.id ?? null;

  const reload = useCallback(async () => {
    if (!userId) {
      setHomework([]);
      setSubjects([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [hw, subj] = await Promise.all([listHomework(userId), listSubjects(userId)]);
      setHomework(hw);
      setSubjects(subj);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (initializing) return;
    void reload();
  }, [initializing, reload]);

  const addHomework = useCallback(
    async (input: HomeworkInput) => {
      if (!userId) return;
      await createHomework(userId, input);
      await reload();
    },
    [userId, reload]
  );

  const editHomework = useCallback(
    async (id: string, patch: Partial<HomeworkInput>) => {
      if (!userId) return;
      await updateHomework(userId, id, patch);
      await reload();
    },
    [userId, reload]
  );

  const toggleHomeworkStatus = useCallback(
    async (hw: Homework) => {
      if (!userId) return;
      const completing = hw.status !== 'completed';
      await updateHomework(userId, hw.id, {
        status: completing ? 'completed' : 'not_started',
        completed_at: completing ? new Date().toISOString() : null,
      });
      await reload();
    },
    [userId, reload]
  );

  const removeHomework = useCallback(
    async (id: string) => {
      if (!userId) return;
      await deleteHomework(userId, id);
      await reload();
    },
    [userId, reload]
  );

  const addSubject = useCallback(
    async (input: { name: string; color: string; icon: string }) => {
      if (!userId) return;
      await createSubject(userId, input);
      await reload();
    },
    [userId, reload]
  );

  const editSubject = useCallback(
    async (id: string, patch: Partial<Pick<Subject, 'name' | 'color' | 'icon'>>) => {
      if (!userId) return;
      await updateSubject(userId, id, patch);
      await reload();
    },
    [userId, reload]
  );

  const removeSubject = useCallback(
    async (id: string) => {
      if (!userId) return;
      await deleteSubject(userId, id);
      await reload();
    },
    [userId, reload]
  );

  const value = useMemo(
    () => ({
      homework,
      subjects,
      loading,
      error,
      reload,
      addHomework,
      editHomework,
      toggleHomeworkStatus,
      removeHomework,
      addSubject,
      editSubject,
      removeSubject,
    }),
    [
      homework,
      subjects,
      loading,
      error,
      reload,
      addHomework,
      editHomework,
      toggleHomeworkStatus,
      removeHomework,
      addSubject,
      editSubject,
      removeSubject,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
