import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { disconnectSocket } from '../lib/socket';

export default function Topbar({ title }: { title: string }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    disconnectSocket();
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="flex items-center justify-between bg-bakery-700 px-6 py-3 text-white shadow">
      <h1 className="text-xl font-bold">🥐 {title}</h1>
      <div className="flex items-center gap-4">
        {user && (
          <span className="text-sm opacity-90">
            {user.username} ({user.role === 'cashier' ? 'كاشير' : 'فرّان'})
          </span>
        )}
        <button
          onClick={handleLogout}
          className="rounded bg-bakery-900 px-3 py-1 text-sm hover:bg-black/40"
        >
          خروج
        </button>
      </div>
    </header>
  );
}
