'use client';

import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { Badge } from 'antd';
import { useFolderPrintCartStore } from '@/store/useFolderPrintCartStore';
import dynamic from 'next/dynamic';
import { cn } from '@/lib/utils';
import { tokens } from '@/lib/theme-tokens';

// The drawer (forms, pickers, print helpers) is only downloaded when the cart is opened.
const loadDrawer = () => import('@/components/views/storage/FolderPrintCartDrawer');
const FolderPrintCartDrawer = dynamic(loadDrawer, { ssr: false });

export default function FolderPrintCartFAB() {
  const { items } = useFolderPrintCartStore();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  const itemCount = items.length;

  if (itemCount === 0) {
    return null;
  }

  return (
    <>
      <div
        className={cn(
          "fixed bottom-28 right-8 z-40 transition-all duration-300",
          itemCount > 0 ? "scale-100 opacity-100 translate-y-0" : "scale-50 opacity-0 translate-y-10 pointer-events-none"
        )}
      >
        <Badge count={itemCount} offset={[-4, 4]} color={tokens.secondary}>
          <button
            onClick={() => { setHasOpened(true); setIsDrawerOpen(true); }}
            onPointerEnter={() => void loadDrawer()}
            onFocus={() => void loadDrawer()}
            className="w-16 h-16 bg-linear-to-r from-primary to-primary-light rounded-full flex items-center justify-center text-white shadow-xl shadow-primary/30 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer border-none outline-none group"
            aria-label="Open Folder Tag Print Cart"
            title="ກະຕ່າພິມ Tag ແຟ້ມ"
          >
            <Printer size={28} className="group-hover:scale-110 transition-transform duration-300" />
          </button>
        </Badge>
      </div>

      {hasOpened && (
        <FolderPrintCartDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
        />
      )}
    </>
  );
}
