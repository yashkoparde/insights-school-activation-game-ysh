import React from 'react';
import { ToastItem } from '../game/types';

export const ToastLayer: React.FC<{ toasts: ToastItem[] }> = ({ toasts }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed right-3 top-[74px] z-50 flex flex-col gap-2 sm:right-4 sm:top-[84px]">
      {toasts.map((t) => {
        const border =
          t.tone === 'success'
            ? 'border-[#35B982]'
            : t.tone === 'warning'
              ? 'border-[#E7AD55]'
              : t.tone === 'accent'
                ? 'border-[#E60067]'
                : 'border-[#292C37]';
        const titleColor =
          t.tone === 'success'
            ? 'text-[#35B982]'
