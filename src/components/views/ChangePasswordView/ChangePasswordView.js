'use client';

import { useEffect } from 'react';
import { AccountSettingsView } from '@/components/views/AccountSettingsView/AccountSettingsView';
import { useApp } from '@/context/AppContext';

export function ChangePasswordView() {
  const { openChangePasswordModal } = useApp();

  useEffect(() => {
    openChangePasswordModal();
  }, [openChangePasswordModal]);

  return <AccountSettingsView />;
}
