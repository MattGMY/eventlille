import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  loginAccount,
  registerAccount,
  saveAccessToken,
  type AccountRole,
  type AuthSession,
  type AuthMode,
  type AuthenticatedUser,
  type RegisterAccountInput,
} from '../api/auth';

interface AuthDialogProps {
  initialMode: AuthMode;
  onClose: () => void;
  onAuthenticated: (user: AuthenticatedUser) => void;
}

const initialForm = {
  firstname: '',
  lastname: '',
  mail: '',
  tel: '',
  password: '',
  role_name: 'CLIENT' as AccountRole,
};

export function AuthDialog({
  initialMode,
  onClose,
  onAuthenticated,
}: AuthDialogProps) {
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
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

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      let session: AuthSession;
      if (mode === 'login') {
        session = await loginAccount(form.mail, form.password);
      } else {
        const role = form.role_name;
        const account: RegisterAccountInput = { ...form, role_name: role };
        session = await registerAccount(account);
      }

      saveAccessToken(session.access_token);
      onAuthenticated(session.user);
    } catch (cause: unknown) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Une erreur inattendue empêche la connexion.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isRegister = mode === 'register';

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
        aria-labelledby="auth-title"
        aria-describedby="auth-description"
      >
        <button
          type="button"
          className="registration-close"
          onClick={onClose}
          aria-label="Fermer"
        >
          ×
        </button>
        <p className="registration-eyebrow">Bienvenue à Lille</p>
        <h2 id="auth-title">{isRegister ? 'Créer un compte' : 'Connexion'}</h2>
        <p id="auth-description" className="registration-description">
          {isRegister
            ? 'Rejoignez EventLille pour préparer vos prochaines sorties.'
            : 'Connectez-vous pour retrouver votre espace EventLille.'}
        </p>

        <div className="auth-mode-switch" role="tablist" aria-label="Accès au compte">
          <button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            className={!isRegister ? 'active' : ''}
            onClick={() => changeMode('login')}
          >
            Connexion
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegister}
            className={isRegister ? 'active' : ''}
            onClick={() => changeMode('register')}
          >
            Inscription
          </button>
        </div>

        <form className="registration-form" onSubmit={handleSubmit}>
          {isRegister && (
            <div className="registration-name-fields">
              <label>
                <div>
                  Prénom <span className="registration-optional">(facultatif)</span>
                </div>
                <input
                  autoComplete="given-name"
                  value={form.firstname}
                  onChange={(event) => updateField('firstname', event.target.value)}
                />
              </label>
              <label>
                <div>
                  Nom <span className="registration-optional">(facultatif)</span>
                </div>
                <input
                  autoComplete="family-name"
                  value={form.lastname}
                  onChange={(event) => updateField('lastname', event.target.value)}
                />
              </label>
            </div>
          )}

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

          {isRegister && (
            <>
              <label>
                <div>
                  Téléphone <span className="registration-optional">(facultatif)</span>
                </div>
                <input
                  type="tel"
                  autoComplete="tel"
                  value={form.tel}
                  onChange={(event) => updateField('tel', event.target.value)}
                />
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
            </>
          )}

          <label>
            Mot de passe
            <input
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              minLength={isRegister ? 8 : undefined}
              value={form.password}
              onChange={(event) => updateField('password', event.target.value)}
              required
            />
            {isRegister && (
              <span className="registration-hint">8 caractères minimum</span>
            )}
          </label>

          {error && (
            <p className="registration-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn-primary registration-submit"
            disabled={ isSubmitting }
          >
            {isSubmitting
              ? isRegister
                ? 'Création en cours…'
                : 'Connexion en cours…'
              : isRegister
                ? 'Créer mon compte'
                : 'Se connecter'}
          </button>
        </form>
      </section>
    </div>
  );
}
