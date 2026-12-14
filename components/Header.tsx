import Link from "next/link";
import Image from "next/image";
import { HeaderCategories } from "@/components/HeaderCategories";
import { HeaderV3 } from "@/components/HeaderV3";
import { HeroBannerMode } from "@/components/HeroBannerMode";
import { StoreCampaignToggle } from "@/components/StoreCampaignToggle";
import { StoreThemeToggle } from "@/components/StoreThemeToggle";

const categories = [
  "Presentes",
  "Personalizados",
  "Personalizados em 3D",
  "Empresas e Igrejas",
  "Kits",
  "Canecas e Garrafas",
  "Papelaria",
];

export const brandLogoSrc = "/gueton/brand-2027-logo.png";

type HeaderProps = {
  showHero?: boolean;
  // Quando true, usa o cabeçalho clássico (V1/V2); por padrão usa o da marca Gueton 2027.
  classic?: boolean;
  homeHref?: string;
  anchorBase?: string;
};

export function Header({ showHero = true, classic = false, homeHref = "/", anchorBase = "/" }: HeaderProps) {
  if (!classic) return <HeaderV3 logoSrc={brandLogoSrc} />;
  return (
    <>
      <header className="border-b border-[var(--brown)]/10 bg-[var(--store-surface-raised)] px-4 pb-3 pt-4 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <form action="/catalogo" method="get" className="flex items-center gap-2 rounded-full border border-[var(--store-border)] bg-[var(--store-surface)] px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] sm:gap-3">
            <label htmlFor="product-search" className="sr-only">Buscar produtos</label>
            <input
              id="product-search"
              name="q"
              type="search"
              placeholder="Busque por produtos, presentes ou categorias"
              className="min-w-0 flex-1 border-none bg-transparent px-2 text-sm text-[var(--brown)] outline-none placeholder:text-[var(--brown-soft)]/70"
            />
            <button
              type="submit"
              className="rounded-full bg-[var(--brown)] px-5 py-2.5 text-sm font-bold text-[var(--cream)] transition hover:bg-[var(--blue)]"
            >
              Buscar
            </button>
            <StoreThemeToggle />
          </form>

          <div className="mt-4 flex items-center justify-between gap-4">
            <Link href={homeHref} className="flex items-center gap-3" aria-label="Gueton, início">
              <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-[var(--store-border)] bg-[var(--store-surface)] p-1 shadow-sm">
                <Image src="/1.svg" alt="Gueton" width={40} height={40} priority className="h-full w-full rounded-full object-cover" />
              </div>
              <span className="text-lg font-bold tracking-[0.2em] text-[var(--brown)]">GUETON</span>
            </Link>

            <nav aria-label="Navegação principal" className="hidden items-center gap-6 text-sm font-medium text-[var(--brown)] lg:flex">
              <Link href="/catalogo" className="transition hover:text-[var(--blue)]">Catálogo</Link>
              <Link href={`${anchorBase}#sobre`} className="transition hover:text-[var(--blue)]">Sobre</Link>
              <Link href={`${anchorBase}#empresas`} className="transition hover:text-[var(--blue)]">Empresas e igrejas</Link>
              <Link href={`${anchorBase}#contato`} className="transition hover:text-[var(--blue)]">Contato</Link>
            </nav>

            <div className="flex items-center gap-2 text-sm text-[var(--brown)]">
              <Link href="/conta" className="hidden rounded-full border border-[var(--brown)]/20 bg-white/40 px-3 py-2 transition hover:bg-white/70 md:block">
                Minha conta
              </Link>
              <Link href="/pedidos" className="hidden rounded-full border border-[var(--brown)]/20 bg-white/40 px-3 py-2 transition hover:bg-white/70 md:block">
                Meus pedidos
              </Link>
              <Link href="/carrinho" className="rounded-full border border-[var(--brown)]/20 bg-white/50 px-4 py-2 font-semibold transition hover:bg-white">
                Carrinho
              </Link>
            </div>
          </div>

          <details className="mt-4 lg:hidden">
            <summary className="cursor-pointer rounded-xl border border-[var(--brown)]/15 bg-white/40 px-4 py-3 text-sm font-bold text-[var(--brown)]">
              Menu e categorias
            </summary>
            <HeaderCategories initial={categories} variant="mobile" />
          </details>

          <HeaderCategories initial={categories} variant="desktop" />
        </div>
      </header>

      {showHero && (
        <>
          <StoreCampaignToggle />
          <HeroBannerMode>
            <div className="mt-0 overflow-hidden border-b border-[var(--brown)]/15 bg-[var(--store-surface-raised)]">
              <div className="mx-auto max-w-6xl px-4 py-3 sm:px-8">
                <div className="overflow-hidden rounded-[1.8rem] border border-[var(--store-border)] bg-white/40">
                  <Image
                    src="/gueton/marketing/gueton-banner-desktop-hero.png"
                    alt="Presentes personalizados Gueton feitos com significado"
                    width={1536}
                    height={768}
                    priority
                    sizes="(max-width: 1280px) 100vw, 1152px"
                    className="hidden h-auto w-full lg:block"
                  />
                  <Image
                    src="/gueton/marketing/gueton-banner-mobile-wide.png"
                    alt="Presentes personalizados Gueton feitos com significado"
                    width={1536}
                    height={768}
                    priority
                    sizes="100vw"
                    className="h-auto w-full lg:hidden"
                  />
                </div>
              </div>
            </div>
          </HeroBannerMode>
        </>
      )}
    </>
  );
}
