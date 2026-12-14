"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  experienceKeys,
  experienceMeta,
  type ExperienceConfigMap,
  type ExperienceKey,
  type ExperienceRecord,
} from "@/lib/contracts/experiences";

type Path = Array<string | number>;
type Draft = { enabled: boolean; config: unknown };
type AdminProduct = { slug: string; name: string; status: string };

const bundledImages = [
  "gueton-banner-campanha-01.png", "gueton-banner-campanha-02.png", "gueton-banner-campanha-03.png",
  "gueton-banner-desktop-hero.png", "gueton-banner-desktop-strip.png", "gueton-banner-desktop-wide.png",
  "gueton-banner-mobile-card.png", "gueton-banner-mobile-wide.png", "gueton-hero-desktop.png",
  "gueton-mobile-01.png", "gueton-mobile-02.png", "gueton-banner-natal.png", "gueton-banner-pascoa.png",
  "gueton-banner-dia-das-maes.png", "gueton-banner-dia-dos-pais.png", "gueton-banner-black-friday.png",
  "gueton-artesanato-04.png", "gueton-artesanato-05.png",
  "gueton-carrossel-artesanato-01.png", "gueton-carrossel-artesanato-02.png", "gueton-carrossel-artesanato-03.png",
].map((name) => `/gueton/marketing/${name}`);

const inputClass = "w-full rounded-xl border border-[var(--brown)]/20 bg-white p-3 text-sm font-normal";

function readPath(source: unknown, path: Path): unknown {
  return path.reduce<unknown>((current, segment) => (current as Record<string | number, unknown> | undefined)?.[segment], source);
}

function writePath(source: unknown, path: Path, value: unknown): unknown {
  const next = structuredClone(source) as Record<string | number, unknown>;
  let cursor = next;
  path.slice(0, -1).forEach((segment) => { cursor = cursor[segment] as Record<string | number, unknown>; });
  cursor[path[path.length - 1]] = value;
  return next;
}

