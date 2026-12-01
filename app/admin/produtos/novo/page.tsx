"use client";

import { FormEvent, useEffect, useState } from "react";

export default function NovoProduto() {
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    const token = localStorage.getItem("gueton-session-token");
    void fetch("/api/admin/categories", { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then((response) => response.json())
      .then((payload) => setCategories(payload.data?.categories ?? []))
      .catch(() => setMessage("Não foi possível carregar as categorias."));
  }, []);

  async function uploadImage(file: File) {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      setMessage(`${file.name}: formato não permitido. Use JPG, PNG, WebP ou GIF.`);
      return;
    }
    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      setMessage(`${file.name}: o arquivo deve ter no máximo 5 MB.`);
      return;
    }
    setUploading(true);
    setMessage("");
    const body = new FormData();
    body.append("file", file);
    const token = localStorage.getItem("gueton-session-token");
    try {
      const response = await fetch("/api/admin/products/upload", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body,
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        setMessage(payload?.error?.message ?? "Não foi possível enviar a imagem.");
        return;
      }
      setUploadedImages((current) => [...current, payload.data.url]);
    } catch {
      setMessage("Não foi possível conectar ao servidor de upload.");
    } finally {
      setUploading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const imageUrls = [...uploadedImages, ...String(form.get("imageUrls") ?? "").split("\n").map((value) => value.trim()).filter(Boolean)];
    const token = localStorage.getItem("gueton-session-token");
    const customizationRaw = String(form.get("customizationOptions") ?? "").trim();
    let customizationOptions;
    try {
      customizationOptions = customizationRaw ? JSON.parse(customizationRaw) : undefined;
    } catch {
      setSaving(false);
      setMessage("As opções de personalização precisam estar em formato JSON válido.");
      return;
    }
    const response = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ slug: form.get("slug"), name: form.get("name"), description: form.get("description"), categoryId: form.get("categoryId"), section: form.get("section"), sku: form.get("sku"), priceInCents: Math.round(Number(form.get("price")) * 100), quantity: Number(form.get("quantity")), productionDays: Number(form.get("productionDays")), imageUrls, customizationOptions }),
    });
    const payload = await response.json().catch(() => null);
    setSaving(false);
    setMessage(response.ok ? "Produto criado com sucesso." : payload?.error?.message ?? "Não foi possível criar o produto.");
    if (response.ok) {
      event.currentTarget.reset();
      setUploadedImages([]);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-14 sm:px-10">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--gold)]">Catálogo</p>
      <h1 className="mt-2 text-3xl font-bold">Novo produto</h1>
      <p className="mt-2 text-[var(--brown-soft)]">Cadastre descrição, preço, SKU, estoque e imagens.</p>
      <form onSubmit={submit} className="mt-8 grid gap-5 rounded-3xl bg-white p-6 shadow-sm">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold">Nome<input required name="name" className="rounded-xl border p-3 font-normal" /></label>
          <label className="grid gap-2 text-sm font-semibold">Slug<input required name="slug" className="rounded-xl border p-3 font-normal" placeholder="produto-personalizado" /></label>
          <label className="grid gap-2 text-sm font-semibold">SKU<input required name="sku" className="rounded-xl border p-3 font-normal" /></label>
          <label className="grid gap-2 text-sm font-semibold">Categoria<select required name="categoryId" className="rounded-xl border p-3 font-normal"><option value="">Selecione uma categoria</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          <label className="grid gap-2 text-sm font-semibold">Preço em reais<input required min="0.01" step="0.01" type="number" name="price" className="rounded-xl border p-3 font-normal" /></label>
          <label className="grid gap-2 text-sm font-semibold">Estoque inicial<input required min="0" step="1" type="number" name="quantity" className="rounded-xl border p-3 font-normal" /></label>
          <label className="grid gap-2 text-sm font-semibold">Prazo em dias<input min="0" step="1" type="number" name="productionDays" className="rounded-xl border p-3 font-normal" defaultValue="5" /></label>
          <label className="grid gap-2 text-sm font-semibold">Seção na home<select name="section" defaultValue="novidades" className="rounded-xl border p-3 font-normal"><option value="novidades">Novidades</option><option value="mais-vendidos">Mais vendidos</option><option value="presentes">Presentes</option><option value="personalizados">Personalizados</option><option value="kits">Kits</option></select></label>
        </div>
        <label className="grid gap-2 text-sm font-semibold">Descrição<textarea required name="description" rows={4} className="rounded-xl border p-3 font-normal" /></label>
        <label className="grid gap-2 text-sm font-semibold">Upload de imagens<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple disabled={uploading} onChange={(event) => { for (const file of Array.from(event.target.files ?? [])) void uploadImage(file); }} className="rounded-xl border p-3 font-normal" /><span className="text-xs font-normal text-[var(--brown-soft)]">JPEG, PNG, WebP ou GIF; até 5 MB por arquivo.</span></label>
        {uploadedImages.length > 0 && <div className="grid gap-2 text-sm"><strong>Imagens enviadas</strong>{uploadedImages.map((url) => <div key={url} className="flex items-center gap-3"><img src={url} alt="" className="h-12 w-12 rounded object-cover" /><span className="truncate">{url}</span></div>)}</div>}
        <label className="grid gap-2 text-sm font-semibold">URLs adicionais<textarea name="imageUrls" rows={3} className="rounded-xl border p-3 font-normal" placeholder="https://storage.example/imagem-2.png" /><span className="text-xs font-normal text-[var(--brown-soft)]">Opcional. Uma URL HTTPS por linha.</span></label>
        <button disabled={saving || uploading} className="rounded-full bg-[var(--brown)] px-5 py-3 font-bold text-[var(--cream)] disabled:opacity-60">{saving ? "Salvando..." : uploading ? "Enviando imagens..." : "Cadastrar produto"}</button>
        <label className="grid gap-2 text-sm font-semibold">Opções de personalização (JSON)<textarea name="customizationOptions" rows={10} className="rounded-xl border p-3 font-mono text-xs font-normal" placeholder={'[{"id":"nome","label":"Nome para personalizar","type":"text","required":true,"maxLength":30},{"id":"acabamento","label":"Acabamento","type":"radio","required":true,"options":[{"value":"fosco","label":"Fosco"},{"value":"brilho","label":"Brilho","priceAdjustmentInCents":1500}]}]'} /><span className="text-xs font-normal text-[var(--brown-soft)]">Tipos aceitos: select, radio, text, textarea e checkbox. Acréscimos são informados em centavos.</span></label>
        <button disabled={saving || uploading} className="rounded-full bg-[var(--brown)] px-5 py-3 font-bold text-[var(--cream)] disabled:opacity-60">{saving ? "Salvando..." : uploading ? "Enviando imagens..." : "Cadastrar produto"}</button>
        {message && <p role="status" className="text-sm text-[var(--brown-soft)]">{message}</p>}
      </form>
    </main>
  );
}
