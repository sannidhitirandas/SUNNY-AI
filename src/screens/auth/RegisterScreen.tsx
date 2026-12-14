import React, { useState } from 'react';
import { Mail } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { usePreferences } from '@/context/PreferencesContext';
import { SunnyAuthHero } from '@/components/brand/SunnyAuthHero';
import { AppInput } from '@/components/ui/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { validateRegistrationFields } from '@/lib/authValidation';

interface RegisterScreenProps {
  onRegisterSuccess: () => void;
  onNavigateToLogin: () => void;
  registerHardwareBackHandler: (handler: (() => boolean) | null) => void;
}

// Fixed positions so the sky looks the same every time (no layout jumps).
const SPARKLES: Array<{ left: string; top: string; size: number; delay: number; duration: number }> = [
  { left: '10%', top: '12%', size: 3, delay: 0.2, duration: 3.2 },
  { left: '27%', top: '7%', size: 2, delay: 1.1, duration: 2.8 },
  { left: '73%', top: '9%', size: 3, delay: 0.7, duration: 3.4 },
  { left: '90%', top: '19%', size: 2, delay: 1.5, duration: 3.0 },
  { left: '5%', top: '41%', size: 2, delay: 0.9, duration: 3.6 },
  { left: '95%', top: '47%', size: 3, delay: 0.4, duration: 2.9 },
  { left: '13%', top: '73%', size: 2, delay: 1.8, duration: 3.1 },
  { left: '87%', top: '79%', size: 2, delay: 1.2, duration: 3.3 },
];

