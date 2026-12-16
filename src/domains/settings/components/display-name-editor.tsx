'use client';

import { useEffect, useRef, useState, type Ref } from 'react';
import { getAuthSessionBoundary } from '@/lib/auth/session';
import { settingsMessages } from '../messages';
import {
  submitDisplayName,
  type DisplayNameError
} from '../submit-display-name.util';
import { SettingsIcon } from './settings-icon';

export interface DisplayNameEditorViewProps {
  /** Text shown while idle: the display name or its fallback. */
  name: string;
  email: string;
  draft: string;
  error: DisplayNameError | null;
  isEditing: boolean;
  isSaving: boolean;
  inputRef: Ref<HTMLInputElement>;
  pencilRef: Ref<HTMLButtonElement>;
  onCancel: () => void;
  onDraftChange: (value: string) => void;
  onEdit: () => void;
  onSave: () => void;
}

const ERROR_ID = 'settings-display-name-error';

export function DisplayNameEditorView({
  inputRef,
  pencilRef,
  ...props
}: DisplayNameEditorViewProps) {
  const copy = settingsMessages.profile.name;

  return (
    <div className="prefs-account__copy prefs-name">
      {props.isEditing ? (
        <form
          className="prefs-name__row prefs-name__row--editing"
          noValidate
          onKeyDown={event => {
            if (event.key === 'Escape' && !props.isSaving) props.onCancel();
          }}
          onSubmit={event => {
            event.preventDefault();
            props.onSave();
          }}
        >
          <input
            aria-describedby={props.error ? ERROR_ID : undefined}
            aria-invalid={props.error !== null}
            aria-label={copy.label}
            autoComplete="name"
            autoFocus
            className="prefs-name__input"
            disabled={props.isSaving}
            onChange={event => props.onDraftChange(event.target.value)}
            onFocus={event => event.target.select()}
            ref={inputRef}
            type="text"
            value={props.draft}
          />
          <span className="prefs-name__actions">
            <button
              aria-label={props.isSaving ? copy.saving : copy.save}
              className="prefs-name__button prefs-name__button--save"
              disabled={props.isSaving}
              type="submit"
            >
              <SettingsIcon name="check" />
            </button>
            <button
              aria-label={copy.cancel}
              className="prefs-name__button"
              disabled={props.isSaving}
              onClick={props.onCancel}
              type="button"
            >
              <SettingsIcon name="close" />
            </button>
          </span>
        </form>
      ) : (
        <div className="prefs-name__row">
          <span className="prefs-account__name" title={props.name}>
            {props.name}
          </span>
          <button
            aria-label={copy.edit}
            className="prefs-name__button prefs-name__button--edit"
            onClick={props.onEdit}
            ref={pencilRef}
            type="button"
          >
            <SettingsIcon name="pencil" size={18} />
          </button>
        </div>
      )}
      <span className="prefs-account__note">{props.email}</span>
      {props.isEditing && props.error ? (
        <p className="prefs-name__error" id={ERROR_ID} role="alert">
          {copy.errors[props.error]}
        </p>
      ) : null}
    </div>
  );
}

interface DisplayNameEditorProps {
  displayName?: string;
  email: string;
  name: string;
}

export function DisplayNameEditor({
  displayName,
  email,
  name
}: DisplayNameEditorProps) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<DisplayNameError | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const pencilRef = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);

  useEffect(() => {
    if (wasEditing.current && !isEditing) pencilRef.current?.focus();
    wasEditing.current = isEditing;
  }, [isEditing]);

  // The input is disabled while saving, which drops its focus.
  useEffect(() => {
    if (error && !isSaving) inputRef.current?.focus();
  }, [error, isSaving]);

  async function save() {
    if (isSaving) return;
    setError(null);
    setIsSaving(true);
    const nextError = await submitDisplayName(draft, value =>
      getAuthSessionBoundary().updateDisplayName(value)
    );
    setIsSaving(false);
    setError(nextError);
    if (nextError === null) setIsEditing(false);
  }

  return (
    <DisplayNameEditorView
      draft={draft}
      email={email}
      error={error}
      inputRef={inputRef}
      isEditing={isEditing}
      isSaving={isSaving}
      name={name}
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
      pencilRef={pencilRef}
    />
  );
}
