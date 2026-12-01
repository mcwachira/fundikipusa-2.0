export default function ShopAdminLoading() {
  return <div role="status" className="animate-pulse space-y-4" aria-label="Loading shop management / Shopverwaltung wird geladen">
    <div className="h-8 w-64 rounded bg-muted" />
    <div className="h-24 rounded-xl bg-muted" />
    <div className="h-48 rounded-xl bg-muted" />
  </div>;
}
