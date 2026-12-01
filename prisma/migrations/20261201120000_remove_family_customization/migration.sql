UPDATE "Product"
SET "customizationOptions" = COALESCE(
  (
    SELECT jsonb_agg(option ORDER BY ordinal)
    FROM jsonb_array_elements("customizationOptions"::jsonb) WITH ORDINALITY AS item(option, ordinal)
    WHERE option->>'id' NOT IN ('familia', 'extra-album', 'extra-necessaire', 'extra-porta-chupeta')
  ),
  '[]'::jsonb
) || jsonb_build_array(
  jsonb_build_object('id', 'extra-album', 'label', 'Adicionar álbum do bebê', 'type', 'checkbox', 'priceAdjustmentInCents', 4900),
  jsonb_build_object('id', 'extra-necessaire', 'label', 'Adicionar nécessaire personalizada', 'type', 'checkbox', 'priceAdjustmentInCents', 3900),
  jsonb_build_object('id', 'extra-porta-chupeta', 'label', 'Adicionar porta-chupeta', 'type', 'checkbox', 'priceAdjustmentInCents', 2500)
)
WHERE "slug" = 'kit-maternidade-personalizado'
  AND "customizationOptions" IS NOT NULL
  AND jsonb_typeof("customizationOptions"::jsonb) = 'array';
