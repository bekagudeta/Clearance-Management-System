import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import AccentButton from '../components/AccentButton';
import Card from '../components/Card';
import { clearAuthSession, getRedirectPath, getUser, setAuthSession } from '../lib/auth';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const currentUser = getUser();
    if (currentUser) {
      navigate(getRedirectPath(currentUser.role), { replace: true });
    }
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          identifier,
          password,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setAuthSession(data.data.token, data.data.user);

        const redirectTo =
          (location.state as { from?: string })?.from || getRedirectPath(data.data.user.role);

        navigate(redirectTo, { replace: true });
        return;
      }

      setError(data.message || 'Please login with correct email and password.');
    } catch (err) {
      clearAuthSession();
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#14213D] via-[#1a2d5a] to-[#14213D] flex items-center justify-center p-4">
      <Card className="w-full max-w-md relative shadow-2xl">
        <button
          onClick={handleBack}
          className="absolute top-4 left-4 text-gray-500 hover:text-[#FCA311] text-sm font-medium transition-colors"
        >
          ← Back to Home
        </button>
        <div className="text-center mb-8 mt-8">
          <div className="w-20 h-20 bg-gradient-to-br from-[#FCA311] to-[#E59410] rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg">
            <span className="text-3xl text-[#14213D] font-bold">JU</span>
          </div>
          <h1 className="text-2xl font-bold text-[#14213D] mb-2">Jimma University</h1>
          <p className="text-gray-600">Clearance Management System</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-[#14213D] mb-2">
              Student ID / Email
            </label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Enter your ID or email"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FCA311] focus:border-[#FCA311] transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#14213D] mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FCA311] focus:border-[#FCA311] transition-all"
              required
            />
          </div>

          <AccentButton type="submit" fullWidth disabled={isLoading}>
            {isLoading ? 'Logging in...' : 'Login'}
          </AccentButton>
        </form>

        <div className="mt-6 text-center">
          <a href="#" className="text-sm text-[#14213D] hover:text-[#FCA311] font-medium transition-colors">
            Forgot password?
          </a>
        </div>
      </Card>
    </div>
  );
}
