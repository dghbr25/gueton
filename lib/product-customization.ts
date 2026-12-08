export type CustomizationOption = {
  value: string;
  label: string;
  priceAdjustmentInCents?: number;
};

export type CustomizationField = {
  id: string;
  label: string;
  type: "select" | "radio" | "text" | "textarea" | "checkbox";
  required?: boolean;
  options?: CustomizationOption[];
  priceAdjustmentInCents?: number;
  defaultValue?: string;
  placeholder?: string;
  helpText?: string;
  maxLength?: number;
};

export type CustomizationValue = string | boolean;

export type ResolvedCustomization = {
  values: Record<string, CustomizationValue>;
  selections: Array<{
    id: string;
    label: string;
    value: string;
    priceAdjustmentInCents: number;
  }>;
  priceAdjustmentInCents: number;
};

export function calculateCustomizationPriceAdjustment(fields: CustomizationField[], input: unknown): number {
  if (!isRecord(input)) return 0;

  let priceAdjustmentInCents = 0;
  for (const field of fields) {
    const raw = input[field.id] ?? field.defaultValue;
    if (field.type === "checkbox") {
      if (raw === true) priceAdjustmentInCents += field.priceAdjustmentInCents ?? 0;
      continue;
    }
    if (field.type === "select" || field.type === "radio") {
      if (typeof raw !== "string") continue;
      const option = field.options?.find((candidate) => candidate.value === raw);
      priceAdjustmentInCents += option?.priceAdjustmentInCents ?? 0;
    }
  }
  return priceAdjustmentInCents;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseNonNegativeInteger(value: unknown, field: string): number | undefined {
  if (value === undefined) return undefined;
  if (!Number.isInteger(value) || Number(value) < 0) throw new Error(`${field} must be a non-negative integer.`);
  return Number(value);
}

export function parseCustomizationFields(value: unknown): CustomizationField[] {
  if (!Array.isArray(value)) throw new Error("customizationOptions must be an array.");
  const ids = new Set<string>();
  const fields = value.map((entry, index): CustomizationField => {
    if (!isRecord(entry)) throw new Error(`customizationOptions[${index}] must be an object.`);
    const { id, label, type } = entry;
    if (typeof id !== "string" || !/^[a-z0-9-]{1,60}$/.test(id) || ids.has(id)) {
      throw new Error(`customizationOptions[${index}].id must be unique and use lowercase letters, numbers, or hyphens.`);
    }
    if (typeof label !== "string" || !label.trim()) throw new Error(`customizationOptions[${index}].label is required.`);
    if (type !== "select" && type !== "radio" && type !== "text" && type !== "textarea" && type !== "checkbox") {
      throw new Error(`customizationOptions[${index}].type is invalid.`);
    }
    ids.add(id);
    if (entry.required !== undefined && typeof entry.required !== "boolean") {
      throw new Error(`customizationOptions[${index}].required must be a boolean.`);
    }
    if (entry.defaultValue !== undefined && typeof entry.defaultValue !== "string") {
      throw new Error(`customizationOptions[${index}].defaultValue must be a string.`);
    }
    if (entry.placeholder !== undefined && typeof entry.placeholder !== "string") {
      throw new Error(`customizationOptions[${index}].placeholder must be a string.`);
    }
    if (entry.helpText !== undefined && typeof entry.helpText !== "string") {
      throw new Error(`customizationOptions[${index}].helpText must be a string.`);
    }
    const maxLength = parseNonNegativeInteger(entry.maxLength, `customizationOptions[${index}].maxLength`);
    if (maxLength !== undefined && (maxLength < 1 || maxLength > 3000)) {
      throw new Error(`customizationOptions[${index}].maxLength must be between 1 and 3000.`);
    }
    const priceAdjustmentInCents = parseNonNegativeInteger(entry.priceAdjustmentInCents, `customizationOptions[${index}].priceAdjustmentInCents`);
    let options: CustomizationOption[] | undefined;
    if (entry.options !== undefined) {
      if (!Array.isArray(entry.options) || entry.options.length === 0) {
        throw new Error(`customizationOptions[${index}].options must be a non-empty array.`);
      }
      const optionValues = new Set<string>();
      options = entry.options.map((option, optionIndex) => {
        if (!isRecord(option) || typeof option.value !== "string" || !option.value.trim() || typeof option.label !== "string" || !option.label.trim()) {
          throw new Error(`customizationOptions[${index}].options[${optionIndex}] requires a value and label.`);
        }
        if (optionValues.has(option.value)) throw new Error(`customizationOptions[${index}].options values must be unique.`);
        optionValues.add(option.value);
        const adjustment = parseNonNegativeInteger(option.priceAdjustmentInCents, `customizationOptions[${index}].options[${optionIndex}].priceAdjustmentInCents`);
        return { value: option.value, label: option.label.trim(), ...(adjustment === undefined ? {} : { priceAdjustmentInCents: adjustment }) };
      });
    }
    if ((type === "select" || type === "radio") && !options) {
      throw new Error(`customizationOptions[${index}] requires options for ${type} fields.`);
    }
    if (type !== "select" && type !== "radio" && options) {
      throw new Error(`customizationOptions[${index}] cannot define options for ${type} fields.`);
    }
    if (typeof entry.defaultValue === "string" && options && !options.some((option) => option.value === entry.defaultValue)) {
      throw new Error(`customizationOptions[${index}].defaultValue must match an option value.`);
    }
    return {
      id,
      label: label.trim(),
      type,
      ...(entry.required === undefined ? {} : { required: entry.required }),
      ...(options ? { options } : {}),
      ...(priceAdjustmentInCents === undefined ? {} : { priceAdjustmentInCents }),
      ...(typeof entry.defaultValue === "string" ? { defaultValue: entry.defaultValue } : {}),
      ...(typeof entry.placeholder === "string" ? { placeholder: entry.placeholder } : {}),
      ...(typeof entry.helpText === "string" ? { helpText: entry.helpText } : {}),
      ...(maxLength === undefined ? {} : { maxLength }),
    };
  });
  return fields;
}

export function resolveCustomization(fields: CustomizationField[], input: unknown): ResolvedCustomization {
  if (!isRecord(input)) throw new Error("Informe as opções de personalização.");
  const knownIds = new Set(fields.map((field) => field.id));
  if (Object.keys(input).some((id) => !knownIds.has(id))) throw new Error("Uma ou mais opções de personalização são inválidas.");

  const values: Record<string, CustomizationValue> = {};
  const selections: ResolvedCustomization["selections"] = [];

  for (const field of fields) {
    const raw = input[field.id] ?? field.defaultValue;
    if (field.type === "checkbox") {
      if (raw !== undefined && typeof raw !== "boolean") throw new Error(`${field.label}: marque ou desmarque a opção.`);
      if (field.required && raw !== true) throw new Error(`${field.label} é obrigatório.`);
      if (raw === true) {
        values[field.id] = true;
        const adjustment = field.priceAdjustmentInCents ?? 0;
        selections.push({ id: field.id, label: field.label, value: "Sim", priceAdjustmentInCents: adjustment });
      } else if (raw === false) {
        values[field.id] = false;
      }
      continue;
    }

    if (field.type === "select" || field.type === "radio") {
      if (raw === undefined || raw === "") {
        if (field.required) throw new Error(`${field.label} é obrigatório.`);
        continue;
      }
      if (typeof raw !== "string") throw new Error(`${field.label}: selecione uma opção válida.`);
      const selected = field.options?.find((option) => option.value === raw);
      if (!selected) throw new Error(`${field.label}: selecione uma opção válida.`);
      const adjustment = selected.priceAdjustmentInCents ?? 0;
      values[field.id] = raw;
      selections.push({ id: field.id, label: field.label, value: selected.label, priceAdjustmentInCents: adjustment });
      continue;
    }

    if (raw === undefined || raw === "") {
      if (field.required) throw new Error(`${field.label} é obrigatório.`);
      continue;
    }
    if (typeof raw !== "string") throw new Error(`${field.label} deve ser um texto.`);
    const value = raw.trim();
    if (!value) {
      if (field.required) throw new Error(`${field.label} é obrigatório.`);
      continue;
    }
    if (field.maxLength && value.length > field.maxLength) throw new Error(`${field.label} deve ter no máximo ${field.maxLength} caracteres.`);
    values[field.id] = value;
    selections.push({ id: field.id, label: field.label, value, priceAdjustmentInCents: 0 });
  }

  return { values, selections, priceAdjustmentInCents: calculateCustomizationPriceAdjustment(fields, values) };
}
