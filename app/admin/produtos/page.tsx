"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { CustomizationField } from "@/lib/product-customization";

type ProductStatus = "ACTIVE" | "INACTIVE" | "DISCONTINUED";

type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  status: ProductStatus;
  isCustomizable: boolean;
  customizationOptions: CustomizationField[] | null;
  productionDays: number | null;
  images: Array<{ id: string; url: string; isPrimary: boolean }>;
  variants: Array<{ id?: string; priceInCents: number; quantity: number; sku: string }>;
};

const statusOptions: ProductStatus[] = ["ACTIVE", "INACTIVE", "DISCONTINUED"];
const statusLabels: Record<ProductStatus, string> = { ACTIVE: "Ativo", INACTIVE: "Inativo", DISCONTINUED: "Descontinuado" };

function formatMoney(cents: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export default function Produtos() {
  const [products, setProducts] = useState<Product[]>([]);
  const [message, setMessage] = useState("Carregando produtos...");
  const [editing, setEditing] = useState<string | null>(null);

  async function load() {
    const token = localStorage.getItem("gueton-session-token");
    if (!token) {
      setMessage("Entre com uma conta de operador para administrar produtos.");
      return;
    }

    const response = await fetch("/api/admin/products", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const body = await response.json();

    if (!response.ok) {
      setMessage(body.error?.message || "Não foi possível carregar produtos.");
      return;
    }

    setProducts(body.data);
    setMessage(body.data.length ? "" : "Nenhum produto persistido.");
  }

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function update(id: string, data: Record<string, unknown>) {
    const token = localStorage.getItem("gueton-session-token");
    const response = await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    const body = await response.json();

    if (!response.ok) {
      setMessage(body.error?.message || "Não foi possível atualizar o produto.");
      return;
    }

    setEditing(null);
    await load();
  }
  async function uploadImages(id: string, files: FileList | null) {
    if (!files?.length) return;
    const selected = Array.from(files);
    const invalidType = selected.find((file) => !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type));
    if (invalidType) { setMessage(`${invalidType.name}: formato não permitido. Use JPG, PNG, WebP ou GIF.`); return; }
    const oversized = selected.find((file) => file.size === 0 || file.size > 5 * 1024 * 1024);
    if (oversized) { setMessage(`${oversized.name}: o arquivo deve ter no máximo 5 MB.`); return; }
    const body = new FormData();
    for (const file of selected) body.append("files", file);
    const token = localStorage.getItem("gueton-session-token");
    const response = await fetch(`/api/admin/products/${id}/images`, { method: "POST", headers: token ? { Authorization: `Bearer ${token}` } : {}, body });
    const payload = await response.json().catch(() => null);
    setMessage(response.ok ? `${payload.data.count} imagem(ns) enviada(s) com sucesso.` : payload?.error?.message || "Não foi possível enviar as imagens.");
    if (response.ok) await load();
  }
  async function removeImage(productId: string, imageId: string) {
    if (!window.confirm("Remover esta imagem do produto?")) return;
    const token = localStorage.getItem("gueton-session-token");
    const response = await fetch(`/api/admin/products/${productId}/images/${imageId}`, { method: "DELETE", headers: token ? { Authorization: "Bearer " + token } : {} });
    const body = await response.json().catch(() => null);
    if (!response.ok) { setMessage(body?.error?.message || "Não foi possível remover a imagem."); return; }
    setMessage("Imagem removida com sucesso.");
    await load();
  }

  async function removeProduct(id: string, name: string) {
    if (!window.confirm(`Excluir "${name}" do catálogo? O produto ficará indisponível para novas vendas, mas o histórico de pedidos será preservado.`)) return;

    const token = localStorage.getItem("gueton-session-token");
    const response = await fetch(`/api/admin/products/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const body = await response.json();

    if (!response.ok) {
      setMessage(body.error?.message || "Não foi possível excluir o produto.");
      return;
    }

    setMessage("Produto excluído do catálogo com sucesso.");
    await load();
  }

  function saveRow(id: string) {
    const name = (document.getElementById(`name-${id}`) as HTMLInputElement | null)?.value?.trim();
    const category = (document.getElementById(`category-${id}`) as HTMLInputElement | null)?.value?.trim();
    const price = Number((document.getElementById(`price-${id}`) as HTMLInputElement | null)?.value?.replace(",", ".") ?? 0);
    const quantity = Number((document.getElementById(`quantity-${id}`) as HTMLInputElement | null)?.value ?? 0);
    const status = (document.getElementById(`status-${id}`) as HTMLSelectElement | null)?.value as ProductStatus | undefined;
    const customizationRaw = (document.getElementById(`customization-${id}`) as HTMLTextAreaElement | null)?.value ?? "[]";
    let customizationOptions: CustomizationField[];
    try {
      customizationOptions = JSON.parse(customizationRaw.trim() || "[]");
      if (!Array.isArray(customizationOptions)) throw new Error();
    } catch {
      setMessage("As opções de personalização precisam estar em formato JSON válido.");
      return;
    }

    if (!name || !category || !status) {
      setMessage("Preencha nome, categoria e status antes de salvar.");
      return;
    }

    update(id, {
      name,
      category,
      status,
      productionDays: 0,
      priceInCents: Math.round(price * 100),
      quantity,
      customizationOptions,
    });
  }

  return (
    <div className="min-h-screen bg-[#e9e4df] px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-7">
          <p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-[var(--gold)]">Catálogo</p>
          <h1 className="text-3xl font-bold text-[var(--brown)]">Produtos</h1>
          <p className="mt-2 text-[var(--brown-soft)]">Catálogo persistido e disponibilidade real.</p>
        </header>

        <div className="mb-5 flex items-center justify-between gap-3">
          <span className="text-sm text-[var(--brown-soft)]">{products.length} produtos</span>
          <Link href="/admin/produtos/novo" className="rounded-full bg-[var(--brown)] px-4 py-2 text-sm font-bold text-[var(--cream)] transition hover:bg-[var(--blue)]">
            Novo produto
          </Link>
        </div>

        {message && (
          <p className="mb-5 rounded-xl border border-[#c8923e]/40 bg-[#fff8e9] p-4 text-sm text-[var(--brown)]">
            {message}
          </p>
        )}

        <div className="overflow-hidden rounded-xl border border-[#d9d0c8] bg-white/80 shadow-[0_6px_18px_rgba(60,40,25,0.06)] backdrop-blur-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-separate border-spacing-0 text-left text-sm">
              <thead>
                <tr className="border-b border-[#e1d8d0] bg-[#f7f3ef] text-xs font-bold uppercase tracking-[.14em] text-[var(--brown-soft)]">
                  <th className="p-4">Produto</th>
                  <th className="p-4">Categoria</th>
                  <th className="p-4">Preço</th>
                  <th className="p-4">Estoque</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Imagens</th>
                  <th className="p-4">Personalização</th>
                  <th className="p-4">Ações</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const firstVariant = product.variants[0];
                  const productPrice = firstVariant?.priceInCents ?? 0;
                  const productQuantity = firstVariant?.quantity ?? 0;

                  return (
                    <tr key={product.id} className="border-b border-[#efe7e1] last:border-0">
                      {editing === product.id ? (
                        <>
                          <td className="p-3">
                            <input id={`name-${product.id}`} defaultValue={product.name} className="w-full rounded border border-[#d1c3b4] bg-white p-2 text-sm" />
                          </td>
                          <td className="p-3">
                            <input id={`category-${product.id}`} defaultValue={product.category} className="w-full rounded border border-[#d1c3b4] bg-white p-2 text-sm" />
                          </td>
                          <td className="p-3">
                            <input id={`price-${product.id}`} defaultValue={(productPrice / 100).toFixed(2).replace(".", ",")} className="w-28 rounded border border-[#d1c3b4] bg-white p-2 text-sm" />
                          </td>
                          <td className="p-3">
                            <input id={`quantity-${product.id}`} defaultValue={productQuantity} className="w-20 rounded border border-[#d1c3b4] bg-white p-2 text-sm" />
                          </td>
                          <td className="p-3">
                            <select id={`status-${product.id}`} defaultValue={product.status} className="w-full rounded border border-[#d1c3b4] bg-white p-2 text-sm">
                              {statusOptions.map((status) => (
                                <option key={status} value={status}>{statusLabels[status]}</option>
                              ))}
                            </select>
                          </td>
                          <td className="p-3">
                            <textarea id={`customization-${product.id}`} defaultValue={JSON.stringify(product.customizationOptions ?? [], null, 2)} rows={5} className="w-64 rounded border border-[#d1c3b4] bg-white p-2 font-mono text-xs" aria-label={`Opções de personalização de ${product.name}`} />
                          </td>
                          <td className="p-3">
                            <div className="flex flex-wrap gap-2">
                              <button onClick={() => saveRow(product.id)} className="rounded bg-[#1e7a5f] px-3 py-2 text-xs font-bold text-white">Salvar</button>
                              <button onClick={() => setEditing(null)} className="rounded border border-[#d1c3b4] px-3 py-2 text-xs font-bold text-[var(--brown)]">Cancelar</button>
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="p-4">
                            <strong className="block text-[var(--brown)]">{product.name}</strong>
                            <span className="mt-1 block text-xs text-[var(--brown-soft)]">SKU: {firstVariant?.sku || "—"}</span>
                            <span className="block text-xs text-[var(--brown-soft)]">Slug: {product.slug}</span>
                          </td>
                          <td className="p-4">{product.category}</td>
                          <td className="p-4">{formatMoney(productPrice)}</td>
                          <td className="p-4">{productQuantity}</td>
                          <td className="p-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
                                product.status === "ACTIVE"
                                  ? "bg-[#eaf7ef] text-[#166b48]"
                                  : product.status === "INACTIVE"
                                    ? "bg-[#fff4db] text-[#8a6900]"
                                    : "bg-[#fbe5e5] text-[#9a2c2c]"
                              }`}
                            >
                              {statusLabels[product.status]}
                            </span>
                          </td>
                          <td className="p-4">{product.isCustomizable ? `${product.customizationOptions?.length ?? 0} opções` : "Não"}</td>
                          <td className="p-4">
                            <div className="flex flex-wrap gap-2">
                              {product.images.map((image) => (
                                <div key={image.id} className="flex items-center gap-1">
                                  <Image src={image.url} alt="" width={40} height={40} className="h-10 w-10 rounded object-cover" />
                                  <button onClick={() => void removeImage(product.id, image.id)} className="text-xs text-red-700 underline">Remover</button>
                                </div>
                              ))}
                              {!product.images.length && <span className="text-xs text-[var(--brown-soft)]">Nenhuma</span>}
                              <label className="cursor-pointer text-xs text-blue-700 underline">
                                Adicionar imagens
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp,image/gif"
                                  multiple
                                  className="sr-only"
                                  onChange={(event) => void uploadImages(product.id, event.target.files)}
                                />
                              </label>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex flex-wrap gap-3">
                              <button onClick={() => setEditing(product.id)} className="text-sm font-semibold text-[#2167a2] underline underline-offset-4">Editar</button>
                              {product.status !== "DISCONTINUED" ? (
                                <button onClick={() => void removeProduct(product.id, product.name)} className="text-sm font-semibold text-[#9a2c2c] underline underline-offset-4">Excluir</button>
                              ) : (
                                <button onClick={() => update(product.id, { status: "ACTIVE" })} className="text-sm font-semibold text-[#166b48] underline underline-offset-4">Reativar</button>
                              )}
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
