import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/lib/products";

export function ProductSection({ title, eyebrow, products }: { title: string; eyebrow: string; products: Product[] }) {
  return (
    <section className="border-t border-[var(--brown)]/10 px-6 py-16 sm:px-10">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-bold uppercase tracking-[.2em] text-[var(--gold)]">{eyebrow}</p>
        <h2 className="mt-3 text-3xl font-bold">{title}</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => <ProductCard key={product.slug} product={product} />)}
        </div>
      </div>
    </section>
  );
}
