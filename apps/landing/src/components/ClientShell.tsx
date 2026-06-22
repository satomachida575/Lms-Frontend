'use client';

import { MessengerBubble } from './MessengerBubble';

export function ClientShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <MessengerBubble />
    </>
  );
}
