'use client';

import { useApp } from '@/context/AppContext';
import './ToastContainer.css';

export function ToastContainer() {
  const { toasts } = useApp();

  return (
    <div id="toast-container" className="toast-container">
      {toasts.map((t) => {
        const toneClass =
          t.type === 'success'
            ? 'toast-item--success'
            : t.type === 'error'
              ? 'toast-item--error'
              : 'toast-item--info';
        return (
          <div key={t.id} className={`toast-item fade-in ${toneClass}`}>
            <div className="toast-item__title">{t.title}</div>
            <div className="toast-item__msg">{t.msg}</div>
          </div>
        );
      })}
    </div>
  );
}
