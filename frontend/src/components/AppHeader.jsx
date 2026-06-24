import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';

export default function AppHeader() {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <Link to="/" className="flex items-center gap-2 text-xl font-semibold text-primary">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            🛵
          </span>
          <div>
            <div>Rideshare</div>
            <div className="text-xs font-normal text-slate-500">Dehradun</div>
          </div>
        </Link>
        {user && (
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-slate-800">{user.name}</p>
              <p className="text-xs uppercase tracking-wide text-slate-500">{user.role}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-slate-900/10 transition hover:bg-slate-700"
            >
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

