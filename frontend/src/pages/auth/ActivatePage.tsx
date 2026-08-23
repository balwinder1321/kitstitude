import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { authApi } from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import BrandLogo from '../../components/ui/BrandLogo';
import Badge from '../../components/ui/Badge';
import { showToast } from '../../components/ui/Toast';
import { Key, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ActivatePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [studentInfo, setStudentInfo] = useState<{
    fullName?: string;
    rollNumber?: string;
    email?: string;
  } | null>(null);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isVerifyingToken, setIsVerifyingToken] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isActivated, setIsActivated] = useState(false);
  const [error, setError] = useState('');

  // 1. Verify token on load
  useEffect(() => {
    if (!token) {
      setError('Activation link is missing a valid token. Please check your email link or contact administration.');
      setIsVerifyingToken(false);
      return;
    }

    const verify = async () => {
      try {
        const res = await authApi.verifyActivationToken(token);
        if (res.data.student) {
          setStudentInfo(res.data.student);
        }
      } catch (err: any) {
        setError(
          err.response?.data?.error ||
          'This activation link is invalid or has expired. Please contact administration or request a new activation email.'
        );
      } finally {
        setIsVerifyingToken(false);
      }
    };

    verify();
  }, [token]);

  // Password validation rules
  const hasMinLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const isPasswordValid = hasMinLength && hasUpper && hasLower && hasNumber && hasSpecial;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isPasswordValid) {
      setError('Please satisfy all password security criteria before activating.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }

    setIsLoading(true);
    try {
      await authApi.activate({ token, password });
      setIsActivated(true);
      showToast('Account activated successfully! You can now sign in.', 'success');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Account activation failed. The link may have expired.');
    } finally {
      setIsLoading(false);
    }
  };

  // SUCCESS SCREEN
  if (isActivated) {
    return (
      <div className="min-h-screen bg-[#F7F8F5] flex items-center justify-center p-4 selection:bg-olive-100 selection:text-olive-900">
        <div className="max-w-md w-full bg-white p-8 sm:p-10 rounded-3xl border border-[#E5E9E4] shadow-sm text-center space-y-5 animate-fade-in">
          <div className="w-16 h-16 bg-[#EEF3EA] text-[#2E4420] rounded-3xl flex items-center justify-center mx-auto shadow-2xs border border-[#DFE8D9]">
            <CheckCircle2 className="w-8 h-8 text-[#3D5A2B]" />
          </div>
          <div>
            <Badge variant="success" size="sm" className="mb-2">Portal Security Established</Badge>
            <h2 className="text-2xl font-extrabold text-[#172018] tracking-tight">Account Activated ✓</h2>
            <p className="text-xs sm:text-sm text-[#69716A] mt-1 leading-relaxed">
              Your official KITSitude student account is ready. You can now access your dashboard, attendance, and daily assessments.
            </p>
          </div>

          <div className="bg-[#F7F8F5] p-4 rounded-2xl border border-[#E5E9E4] text-xs space-y-1.5 text-left">
            <div className="flex justify-between">
              <span className="text-[#69716A]">Student ID:</span>
              <strong className="font-mono text-[#172018]">{studentInfo?.rollNumber || 'Active'}</strong>
            </div>
            {studentInfo?.email && (
              <div className="flex justify-between">
                <span className="text-[#69716A]">Official Email:</span>
                <strong className="text-[#172018]">{studentInfo.email}</strong>
              </div>
            )}
          </div>

          <div className="pt-2">
            <Button
              onClick={() => navigate('/login')}
              size="lg"
              className="w-full font-bold bg-[#3D5A2B] hover:bg-[#2E4420] text-white shadow-xs"
            >
              Sign In to Student Portal →
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // LOADING TOKEN VERIFICATION
  if (isVerifyingToken) {
    return (
      <div className="min-h-screen bg-[#F7F8F5] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-[#E5E9E4] shadow-sm text-center space-y-4">
          <div className="w-10 h-10 border-3 border-[#EEF3EA] border-t-[#3D5A2B] rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-[#69716A]">Verifying activation security token...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8F5] flex items-center justify-center p-4 selection:bg-olive-100 selection:text-olive-900">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center">
          <BrandLogo size="md" to="/" />
        </div>

        <div className="bg-white p-6 sm:p-10 rounded-3xl border border-[#E5E9E4] shadow-sm space-y-6">
          <div>
            <Badge variant="default" size="xs" className="mb-2">Portal Security Setup</Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172018] tracking-tight">
              Activate Your Account
            </h1>
            <p className="text-xs sm:text-sm text-[#69716A] mt-1">
              {studentInfo?.fullName
                ? `Welcome, ${studentInfo.fullName}. Your account has been approved. Create your secure password below.`
                : 'Your account has been approved. Create your secure password to complete portal activation.'}
            </p>
          </div>

          {studentInfo && (
            <div className="bg-[#F7F8F5] p-3.5 rounded-2xl border border-[#E5E9E4] flex items-center justify-between text-xs">
              <div>
                <span className="text-[#69716A] block text-[11px]">Verified Student ID</span>
                <strong className="font-mono text-[#172018] text-sm">{studentInfo.rollNumber}</strong>
              </div>
              <div className="text-right">
                <span className="text-[#69716A] block text-[11px]">Official Email</span>
                <span className="text-[#172018] font-semibold">{studentInfo.email}</span>
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 font-medium space-y-2 animate-fade-in">
              <div className="flex items-center gap-2 font-bold text-rose-900">
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <span>Activation Error</span>
              </div>
              <p>{error}</p>
              <div className="pt-1">
                <Link to="/register" className="text-[#3D5A2B] font-bold hover:underline">
                  ← Request a new activation link
                </Link>
              </div>
            </div>
          )}

          {!error && (
            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                label="New Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                required
              />

              {/* Password strength checklist */}
              <div className="p-3.5 bg-[#FAFBF9] rounded-xl border border-[#DFE8D9] space-y-1.5 text-[11px]">
                <span className="font-bold text-[#69716A] block mb-1">Password Requirements:</span>
                <div className="grid grid-cols-2 gap-1">
                  <span className={hasMinLength ? 'text-[#2E4420] font-bold' : 'text-[#69716A]'}>
                    {hasMinLength ? '✓' : '○'} At least 8 characters
                  </span>
                  <span className={hasUpper ? 'text-[#2E4420] font-bold' : 'text-[#69716A]'}>
                    {hasUpper ? '✓' : '○'} Uppercase letter (A-Z)
                  </span>
                  <span className={hasLower ? 'text-[#2E4420] font-bold' : 'text-[#69716A]'}>
                    {hasLower ? '✓' : '○'} Lowercase letter (a-z)
                  </span>
                  <span className={hasNumber && hasSpecial ? 'text-[#2E4420] font-bold' : 'text-[#69716A]'}>
                    {hasNumber && hasSpecial ? '✓' : '○'} Number & Symbol (!@#$)
                  </span>
                </div>
              </div>

              <Input
                label="Confirm New Password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your new password"
                required
              />

              <div className="pt-2">
                <Button
                  type="submit"
                  size="lg"
                  isLoading={isLoading}
                  icon={<Key className="w-4 h-4" />}
                  className="w-full font-bold shadow-xs bg-[#3D5A2B] hover:bg-[#2E4420] text-white"
                >
                  Complete Account Activation
                </Button>
              </div>
            </form>
          )}

          <div className="pt-4 border-t border-[#E5E9E4] text-center text-xs">
            <Link to="/login" className="text-[#69716A] hover:text-[#172018]">
              Already activated? <strong className="text-[#3D5A2B]">Sign In →</strong>
            </Link>
          </div>
        </div>

        <p className="text-center text-xs text-[#69716A]">
          © {new Date().getFullYear()} Kamala Institute of Technology and Science. All rights reserved.
        </p>
      </div>
    </div>
  );
}
