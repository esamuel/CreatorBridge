import Link from "next/link";

export default function MarketingProductDetailPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Product Details</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-300">
        This product detail page is ready for your data. Connect it to your product schema later.
      </p>
      <Link
        href="/app/marketing-engine/products"
        className="inline-flex items-center text-sm text-indigo-600 hover:underline"
      >
        ← Back to Projects
      </Link>
    </div>
  );
}
