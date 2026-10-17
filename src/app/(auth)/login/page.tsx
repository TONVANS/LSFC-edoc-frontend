// src/app/(auth)/login/page.tsx
'use client';

import { Suspense } from 'react';
import { motion } from 'framer-motion';
import LoginForm from "@/components/auth/LoginForm";
import BrandPanel from "@/components/auth/BrandPanel";

export default function LoginPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.52,
        ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
      }}
      className="relative z-10 w-full max-w-5xl bg-white shadow-[0_8px_40px_rgba(200,16,46,0.08)] rounded-2xl overflow-hidden flex flex-col md:grid md:grid-cols-[1fr_1.1fr]"
    >
      <BrandPanel />
      <Suspense fallback={
        <div className="flex flex-col p-6 sm:p-8 md:p-12 h-full justify-center bg-white items-center min-h-[400px]">
          <div className="w-8.5 h-8.5 border-4 border-[#C8102E]/20 border-t-[#C8102E] rounded-full animate-spin" />
        </div>
      }>
        <LoginForm />
      </Suspense>
    </motion.div>
  );
}
