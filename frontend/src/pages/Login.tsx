import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const u = await login(username.trim(), password);
      navigate(u.role === 'baker' ? '/kitchen' : '/pos', { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.message || 'فشل تسجيل الدخول');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex h-full items-center justify-center bg-bakery-50">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg"
      >
        <div className="mb-6 text-center">
          <div className="text-5xl">🥐</div>
          <h1 className="mt-2 text-2xl font-bold text-bakery-700">
            مخبزة وحلويات
          </h1>
          <p className="text-sm text-bakery-500">نظام نقاط البيع</p>
        </div>

        {error && (
          <div className="mb-4 rounded bg-red-100 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <label className="mb-3 block">
          <span className="mb-1 block text-sm font-semibold text-bakery-700">
            اسم المستخدم
          </span>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoFocus
            className="w-full rounded border border-bakery-200 px-3 py-2 outline-none focus:border-bakery-500"
          />
        </label>

        <label className="mb-5 block">
          <span className="mb-1 block text-sm font-semibold text-bakery-700">
            كلمة المرور
          </span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full rounded border border-bakery-200 px-3 py-2 outline-none focus:border-bakery-500"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded bg-bakery-600 py-2 font-bold text-white hover:bg-bakery-700 disabled:opacity-60"
        >
          {submitting ? 'جاري الدخول...' : 'دخول'}
        </button>

        <div className="mt-5 text-xs text-bakery-500">
          <div>👤 cashier / 123456</div>
          <div>👨‍🍳 baker / 123456</div>
        </div>
      </form>
    </div>
  );
}
