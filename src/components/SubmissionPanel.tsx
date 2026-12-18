import React, { useState } from 'react';
import { ArrowLeft, Check, Copy, ExternalLink, RotateCcw } from 'lucide-react';
import { SubmissionData } from '../types/todo';

interface SubmissionPanelProps {
  submission: SubmissionData;
  onSaveSubmission: (data: SubmissionData) => void;
  onBackToTasks: () => void;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const SubmissionPanel: React.FC<SubmissionPanelProps> = ({
  submission,
  onSaveSubmission,
  onBackToTasks,
}) => {
  const [githubUrl, setGithubUrl] = useState(submission.githubUrl);
  const [linkedinUrl, setLinkedinUrl] = useState(submission.linkedinUrl);
  const [notes, setNotes] = useState(submission.notes);
  const [errors, setErrors] = useState<{ github?: string; linkedin?: string }>({});
  const [copiedField, setCopiedField] = useState<'github' | 'linkedin' | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { github?: string; linkedin?: string } = {};
    const trimmedGithub = githubUrl.trim();
    const trimmedLinkedin = linkedinUrl.trim();

    if (!trimmedGithub) {
      nextErrors.github = 'Enter your GitHub repository URL.';
    } else if (!isValidHttpUrl(trimmedGithub)) {
      nextErrors.github = 'Enter a valid URL starting with https:// or http://.';
    }

    if (!trimmedLinkedin) {
      nextErrors.linkedin = 'Enter your LinkedIn post URL.';
    } else if (!isValidHttpUrl(trimmedLinkedin)) {
      nextErrors.linkedin = 'Enter a valid URL starting with https:// or http://.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setJustSaved(false);
      return;
    }

    const updated: SubmissionData = {
      githubUrl: trimmedGithub,
      linkedinUrl: trimmedLinkedin,
      notes: notes.trim(),
      submittedAt: new Date().toISOString(),
    };

    onSaveSubmission(updated);
    setErrors({});
    setJustSaved(true);
  };

  const handleClear = () => {
    setGithubUrl('');
    setLinkedinUrl('');
    setNotes('');
    setErrors({});
    setJustSaved(false);
    onSaveSubmission({
      githubUrl: '',
      linkedinUrl: '',
      notes: '',
      submittedAt: null,
    });
  };

  const handleCopy = async (field: 'github' | 'linkedin', value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    try {
      await navigator.clipboard.writeText(trimmed);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const formattedSavedTime = submission.submittedAt
    ? new Date(submission.submittedAt).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Project Submission Links
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Save and verify your GitHub repository and LinkedIn post links in Local Storage.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToTasks}
          className="inline-flex h-10 items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Tasks</span>
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5"
      >
        <div>
          <label
            htmlFor="github-repo-url"
            className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-1.5"
          >
            GitHub Repository Link
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="github-repo-url"
              type="url"
              value={githubUrl}
              onChange={(e) => {
                setGithubUrl(e.target.value);
                if (errors.github) setErrors((prev) => ({ ...prev, github: undefined }));
                setJustSaved(false);
              }}
              placeholder="https://github.com/username/interactive-todo-list"
              className="h-10 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCopy('github', githubUrl)}
                disabled={!githubUrl.trim()}
                aria-label="Copy GitHub URL"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                {copiedField === 'github' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              {isValidHttpUrl(githubUrl.trim()) && (
                <a
                  href={githubUrl.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open</span>
                </a>
              )}
            </div>
          </div>
          {errors.github && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.github}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="linkedin-post-url"
            className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-1.5"
          >
            LinkedIn Post Link
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="linkedin-post-url"
              type="url"
              value={linkedinUrl}
              onChange={(e) => {
                setLinkedinUrl(e.target.value);
                if (errors.linkedin) setErrors((prev) => ({ ...prev, linkedin: undefined }));
                setJustSaved(false);
              }}
              placeholder="https://www.linkedin.com/posts/username_..."
              className="h-10 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCopy('linkedin', linkedinUrl)}
                disabled={!linkedinUrl.trim()}
                aria-label="Copy LinkedIn URL"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                {copiedField === 'linkedin' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              {isValidHttpUrl(linkedinUrl.trim()) && (
                <a
                  href={linkedinUrl.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open</span>
                </a>
              )}
            </div>
          </div>
          {errors.linkedin && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.linkedin}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="submission-notes"
            className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-1.5"
          >
            Submission Notes (optional)
          </label>
          <textarea
            id="submission-notes"
            rows={3}
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              setJustSaved(false);
            }}
            placeholder="Summarize key features implemented, browser testing notes, or deployment link..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        <div className="flex flex-col gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {justSaved ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                <Check className="h-4 w-4" />
                <span>Submission links saved to Local Storage</span>
              </span>
            ) : formattedSavedTime ? (
              <span className="font-mono-tabular">Last saved {formattedSavedTime}</span>
            ) : (
              <span>Not submitted yet</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Clear</span>
            </button>
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 whitespace-nowrap shrink-0"
            >
              <Check className="h-4 w-4" />
              <span>Save Submission</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
