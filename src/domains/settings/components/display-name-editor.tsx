'use client';

import { useState } from 'react';
import { ActionPill } from '@/components/ui/action-pill';
import { getAuthSessionBoundary } from '@/lib/auth/session';
import { settingsMessages } from '../messages';
import {
  submitDisplayName,
  type DisplayNameError
} from '../submit-display-name.util';

export interface DisplayNameEditorViewProps {
  draft: string;
  error: DisplayNameError | null;
  isEditing: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onDraftChange: (value: string) => void;
  onEdit: () => void;
  onSave: () => void;
}

const INPUT_ID = 'settings-display-name';
const ERROR_ID = 'settings-display-name-error';

export function DisplayNameEditorView(props: DisplayNameEditorViewProps) {
  const copy = settingsMessages.profile.name;

  if (!props.isEditing) {
    return (
      <div className="prefs-name__actions">
        <ActionPill onClick={props.onEdit} size="sm">
          {copy.edit}
        </ActionPill>
      </div>
    );
  }

  return (
    <form
      className="prefs-name"
      noValidate
      onKeyDown={event => {
        if (event.key === 'Escape' && !props.isSaving) props.onCancel();
      }}
      onSubmit={event => {
        event.preventDefault();
        props.onSave();
      }}
    >
      <label className="prefs-label" htmlFor={INPUT_ID}>
        {copy.label}
      </label>
      <input
        aria-describedby={props.error ? ERROR_ID : undefined}
        aria-invalid={props.error !== null}
        autoComplete="name"
        autoFocus
        className="prefs-input prefs-name__input"
        disabled={props.isSaving}
        id={INPUT_ID}
        onChange={event => props.onDraftChange(event.target.value)}
        type="text"
        value={props.draft}
      />
      {props.error ? (
        <p className="prefs-name__error" id={ERROR_ID} role="alert">
          {copy.errors[props.error]}
        </p>
      ) : null}
      <div className="prefs-name__actions">
        <ActionPill
          disabled={props.isSaving}
          size="sm"
          type="submit"
          variant="primary"
        >
          {props.isSaving ? copy.saving : copy.save}
        </ActionPill>
        <ActionPill
          disabled={props.isSaving}
          onClick={props.onCancel}
          size="sm"
        >
          {copy.cancel}
        </ActionPill>
      </div>
    </form>
  );
}

export function DisplayNameEditor({ displayName }: { displayName?: string }) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<DisplayNameError | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function save() {
    if (isSaving) return;
    setError(null);
    setIsSaving(true);
    const nextError = await submitDisplayName(draft, name =>
      getAuthSessionBoundary().updateDisplayName(name)
    );
    setIsSaving(false);
    setError(nextError);
    if (nextError === null) setIsEditing(false);
  }

  return (
    <DisplayNameEditorView
      draft={draft}
      error={error}
      isEditing={isEditing}
      isSaving={isSaving}
      onCancel={() => {
        setError(null);
        setIsEditing(false);
      }}
      onDraftChange={setDraft}
      onEdit={() => {
        setDraft(displayName ?? '');
        setError(null);
        setIsEditing(true);
      }}
      onSave={() => void save()}
    />
  );
}
