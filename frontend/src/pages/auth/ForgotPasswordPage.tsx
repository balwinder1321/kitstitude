import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import BrandLogo from '../../components/ui/BrandLogo';
import Badge from '../../components/ui/Badge';
import { Mail, ArrowLeft } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await authApi.forgotPassword({ email });
    } catch {
      // Intentionally show generic message for security
    }
    setIsSubmitted(true);
    setIsLoading(false);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-surface-canvas flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 sm:p-10 rounded-3xl border border-border shadow-md text-center space-y-4 animate-fade-in">
          <div className="w-16 h-16 bg-olive-100 text-olive-800 rounded-3xl flex items-center justify-center mx-auto shadow-2xs">
            <Mail className="w-8 h-8" />
          </div>
          <Badge variant="default" size="sm">Reset Link Dispatched</Badge>
          <h2 className="text-2xl font-extrabold text-brown-950">Check Your Email</h2>
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
            If an authorized account is linked to <strong className="text-brown-900">{email}</strong>, a password reset link has been delivered to your inbox.
          </p>
          <div className="pt-3">
            <Link to="/login">
              <Button variant="outline" size="md" className="w-full">
                Back to Sign In
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-canvas flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <BrandLogo size="md" to="/" />
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-border shadow-[var(--shadow-card)] space-y-5">
          <div>
            <Badge variant="default" size="xs" className="mb-2">Account Recovery</Badge>
            <h1 className="text-2xl font-extrabold text-brown-950 tracking-tight">Forgot Password</h1>
            <p className="text-xs sm:text-sm text-text-secondary mt-1">
              Enter your registered @kits.ac.in college email address to receive reset instructions.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="College Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. 23cse001@kits.ac.in"
              required
            />

            <div className="pt-2">
              <Button
                type="submit"
                size="lg"
                isLoading={isLoading}
                icon={<Mail className="w-4 h-4" />}
                className="w-full font-bold shadow-md"
              >
                Send Password Reset Link
              </Button>
            </div>
          </form>

          <div className="pt-4 border-t border-border text-center">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-olive-700 font-bold hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Student Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
