import { Outlet, useLocation } from 'react-router-dom';
import AppHeader from './AppHeader.jsx';

export default function ShellLayout() {
  const location = useLocation();
  const hideHeader = ['/login', '/register'].includes(location.pathname);

  return (
    <div className="min-h-screen bg-slate-100">
      {!hideHeader && <AppHeader />}
      <main className="mx-auto max-w-7xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}

