import type { AuthenticatedUser, AuthMode } from '../api/auth';

interface NavbarProps {
  currentPage: 'home' | 'events' | 'details';
  user: AuthenticatedUser | null;
  isAuthLoading: boolean;
  onNavigateHome: () => void;
  onNavigateEvents: () => void;
  onOpenAuth: (mode: AuthMode) => void;
  onLogout: () => void;
}

export function Navbar({
  currentPage,
  user,
  isAuthLoading,
  onNavigateHome,
  onNavigateEvents,
  onOpenAuth,
  onLogout,
}: NavbarProps) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button
          type="button"
          className="brand"
          style={{ background: 'none', border: 'none' }}
          onClick={onNavigateHome}
        >
          Event<span>Lille.</span>
        </button>
        <nav className="nav-links" aria-label="Navigation principale">
          <button
            type="button"
            className={`nav-link ${currentPage === 'home' ? 'active' : ''}`}
            onClick={onNavigateHome}
          >
            Accueil
          </button>
          <button
            type="button"
            className={`nav-link ${currentPage === 'events' || currentPage === 'details' ? 'active' : ''}`}
            onClick={onNavigateEvents}
          >
            Événements
          </button>
          <span className="nav-link" style={{ opacity: 0.6, cursor: 'default' }}>
            Mes billets
          </span>
          {isAuthLoading ? (
            <span className="nav-account-status">Vérification…</span>
          ) : user ? (
            <div className="nav-account">
              <span className="nav-account-name" title={user.mail}>
                {user.firstname || user.mail}
              </span>
              <button type="button" className="nav-link" onClick={onLogout}>
                Déconnexion
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                className="nav-link"
                onClick={() => onOpenAuth('login')}
              >
                Connexion
              </button>
              <button
                type="button"
                className="btn-primary nav-register"
                onClick={() => onOpenAuth('register')}
              >
                Créer un compte
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