export const RegisterScreen: React.FC<RegisterScreenProps> = ({
  onRegisterSuccess,
  onNavigateToLogin,
  registerHardwareBackHandler,
}) => {
  const { register } = useAuth();
  const { completeOnboarding, updatePreferredName } = usePreferences();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmationRequired, setConfirmationRequired] = useState(false);

  React.useEffect(() => {
    registerHardwareBackHandler(() => {
      onNavigateToLogin();
      return true;
    });
    return () => registerHardwareBackHandler(null);
  }, [onNavigateToLogin, registerHardwareBackHandler]);

  const handleRegister = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    const validationError = validateRegistrationFields({ name, email, password, confirmPassword });
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const res = await register(name, email, password);
      if (!res.success) {
        setError(res.error || 'Registration failed.');
        return;
      }

      await updatePreferredName(name.trim());
      if (res.requiresEmailConfirmation) {
        setConfirmationRequired(true);
        return;
      }

      await completeOnboarding();
      onRegisterSuccess();
    } catch {
      setError('Sunny could not reach the authentication service. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reg-screen sunny-auth-screen relative min-h-[100dvh] w-full overflow-x-hidden overflow-y-auto">
      <style>{`
        .reg-screen {
          isolation: isolate;
          background: radial-gradient(ellipse at 50% 12%, #381A60 0%, #25103F 44%, #12051F 100%);
        }
        .reg-cta .sunny-app-button { background: linear-gradient(135deg,#F0ABFC,#D946EF) !important; color: #25103F !important; box-shadow: 0 10px 28px -12px rgba(217,70,239,.55) !important; }
        .reg-cta .sunny-app-button:hover { background: linear-gradient(135deg,#F5D0FE,#F0ABFC) !important; }
        .reg-screen .sunny-auth-shell { position: relative; z-index: 2; }
        .reg-screen .reg-hero { position: relative; z-index: 3; }
        .reg-hero h1, .reg-card label { text-shadow: 0 2px 12px rgba(10,4,26,.55); }
        .reg-hero p { text-shadow: 0 2px 10px rgba(10,4,26,.5); }
        .reg-sparkle {
          position: absolute;
          border-radius: 9999px;
          background: #D946EF;
          box-shadow: 0 0 8px 1px rgba(218, 199, 169, 0.32);
          opacity: 0;
          pointer-events: none;
          animation: reg-twinkle var(--sparkle-duration) ease-in-out var(--sparkle-delay) infinite;
        }
        .reg-halo {
          position: absolute;
          inset: -36px;
          border-radius: 9999px;
          background: radial-gradient(circle, rgba(218, 199, 169, 0.18) 0%, rgba(190, 176, 155, 0.06) 45%, rgba(218, 199, 169, 0) 72%);
          animation: reg-halo-pulse 3.4s ease-in-out infinite;
          pointer-events: none;
        }
        .reg-card {
          background: linear-gradient(145deg, rgba(35, 23, 58, .88), rgba(19, 12, 35, .9));
          border: 1px solid rgba(190, 151, 239, 0.36);
          box-shadow: 0 26px 72px -28px rgba(0, 0, 0, .62), 0 1px 0 rgba(255,255,255,.1) inset, 0 0 36px rgba(123,76,184,.12);
          -webkit-backdrop-filter: blur(22px) saturate(1.15);
          backdrop-filter: blur(22px) saturate(1.15);
          animation: reg-fade-up 0.7s ease-out 0.15s both;
        }
        .reg-card label { color: rgba(255,255,255,.96); }
        .reg-card .sunny-app-field {
          color: #fff;
          background: rgba(16,10,31,.48);
          border-color: rgba(190,151,239,.34);
          box-shadow: 0 1px 0 rgba(255,255,255,.08) inset;
          -webkit-backdrop-filter: blur(8px);
          backdrop-filter: blur(8px);
        }
        .reg-card .sunny-app-field::placeholder { color: rgba(222,207,243,.72); }
        .reg-card .sunny-app-field:focus {
          border-color: rgba(217,70,239,.9);
          box-shadow: 0 0 0 3px rgba(217,70,239,.13);
        }
        .reg-card input:focus { outline: none; }
        .reg-hero {
          animation: reg-fade-up 0.7s ease-out both;
        }
        .reg-cta {
          border-radius: 0.875rem;
          box-shadow: 0 10px 26px -12px rgba(218, 199, 169, 0.28);
        }
        @keyframes reg-fade-up {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes reg-halo-pulse {
          0%, 100% { transform: scale(1);    opacity: 0.85; }
          50%      { transform: scale(1.12); opacity: 1; }
        }
        @keyframes reg-twinkle {
          0%, 100% { opacity: 0;   transform: scale(0.6); }
          50%      { opacity: 0.9; transform: scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          .reg-hero, .reg-card, .reg-halo { animation: none !important; }
          .reg-sparkle { animation: none !important; opacity: 0.45; }
        }
      `}
        /* Pastel glass refresh: preserve registration, verification and back navigation. */
        .reg-screen { background:radial-gradient(ellipse at 12% 8%,#FCE7F3 0%,transparent 42%),radial-gradient(ellipse at 88% 18%,#DBEAFE 0%,transparent 38%),linear-gradient(145deg,#F8F4FF 0%,#FDF2F8 52%,#EEF2FF 100%); }
        .reg-card { background:rgba(255,255,255,.78); border-color:rgba(167,139,250,.32); box-shadow:0 24px 64px -30px rgba(91,65,130,.28),inset 0 1px 0 rgba(255,255,255,.92); }
        .reg-hero h1,.reg-card label { color:#34234D!important; text-shadow:none!important; }
        .reg-hero p { color:#6D5B83!important; text-shadow:none!important; }
        .reg-card label { color:#45345D!important; }
        .reg-card .sunny-app-field { color:#34234D; background:rgba(255,255,255,.9); border-color:rgba(167,139,250,.34); box-shadow:inset 0 1px 2px rgba(75,55,110,.05); }
        .reg-card .sunny-app-field::placeholder { color:#9A8BAE; }
        .reg-card .sunny-app-field:focus { border-color:#A78BFA; box-shadow:0 0 0 3px rgba(167,139,250,.18); }
        .reg-cta .sunny-app-button { background:linear-gradient(120deg,#C4B5FD,#E9A8D4)!important; color:#34234D!important; box-shadow:0 10px 24px -12px rgba(139,92,246,.38)!important; }
        .reg-cta .sunny-app-button:hover { background:linear-gradient(120deg,#DDD6FE,#FBCFE8)!important; }
        .reg-screen .mt-6 { color:#76658C!important; }
        .reg-screen .mt-6 button { color:#8058B5!important; }
        .reg-sparkle { background:#B69AE8; box-shadow:0 0 10px rgba(182,154,232,.45); }
        @media(max-width:480px){ .reg-screen .sunny-auth-shell{padding-left:1rem;padding-right:1rem;padding-top:2rem;padding-bottom:2rem;} .reg-card{border-radius:1.4rem;} }

      </style>

      {SPARKLES.map((sparkle, index) => (
        <span
          key={index}
          className="reg-sparkle"
          aria-hidden="true"
          style={
            {
              left: sparkle.left,
              top: sparkle.top,
              width: sparkle.size,
              height: sparkle.size,
              '--sparkle-delay': `${sparkle.delay}s`,
              '--sparkle-duration': `${sparkle.duration}s`,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Inline width keeps the column narrow on desktop even if global CSS overrides utility classes. */}
      <div
        className="sunny-auth-shell relative mx-auto flex min-h-[100dvh] flex-col justify-center px-5 py-10"
        style={{ width: '100%', maxWidth: '26rem' }}
      >
        <SunnyAuthHero
          compact
          className="reg-hero"
          title={confirmationRequired ? 'Check your inbox' : 'Join Sunny'}
          description={confirmationRequired
            ? 'One quick step and your little corner of sunshine is ready.'
            : 'Create your secure Sunny account.'}
        />

        <div className="reg-card sunny-auth-card rounded-3xl p-5 sm:p-6">
          <form onSubmit={handleRegister} autoComplete="on" className="space-y-1">
            {!confirmationRequired && (
              <>
                <AppInput
                  label="What should Sunny call you?"
                  placeholder="e.g. Alex, Sam, Sunshine"
                  value={name}
                  onChangeText={(text) => {
                    setName(text);
                    if (error) setError('');
                  }}
                  autoCapitalize="words"
                  autoComplete="nickname"
                />

                <AppInput
                  label="Email Address"
                  placeholder="sunshine@example.com"
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (error) setError('');
                  }}
                  keyboardType="email-address"
                  autoComplete="username"
                />

                <AppInput
                  label="Password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (error) setError('');
                  }}
                  isPassword
                  autoComplete="new-password"
                />

                <AppInput
                  label="Confirm Password"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    if (error) setError('');
                  }}
                  isPassword
                  autoComplete="new-password"
                />

                {error && (
                  <p role="alert" className="py-1 text-sm font-medium text-[#FF8D9A]">{error}</p>
                )}

                <div className="pt-2">
                  <div className="reg-cta">
                    <AppButton
                      title="Create Account"
                      onPress={handleRegister}
                      loading={loading}
                      variant="primary"
                      size="large"
                      fullWidth
                    />
                  </div>
                </div>
              </>
            )}

            {confirmationRequired && (
              <>
                <div
                  className="my-2 flex items-start gap-3 rounded-2xl border border-[#A8D9A0]/30 bg-[#A8D9A0]/10 p-4"
                  role="status"
                >
                  <Mail size={20} className="mt-0.5 shrink-0 text-[#A8D9A0]" />
                  <p className="text-sm leading-relaxed text-[#A8D9A0]">
                    Account created. Check {email.trim()} for a verification link. After verifying, return here and sign in below.
                  </p>
                </div>
                <div className="pt-3">
                  <div className="reg-cta">
                    <AppButton
                      title="Continue to Sign In"
                      onPress={onNavigateToLogin}
                      variant="primary"
                      size="large"
                      fullWidth
                    />
                  </div>
                </div>
              </>
            )}
          </form>
        </div>

        <div className="mt-6 text-center text-sm text-[#D6C2F2]">
          Already have an account?{' '}
          <button
            type="button"
            onClick={onNavigateToLogin}
            className="ml-1 cursor-pointer font-bold text-[#F0ABFC] hover:underline"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};