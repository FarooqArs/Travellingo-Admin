import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2, ShieldCheck, KeyRound } from 'lucide-react';
import { useAuth, NotStaffError } from '../context/AuthContext';
import BrandSlider from '../components/BrandSlider';
import Logo from '../assets/logo.png';

export default function Login() {
  const { login, verifyMfa } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const dest = location.state?.from?.pathname || '/dashboard';

  // Optional dev convenience: prefill from a gitignored .env.development.local
  // (VITE_DEV_EMAIL / VITE_DEV_PASSWORD). Empty in any real build.
  const [email, setEmail] = useState(import.meta.env.VITE_DEV_EMAIL || '');
  const [password, setPassword] = useState(import.meta.env.VITE_DEV_PASSWORD || '');
  const [showPwd, setShowPwd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [field, setField] = useState(''); // 'email' | 'password'

  const [mfaToken, setMfaToken] = useState(null);
  const [code, setCode] = useState('');

  const clearError = () => {
    if (error) setError('');
    if (field) setField('');
  };
  const emailInvalid = Boolean(error) && !mfaToken && (field === 'email' || field === '');
  const pwdInvalid = Boolean(error) && !mfaToken && (field === 'password' || field === '');

  const fail = (err) => {
    if (err instanceof NotStaffError) setError('This account doesn’t have admin access.');
    else if (err?.status === 401) {
      setError(err?.data?.error || 'Incorrect email or password.');
      setField(err?.data?.field || '');
    } else if (err?.status === 429) setError('Too many attempts. Please wait a moment and try again.');
    else setError('Something went wrong. Please try again.');
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (busy) return;
    setBusy(true);
    clearError();
    try {
      if (mfaToken) {
        await verifyMfa(mfaToken, code.trim());
        navigate(dest, { replace: true });
      } else {
        const res = await login(email.trim(), password);
        if (res.mfaRequired) setMfaToken(res.mfaToken);
        else navigate(dest, { replace: true });
      }
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const inputWrap = (invalid) =>
    `flex items-center gap-2.5 w-full rounded-xl border bg-white px-3.5 py-3 transition focus-within:ring-2 ${
      invalid
        ? 'border-red-400 focus-within:border-red-500 focus-within:ring-red-100'
        : 'border-gray-200 focus-within:border-[#0065FE] focus-within:ring-blue-100'
    }`;

  return (
    <div className="flex w-screen h-screen overflow-hidden bg-white font-sans">
      {/* Left: photo slider */}
      <div className="relative hidden lg:block flex-1 h-full overflow-hidden">
        <BrandSlider />
      </div>

      {/* Right: login panel */}
      <div className="relative w-full lg:w-[48%] xl:w-[42%] 2xl:w-[38%] h-full bg-white shadow-[-10px_0_40px_rgba(0,0,0,0.06)] flex flex-col">
        <div className="flex justify-end items-center gap-1.5 px-8 sm:px-12 pt-6 shrink-0">
          <ShieldCheck className="w-4 h-4 text-[#0065FE]" />
          <p className="text-[13px] text-[#808080] font-medium">Staff access only</p>
        </div>

        <div className="blue-scrollbar flex-1 overflow-y-auto px-8 sm:px-12 flex flex-col justify-center">
          <div className="w-full max-w-[420px] mx-auto py-6">
            <div className="flex items-center gap-2.5 mb-7">
              <img src={Logo} className="h-[42px]" alt="Travellingo" />
              <span className="text-[12px] font-bold text-[#0065FE] bg-[#EAF2FF] rounded-full px-2.5 py-1">
                Admin
              </span>
            </div>

            <h3 className="text-[28px] font-bold text-[#111827] mb-1.5">
              {mfaToken ? 'Two-factor verification' : 'Welcome back 👋'}
            </h3>
            <p className="text-[15px] text-[#808080] mb-7">
              {mfaToken
                ? 'Enter the 6-digit code from your authenticator app.'
                : 'Sign in to the Travellingo admin console.'}
            </p>

            {!mfaToken ? (
              <form onSubmit={handleSubmit}>
                <label className="text-[14px] font-semibold text-[#111827] mb-1.5 block">Email</label>
                <div className={`${inputWrap(emailInvalid)} mb-5`}>
                  <Mail className="w-[18px] h-[18px] text-[#9CA3AF] shrink-0" />
                  <input
                    type="email"
                    name="email"
                    autoComplete="username"
                    autoFocus
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearError();
                    }}
                    placeholder="you@travellingo.com"
                    className="flex-1 min-w-0 bg-transparent outline-none text-[14px] text-gray-900 placeholder:text-[#98A2B3]"
                  />
                </div>

                <label className="text-[14px] font-semibold text-[#111827] mb-1.5 block">Password</label>
                <div className={`${inputWrap(pwdInvalid)} mb-2`}>
                  <Lock className="w-[18px] h-[18px] text-[#9CA3AF] shrink-0" />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearError();
                    }}
                    placeholder="Enter your password"
                    className="flex-1 min-w-0 bg-transparent outline-none text-[14px] text-gray-900 placeholder:text-[#98A2B3]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((s) => !s)}
                    className="text-[#9CA3AF] hover:text-[#334155] cursor-pointer"
                  >
                    {showPwd ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                  </button>
                </div>

                <div className="text-right mb-5">
                  <span className="text-[13px] text-[#9CA3AF]">
                    Forgot password? <span className="text-[#0065FE] font-semibold">Ask an Owner</span>
                  </span>
                </div>

                {error && <p className="text-[13px] text-red-600 mb-4">{error}</p>}

                <button
                  type="submit"
                  disabled={busy}
                  className="flex items-center justify-center gap-2 w-full py-3 bg-[#0065FE] hover:bg-[#0052cc] disabled:opacity-60 text-white rounded-xl text-[16px] font-semibold transition shadow-sm cursor-pointer"
                >
                  {busy ? (
                    <>
                      <Loader2 className="w-[18px] h-[18px] animate-spin" /> Please wait…
                    </>
                  ) : (
                    'Sign in'
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmit}>
                <label className="text-[14px] font-semibold text-[#111827] mb-1.5 block">
                  Authentication code
                </label>
                <div className={`${inputWrap(false)} mb-4`}>
                  <KeyRound className="w-[18px] h-[18px] text-[#9CA3AF] shrink-0" />
                  <input
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    autoFocus
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="flex-1 min-w-0 bg-transparent outline-none text-[16px] tracking-[0.3em] text-gray-900 placeholder:tracking-normal placeholder:text-[#98A2B3]"
                  />
                </div>

                {error && <p className="text-[13px] text-red-600 mb-4">{error}</p>}

                <button
                  type="submit"
                  disabled={busy || code.length < 6}
                  className="flex items-center justify-center gap-2 w-full py-3 bg-[#0065FE] hover:bg-[#0052cc] disabled:opacity-50 text-white rounded-xl text-[16px] font-semibold transition shadow-sm cursor-pointer"
                >
                  {busy ? (
                    <>
                      <Loader2 className="w-[18px] h-[18px] animate-spin" /> Verifying…
                    </>
                  ) : (
                    'Verify & continue'
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMfaToken(null);
                    setCode('');
                    clearError();
                  }}
                  className="w-full mt-3 text-[13px] font-medium text-[#64748B] hover:text-[#334155] cursor-pointer"
                >
                  ← Back to sign in
                </button>
              </form>
            )}

            <p className="flex items-center justify-center gap-1.5 text-center text-[12.5px] text-[#9CA3AF] mt-8">
              <ShieldCheck className="w-4 h-4" />
              Protected area · all actions are logged
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
