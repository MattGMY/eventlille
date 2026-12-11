interface NavbarProps {
  currentPage: 'home' | 'details';
  onNavigateHome: () => void;
  onRegister: () => void;
}

export function Navbar({ currentPage, onNavigateHome, onRegister }: NavbarProps) {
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
          <span className="nav-link" style={{ opacity: 0.6, cursor: 'default' }}>
            Événements
          </span>
          <span className="nav-link" style={{ opacity: 0.6, cursor: 'default' }}>
            Mes billets
          </span>
          <button type="button" className="btn-primary nav-register" onClick={onRegister}>
            Créer un compte
          </button>
        </nav>
      </div>
    </header>
  );
}
