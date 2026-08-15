import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate, Link } from 'react-router-dom';
import { CalendarDays, Mail, Lock, ShieldCheck, ArrowRight, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const Login = () => {
  const { loginStepOne, loginStepTwoVerifyOTP } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1 = Credentials, 2 = OTP
  const [loading, setLoading] = useState(false);

  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      return toast.error('Please fill in all credentials.');
    }

    setLoading(true);
    try {
      const data = await loginStepOne(email, password);
      if (data.token) {
        toast.success('Welcome back Admin!');
        navigate('/dashboard');
      } else {
        toast.success('OTP code sent successfully to your email.');
        setStep(2);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      return toast.error('Please enter a valid 6-digit OTP.');
    }

    setLoading(true);
    try {
      await loginStepTwoVerifyOTP(email, otp);
      toast.success('Verification successful! Welcome.');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    try {
      await loginStepOne(email, password);
      toast.success('A new OTP has been sent to your email.');
    } catch (error) {
      toast.error('Resend failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 px-4 py-12">
      <div className="flex items-center space-x-3 text-white mb-8 text-center">
        <div className="bg-primary-500 p-2.5 rounded-2xl shadow-lg">
          <CalendarDays className="h-6 w-6" />
        </div>
        <span className="font-extrabold text-sm xs:text-base sm:text-lg tracking-wider">LEAVE MANAGEMENT SYSTEM</span>
      </div>

      <div className="w-full max-w-md bg-white/10 dark:bg-slate-900/40 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl relative">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-extrabold text-white">
            {step === 1 ? 'Welcome Back' : 'Security Verification'}
          </h2>
          <p className="text-xs text-slate-350 mt-2">
            {step === 1 
              ? 'Enter your enterprise credentials to access your account' 
              : `Enter the 6-digit OTP code sent to ${email}`}
          </p>
        </div>

        {step === 1 ? (
          <form onSubmit={handleCredentialsSubmit} className="space-y-5">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-2">Corporate Email</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Mail className="h-5 w-5" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-slate-800/40 border border-slate-700/60 focus:border-primary-500 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none transition duration-200"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-2">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Lock className="h-5 w-5" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-800/40 border border-slate-700/60 focus:border-primary-500 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none transition duration-200"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-550 hover:bg-primary-600 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg shadow-primary-500/20 disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              {!loading && <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />}
            </button>

            <div className="text-center mt-6">
              <p className="text-xs text-slate-350">
                Don't have an account?{' '}
                <Link to="/register" className="text-primary-400 hover:text-primary-300 font-semibold hover:underline">
                  Sign Up
                </Link>
              </p>
            </div>
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit} className="space-y-6">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-2">OTP Verification Code</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full bg-slate-800/40 border border-slate-700/60 focus:border-primary-500 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder-slate-500 text-center tracking-widest text-lg font-bold focus:outline-none transition duration-200"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-550 hover:bg-emerald-600 bg-emerald-600 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{loading ? 'Verifying...' : 'Verify OTP'}</span>
            </button>

            <div className="flex items-center justify-between mt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs font-semibold text-slate-300 hover:text-white transition duration-200"
              >
                Back to credentials
              </button>
              
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={loading}
                className="text-xs font-semibold text-primary-400 hover:text-primary-300 flex items-center space-x-1.5 transition duration-200 disabled:opacity-55"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Resend OTP</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
