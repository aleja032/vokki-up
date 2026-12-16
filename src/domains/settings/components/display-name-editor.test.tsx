import {
  createRef,
  isValidElement,
  type ReactElement,
  type ReactNode
} from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { AuthResult } from '@/lib/auth/types';
import { setAppLanguage, translateText } from '@/lib/i18n/locale';
import { settingsMessages } from '../messages';
import { submitDisplayName } from '../submit-display-name.util';
import {
  DisplayNameEditorView,
  type DisplayNameEditorViewProps
} from './display-name-editor';

const saved: AuthResult = {
  ok: true,
  session: { status: 'guest' },
  requiresEmailConfirmation: false
};

function props(
  overrides: Partial<DisplayNameEditorViewProps> = {}
): DisplayNameEditorViewProps {
  return {
    name: 'Ana',
    email: 'ana@example.com',
    inputRef: createRef(),
    pencilRef: createRef(),
    draft: 'Ana',
    error: null,
    isEditing: true,
    isSaving: false,
    onCancel: vi.fn(),
    onDraftChange: vi.fn(),
    onEdit: vi.fn(),
    onSave: vi.fn(),
    ...overrides
  };
}

const render = (overrides: Partial<DisplayNameEditorViewProps> = {}) =>
  renderToStaticMarkup(<DisplayNameEditorView {...props(overrides)} />);

function findForm(node: ReactNode): ReactElement<{
  onKeyDown: (event: { key: string }) => void;
  onSubmit: (event: { preventDefault: () => void }) => void;
}> | null {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findForm(child);
      if (found) return found;
    }
    return null;
  }
  if (!isValidElement<{ children?: ReactNode }>(node)) return null;
  if (node.type === 'form')
    return node as NonNullable<ReturnType<typeof findForm>>;
  return findForm(node.props.children);
}

const form = (view: DisplayNameEditorViewProps) =>
  findForm(DisplayNameEditorView(view))!.props;

describe('submitDisplayName', () => {
  it('saves the trimmed name', async () => {
    const update = vi.fn().mockResolvedValue(saved);
    await expect(submitDisplayName('  Ana ', update)).resolves.toBeNull();
    expect(update).toHaveBeenCalledWith('Ana');
  });

  it('rejects a blank name without calling the provider', async () => {
    const update = vi.fn();
    await expect(submitDisplayName('   ', update)).resolves.toBe('invalid');
    expect(update).not.toHaveBeenCalled();
  });

  it('reports failed and thrown updates', async () => {
    const failed = vi.fn().mockResolvedValue({
      ok: false,
      code: 'provider_error',
      message: 'boom'
    });
    const thrown = vi.fn().mockRejectedValue(new Error('offline'));
    await expect(submitDisplayName('Ana', failed)).resolves.toBe('saveFailed');
    await expect(submitDisplayName('Ana', thrown)).resolves.toBe('saveFailed');
  });
});

describe('DisplayNameEditorView', () => {
  it('shows the name with a labelled pencil button and the email while idle', () => {
    const html = render({ isEditing: false });
    expect(html).toContain('>Ana<');
    expect(html).toContain('aria-label="Editar nombre"');
    expect(html).toContain('<svg');
    expect(html).toContain('ana@example.com');
    expect(html).not.toContain('<input');
    expect(html).not.toContain('action-pill');
  });

  it('replaces the name in place with the input, keeping the email', () => {
    const html = render();
    expect(html).not.toContain('prefs-account__name');
    expect(html).not.toContain('Editar nombre');
    expect(html).toContain('ana@example.com');
  });

  it('labels the input and offers save and cancel', () => {
    const html = render();
    expect(html).toContain('aria-label="Nombre"');
    expect(html).toContain('aria-label="Guardar"');
    expect(html).toContain('value="Ana"');
    expect(html).toContain('type="submit"');
    expect(html).toContain('aria-label="Cancelar"');
    expect(html).not.toContain('disabled=""');
  });

  it('disables the input and both actions while saving', () => {
    const html = render({ isSaving: true });
    expect(html.match(/disabled=""/g)).toHaveLength(3);
    expect(html).toContain('aria-label="Guardando…"');
  });

  it('announces the error and links it to the input', () => {
    const html = render({ error: 'saveFailed' });
    expect(html).toContain('role="alert"');
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('aria-describedby="settings-display-name-error"');
    expect(html).toContain(settingsMessages.profile.name.errors.saveFailed);
  });

  it('saves on submit, which is what Enter triggers', () => {
    const view = props();
    const preventDefault = vi.fn();
    form(view).onSubmit({ preventDefault });
    expect(preventDefault).toHaveBeenCalled();
    expect(view.onSave).toHaveBeenCalledTimes(1);
  });

  it('cancels on Escape, except while saving', () => {
    const idle = props();
    form(idle).onKeyDown({ key: 'Escape' });
    form(idle).onKeyDown({ key: 'a' });
    expect(idle.onCancel).toHaveBeenCalledTimes(1);

    const saving = props({ isSaving: true });
    form(saving).onKeyDown({ key: 'Escape' });
    expect(saving.onCancel).not.toHaveBeenCalled();
  });

  it('has English copy for every string', () => {
    const copy = settingsMessages.profile.name;
    const spanish = [
      copy.edit,
      copy.label,
      copy.save,
      copy.saving,
      copy.cancel,
      copy.errors.invalid,
      copy.errors.saveFailed
    ];
    setAppLanguage('English');
    const english = spanish.map(text => translateText(text));
    setAppLanguage('Español');
    expect(english).toEqual([
      'Edit name',
      'Name',
      'Save',
      'Saving…',
      'Cancel',
      'Enter a name of up to 60 characters.',
      'Your name could not be saved. Try again.'
    ]);
  });
});
