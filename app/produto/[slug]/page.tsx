import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { ProductPersonalization } from "@/components/ProductPersonalization";
import { getProduct, products } from "@/lib/products";
import { getStorefrontProduct } from "@/lib/storefront";

export const instant = false;

export function generateStaticParams() { return products.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  return { title: product ? `${product.name} | Gueton` : "Produto | Gueton", description: product?.description ?? "Produto personalizado da Gueton." };
}

export default async function Produto({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug.trim().toLocaleLowerCase("pt-BR") === "produto personalizados") {
    redirect("/catalogo?categoria=Personalizados");
  }
  const product = await getStorefrontProduct(slug);
  if (!product) notFound();
  const gallery = product.images?.slice(1) ?? [];

  return <>
    <Header />
    <main className="mx-auto grid max-w-6xl gap-10 px-6 py-10 sm:px-10 lg:grid-cols-[1.05fr_.95fr] lg:items-start">
      <div className="lg:sticky lg:top-8">
        <div className="relative flex min-h-[28rem] items-center justify-center overflow-hidden rounded-[2rem] bg-[var(--brown)]/10 text-[10rem]" aria-label={`Imagem de ${product.name}`}>
          {product.image ? <Image src={product.image} alt={`Imagem de ${product.name}`} fill unoptimized={!product.image.startsWith("/gueton/")} sizes="(max-width: 1024px) 100vw, 55vw" className="object-contain" priority /> : product.emoji}
        </div>
        {gallery.length > 0 && <div className="mt-4 grid grid-cols-4 gap-3" aria-label={`Mais imagens de ${product.name}`}>
          {gallery.map((url) => <div key={url} className="relative aspect-square overflow-hidden rounded-2xl border border-[var(--brown)]/10 bg-[var(--brown)]/5"><Image src={url} alt={`Imagem de ${product.name}`} fill unoptimized sizes="25vw" className="object-cover" /></div>)}
        </div>}
        {product.variants && product.variants.length > 1 && <div className="mt-4 grid grid-cols-2 gap-3" aria-label={`Variações de ${product.name}`}>
          {product.variants.map((variant) => <div key={variant.name} className="relative h-28 overflow-hidden rounded-2xl border border-[var(--brown)]/10 bg-[var(--brown)]/5"><Image src={variant.image} alt={variant.name} fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-contain" /><span className="absolute inset-x-0 bottom-0 bg-white/85 px-2 py-1 text-center text-xs font-semibold">{variant.name}</span></div>)}
        </div>}
        <section className="mt-8 rounded-3xl border border-[var(--brown)]/10 bg-white/60 p-6"><h2 className="text-xl font-bold">Sobre o produto</h2><p className="mt-3 leading-7 text-[var(--brown-soft)]">{product.description}</p><p className="mt-4 text-sm text-[var(--brown-soft)]">Prazo estimado de produção: {product.production}.</p></section>
      </div>
      <div>
        <p className="text-sm font-bold uppercase tracking-[.2em] text-[var(--gold)]">{product.category}</p>
        <h1 className="mt-3 text-4xl font-bold sm:text-5xl">{product.name}</h1>
        <p className="mt-4 text-sm leading-6 text-[var(--brown-soft)]">Personalize as opções abaixo. O total é atualizado conforme suas escolhas.</p>
        {product.variants && <p className="mt-3 text-sm font-semibold text-[var(--brown-soft)]">{product.variants.length} variações disponíveis</p>}
        <ProductPersonalization product={product} />
      </div>
    </main>
  </>;
}
