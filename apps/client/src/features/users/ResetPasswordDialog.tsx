import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { CloseButton } from '@/components/ui/CloseButton';
import { Modal } from '@/components/ui/Modal';
import { ApiError } from '@/lib/apiClient';
import { inputClassName } from '@/lib/formStyles';
import { useEscapeKey } from '@/lib/useEscapeKey';

import type { FormEvent } from 'react';

interface ResetPasswordDialogProps {
  userName: string;
  onSubmit: (newPassword: string) => Promise<unknown>;
  onClose: () => void;
}

type FieldName = 'newPassword' | 'confirmPassword';
type FieldErrors = Partial<Record<FieldName, string>>;

// Admin-only recovery for an employee who forgot their password — there's
// no self-service "olvidé mi contraseña" flow. The admin sets a temporary
// password and hands it over; the employee then changes it from Mi perfil
// (ChangePasswordCard). Backed by PATCH /users/:id/password.
export function ResetPasswordDialog({
  userName,
  onSubmit,
  onClose,
}: ResetPasswordDialogProps) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);

  useEscapeKey(onClose);

  // Mirrors ResetUserPasswordDto's @MinLength(8).
  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};
    if (newPassword.length < 8) {
      errors.newPassword = 'La contraseña debe tener al menos 8 caracteres.';
    }
    if (confirmPassword !== newPassword) {
      errors.confirmPassword = 'Las contraseñas no coinciden.';
    }
    return errors;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});

    setIsSubmitting(true);
    try {
      await onSubmit(newPassword);
      setIsDone(true);
    } catch (err) {
      setFormError(
        err instanceof ApiError
          ? err.message
          : 'No se pudo restablecer la contraseña. Intenta de nuevo.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isDone) {
    return (
      <Modal maxWidth="max-w-[400px]">
        <h2 className="text-card-title font-medium text-white">
          Contraseña restablecida
        </h2>
        <p className="mt-2.5 text-small text-muted">
          Comparte la nueva contraseña con {userName} por un canal seguro. Puede
          cambiarla después desde Mi perfil.
        </p>
        <div className="mt-6 border-t border-border" />
        <div className="mt-5 flex justify-end">
          <Button onClick={onClose}>Listo</Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal maxWidth="max-w-[400px]">
      <div className="flex items-center justify-between">
        <h2 className="text-card-title font-medium text-white">
          Restablecer contraseña
        </h2>
        <CloseButton onClick={onClose} />
      </div>
      <p className="mt-2.5 text-small text-muted">
        Asigna una contraseña temporal a {userName}. La anterior dejará de
        funcionar.
      </p>

      <div className="mt-5 border-t border-border" />

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3.5">
        <Field label="Nueva contraseña" error={fieldErrors.newPassword}>
          <input
            required
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => {
              setNewPassword(event.target.value);
              setFieldErrors((prev) => ({ ...prev, newPassword: undefined }));
            }}
            placeholder="Mínimo 8 caracteres"
            className={inputClassName(Boolean(fieldErrors.newPassword))}
          />
        </Field>

        <Field label="Confirmar contraseña" error={fieldErrors.confirmPassword}>
          <input
            required
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              setFieldErrors((prev) => ({
                ...prev,
                confirmPassword: undefined,
              }));
            }}
            className={inputClassName(Boolean(fieldErrors.confirmPassword))}
          />
        </Field>

        {formError && (
          <p className="text-small text-danger" role="alert">
            {formError}
          </p>
        )}

        <div className="mt-1.5 border-t border-border" />

        <div className="flex items-center justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando…' : 'Restablecer'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

interface FieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
}

// Same local Field as UserForm.tsx — stacked, full-width layout.
function Field({ label, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[10px] font-normal tracking-normal text-muted">
        {label}
      </span>
      {children}
      {error && (
        <span className="text-meta text-danger" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
