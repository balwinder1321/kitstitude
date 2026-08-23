import { useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import BrandLogo from '../../components/ui/BrandLogo';
import Badge from '../../components/ui/Badge';
import { showToast } from '../../components/ui/Toast';
import { Key, ArrowLeft } from 'lucide-react';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setIsLoading(true);
    try {
      await authApi.resetPassword({ token, password });
      showToast('Password reset successfully! Please sign in.', 'success');
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Password reset failed. The link may have expired.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-canvas flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <BrandLogo size="md" to="/" />
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-border shadow-[var(--shadow-card)] space-y-5">
          <div>
            <Badge variant="default" size="xs" className="mb-2">Security</Badge>
            <h1 className="text-2xl font-extrabold text-brown-950 tracking-tight">Reset Password</h1>
            <p className="text-xs sm:text-sm text-text-secondary mt-1">
              Create your new secure password below.
            </p>
          </div>

          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 font-medium animate-fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="New Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 8 characters"
              required
              hint="Include letters, numbers, and symbols"
            />

            <Input
              label="Confirm New Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              required
            />

            <div className="pt-2">
              <Button
                type="submit"
                size="lg"
                isLoading={isLoading}
                icon={<Key className="w-4 h-4" />}
                className="w-full font-bold shadow-md"
              >
                Update Password & Sign In
              </Button>
            </div>
          </form>

          <div className="pt-4 border-t border-border text-center">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-olive-700 font-bold hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
