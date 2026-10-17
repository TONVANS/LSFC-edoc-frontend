export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 md:p-8 relative overflow-hidden bg-[#F4F6FA]">
      {/* Ambient blur orbs for depth (Crimson + a faint Royal Blue accent) */}
      <div className="absolute top-[-10%] left-[-5%] w-72 h-72 md:w-[480px] md:h-[480px] bg-[#C8102E]/10 rounded-full filter blur-[90px] md:blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-5%] w-[300px] h-[300px] md:w-[520px] md:h-[520px] bg-[#E02947]/10 rounded-full filter blur-[100px] md:blur-[130px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-40 h-40 md:w-64 md:h-64 bg-[#1B4294]/5 rounded-full filter blur-[80px] md:blur-[100px] pointer-events-none" />
      {children}
    </main>
  );
}
