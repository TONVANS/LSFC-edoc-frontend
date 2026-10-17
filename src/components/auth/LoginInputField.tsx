// src/components/auth/LoginInputField.tsx
'use client';
interface LoginInputFieldProps {
  id: string;
  label: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  suffix?: React.ReactNode;
  error?: string; // เพิ่ม property error ใน Interface เพื่อแก้ไข TypeScript Error
}

export default function LoginInputField({ id, label, type = 'text', placeholder, value, onChange, suffix, error }: LoginInputFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between items-baseline">
        <label htmlFor={id} className="text-sm font-medium text-[#1E293B]">
          {label}
        </label>
        {/* แสดงข้อความ Error ด้านขวาของ Label */}
        {error && <span className="text-xs text-[#B81D24] font-medium animate-pulse">{error}</span>}
      </div>
      <div className="relative">
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          // เปลี่ยนสีขอบเป็นสีแดงหากมี Error
          className={`w-full border ${error ? 'bg-[#FDF2F2] border-[#FCD3D3] focus:border-[#B81D24]/40 focus:ring-[#B81D24]/15' : 'bg-[#F4F6FA] border-transparent hover:border-[#C8102E]/15 focus:bg-white focus:border-[#C8102E]/40 focus:ring-[#C8102E]/15'} rounded-xl px-4 py-3 pr-11 text-[#1E293B] placeholder:text-[#64748B] text-sm focus:outline-none focus:ring-4 transition-all duration-200`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}
