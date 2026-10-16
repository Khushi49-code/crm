'use client';

import dynamic from 'next/dynamic';

// The CRM talks to Firebase (browser-only), so it must never render on the server.
// Loading it client-side only prevents "auth/invalid-api-key" errors during `next build`.
const SmartCRM = dynamic(() => import('@/components/SmartCRM'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Loading...</div>
  )
});

export default function Home() {
  return <SmartCRM />;
}
