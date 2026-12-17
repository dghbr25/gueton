"use client";

import { useState } from "react";
import type { CustomizationField, CustomizationOption } from "@/lib/product-customization";

const fieldTypes: Array<{ value: CustomizationField["type"]; label: string }> = [
  { value: "text", label: "Texto curto" },
  { value: "textarea", label: "Texto longo" },
  { value: "select", label: "Lista de opções" },
  { value: "radio", label: "Escolha única" },
  { value: "checkbox", label: "Confirmação" },
];

function slugify(value: string, fallback: string) {
  const slug = value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);
  return slug || fallback;
}

export function CustomizationBuilder({ value, onChange }: { value: CustomizationField[]; onChange: (value: CustomizationField[]) => void }) {
  const [nextId, setNextId] = useState(1);

  function addField() {
    const label = "Nova opção";
    onChange([...value, { id: `opcao-${nextId}`, label, type: "text", required: false }]);
    setNextId((current) => current + 1);
  }

  function updateField(index: number, patch: Partial<CustomizationField>) {
    onChange(value.map((field, current) => current === index ? { ...field, ...patch } : field));
  }

  function removeField(index: number) {
    onChange(value.filter((_, current) => current !== index));
  }

  function addOption(index: number) {
    const field = value[index];
    const options = [...(field.options ?? []), { value: `opcao-${(field.options?.length ?? 0) + 1}`, label: "Nova opção" }];
    updateField(index, { options });
  }

  function updateOption(fieldIndex: number, optionIndex: number, patch: Partial<CustomizationOption>) {
    const options = (value[fieldIndex].options ?? []).map((option, current) => current === optionIndex ? { ...option, ...patch } : option);
    updateField(fieldIndex, { options });
  }

  return (
    <div className="grid gap-3 rounded-xl border border-[var(--brown)]/15 bg-[#faf8f5] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-bold">Como o cliente vai personalizar?</p>
          <p className="text-xs font-normal text-[var(--brown-soft)]">Adicione perguntas simples. O cliente verá um formulário pronto na página do produto.</p>
        </div>
        <button type="button" onClick={addField} className="rounded-full bg-[var(--brown)] px-4 py-2 text-xs font-bold text-[var(--cream)]">Adicionar opção</button>
      </div>
      {!value.length && <p className="rounded-lg border border-dashed border-[var(--brown)]/20 p-4 text-sm text-[var(--brown-soft)]">Nenhuma personalização. O produto será vendido sem opções adicionais.</p>}
      {value.map((field, index) => (
        <div key={`${field.id}-${index}`} className="grid gap-3 rounded-lg border border-[var(--brown)]/15 bg-white p-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_180px_auto]">
            <label className="grid gap-1 text-xs font-bold">Pergunta
              <input value={field.label} onChange={(event) => updateField(index, { label: event.target.value, id: slugify(event.target.value, `opcao-${index + 1}`) })} className="rounded-lg border p-2 text-sm font-normal" placeholder="Ex.: Qual nome deseja?" />
            </label>
            <label className="grid gap-1 text-xs font-bold">Tipo
              <select value={field.type} onChange={(event) => updateField(index, { type: event.target.value as CustomizationField["type"], options: ["select", "radio"].includes(event.target.value) ? (field.options?.length ? field.options : [{ value: "opcao-1", label: "Opção 1" }]) : undefined })} className="rounded-lg border p-2 text-sm font-normal">
                {fieldTypes.map((type) => <option value={type.value} key={type.value}>{type.label}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => removeField(index)} className="self-end rounded-lg px-2 py-2 text-xs font-bold text-red-700 underline">Remover</button>
          </div>
          <label className="flex items-center gap-2 text-xs font-normal"><input type="checkbox" checked={Boolean(field.required)} onChange={(event) => updateField(index, { required: event.target.checked })} /> Cliente deve preencher</label>
          {(field.type === "text" || field.type === "textarea") && <input value={field.placeholder ?? ""} onChange={(event) => updateField(index, { placeholder: event.target.value || undefined })} className="rounded-lg border p-2 text-sm" placeholder="Texto de ajuda (opcional)" />}
          {(field.type === "select" || field.type === "radio") && (
            <div className="grid gap-2">
              <p className="text-xs font-bold">Opções de resposta</p>
              {field.options?.map((option, optionIndex) => (
                <div key={`${option.value}-${optionIndex}`} className="grid gap-2 sm:grid-cols-[1fr_1fr_120px]">
                  <input value={option.label} onChange={(event) => updateOption(index, optionIndex, { label: event.target.value, value: slugify(event.target.value, `opcao-${optionIndex + 1}`) })} className="rounded-lg border p-2 text-sm" placeholder="Nome da opção" />
                  <input type="number" min="0" step="0.01" value={((option.priceAdjustmentInCents ?? 0) / 100).toFixed(2)} onChange={(event) => updateOption(index, optionIndex, { priceAdjustmentInCents: Math.round(Math.max(0, Number(event.target.value.replace(",", ".")) || 0) * 100) || undefined })} className="rounded-lg border p-2 text-sm" placeholder="Acréscimo (R$)" />
                  <span className="self-center text-xs text-[var(--brown-soft)]">Acréscimo em R$</span>
                </div>
              ))}
              <button type="button" onClick={() => addOption(index)} className="justify-self-start text-xs font-bold text-[var(--blue)] underline">+ Adicionar resposta</button>
            </div>
          )}
          {field.type === "checkbox" && <label className="grid gap-1 text-xs font-bold">Acréscimo se marcado (R$)<input type="number" min="0" step="0.01" value={((field.priceAdjustmentInCents ?? 0) / 100).toFixed(2)} onChange={(event) => updateField(index, { priceAdjustmentInCents: Math.round(Math.max(0, Number(event.target.value.replace(",", ".")) || 0) * 100) || undefined })} className="rounded-lg border p-2 text-sm font-normal" /></label>}
        </div>
      ))}
    </div>
  );
}
