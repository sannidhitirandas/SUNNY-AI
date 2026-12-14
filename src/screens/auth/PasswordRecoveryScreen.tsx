import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { SunnyAuthHero } from '@/components/brand/SunnyAuthHero';
import { AppInput } from '@/components/ui/AppInput';
import { AppButton } from '@/components/ui/AppButton';

export const PasswordRecoveryScreen: React.FC = () => {
  const { completePasswordRecovery, logout } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdatePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Choose a password with at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const result = await completePasswordRecovery(password);
    setLoading(false);
    if (!result.success) setError(result.error || 'Unable to update your password.');
  };

  return (
    <div className="sunny-recovery-screen sunny-auth-screen relative flex min-h-[100dvh] w-full flex-col justify-center overflow-x-hidden overflow-y-auto px-6 py-12">
      <style>{`
        .sunny-recovery-screen { isolation:isolate; background:radial-gradient(ellipse at 50% 12%,#381A60 0%,#25103F 44%,#12051F 100%); }
        .sunny-recovery-card .sunny-app-button { background:linear-gradient(135deg,#F0ABFC,#D946EF) !important; color:#25103F !important; box-shadow:0 10px 28px -12px rgba(217,70,239,.55) !important; }
        .sunny-recovery-content { position:relative; z-index:1; width:100%; max-width:24rem; margin:0 auto; }
        .sunny-recovery-card {
          background:linear-gradient(145deg,rgba(35,23,58,.9),rgba(19,12,35,.92)); border:1px solid rgba(190,151,239,.36);
          box-shadow:0 26px 72px -28px rgba(0,0,0,.62),inset 0 1px 0 rgba(255,255,255,.1),0 0 36px rgba(123,76,184,.12);
          -webkit-backdrop-filter:blur(22px) saturate(1.15); backdrop-filter:blur(22px) saturate(1.15);
        }
        .sunny-recovery-content h1,.sunny-recovery-content p,.sunny-recovery-card label { text-shadow:0 2px 12px rgba(10,4,26,.55); }
        .sunny-recovery-card label { color:rgba(255,255,255,.96); }
        .sunny-recovery-card .sunny-app-field {
          color:#fff; background:rgba(16,10,31,.48); border-color:rgba(190,151,239,.34);
          box-shadow:inset 0 1px 0 rgba(255,255,255,.08);
          -webkit-backdrop-filter:blur(8px); backdrop-filter:blur(8px);
        }
        .sunny-recovery-card .sunny-app-field::placeholder { color:rgba(222,207,243,.72); }
        .sunny-recovery-card .sunny-app-field:focus {
          border-color:rgba(217,70,239,.9); box-shadow:0 0 0 3px rgba(217,70,239,.13);
        }
        .sunny-recovery-card input:focus { outline:none; }
      `}
        /* Pastel glass refresh: retain password validation and recovery actions. */
        .sunny-recovery-screen { background:radial-gradient(ellipse at 12% 8%,#FCE7F3 0%,transparent 42%),radial-gradient(ellipse at 88% 18%,#DBEAFE 0%,transparent 38%),linear-gradient(145deg,#F8F4FF 0%,#FDF2F8 52%,#EEF2FF 100%); }
        .sunny-recovery-content h1 { color:#34234D!important; text-shadow:none!important; }
        .sunny-recovery-content > p { color:#6D5B83!important; text-shadow:none!important; }
        .sunny-recovery-card { background:rgba(255,255,255,.78); border-color:rgba(167,139,250,.32); box-shadow:0 24px 64px -30px rgba(91,65,130,.28),inset 0 1px 0 rgba(255,255,255,.92); }
        .sunny-recovery-card label { color:#45345D!important; text-shadow:none!important; }
        .sunny-recovery-card .sunny-app-field { color:#34234D; background:rgba(255,255,255,.9); border-color:rgba(167,139,250,.34); }
        .sunny-recovery-card .sunny-app-field::placeholder { color:#9A8BAE; }
        .sunny-recovery-card .sunny-app-field:focus { border-color:#A78BFA; box-shadow:0 0 0 3px rgba(167,139,250,.18); }
        .sunny-recovery-card .sunny-app-button:not([data-variant="ghost"]) { background:linear-gradient(120deg,#C4B5FD,#E9A8D4)!important;color:#34234D!important; }
        @media(max-width:480px){.sunny-recovery-screen{padding-left:1rem;padding-right:1rem;padding-top:2rem;padding-bottom:2rem;}.sunny-recovery-card{border-radius:1.4rem;}}

      </style>
      <div className="sunny-recovery-content">
        <SunnyAuthHero
          compact
          title="Choose a new password"
          description="Your recovery link is ready. Set a new password to continue."
        />
        <form onSubmit={handleUpdatePassword} className="sunny-recovery-card space-y-1 rounded-3xl p-5">
          <AppInput
            label="New Password"
            placeholder="At least 6 characters"
            value={password}
            onChangeText={setPassword}
            isPassword
          />
          <AppInput
            label="Confirm New Password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            isPassword
          />
          {error && <p className="py-1 text-xs font-medium text-[#FF8D9A]">{error}</p>}
          <AppButton
            title="Update Password"
            onPress={handleUpdatePassword}
            loading={loading}
            variant="primary"
            size="large"
            fullWidth
          />
          <AppButton
            title="Cancel and sign out"
            onPress={() => void logout()}
            variant="ghost"
            fullWidth
          />
        </form>
      </div>
    </div>
  );
};
