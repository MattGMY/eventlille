import { useEffect, useRef, useState, type FormEvent } from 'react';
import { registerAccount, type AccountRole } from '../api/auth';

interface RegisterDialogProps {
  onClose: () => void;
}

const initialForm = {
  firstname: '',
  lastname: '',
  mail: '',
  tel: '',
  password: '',
  role_name: 'CLIENT' as AccountRole,
};

export function RegisterDialog({ onClose }: RegisterDialogProps) {
  const [form, setForm] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const emailInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    emailInput.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  const updateField = (field: keyof typeof initialForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const account = await registerAccount(form);
      setSuccess(`Le compte ${account.mail} a bien été créé. Vous pouvez maintenant vous connecter.`);
    } catch (cause: unknown) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Une erreur inattendue empêche la création du compte.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="registration-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="registration-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="registration-title"
        aria-describedby="registration-description"
      >
        <button
          type="button"
          className="registration-close"
          onClick={onClose}
          aria-label="Fermer la création de compte"
        >
          ×
        </button>
        <p className="registration-eyebrow">Bienvenue à Lille</p>
        <h2 id="registration-title">Créer un compte</h2>
        <p id="registration-description" className="registration-description">
          Rejoignez EventLille pour préparer vos prochaines sorties.
        </p>

        {success ? (
          <div className="registration-success" role="status">
            <p>{success}</p>
            <button type="button" className="btn-primary" onClick={onClose}>
              Terminer
            </button>
          </div>
        ) : (
          <form className="registration-form" onSubmit={handleSubmit}>
            <div className="registration-name-fields">
              <label>
                <div>Prénom <span className="registration-optional">(facultatif)</span></div>
                <input
                  autoComplete="given-name"
                  value={form.firstname}
                  onChange={(event) => updateField('firstname', event.target.value)}
                />
              </label>
              <label>
                <div>Nom <span className="registration-optional">(facultatif)</span></div>
                <input
                  autoComplete="family-name"
                  value={form.lastname}
                  onChange={(event) => updateField('lastname', event.target.value)}
                />
              </label>
            </div>

            <label>
              Adresse e-mail
              <input
                ref={emailInput}
                type="email"
                autoComplete="email"
                value={form.mail}
                onChange={(event) => updateField('mail', event.target.value)}
                required
              />
            </label>

            <label>
              <div>Téléphone <span className="registration-optional">(facultatif)</span></div>
              <input
                type="tel"
                autoComplete="tel"
                value={form.tel}
                onChange={(event) => updateField('tel', event.target.value)}
              />
            </label>

            <label>
              Mot de passe
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                value={form.password}
                onChange={(event) => updateField('password', event.target.value)}
                required
              />
              <span className="registration-hint">8 caractères minimum</span>
            </label>

            <label>
              Type de compte
              <select
                value={form.role_name}
                onChange={(event) => updateField('role_name', event.target.value)}
              >
                <option value="CLIENT">Client</option>
                <option value="ORGANISATEUR">Organisateur</option>
                <option value="ADMINISTRATEUR">Administrateur</option>
              </select>
            </label>

            {error && (
              <p className="registration-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn-primary registration-submit"
              disabled={isSubmitting || form.role_name === 'ADMINISTRATEUR'}
            >
              {isSubmitting
                ? 'Création en cours…'
                : form.role_name === 'ADMINISTRATEUR'
                  ? 'Inscription indisponible'
                  : 'Créer mon compte'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
