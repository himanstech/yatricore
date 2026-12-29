import { useEffect, useRef } from 'react';

export function useModalHistory(isOpen, onClose, modalId) {
  const onCloseRef = useRef(onClose);
  const pushedRef = useRef(false);
  const closedByPopRef = useRef(false);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;

    closedByPopRef.current = false;
    pushedRef.current = true;
    const baseState = window.history.state && typeof window.history.state === 'object'
      ? window.history.state
      : {};
    window.history.pushState(
      { ...baseState, ycModal: modalId },
      '',
      window.location.href
    );

    const handlePopState = (e) => {
      if (e.state?.ycModal === modalId) return;
      closedByPopRef.current = true;
      pushedRef.current = false;
      onCloseRef.current?.();
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (
        pushedRef.current &&
        !closedByPopRef.current &&
        window.history.state?.ycModal === modalId
      ) {
        pushedRef.current = false;
        window.history.back();
      }
    };
  }, [isOpen, modalId]);
}
