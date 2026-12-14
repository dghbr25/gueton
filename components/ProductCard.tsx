import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/products";

export function RatingStars({
  rating,
  reviewCount,
}: {
  rating: number;
  reviewCount: number;
}) {
  return (
    <div
      className="flex items-center justify-center gap-1 text-xs text-[#d7d4d1]"
      aria-label={`${rating} de 5 estrelas; ${reviewCount} avaliações demonstrativas`}
    >
      <span aria-hidden="true">★★★★★</span>
      <span>({reviewCount})</span>
    </div>
  );
}

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="store-product-card group flex flex-col">
      <Link href={`/produto/${product.slug}`} className="block">
        <div className="relative aspect-square overflow-hidden rounded-xl bg-[var(--store-product-surface)]">
          {product.image ? (
            <Image
              src={product.image}
              alt={`Imagem de ${product.name}`}
              fill
              unoptimized={!product.image.startsWith("/gueton/")}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-7xl" aria-label={`Imagem demonstrativa de ${product.name}`}>
              {product.emoji}
            </div>
          )}
          {product.badge && (
            <span className="absolute left-3 top-3 rounded bg-[var(--store-badge)] px-2 py-1 text-xs font-bold text-white">
              {product.badge}
            </span>
          )}
        </div>
        <p className="mt-4 text-center text-xs font-bold uppercase tracking-widest text-[var(--gold)]">{product.category}</p>
        <h2 className="mt-2 min-h-12 text-center text-base font-medium leading-tight">{product.name}</h2>
        {product.reviewCount > 0 && <RatingStars rating={product.rating} reviewCount={product.reviewCount} />}
        <strong className="mt-3 block text-center text-xl text-[var(--store-price)]">{formatPrice(product.price)}</strong>
        <p className="mt-1 text-center text-xs text-[var(--brown-soft)]">até 3x de {formatPrice(product.price / 3)} sem juros</p>
      </Link>
      <Link
        href={`/produto/${product.slug}`}
        className="mt-auto block rounded-md bg-[var(--store-action-muted)] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-[var(--brown)]"
      >
        Mais detalhes
      </Link>
    </article>
  );
}
