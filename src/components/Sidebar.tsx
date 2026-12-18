import React, { useState } from 'react';
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Folder,
  Inbox,
  Link2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { SidebarView, SubmissionData, Task } from '../types/todo';
import { DEFAULT_LISTS, isDueToday, isUpcoming } from '../utils/storage';

interface SidebarProps {
  activeView: SidebarView;
  onSelectView: (view: SidebarView) => void;
  tasks: Task[];
  lists: string[];
  onAddList: (name: string) => void;
  onDeleteList: (name: string) => void;
  submission: SubmissionData;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  tasks,
  lists,
  onAddList,
  onDeleteList,
  submission,
  isOpenMobile,
  onCloseMobile,
}) => {
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListName, setNewListName] = useState('');

  const activeTasks = tasks.filter((t) => !t.completed);
  const completedCount = tasks.filter((t) => t.completed).length;
  const todayCount = activeTasks.filter((t) => isDueToday(t.dueDate)).length;
  const upcomingCount = activeTasks.filter((t) => isUpcoming(t.dueDate)).length;

  const hasSubmission = Boolean(
    submission.githubUrl.trim() && submission.linkedinUrl.trim()
  );

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed) return;
    onAddList(trimmed);
    setNewListName('');
    setIsAddingList(false);
  };

  const navItemClass = (isActive: boolean) =>
    `group flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 ${
      isActive
        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
    }`;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            onSelectView('all');
            onCloseMobile();
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          Taskflow
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Task views">
        <div className="space-y-1">
          <div className="px-3 pb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            Workspace
          </div>
          <button
            type="button"
            onClick={() => {
              onSelectView('all');
              onCloseMobile();
            }}
            className={navItemClass(activeView === 'all')}
          >
            <span className="flex items-center gap-2.5 truncate">
              <Inbox className="h-4 w-4 shrink-0" />
              <span className="truncate">All Tasks</span>
            </span>
            <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
              {activeTasks.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectView('today');
              onCloseMobile();
            }}
            className={navItemClass(activeView === 'today')}
          >
            <span className="flex items-center gap-2.5 truncate">
              <Calendar className="h-4 w-4 shrink-0" />
              <span className="truncate">Today</span>
            </span>
            <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
              {todayCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectView('upcoming');
              onCloseMobile();
            }}
            className={navItemClass(activeView === 'upcoming')}
          >
            <span className="flex items-center gap-2.5 truncate">
              <CalendarClock className="h-4 w-4 shrink-0" />
              <span className="truncate">Upcoming</span>
            </span>
            <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
              {upcomingCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectView('completed');
              onCloseMobile();
            }}
            className={navItemClass(activeView === 'completed')}
          >
            <span className="flex items-center gap-2.5 truncate">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span className="truncate">Completed</span>
            </span>
            <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
              {completedCount}
            </span>
          </button>
        </div>

        <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between px-3 pb-1.5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Lists
            </span>
            <button
              type="button"
              onClick={() => setIsAddingList((prev) => !prev)}
              aria-label="Add new list"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {isAddingList && (
            <form onSubmit={handleCreateList} className="px-2 pb-2">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  placeholder="List name"
                  maxLength={24}
                  autoFocus
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  className="rounded-md bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
                >
                  Add
                </button>
              </div>
            </form>
          )}

          {lists.map((listName) => {
            const viewKey: SidebarView = `list:${listName}`;
            const count = activeTasks.filter((t) => t.list === listName).length;
            const isDefault = DEFAULT_LISTS.includes(listName);
            const isActive = activeView === viewKey;

            return (
              <div key={listName} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onSelectView(viewKey);
                    onCloseMobile();
                  }}
                  className={navItemClass(isActive)}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Folder className="h-4 w-4 shrink-0" />
                    <span className="truncate">{listName}</span>
                  </span>
                  <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                    {count}
                  </span>
                </button>
                {!isDefault && (
                  <button
                    type="button"
                    onClick={() => onDeleteList(listName)}
                    aria-label={`Delete ${listName} list`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800 dark:hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="px-3 pb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            Dashboard
          </div>
          <button
            type="button"
            onClick={() => {
              onSelectView('submission');
              onCloseMobile();
            }}
            className={navItemClass(activeView === 'submission')}
          >
            <span className="flex items-center gap-2.5 truncate">
              <Link2 className="h-4 w-4 shrink-0" />
              <span className="truncate">Project Submission</span>
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {hasSubmission ? 'Saved' : 'Links'}
            </span>
          </button>
        </div>
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">{sidebarContent}</aside>

      {isOpenMobile && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
