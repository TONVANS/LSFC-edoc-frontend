// src/components/auth/LoginForm.tsx
"use client";
import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../store/useAuthStore';
import { toast } from 'sonner';
import LoginInputField from './LoginInputField';

const formContainerVariants = {
  hidden: { opacity: 0, x: 10 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
      staggerChildren: 0.06,
      delayChildren: 0.08,
    },
  },
};

const formFieldVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Sanitize callbackUrl to prevent open redirects (must start with / and not //)
  const rawCallbackUrl = searchParams.get('callbackUrl');
  let callbackUrl = (rawCallbackUrl && rawCallbackUrl.startsWith('/') && !rawCallbackUrl.startsWith('//'))
    ? rawCallbackUrl
    : '/dashboard';

  if (callbackUrl.startsWith('/login')) {
    callbackUrl = '/dashboard';
  }

  const { user, login, isLoading, isAuthenticated, initialize } = useAuthStore();

  const [empCode, setEmpCode] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShow] = useState(false);
  const [saveUser, setSaveUser] = useState(false);
  const [errors, setErrors] = useState({ empCode: '', password: '' });

  useEffect(() => {
    initialize();
  }, [initialize]);

  const getRoleTargetUrl = (userRole?: string, url?: string) => {
    const rawTarget = url && url.startsWith('/') && !url.startsWith('//') ? url : '/dashboard';
    const target = rawTarget.startsWith('/login') ? '/dashboard' : rawTarget;
    if (userRole === 'USER' && (target === '/dashboard' || target === '/dashboard/')) {
      return '/dashboard/folder';
    }
    return target;
  };

  useEffect(() => {
    if (isAuthenticated) {
      const target = getRoleTargetUrl(user?.role, callbackUrl);
      router.refresh();
      router.replace(target);
    }
  }, [isAuthenticated, user, router, callbackUrl]);

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    let isValid = true;
    const newErrors = { empCode: '', password: '' };

    if (!empCode.trim()) {
      newErrors.empCode = 'ກະລຸນາປ້ອນລະຫັດພະນັກງານ (Employee Code)';
      isValid = false;
    }

    if (!password) {
      newErrors.password = 'ກະລຸນາປ້ອນລະຫັດຜ່ານ (Password)';
      isValid = false;
    }

    setErrors(newErrors);

    if (isValid) {
      try {
        await login(empCode, password);
        const loggedInUser = useAuthStore.getState().user;
        const target = getRoleTargetUrl(loggedInUser?.role, callbackUrl);
        toast.success('ເຂົ້າສູ່ລະບົບສຳເລັດ', {
          description: 'ກຳລັງນຳທາງໄປໜ້າຫຼັກ...',
        });
        router.refresh();
        router.replace(target);
      } catch (error: any) {
        const backendMessage = error.response?.data?.message;
        const errorMessage = Array.isArray(backendMessage)
          ? backendMessage.join(', ')
          : backendMessage || 'ລະຫັດພະນັກງານ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ ກະລຸນາກວດສອບລະຫັດອີກຄັ້ງ.';
        toast.error('ລະຫັດພະນັກງານ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ', {
          description: errorMessage,
        });
      }
    }
  };

  return (
    <motion.div
      variants={formContainerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col p-6 sm:p-8 md:p-12 h-full justify-center bg-white"
    >
      {/* Top bar */}
      {/* <motion.div variants={formFieldVariants} className="flex items-center justify-between mb-8">
        <div className="ml-auto bg-white rounded-xl px-4 py-2 shadow-[0_4px_20px_rgba(200,16,46,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_6px_24px_rgba(200,16,46,0.14)]">
          <Link href="/register" className="text-xs font-semibold tracking-widest text-[#64748B]! uppercase hover:text-[#C8102E]! transition-colors">
            Register
          </Link>
        </div>
      </motion.div> */}

      {/* Heading */}
      <motion.h2
        variants={formFieldVariants}
        className="text-2xl md:text-3xl font-semibold text-[#1E293B] mb-6 md:mb-8 tracking-tight text-center sm:text-left"
      >
        Welcome Back
      </motion.h2>

      {/* Fields */}
      <form className="flex flex-col gap-5 font-lao" onSubmit={handleLogin}>
        <motion.div variants={formFieldVariants}>
          <LoginInputField
            id="empCode"
            label="ລະຫັດພະນັກງານ"
            type="text"
            placeholder="ປ້ອນລະຫັດພະນັກງານ"
            value={empCode}
            onChange={(v) => {
              setEmpCode(v);
              setErrors(prev => ({ ...prev, empCode: '' }));
            }}
            error={errors.empCode}
          />
        </motion.div>

        <motion.div variants={formFieldVariants}>
          <LoginInputField
            id="password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            value={password}
            onChange={(v) => {
              setPassword(v);
              setErrors(prev => ({ ...prev, password: '' }));
            }}
            error={errors.password}
            suffix={
              <button
                type="button"
                onClick={() => setShow(!showPassword)}
                className="hover:text-[#C8102E] transition-colors focus:outline-none cursor-pointer"
              >
                {showPassword ? <EyeOff size={18} strokeWidth={1.5} /> : <Eye size={18} strokeWidth={1.5} />}
              </button>
            }
          />
        </motion.div>

        {/* Save + Forgot */}
        <motion.div variants={formFieldVariants} className="flex items-center justify-between mt-1">
          <label className="flex items-center gap-2 cursor-pointer group">
            <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${saveUser
              ? 'bg-[#C8102E] border-[#C8102E]'
              : 'border-[#CBD5E1] bg-white group-hover:border-[#C8102E]'
              }`}>
              {saveUser && (
                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <input
              type="checkbox"
              className="hidden"
              checked={saveUser}
              onChange={(e) => setSaveUser(e.target.checked)}
            />
            <span className="text-sm text-[#64748B] select-none">Save User</span>
          </label>

          {/* <button
            type="button"
            className="text-xs font-semibold text-[#C8102E] tracking-widest uppercase hover:text-[#1B4294] transition-colors focus:outline-none cursor-pointer"
          >
            Forget Password?
          </button> */}
        </motion.div>

        {/* Submit */}
        <motion.div variants={formFieldVariants}>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-4 py-3.5 rounded-xl bg-linear-to-r from-[#C8102E] to-[#E02947] text-white font-semibold text-sm tracking-widest uppercase shadow-[0_4px_20px_rgba(200,16,46,0.25)] hover:shadow-[0_6px_28px_rgba(200,16,46,0.38)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-[0_4px_20px_rgba(200,16,46,0.25)] cursor-pointer"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Signing in...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <LogIn size={18} strokeWidth={1.5} />
                Login
              </span>
            )}
          </button>
        </motion.div>
      </form>

      {/* Footer */}
      <motion.p variants={formFieldVariants} className="text-center text-xs text-[#64748B] mt-8 md:mt-10">
        By logging in you agree to our{' '}
        <span className="text-[#C8102E] font-medium cursor-pointer hover:underline">Terms of Service</span>
        {' '}&amp;{' '}
        <span className="text-[#C8102E] font-medium cursor-pointer hover:underline">Privacy Policy</span>
      </motion.p>
    </motion.div>
  );
}
