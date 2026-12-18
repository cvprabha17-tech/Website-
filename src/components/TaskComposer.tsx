import React, { useEffect, useState } from 'react';
import { Calendar, ChevronDown, ChevronUp, Plus } from 'lucide-react';
import { Priority } from '../types/todo';

interface TaskComposerProps {
  lists: string[];
  defaultList: string;
  defaultDueDate?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onAddTask: (payload: {
    title: string;
    notes: string;
    priority: Priority;
    dueDate: string;
    list: string;
  }) => void;
}

export const TaskComposer: React.FC<TaskComposerProps> = ({
  lists,
  defaultList,
  defaultDueDate = '',
  inputRef,
  onAddTask,
}) => {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState(defaultDueDate);
  const [list, setList] = useState(defaultList);
  const [showOptions, setShowOptions] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setList(defaultList);
  }, [defaultList]);

  useEffect(() => {
    setDueDate(defaultDueDate);
  }, [defaultDueDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Enter a task title before adding.');
      return;
    }

    onAddTask({
      title: trimmedTitle,
      notes: notes.trim(),
      priority,
      dueDate,
      list: lists.includes(list) ? list : lists[0] || 'Personal',
    });

    setTitle('');
    setNotes('');
    setPriority('medium');
    setDueDate(defaultDueDate);
    setError('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <label htmlFor="new-task-title" className="sr-only">
            New task title
          </label>
          <input
            ref={inputRef}
            id="new-task-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            placeholder="Add a task... (Press Enter to save)"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-950"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowOptions((prev) => !prev)}
            aria-expanded={showOptions}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
          >
            <span>Details</span>
            {showOptions ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:bg-blue-600 dark:hover:bg-blue-500 dark:focus-visible:ring-offset-slate-900 whitespace-nowrap shrink-0 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {showOptions && (
        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label
              htmlFor="task-list-select"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              List
            </label>
            <select
              id="task-list-select"
              value={list}
              onChange={(e) => setList(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {lists.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="task-priority-select"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Priority
            </label>
            <select
              id="task-priority-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="task-due-date"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Due Date
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="sm:col-span-3">
            <label
              htmlFor="task-notes-input"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Notes (optional)
            </label>
            <input
              id="task-notes-input"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add context, links, or checklist reminders..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
        </div>
      )}
    </form>
  );
};
