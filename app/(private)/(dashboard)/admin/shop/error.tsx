"use client";

export default function ShopAdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <section role="alert" className="space-y-4 rounded-xl border border-destructive/40 bg-card p-6">
    <div><h1 className="text-lg font-semibold">Shop management error / Fehler in der Shopverwaltung</h1><p className="mt-2 text-sm text-muted-foreground">{error.message || "The request could not be completed. / Die Anfrage konnte nicht abgeschlossen werden."}</p></div>
    <button type="button" onClick={reset} className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted">Try again / Erneut versuchen</button>
  </section>;
}
