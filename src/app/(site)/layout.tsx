// src/app/(site)/layout.tsx
import { Suspense } from 'react';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { App } from 'antd';
import ThemeProvider from '@/components/ThemeProvider';
import DashboardShell from '@/components/layout/DashboardShell';
import RoleGuard from '@/components/auth/RoleGuard';
import BorrowCartFAB from '@/components/views/borrow/BorrowCartFAB';
import FolderPrintCartFAB from '@/components/views/storage/FolderPrintCartFAB';
import DeleteCartFAB from '@/components/views/document-expired/DeleteCartFAB';

function DashboardLayoutFallback() {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-app-bg">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-primary/40 border-t-primary rounded-full animate-spin" />
        <p className="text-ink-muted font-medium text-sm font-lao">ກຳລັງໂຫຼດ...</p>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AntdRegistry>
      <ThemeProvider>
        <App>
          <Suspense fallback={<DashboardLayoutFallback />}>
            <RoleGuard>
              <DashboardShell>{children}</DashboardShell>
              <FolderPrintCartFAB />
              <BorrowCartFAB />
              <DeleteCartFAB />
            </RoleGuard>
          </Suspense>
        </App>
      </ThemeProvider>
    </AntdRegistry>
  );
}