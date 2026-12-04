import Link from "next/link";
import { Store, Search, ShoppingBag, ArrowRight } from "lucide-react";

interface ShopPageProps {
  params: Promise<{ slug: string }>;
}

export default async function PublicShopPage({ params }: ShopPageProps) {
  const { slug } = await params;

  return (
    <main
      data-testid="storefront-page"
      className="min-h-screen bg-[var(--paper)] text-[var(--text-strong)] px-4 py-8 md:px-8"
    >
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--line-strong)] bg-[var(--card)]">
              <Store className="h-5 w-5 text-[var(--primary)]" />
            </div>
            <div>
              <h1 data-testid="storefront-title" className="text-2xl font-bold tracking-tight">
                {slug.replace(/-/g, " ").toUpperCase()}
              </h1>
              <p className="text-sm text-[var(--text-muted)]">
                Open • Delivery &amp; Pickup available
              </p>
            </div>
          </div>
          <Link
            href="/me"
            data-testid="storefront-portal-link"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-fg)]"
          >
            <ShoppingBag className="h-4 w-4" />
            My Orders &amp; Khata
          </Link>
        </header>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            data-testid="storefront-search"
            placeholder="Search items in English, Roman Urdu, or Urdu..."
            className="min-h-11 w-full rounded-xl border border-[var(--line-strong)] bg-[var(--card)] pl-10 pr-4 text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>

        <section
          data-testid="storefront-catalog-empty"
          className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-8 text-center"
        >
          <p className="text-base font-medium">Catalog ready for {slug}</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Add items in Inventory v2 to publish them to your online storefront.
          </p>
          <Link
            href="/app/inventory"
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--line-strong)] px-4 py-2 text-sm font-medium"
          >
            Manage Inventory
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </main>
  );
}
