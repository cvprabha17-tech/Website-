import { Priority, SubmissionData, Task, ThemeMode } from '../types/todo';

const STORAGE_KEYS = {
  TASKS: 'taskflow_tasks_v1',
  INITIALIZED: 'taskflow_initialized_v1',
  LISTS: 'taskflow_lists_v1',
  SUBMISSION: 'taskflow_submission_v1',
  THEME: 'taskflow_theme_v1',
} as const;

export const DEFAULT_LISTS = ['Work', 'Personal', 'Learning'];

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetIsoDate(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createSampleTasks(): Task[] {
  const today = getTodayIsoDate();
  const tomorrow = getOffsetIsoDate(1);
  const nextWeek = getOffsetIsoDate(4);
  const nowIso = new Date().toISOString();

  return [
    {
      id: 'sample-1',
      title: 'Structure responsive task list layout and keyboard shortcuts',
      notes: 'Ensure quick-add works on Enter and inline edits support Escape to cancel.',
      completed: true,
      priority: 'high',
      dueDate: today,
      list: 'Work',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'sample-2',
      title: 'Verify Local Storage persistence across browser refreshes',
      notes: 'Test adding, editing, completing, and deleting tasks after reloading.',
      completed: false,
      priority: 'high',
      dueDate: today,
      list: 'Work',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'sample-3',
      title: 'Write concise README with setup steps and screenshots',
      notes: 'Document core features and Local Storage schema before pushing to GitHub.',
      completed: false,
      priority: 'medium',
      dueDate: tomorrow,
      list: 'Learning',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'sample-4',
      title: 'Publish project summary post and attach repository link',
      notes: 'Share GitHub repo and LinkedIn post URL in the Project Submission tab.',
      completed: false,
      priority: 'low',
      dueDate: nextWeek,
      list: 'Personal',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
    const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);

    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is Task =>
            Boolean(item) &&
            typeof item.id === 'string' &&
            typeof item.title === 'string'
        );
      }
    }

    if (!initialized) {
      const samples = createSampleTasks();
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(samples));
      return samples;
    }

    return [];
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}

export function loadLists(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LISTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
      }
    }
  } catch {
    // Fallback to default lists
  }
  return DEFAULT_LISTS;
}

export function saveLists(lists: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.LISTS, JSON.stringify(lists));
  } catch {
    // Ignore storage errors
  }
}

export function loadSubmission(): SubmissionData {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SUBMISSION);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          githubUrl: typeof parsed.githubUrl === 'string' ? parsed.githubUrl : '',
          linkedinUrl: typeof parsed.linkedinUrl === 'string' ? parsed.linkedinUrl : '',
          notes: typeof parsed.notes === 'string' ? parsed.notes : '',
          submittedAt: typeof parsed.submittedAt === 'string' ? parsed.submittedAt : null,
        };
      }
    }
  } catch {
    // Ignore parse errors
  }
  return {
    githubUrl: '',
    linkedinUrl: '',
    notes: '',
    submittedAt: null,
  };
}

export function saveSubmission(data: SubmissionData): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SUBMISSION, JSON.stringify(data));
  } catch {
    // Ignore storage errors
  }
}

export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore errors
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch {
    // Ignore errors
  }
}

export function isDueToday(dueDate: string): boolean {
  if (!dueDate) return false;
  return dueDate === getTodayIsoDate();
}

export function isUpcoming(dueDate: string): boolean {
  if (!dueDate) return false;
  return dueDate > getTodayIsoDate();
}

export function isOverdue(dueDate: string, completed: boolean): boolean {
  if (!dueDate || completed) return false;
  return dueDate < getTodayIsoDate();
}

export function formatDueDateLabel(dueDate: string): string {
  if (!dueDate) return '';
  const today = getTodayIsoDate();
  const tomorrow = getOffsetIsoDate(1);
  const yesterday = getOffsetIsoDate(-1);

  if (dueDate === today) return 'Today';
  if (dueDate === tomorrow) return 'Tomorrow';
  if (dueDate === yesterday) return 'Yesterday';

  const [year, month, day] = dueDate.split('-').map(Number);
  if (!year || !month || !day) return dueDate;

  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getPriorityWeight(priority: Priority): number {
  switch (priority) {
    case 'high':
      return 3;
    case 'medium':
      return 2;
    case 'low':
    default:
      return 1;
  }
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
