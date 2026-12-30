'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import './ShareButton.css';

async function copyTextFallback(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  if (typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {}
  }
  return false;
}

export function ShareButton({ title = '', text = '', url, className = '' }) {
  const { showToast } = useApp();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleShare = async (e) => {
    e.stopPropagation();
    const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');
    if (!shareUrl) return;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: title || 'YatraCore',
          text: text || title || 'Check this out on YatraCore',
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    const ok = await copyTextFallback(shareUrl);
    if (ok) {
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
      showToast(
        'Link Copied',
        title ? `Share link for "${title}" copied to clipboard.` : 'Link copied to clipboard.',
        'success'
      );
    } else {
      showToast('Copy Failed', 'Could not copy the link automatically.', 'error');
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label={copied ? 'Link copied' : 'Share'}
      className={`share-pill-btn ${copied ? 'share-pill-btn--copied' : ''} ${className}`}
    >
      {copied ? <Check size={14} strokeWidth={2.5} /> : <Share2 size={14} />}
      <span>{copied ? 'Copied' : 'Share'}</span>
    </button>
  );
}
