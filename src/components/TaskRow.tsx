import React, { useEffect, useRef, useState } from 'react';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import { Priority, Task } from '../types/todo';
import { formatDueDateLabel, isOverdue } from '../utils/storage';

interface TaskRowProps {
  task: Task;
  lists: string[];
  onToggleComplete: (id: string) => void;
  onUpdateTask: (
    id: string,
    updates: Partial<Pick<Task, 'title' | 'notes' | 'priority' | 'dueDate' | 'list'>>
  ) => void;
  onDeleteTask: (id: string) => void;
}

const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Low priority',
  medium: 'Medium priority',
  high: 'High priority',
};

export const TaskRow: React.FC<TaskRowProps> = ({
  task,
  lists,
  onToggleComplete,
  onUpdateTask,
  onDeleteTask,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editNotes, setEditNotes] = useState(task.notes);
  const [editPriority, setEditPriority] = useState<Priority>(task.priority);
  const [editDueDate, setEditDueDate] = useState(task.dueDate);
  const [editList, setEditList] = useState(task.list);
  const [editError, setEditError] = useState('');

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      titleInputRef.current?.focus();
    }
  }, [isEditing]);

  const startEdit = () => {
    setEditTitle(task.title);
    setEditNotes(task.notes);
    setEditPriority(task.priority);
    setEditDueDate(task.dueDate);
    setEditList(task.list);
    setEditError('');
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setEditError('');
  };

  const saveEdit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = editTitle.trim();
    if (!trimmed) {
      setEditError('Task title cannot be empty.');
      return;
    }

    onUpdateTask(task.id, {
      title: trimmed,
      notes: editNotes.trim(),
      priority: editPriority,
      dueDate: editDueDate,
      list: editList,
    });
    setIsEditing(false);
    setEditError('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      cancelEdit();
    }
  };

  const overdue = isOverdue(task.dueDate, task.completed);
  const dueDateText = formatDueDateLabel(task.dueDate);

  const priorityTextClass =
    task.priority === 'high'
      ? 'text-red-600 dark:text-red-400 font-medium'
      : task.priority === 'medium'
        ? 'text-amber-700 dark:text-amber-400 font-medium'
        : 'text-slate-500 dark:text-slate-400';

  if (isEditing) {
    return (
      <form
        onSubmit={saveEdit}
        onKeyDown={handleKeyDown}
        className="p-4 bg-slate-50/80 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 last:border-b-0 space-y-3"
      >
        <div className="space-y-2">
          <label htmlFor={`edit-title-${task.id}`} className="sr-only">
            Edit task title
          </label>
          <input
            ref={titleInputRef}
            id={`edit-title-${task.id}`}
            type="text"
            value={editTitle}
            onChange={(e) => {
              setEditTitle(e.target.value);
              if (editError) setEditError('');
            }}
            placeholder="Task title"
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />

          <label htmlFor={`edit-notes-${task.id}`} className="sr-only">
            Edit task notes
          </label>
          <input
            id={`edit-notes-${task.id}`}
            type="text"
            value={editNotes}
            onChange={(e) => setEditNotes(e.target.value)}
            placeholder="Notes (optional)"
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
          />
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div>
            <label
              htmlFor={`edit-list-${task.id}`}
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              List
            </label>
            <select
              id={`edit-list-${task.id}`}
              value={editList}
              onChange={(e) => setEditList(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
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
              htmlFor={`edit-priority-${task.id}`}
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Priority
            </label>
            <select
              id={`edit-priority-${task.id}`}
              value={editPriority}
              onChange={(e) => setEditPriority(e.target.value as Priority)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div>
            <label
              htmlFor={`edit-date-${task.id}`}
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Due Date
            </label>
            <input
              id={`edit-date-${task.id}`}
              type="date"
              value={editDueDate}
              onChange={(e) => setEditDueDate(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        {editError && (
          <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
            {editError}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={cancelEdit}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <X className="h-3.5 w-3.5" />
            <span>Cancel</span>
          </button>
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-1 rounded-lg bg-blue-600 px-3.5 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Save</span>
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="group flex items-start gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 last:border-b-0 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors duration-150">
      <button
        type="button"
        onClick={() => onToggleComplete(task.id)}
        aria-label={task.completed ? `Mark "${task.title}" as active` : `Mark "${task.title}" as completed`}
        aria-pressed={task.completed}
        className="mt-0.5 inline-flex h-10 w-10 -m-2 shrink-0 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400"
      >
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors duration-150 ${
            task.completed
              ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
              : 'border-slate-300 bg-white group-hover:border-blue-500 dark:border-slate-600 dark:bg-slate-950 dark:group-hover:border-blue-400'
          }`}
        >
          {task.completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <button
          type="button"
          onDoubleClick={startEdit}
          className="text-left w-full focus:outline-none"
          title="Double-click to edit"
        >
          <p
            className={`text-[15px] leading-snug font-medium break-words ${
              task.completed
                ? 'line-through text-slate-400 dark:text-slate-500'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {task.title}
          </p>
        </button>

        {task.notes && (
          <p
            className={`mt-1 text-xs leading-relaxed break-words ${
              task.completed
                ? 'text-slate-400 dark:text-slate-500'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {task.notes}
          </p>
        )}

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>{task.list}</span>
          <span aria-hidden="true">·</span>
          <span className={task.completed ? 'text-slate-400 dark:text-slate-500' : priorityTextClass}>
            {PRIORITY_LABELS[task.priority]}
          </span>
          {dueDateText && (
            <>
              <span aria-hidden="true">·</span>
              <span
                className={`font-mono-tabular ${
                  overdue
                    ? 'text-red-600 dark:text-red-400 font-medium'
                    : task.completed
                      ? 'text-slate-400 dark:text-slate-500'
                      : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {overdue ? `Overdue (${dueDateText})` : `Due ${dueDateText}`}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={startEdit}
          aria-label={`Edit "${task.title}"`}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onDeleteTask(task.id)}
          aria-label={`Delete "${task.title}"`}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/60 dark:hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 transition-colors"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
