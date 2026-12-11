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
            : t.tone === 'warning'
              ? 'text-[#E7AD55]'
              : t.tone === 'accent'
                ? 'text-[#FF2D85]'
                : 'text-[#F5F5F7]';

        return (
          <div
            key={t.id}
            className={`animate-toast-in min-w-[230px] max-w-[300px] border bg-[#12141C] px-4 py-3 ${border}`}
          >
            <p className={`font-mono-game text-xs font-semibold uppercase tracking-wide ${titleColor}`}>
              {t.title}
            </p>
            {t.detail && <p className="mt-0.5 text-xs text-[#E4E4E7]">{t.detail}</p>}
          </div>
        );
      })}
    </div>
  );
};
