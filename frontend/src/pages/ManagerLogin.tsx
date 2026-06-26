import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { HOTEL_NAME } from '@/lib/utils';
import { Lock, User, ArrowLeft, ShieldAlert } from 'lucide-react';

export default function ManagerLoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (res.ok) {
        navigate('/dashboard');
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Invalid manager credentials. Please try again.');
      }
    } catch (err) {
      setError('Login failed. Please verify your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900/95 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-slate-800 text-slate-100 rounded-2xl shadow-2xl overflow-hidden border border-slate-700 animate-slide-up">
        {/* Header */}
        <div className="bg-slate-950 p-8 text-center text-white border-b border-slate-800">
          <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-900/30">
            <Lock size={26} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold font-serif">{HOTEL_NAME}</h1>
          <p className="text-indigo-400 mt-1 text-sm font-semibold">Manager Portal Login</p>
        </div>

        <div className="p-8">
          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="p-3.5 bg-red-900/30 border border-red-500/20 text-red-300 rounded-xl text-sm font-medium">
                {error}
              </div>
            )}

            {/* Username */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Manager Username
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <User size={16} />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3.5 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 text-sm transition text-slate-100 placeholder-slate-500"
                  placeholder="e.g. manager1"
                  required
                  autoComplete="username"
                  autoFocus
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Lock size={16} />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3.5 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 text-sm transition text-slate-100 placeholder-slate-500"
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-4 rounded-xl transition-colors focus:outline-none disabled:opacity-70 shadow-md shadow-indigo-900/30"
            >
              {loading ? 'Verifying Credentials…' : 'Sign In to Manager Dashboard'}
            </button>

            <div className="text-xs text-slate-400 text-center bg-slate-900/60 p-3.5 rounded-xl border border-slate-700/80">
              <p className="font-bold text-indigo-400 flex items-center justify-center gap-1 mb-1">
                <ShieldAlert size={12} />
                Secured Manager Account
              </p>
              <p className="leading-relaxed text-[11px]">
                Sign in with the credentials assigned by the administrator. Contact your Admin if you forgot your credentials.
              </p>
            </div>
          </form>

          <div className="mt-6 text-center border-t border-slate-700/80 pt-4 flex flex-col gap-2">
            <Link to="/login" className="inline-flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-indigo-400 transition-colors py-1 hover:underline">
              Sign In as Admin
            </Link>
            <Link to="/waiter-login" className="inline-flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-indigo-400 transition-colors py-1 hover:underline">
              Sign In as Waiter
            </Link>
            <Link to="/" className="inline-flex items-center justify-center gap-1.5 text-sm text-slate-400 hover:text-indigo-400 transition-colors py-1">
              <ArrowLeft size={14} />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
