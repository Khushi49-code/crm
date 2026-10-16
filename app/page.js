import CRMApp from '@/components/crm/CRMApp';

// The CRM is fully interactive (auth, live Firestore data, forms), so it
// renders entirely on the client. This page is the only server component:
// it just mounts the client app.
export default function HomePage() {
  return <CRMApp />;
}
