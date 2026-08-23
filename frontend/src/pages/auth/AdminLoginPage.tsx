import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import BrandLogo from '../../components/ui/BrandLogo';
import Badge from '../../components/ui/Badge';
import { showToast } from '../../components/ui/Toast';
import { LogIn } from 'lucide-react';
import kitsCampusMain from '../../assets/kits-campus-main.jpg';

export default function AdminLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(identifier, password);
      showToast('Welcome to KITS Admin Command Center!', 'success');
      navigate('/admin/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Administrative authentication failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col lg:flex-row w-full">
      {/* Left Visual Split */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-brown-950 text-white overflow-hidden flex-col justify-between p-8 sm:p-12 xl:p-16 min-h-screen">
        <img
          src={kitsCampusMain}
          alt="Kamala Institute of Technology and Science Administration"
          className="absolute inset-0 w-full h-full object-cover filter brightness-[0.35] scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brown-950 via-brown-950/70 to-transparent" />

        <div className="relative z-10">
          <div className="inline-flex p-3 px-5 bg-black/40 backdrop-blur-md rounded-2xl border border-white/15 shadow-xl">
            <BrandLogo size="lg" variant="dark" to="/" />
          </div>
        </div>

        <div className="relative z-10 max-w-xl space-y-4 my-auto py-8">
          <Badge variant="brown" size="sm" className="bg-brown-800 text-brown-100 border-brown-700 font-bold">
            Administrative Console
          </Badge>
          <h2 className="text-3xl sm:text-4xl xl:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Institutional Governance & <span className="text-olive-400">Monitoring</span>
          </h2>
          <p className="text-sm sm:text-base text-brown-200/90 leading-relaxed">
            Centralized portal for attendance oversight, student registries, placement assessment management, and campus security logs.
          </p>
        </div>

        <div className="relative z-10 text-xs sm:text-sm text-brown-300/80">
          <p className="font-bold text-white">Kamala Institute of Technology and Science</p>
          <p>Singapur, Huzurabad • EAPCET Code: KTKM</p>
        </div>
      </div>

      {/* Right Form Split */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 lg:p-16 bg-surface-canvas min-h-screen">
        <div className="w-full max-w-lg space-y-6">
          <div className="lg:hidden text-center pb-2">
            <BrandLogo size="lg" to="/" />
          </div>

          <div className="bg-white p-6 sm:p-10 rounded-3xl border border-border shadow-[var(--shadow-card)] space-y-6">
            <div>
              <Badge variant="brown" size="xs" className="mb-2">Staff & Faculty</Badge>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-brown-950 tracking-tight">
                Admin Command Login
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary mt-1">
                Sign in with your administrative credentials to manage students and exams.
              </p>
            </div>

            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs sm:text-sm text-rose-800 font-medium animate-fade-in">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Admin Official Email"
                type="email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. superadmin@kits.ac.in"
                required
                autoComplete="username"
              />

              <Input
                label="Administrative Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your administrative password"
                required
                autoComplete="current-password"
              />

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="secondary"
                  size="lg"
                  isLoading={isLoading}
                  icon={<LogIn className="w-4 h-4" />}
                  className="w-full font-bold shadow-md"
                >
                  Sign In as Administrator
                </Button>
              </div>
            </form>

            {/* Quick Demo Credentials */}
            <div className="p-3 bg-surface-dim rounded-xl border border-border/80 text-[11px] text-text-secondary space-y-1">
              <p className="font-bold text-brown-900">Demo Admin Credentials:</p>
              <p className="font-mono">Email: <strong>superadmin@kits.ac.in</strong> • Pass: <strong>Admin@1234</strong></p>
            </div>

            <div className="pt-4 border-t border-border text-center text-xs">
              <Link to="/login" className="text-olive-700 font-bold hover:underline">
                ← Return to Student Login
              </Link>
            </div>
          </div>

          <p className="text-center text-xs text-text-muted">
            © {new Date().getFullYear()} Kamala Institute of Technology and Science. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
