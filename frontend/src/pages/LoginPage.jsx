import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink-900 flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-ink-800 border-r border-ink-700 flex-col justify-between p-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-jade rounded-xl flex items-center justify-center text-ink-900 font-display font-bold text-xl">H</div>
          <span className="font-display font-bold text-xl text-ink-50">HabitFlow</span>
        </div>
        <div>
          <div className="text-6xl font-display font-bold text-ink-50 leading-tight mb-4">
            Small steps.<br />
            <span className="text-jade">Big change.</span>
          </div>
          <p className="text-ink-400 text-lg font-body">Track your habits, build streaks, and become the person you want to be.</p>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Habits Tracked', val: '∞' },
            { label: 'Streak Record', val: '🔥' },
            { label: 'Days Better', val: '→' },
          ].map((s) => (
            <div key={s.label} className="bg-ink-900 rounded-xl p-4 border border-ink-700">
              <div className="text-3xl font-display font-bold text-jade">{s.val}</div>
              <div className="text-ink-400 text-xs mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8">
            <h1 className="font-display font-bold text-3xl text-ink-50 mb-2">Sign in</h1>
            <p className="text-ink-400">Pick up where you left off.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-ink-300 text-sm font-medium mb-1.5">Email</label>
              <input
                type="email"
                className="input"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-ink-300 text-sm font-medium mb-1.5">Password</label>
              <input
                type="password"
                className="input"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full mt-6">
              {loading ? 'Signing in...' : 'Sign in →'}
            </button>
          </form>

          <p className="mt-6 text-center text-ink-400 text-sm">
            No account?{' '}
            <Link to="/register" className="text-jade hover:underline font-medium">
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
