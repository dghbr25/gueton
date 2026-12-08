"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { readGuestCart, writeGuestCart } from "@/lib/guest-cart";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/products";
import { calculateCustomizationPriceAdjustment, resolveCustomization, type CustomizationValue, type ResolvedCustomization } from "@/lib/product-customization";

export function ProductPersonalization({ product }: { product: Product }) {
  const fields = product.customizationOptions ?? [];
  const [values, setValues] = useState<Record<string, CustomizationValue>>(() => {
    const defaults: Record<string, CustomizationValue> = {};
    for (const field of fields) {
      if (field.defaultValue !== undefined) defaults[field.id] = field.defaultValue;
    }
    return defaults;
  });
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [cartHref, setCartHref] = useState("");
  const [guestCart, setGuestCart] = useState(false);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  function updateValue(id: string, value: CustomizationValue) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  let resolved: ResolvedCustomization | undefined;
  let customizationError = "";
  try {
    resolved = resolveCustomization(fields, values);
  } catch (error) {
    customizationError = error instanceof Error ? error.message : "Confira as opções selecionadas.";
  }
  const basePriceInCents = Math.round(product.price * 100);
  const priceAdjustmentInCents = calculateCustomizationPriceAdjustment(fields, values);
  const totalInCents = basePriceInCents + priceAdjustmentInCents;

  async function addToCart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttemptedSubmit(true);
    setMessage("");
    setCartHref("");
    if (!resolved) {
      setMessage(customizationError || "Confira as opções selecionadas.");
      return;
    }

    setSaving(true);
    try {
      const token = window.localStorage.getItem("gueton-session-token");
      if (token) {
        const productResponse = await fetch(`/api/products/${encodeURIComponent(product.slug)}`);
        const productBody = await productResponse.json();
        const variant = productBody.data?.variants?.find((item: { availableQuantity: number }) => item.availableQuantity >= quantity);
        if (!productResponse.ok || !variant) {
          setMessage(productBody.error?.message || "Este produto não está disponível no catálogo persistido.");
          return;
        }
        const response = await fetch("/api/cart/items", {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ variantId: variant.id, quantity, customization: resolved.values }),
        });
        const body = await response.json();
        if (!response.ok) {
          setMessage(body.error?.message || "Não foi possível adicionar o produto ao carrinho.");
          return;
        }
        setMessage("Personalização salva no carrinho.");
        setCartHref("/carrinho");
        return;
      }

      setGuestCart(true);
      const cart = readGuestCart();
      const cartItemId = crypto.randomUUID();
      cart.push({
        cartItemId,
        variantId: `demo-${product.slug}-${cartItemId}`,
        slug: product.slug,
        name: product.name,
        variantName: "Personalizado",
        quantity,
        unitPrice: totalInCents / 100,
        ...(product.image ? { image: product.image } : {}),
        customization: resolved.selections,
      });
      writeGuestCart(cart);
      setMessage("Personalização salva neste navegador para você validar.");
      setCartHref("/carrinho");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível salvar a personalização.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={addToCart} className="mt-7 rounded-3xl border border-[var(--brown)]/10 bg-white/70 p-5 sm:p-6">
      {product.slug === "kit-maternidade-personalizado" && (
        <div className="mb-4 rounded-2xl border border-[var(--gold)]/30 bg-[var(--store-surface-muted)] p-4">
          <p className="text-sm font-bold">Monte seu combo</p>
          <p className="mt-1 text-xs leading-5 text-[var(--brown-soft)]">O combo começa com caderneta, livro do bebê, mini porta-documentos e caixa cartonada. Escolha os detalhes e acrescente outros itens para deixar o kit completo.</p>
        </div>
      )}
      {fields.map((field) => {
        const helpId = `${field.id}-help`;
        return (
          <fieldset key={field.id} className="border-b border-[var(--brown)]/10 py-5 first:pt-0 last:border-0 last:pb-0">
            <legend className="text-sm font-bold">
              {field.label}{field.required && <span aria-hidden="true"> *</span>}
              <span className="sr-only">{field.required ? " obrigatório" : ""}</span>
            </legend>
            {field.type === "select" && (
              <select
                required={field.required}
                value={String(values[field.id] ?? "")}
                onChange={(event) => updateValue(field.id, event.target.value)}
                aria-describedby={field.helpText ? helpId : undefined}
                className="mt-3 w-full rounded-xl border border-[var(--brown)]/20 bg-white p-3"
              >
                <option value="">Selecione</option>
                {field.options?.map((option) => (
                  <option value={option.value} key={option.value}>
                    {option.label}{option.priceAdjustmentInCents ? ` (+${formatPrice(option.priceAdjustmentInCents / 100)})` : ""}
                  </option>
                ))}
              </select>
            )}
            {field.type === "radio" && (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {field.options?.map((option) => (
                  <label key={option.value} className="flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--brown)]/15 p-3 text-sm">
                    <input
                      type="radio"
                      name={field.id}
                      required={field.required}
                      checked={values[field.id] === option.value}
                      onChange={() => updateValue(field.id, option.value)}
                      className="accent-[var(--brown)]"
                    />
                    <span>{option.label}{option.priceAdjustmentInCents ? ` (+${formatPrice(option.priceAdjustmentInCents / 100)})` : ""}</span>
                  </label>
                ))}
              </div>
            )}
            {field.type === "text" && (
              <input
                type="text"
                required={field.required}
                maxLength={field.maxLength}
                placeholder={field.placeholder}
                value={String(values[field.id] ?? "")}
                onChange={(event) => updateValue(field.id, event.target.value)}
                aria-describedby={field.helpText ? helpId : undefined}
                className="mt-3 w-full rounded-xl border border-[var(--brown)]/20 bg-white p-3"
              />
            )}
            {field.type === "textarea" && (
              <textarea
                required={field.required}
                maxLength={field.maxLength}
                placeholder={field.placeholder}
                value={String(values[field.id] ?? "")}
                onChange={(event) => updateValue(field.id, event.target.value)}
                aria-describedby={field.helpText ? helpId : undefined}
                rows={3}
                className="mt-3 w-full rounded-xl border border-[var(--brown)]/20 bg-white p-3"
              />
            )}
            {field.type === "checkbox" && (
              <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--brown)]/15 bg-white p-3 text-sm leading-6 text-[var(--brown-soft)]">
                <input
                  type="checkbox"
                  required={field.required}
                  checked={values[field.id] === true}
                  onChange={(event) => updateValue(field.id, event.target.checked)}
                  className="mt-1 accent-[var(--brown)]"
                />
                <span className="flex flex-1 justify-between gap-3">
                  <span>{field.label}</span>
                  {field.priceAdjustmentInCents ? <span className="shrink-0 font-semibold">+ {formatPrice(field.priceAdjustmentInCents / 100)}</span> : <span className="shrink-0 font-semibold">Confirmo</span>}
                </span>
              </label>
            )}
            {field.helpText && <p id={helpId} className="mt-2 text-xs leading-5 text-[var(--brown-soft)]">{field.helpText}</p>}
          </fieldset>
        );
      })}

      <div className="mt-5 grid gap-2 rounded-2xl bg-[var(--store-surface-muted)] p-4 text-sm">
        <div className="flex justify-between gap-4"><span>Produto</span><span>{formatPrice(product.price)}</span></div>
        <div className="flex justify-between gap-4"><span>Opções selecionadas</span><span>{formatPrice(priceAdjustmentInCents / 100)}</span></div>
        <div className="flex justify-between gap-4 border-t border-[var(--brown)]/10 pt-2 text-base font-bold"><span>Total por unidade</span><span>{formatPrice(totalInCents / 100)}</span></div>
      </div>
      <label className="mt-5 grid max-w-40 gap-2 text-sm font-semibold">
        Quantidade
        <input type="number" min={1} max={99} value={quantity} onChange={(event) => setQuantity(Math.max(1, Math.min(99, Number(event.target.value) || 1)))} className="rounded-xl border border-[var(--brown)]/20 bg-white p-3" />
      </label>
      <p className="mt-3 text-xs text-[var(--brown-soft)]">Subtotal: {formatPrice((totalInCents * quantity) / 100)} · Produção estimada: {product.production}.</p>
      {attemptedSubmit && customizationError && <p className="mt-3 text-xs text-[var(--brown-soft)]">{customizationError}</p>}
      <button type="submit" disabled={saving} className="mt-5 w-full rounded-full bg-[var(--brown)] px-6 py-4 text-sm font-bold text-[var(--cream)] disabled:opacity-50">
        {saving ? "Salvando..." : "Adicionar ao carrinho"}
      </button>
      {message && <p role="status" className="mt-3 text-sm text-[var(--brown-soft)]">{message}</p>}
      {cartHref && <Link href={cartHref} className="mt-2 inline-block text-sm font-semibold underline underline-offset-4">Ver carrinho</Link>}
      {guestCart && (
        <p className="mt-3 text-xs text-[var(--brown-soft)]">Sem entrar na conta, o carrinho fica salvo somente neste navegador e serve para validação local.</p>
      )}
    </form>
  );
}