function authHeaders(): Record<string, string> {
  const token = window.localStorage.getItem("gueton-session-token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

type EditorApi = {
  value: (path: Path) => string;
  set: (path: Path, value: unknown) => void;
  setMessage: (message: string) => void;
  add: (path: Path, item: unknown) => void;
  remove: (path: Path, index: number) => void;
};

function Text({ api, path, label, multiline = false, hint }: { api: EditorApi; path: Path; label: string; multiline?: boolean; hint?: string }) {
  return (
    <label className="grid gap-1.5 text-sm font-semibold">
      {label}
      {multiline
        ? <textarea rows={3} value={api.value(path)} onChange={(event) => api.set(path, event.target.value)} className={inputClass} />
        : <input value={api.value(path)} onChange={(event) => api.set(path, event.target.value)} className={inputClass} />}
      {hint && <span className="text-xs font-normal text-[var(--brown-soft)]">{hint}</span>}
    </label>
  );
}

function ImageField({ api, path, label }: { api: EditorApi; path: Path; label: string }) {
  const [uploading, setUploading] = useState(false);
  const current = api.value(path);

  async function upload(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) { api.setMessage("Use JPEG, PNG, WebP ou GIF."); return; }
    if (file.size > 5 * 1024 * 1024) { api.setMessage("A imagem deve ter até 5 MB."); return; }
    setUploading(true);
    const body = new FormData();
    body.append("file", file);
    const response = await fetch("/api/admin/products/upload", { method: "POST", headers: authHeaders(), body });
    const payload = await response.json().catch(() => null);
    setUploading(false);
    if (!response.ok) { api.setMessage(payload?.error?.message ?? "Não foi possível enviar a imagem."); return; }
    api.set(path, payload.data.url);
  }

  return (
    <div className="grid gap-2 text-sm font-semibold">
      <span>{label}</span>
      <div className="flex flex-wrap items-start gap-3">
        <div className="relative flex h-20 w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-[var(--brown)]/30 bg-[#f5f0e8] text-xs font-normal text-[var(--brown-soft)]">
          {current ? <Image src={current} alt="" fill sizes="128px" className="object-cover" /> : "Sem imagem"}
        </div>
        <div className="grid min-w-[220px] flex-1 gap-2">
          <select value={current.startsWith("/gueton/marketing/") ? current : ""} onChange={(event) => event.target.value && api.set(path, event.target.value)} className={inputClass} aria-label={`${label}: escolher imagem do site`}>
            <option value="">Escolher imagem já existente no site…</option>
            {bundledImages.map((url) => <option key={url} value={url}>{url.replace("/gueton/marketing/", "")}</option>)}
          </select>
          <div className="flex flex-wrap items-center gap-3">
            <label className="cursor-pointer rounded-full border border-[var(--brown)]/25 bg-white px-4 py-2 text-xs font-bold hover:bg-[#f5f0e8]">
              {uploading ? "Enviando..." : "Enviar nova imagem"}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={uploading} onChange={(event) => { void upload(event.target.files?.[0]); event.target.value = ""; }} className="sr-only" />
            </label>
            {current && <button type="button" onClick={() => api.set(path, null)} className="text-xs font-bold text-red-700 underline">Remover imagem</button>}
          </div>
        </div>
      </div>
    </div>
  );
}

function Card({ title, children, actions }: { title: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{title}</h2>
        {actions}
      </div>
      <div className="grid gap-4">{children}</div>
    </section>
  );
}

function RepeatItem({ index, title, onRemove, children }: { index: number; title: string; onRemove?: () => void; children: React.ReactNode }) {
  return (
    <div className="grid gap-3 rounded-xl border border-[var(--brown)]/15 p-4">
      <div className="flex items-center justify-between">
        <strong className="text-sm">{title} {index + 1}</strong>
        {onRemove && <button type="button" onClick={onRemove} className="text-xs font-bold text-red-700 underline">Remover</button>}
      </div>
      {children}
    </div>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" onClick={onClick} className="justify-self-start rounded-full border border-[var(--brown)]/25 px-4 py-2 text-xs font-bold hover:bg-[#f5f0e8]">+ {label}</button>;
}

function ProductHighlights({ api, config, products }: { api: EditorApi; config: ExperienceConfigMap["v3"]; products: AdminProduct[] }) {
  return (
    <Card title="Produtos em destaque">
      <p className="text-xs font-normal text-[var(--brown-soft)]">Escolha até 8 produtos cadastrados. Eles aparecem na ordem selecionada na home principal.</p>
      {config.featured.productSlugs.map((slug, index) => (
        <div key={`${slug}-${index}`} className="flex items-center gap-3">
          <span className="w-6 text-sm font-bold text-[var(--brown-soft)]">{index + 1}.</span>
          <select
            value={slug}
            onChange={(event) => {
              const next = [...config.featured.productSlugs];
              next[index] = event.target.value;
              api.set(["featured", "productSlugs"], next);
            }}
            className={inputClass}
          >
            {products.map((product) => <option key={product.slug} value={product.slug}>{product.name} ({product.slug})</option>)}
          </select>
          {config.featured.productSlugs.length > 1 && <button type="button" onClick={() => api.remove(["featured", "productSlugs"], index)} className="text-xs font-bold text-red-700 underline">Remover</button>}
        </div>
      ))}
      {config.featured.productSlugs.length < 8 && (
        <AddButton
          label="Adicionar produto"
          onClick={() => api.add(["featured", "productSlugs"], products.find((product) => !config.featured.productSlugs.includes(product.slug))?.slug ?? products[0]?.slug ?? "")}
        />
      )}
      {!products.length && <p className="text-sm text-amber-800">Nenhum produto cadastrado foi encontrado. Cadastre produtos antes de escolher os destaques.</p>}
    </Card>
  );
}

function V2Form({ api, config }: { api: EditorApi; config: ExperienceConfigMap["v2"] }) {
  return (
    <>
      <Card title="Introdução e categorias por sentimento">
        <div className="grid gap-4 sm:grid-cols-2">
          <Text api={api} path={["intro", "eyebrow"]} label="Texto de apoio" />
          <Text api={api} path={["intro", "title"]} label="Título" />
        </div>
        {config.intents.map((intent, index) => (
          <RepeatItem key={index} index={index} title="Atalho" onRemove={config.intents.length > 1 ? () => api.remove(["intents"], index) : undefined}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Text api={api} path={["intents", index, "name"]} label="Nome exibido" />
              <Text api={api} path={["intents", index, "query"]} label="Categoria aberta ao clicar" hint="Use o nome exato de uma categoria do catálogo." />
            </div>
            <ImageField api={api} path={["intents", index, "image"]} label="Imagem (círculo)" />
          </RepeatItem>
        ))}
        {config.intents.length < 8 && <AddButton label="Adicionar atalho" onClick={() => api.add(["intents"], { name: "Novo atalho", query: "Presentes", image: null })} />}
      </Card>
      <Card title="Banner principal">
        <ImageField api={api} path={["banner", "image"]} label="Imagem do banner" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Text api={api} path={["banner", "alt"]} label="Descrição da imagem (acessibilidade)" />
          <Text api={api} path={["banner", "cta"]} label="Texto do botão" />
        </div>
        <Text api={api} path={["banner", "href"]} label="Link do banner" hint="Caminho interno (/catalogo?categoria=Kits) ou URL https." />
        <p className="text-xs text-[var(--brown-soft)]">Sem imagem, o banner não é exibido.</p>
      </Card>
      <Card title="Lançamentos">
        <div className="grid gap-4 sm:grid-cols-2">
          <Text api={api} path={["launches", "eyebrow"]} label="Texto de apoio" />
          <Text api={api} path={["launches", "title"]} label="Título" />
        </div>
      </Card>
      <Card title="Destaques promocionais">
        {config.promos.map((promo, index) => (
          <RepeatItem key={index} index={index} title="Destaque" onRemove={() => api.remove(["promos"], index)}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Text api={api} path={["promos", index, "title"]} label="Título" />
              <Text api={api} path={["promos", index, "href"]} label="Link" />
            </div>
            <Text api={api} path={["promos", index, "alt"]} label="Descrição da imagem (acessibilidade)" />
            <ImageField api={api} path={["promos", index, "image"]} label="Imagem" />
          </RepeatItem>
        ))}
        {config.promos.length < 4 && <AddButton label="Adicionar destaque" onClick={() => api.add(["promos"], { title: "Novo destaque", href: "/catalogo", image: null, alt: "" })} />}
      </Card>
    </>
  );
}

function V3Form({ api, config, products }: { api: EditorApi; config: ExperienceConfigMap["v3"]; products: AdminProduct[] }) {
  return (
    <>
      <Card title="Destaque principal (topo da página)">
        <div className="grid gap-4 sm:grid-cols-2">
          <Text api={api} path={["hero", "badge"]} label="Selo" />
          <Text api={api} path={["hero", "floatingLabel"]} label="Etiqueta flutuante" hint="Deixe vazio para ocultar." />
        </div>
        <Text api={api} path={["hero", "title"]} label="Título" />
        <Text api={api} path={["hero", "subtitle"]} label="Subtítulo" multiline />
        <div className="grid gap-4 sm:grid-cols-2">
          <Text api={api} path={["hero", "primaryCta", "label"]} label="Botão principal — texto" />
          <Text api={api} path={["hero", "primaryCta", "href"]} label="Botão principal — link" />
          <Text api={api} path={["hero", "secondaryCta", "label"]} label="Botão secundário — texto" />
          <Text api={api} path={["hero", "secondaryCta", "href"]} label="Botão secundário — link" />
        </div>
        <ImageField api={api} path={["hero", "image"]} label="Imagem do destaque" />
        <Text api={api} path={["hero", "imageAlt"]} label="Descrição da imagem (acessibilidade)" />
      </Card>
      <Card title="Coleções por ocasião">
        <div className="grid gap-4 sm:grid-cols-2">
          <Text api={api} path={["collections", "eyebrow"]} label="Texto de apoio" />
          <Text api={api} path={["collections", "title"]} label="Título" />
        </div>
        {config.collections.items.map((item, index) => (
          <RepeatItem key={index} index={index} title="Coleção" onRemove={config.collections.items.length > 1 ? () => api.remove(["collections", "items"], index) : undefined}>
            <Text api={api} path={["collections", "items", index, "name"]} label="Categoria" hint="Use o nome exato de uma categoria do catálogo; ele também abre a categoria ao clicar." />
            <ImageField api={api} path={["collections", "items", index, "image"]} label="Imagem do cartão" />
          </RepeatItem>
        ))}
        {config.collections.items.length < 8 && <AddButton label="Adicionar coleção" onClick={() => api.add(["collections", "items"], { name: "Presentes", image: null })} />}
      </Card>
      <ProductHighlights api={api} config={config} products={products} />
      <Card title="Sobre a Gueton">
        <div className="grid gap-4 sm:grid-cols-2">
          <Text api={api} path={["about", "eyebrow"]} label="Texto de apoio" />
          <Text api={api} path={["about", "title"]} label="Título" />
        </div>
        {config.about.paragraphs.map((_, index) => <Text key={index} api={api} path={["about", "paragraphs", index]} label={`Parágrafo ${index + 1}`} multiline />)}
      </Card>
      <Card title="Empresas e igrejas">
        <Text api={api} path={["companies", "eyebrow"]} label="Texto de apoio" />
        <Text api={api} path={["companies", "title"]} label="Título" />
        <Text api={api} path={["companies", "text"]} label="Texto" multiline />
        <Text api={api} path={["companies", "buttonLabel"]} label="Texto do botão" />
      </Card>
      <Card title="Contato">
        <div className="grid gap-4 sm:grid-cols-2">
          <Text api={api} path={["contact", "eyebrow"]} label="Texto de apoio" />
          <Text api={api} path={["contact", "title"]} label="Título" />
          <Text api={api} path={["contact", "email"]} label="E-mail" />
          <Text api={api} path={["contact", "hours"]} label="Horário de atendimento" />
        </div>
        <Text api={api} path={["contact", "text"]} label="Texto" multiline />
        <Text api={api} path={["contact", "whatsappMessage"]} label="Mensagem pré-preenchida no WhatsApp" />
      </Card>
      <Card title="Chamada final (WhatsApp)">
        <div className="grid gap-4 sm:grid-cols-2">
          <Text api={api} path={["cta", "eyebrow"]} label="Texto de apoio" />
          <Text api={api} path={["cta", "buttonLabel"]} label="Texto do botão" />
        </div>
        <Text api={api} path={["cta", "title"]} label="Título" />
        <Text api={api} path={["cta", "text"]} label="Texto" multiline />
        <Text api={api} path={["cta", "whatsappMessage"]} label="Mensagem pré-preenchida no WhatsApp" />
      </Card>
    </>
  );
}

export default function ExperienciasAdmin() {
  const [drafts, setDrafts] = useState<Partial<Record<ExperienceKey, Draft>>>({});
  const [active, setActive] = useState<ExperienceKey>("v3");
  const [message, setMessage] = useState("Carregando experiências...");
  const [saving, setSaving] = useState(false);
  const [products, setProducts] = useState<AdminProduct[]>([]);

  const load = useCallback(async () => {
    const response = await fetch("/api/admin/experiences", { headers: authHeaders() });
    const payload = await response.json().catch(() => null);
    if (!response.ok) { setMessage(payload?.error?.message ?? "Não foi possível carregar as experiências."); return; }
    const next: Partial<Record<ExperienceKey, Draft>> = {};
    for (const record of payload.data.experiences as ExperienceRecord[]) next[record.key] = { enabled: record.enabled, config: record.config };
    setDrafts(next);
    setMessage("");
    const productsResponse = await fetch("/api/admin/products", { headers: authHeaders() });
    const productsPayload = await productsResponse.json().catch(() => null);
    if (productsResponse.ok) setProducts(productsPayload.data.filter((product: AdminProduct) => product.status === "ACTIVE"));
  }, []);

  useEffect(() => { const timer = window.setTimeout(() => void load(), 0); return () => window.clearTimeout(timer); }, [load]);

  const draft = drafts[active];

  function update(change: (current: Draft) => Draft) {
    setDrafts((current) => current[active] ? { ...current, [active]: change(current[active]) } : current);
  }

  const api: EditorApi = {
    value: (path) => {
      const value = readPath(draft?.config, path);
      return typeof value === "string" ? value : "";
    },
    set: (path, value) => update((current) => ({ ...current, config: writePath(current.config, path, value) })),
    setMessage,
    add: (path, item) => update((current) => ({ ...current, config: writePath(current.config, path, [...(readPath(current.config, path) as unknown[]), item]) })),
    remove: (path, index) => update((current) => ({ ...current, config: writePath(current.config, path, (readPath(current.config, path) as unknown[]).filter((_, position) => position !== index)) })),
  };

  async function save() {
    if (!draft) return;
    setSaving(true);
    const response = await fetch(`/api/admin/experiences/${active}`, { method: "PUT", headers: { "Content-Type": "application/json", ...authHeaders() }, body: JSON.stringify(draft) });
    const payload = await response.json().catch(() => null);
    setSaving(false);
    setMessage(response.ok ? "Alterações salvas. A loja já exibe o novo conteúdo." : payload?.error?.message ?? "Não foi possível salvar.");
  }

  async function reset() {
    if (!window.confirm(`Restaurar o conteúdo padrão de "${experienceMeta[active].label}"? As personalizações serão perdidas.`)) return;
    setSaving(true);
    const response = await fetch(`/api/admin/experiences/${active}`, { method: "DELETE", headers: authHeaders() });
    const payload = await response.json().catch(() => null);
    setSaving(false);
    if (!response.ok) { setMessage(payload?.error?.message ?? "Não foi possível restaurar."); return; }
    setDrafts((current) => ({ ...current, [active]: { enabled: true, config: payload.data.config } }));
    setMessage("Conteúdo padrão restaurado.");
  }

  return (
    <>
      <header className="mb-7">
        <p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-[var(--gold)]">Loja virtual</p>
        <h1 className="text-3xl font-bold">Experiências da loja</h1>
        <p className="mt-2 text-[var(--brown-soft)]">Edite textos, links e imagens de cada versão da loja e escolha quais ficam disponíveis para os clientes.</p>
      </header>

      <div role="tablist" aria-label="Experiências" className="mb-6 flex flex-wrap gap-2">
        {experienceKeys.map((key) => (
          <button key={key} type="button" role="tab" aria-selected={active === key} onClick={() => setActive(key)} className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${active === key ? "bg-[var(--brown)] text-[var(--cream)]" : "bg-white hover:bg-[#ebe3d6]"}`}>
            {experienceMeta[key].label}
          </button>
        ))}
      </div>

      {message && <p role="status" className="mb-5 rounded-xl border border-[#c8923e]/40 bg-[#fff8e9] p-4 text-sm">{message}</p>}

      {draft && (
        <div className="grid gap-5">
          <Card
            title="Disponibilidade"
            actions={<Link href={experienceMeta[active].href} target="_blank" className="text-sm font-bold underline underline-offset-4">Visualizar página ↗</Link>}
          >
            <label className="flex items-center gap-3 text-sm font-semibold">
              <input type="checkbox" checked={draft.enabled} onChange={(event) => update((current) => ({ ...current, enabled: event.target.checked }))} className="h-4 w-4" />
              Experiência ativa para os clientes
            </label>
            <p className="text-xs text-[var(--brown-soft)]">
              {active === "v3"
                ? "Esta é a página principal da loja (endereço /). Se for desativada, a loja volta a exibir a V1 clássica em /v1."
                : "Quando desativada, a página deixa de existir na loja e some do seletor de versões."}
            </p>
          </Card>

          {active === "v2" ? <V2Form api={api} config={draft.config as ExperienceConfigMap["v2"]} /> : <V3Form api={api} config={draft.config as ExperienceConfigMap["v3"]} products={products} />}

          <div className="sticky bottom-4 flex flex-wrap items-center gap-3 rounded-2xl bg-white/95 p-4 shadow-lg backdrop-blur">
            <button type="button" disabled={saving} onClick={() => void save()} className="rounded-full bg-[var(--brown)] px-6 py-3 font-bold text-[var(--cream)] disabled:opacity-60">{saving ? "Salvando..." : "Salvar alterações"}</button>
            <button type="button" disabled={saving} onClick={() => void reset()} className="rounded-full border border-[var(--brown)]/25 px-5 py-3 text-sm font-bold disabled:opacity-60">Restaurar padrão</button>
          </div>
        </div>
      )}
    </>
  );
}
