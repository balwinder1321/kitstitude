import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import BrandLogo from '../../components/ui/BrandLogo';
import Badge from '../../components/ui/Badge';
import { showToast } from '../../components/ui/Toast';
import { LogIn, CheckCircle2 } from 'lucide-react';
import kitsCampusMain from '../../assets/kits-campus-main.jpg';

export default function LoginPage() {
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
      showToast('Welcome back to KITStitude!', 'success');
      navigate('/student/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col lg:flex-row w-full">
      {/* Left Visual Split (Desktop Only) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-brown-950 text-white overflow-hidden flex-col justify-between p-8 sm:p-12 xl:p-16 min-h-screen">
        <img
          src={kitsCampusMain}
          alt="Kamala Institute of Technology and Science Campus"
          className="absolute inset-0 w-full h-full object-cover filter brightness-[0.45] scale-105 transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brown-950 via-brown-900/60 to-transparent" />

        {/* Top Branding on Image - Large & Prominent */}
        <div className="relative z-10">
          <div className="inline-flex p-3 px-5 bg-black/40 backdrop-blur-md rounded-2xl border border-white/15 shadow-xl">
            <BrandLogo size="lg" variant="dark" to="/" />
          </div>
        </div>

        {/* Center Quote & Vision */}
        <div className="relative z-10 max-w-xl space-y-4 my-auto py-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-olive-600/90 text-white rounded-full text-xs font-bold tracking-wide border border-olive-400/40 shadow-sm">
            Official Student Portal
          </span>
          <h2 className="text-3xl sm:text-4xl xl:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Prepare. Practice. <span className="text-olive-400">Perform.</span>
          </h2>
          <p className="text-sm sm:text-base text-brown-100/90 leading-relaxed font-normal">
            "Providing quality technical education and empowering engineers with consistent daily aptitude, programming discipline, and career readiness."
          </p>

          <div className="pt-4 flex items-center gap-4 text-xs sm:text-sm text-brown-200">
            <span className="flex items-center gap-2 font-semibold text-white">
              <CheckCircle2 className="w-4 h-4 text-olive-400" />
              Smart Attendance
            </span>
            <span>•</span>
            <span className="flex items-center gap-2 font-semibold text-white">
              <CheckCircle2 className="w-4 h-4 text-olive-400" />
              Placement Analytics
            </span>
          </div>
        </div>

        {/* Bottom College Identity */}
        <div className="relative z-10 text-xs sm:text-sm text-brown-200/80">
          <p className="font-bold text-white">Kamala Institute of Technology and Science</p>
          <p>Singapur, Huzurabad • EAPCET Code: KTKM • UGC Autonomous</p>
        </div>
      </div>

      {/* Right Form Split - Centered in Right Pane */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 lg:p-16 bg-surface-canvas min-h-screen">
        <div className="w-full max-w-lg space-y-6">
          {/* Mobile Top Header */}
          <div className="lg:hidden text-center pb-2">
            <BrandLogo size="lg" to="/" />
          </div>

          <div className="bg-white p-6 sm:p-10 rounded-3xl border border-border shadow-[var(--shadow-card)] space-y-6">
            <div>
              <Badge variant="default" size="xs" className="mb-2">Student Access</Badge>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-brown-950 tracking-tight">
                Sign In to Your Account
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary mt-1">
                Enter your college email or roll number to access your portal.
              </p>
            </div>

            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs sm:text-sm text-rose-800 font-medium animate-fade-in">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="College Email or Roll Number"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. 23cse001@kits.ac.in or 23CSE001"
                required
                autoComplete="username"
              />

              <div>
                <Input
                  label="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your account password"
                  required
                  autoComplete="current-password"
                />
                <div className="mt-1.5 text-right">
                  <Link to="/forgot-password" className="text-xs text-olive-700 hover:text-olive-800 font-semibold">
                    Forgot Password?
                  </Link>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  size="lg"
                  isLoading={isLoading}
                  icon={<LogIn className="w-4 h-4" />}
                  className="w-full font-bold shadow-md hover:shadow-lg"
                >
                  Sign In to Portal
                </Button>
              </div>
            </form>

            {/* Quick Demo Login Credentials Hint */}
            <div className="p-3 bg-surface-dim rounded-xl border border-border/80 text-[11px] text-text-secondary space-y-1">
              <p className="font-bold text-brown-900">Demo Student Credentials:</p>
              <p className="font-mono">Email: <strong>23cse001@kits.ac.in</strong> • Pass: <strong>Demo@1234</strong></p>
            </div>

            <div className="pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <span className="text-text-secondary">
                First time user?{' '}
                <Link to="/register" className="text-olive-700 font-bold hover:underline">
                  Activate Account →
                </Link>
              </span>
              <Link to="/admin/login" className="text-text-muted hover:text-brown-900 font-medium">
                Administrator Login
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
