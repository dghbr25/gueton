"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type ProductStatus = "ACTIVE" | "INACTIVE" | "DISCONTINUED";

type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  status: ProductStatus;
  productionDays: number | null;
  variants: Array<{ id?: string; priceInCents: number; quantity: number; sku: string }>;
};

const statusOptions: ProductStatus[] = ["ACTIVE", "INACTIVE", "DISCONTINUED"];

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

  async function discontinue(id: string) {
    if (!window.confirm("Descontinuar este produto? O histórico de pedidos será preservado.")) return;

    const token = localStorage.getItem("gueton-session-token");
    const response = await fetch(`/api/admin/products/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const body = await response.json();

    if (!response.ok) {
      setMessage(body.error?.message || "Não foi possível descontinuar o produto.");
      return;
    }

    await load();
  }

  function saveRow(id: string) {
    const name = (document.getElementById(`name-${id}`) as HTMLInputElement | null)?.value?.trim();
    const category = (document.getElementById(`category-${id}`) as HTMLInputElement | null)?.value?.trim();
    const price = Number((document.getElementById(`price-${id}`) as HTMLInputElement | null)?.value ?? 0);
    const quantity = Number((document.getElementById(`quantity-${id}`) as HTMLInputElement | null)?.value ?? 0);
    const status = (document.getElementById(`status-${id}`) as HTMLSelectElement | null)?.value as ProductStatus | undefined;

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
                                <option key={status} value={status}>{status}</option>
                              ))}
                            </select>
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
                            <span className="mt-1 block text-xs text-[var(--brown-soft)]">{firstVariant?.sku || product.slug}</span>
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
                              {product.status}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex flex-wrap gap-3">
                              <button onClick={() => setEditing(product.id)} className="text-sm font-semibold text-[#2167a2] underline underline-offset-4">Editar</button>
                              {product.status !== "DISCONTINUED" ? (
                                <button onClick={() => discontinue(product.id)} className="text-sm font-semibold text-[#9a2c2c] underline underline-offset-4">Descontinuar</button>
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
