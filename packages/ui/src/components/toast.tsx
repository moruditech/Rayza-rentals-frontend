'use client';

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { cx } from '../cx';

type ShowToast = (message: string, tone?: 'default' | 'bad') => void;

const ToastContext = createContext<ShowToast | null>(null);
const TOAST_MS = 4200;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<{ id: number; message: string; bad: boolean }[]>([]);
  const nextId = useRef(0);

  const show = useCallback<ShowToast>((message, tone) => {
    const id = nextId.current++;
    setToasts((current) => [...current, { id, message, bad: tone === 'bad' }]);
    setTimeout(() => setToasts((current) => current.filter((t) => t.id !== id)), TOAST_MS);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toast-host" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={cx('tst', toast.bad && 'bad')}>
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ShowToast {
  const show = useContext(ToastContext);
  if (!show) throw new Error('useToast needs a ToastProvider');
  return show;
}
