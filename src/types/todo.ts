export type Priority = 'low' | 'medium' | 'high';

export type TaskStatusFilter = 'all' | 'active' | 'completed';

export type TaskSortOption = 'newest' | 'oldest' | 'dueDate' | 'priority';

export type SidebarView =
  | 'all'
  | 'today'
  | 'upcoming'
  | 'completed'
  | 'submission'
  | `list:${string}`;

export interface Task {
  id: string;
  title: string;
  notes: string;
  completed: boolean;
  priority: Priority;
  dueDate: string;
  list: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubmissionData {
  githubUrl: string;
  linkedinUrl: string;
  notes: string;
  submittedAt: string | null;
}

export type ThemeMode = 'light' | 'dark';
