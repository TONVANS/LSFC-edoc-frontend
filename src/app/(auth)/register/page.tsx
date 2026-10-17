// src/app/(auth)/register/page.tsx
import RegisterForm from "@/components/auth/RegisterForm"
import BrandPanel from "@/components/auth/BrandPanel"

export default function RegisterPage() {
  return (
    <div className="relative z-10 w-full max-w-5xl bg-white shadow-[0_8px_40px_rgba(200,16,46,0.08)] rounded-2xl overflow-hidden flex flex-col md:grid md:grid-cols-[1fr_1.1fr]">
      <BrandPanel />
      <RegisterForm />
    </div>
  );
}
