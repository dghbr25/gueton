import { ContractError } from "@/lib/contracts/http";
import { parseProductInput } from "@/lib/contracts/products";

describe("administrative product contracts", () => {
  it("normalizes valid product input to storage values", () => {
    expect(parseProductInput({
      slug: "  caneca-afeto ",
      name: "Caneca Afeto",
      description: "Produto personalizado",
      category: "Canecas",
      sku: " sku-1 ",
      priceInCents: 5990,
      quantity: 4,
      productionDays: 5,
      imageUrls: ["/gueton/products/canecas/caneca-01.png"],
    })).toMatchObject({ slug: "caneca-afeto", sku: "SKU-1", priceInCents: 5990, quantity: 4 });
  });

  it("rejects invalid prices, stock and external image URLs", () => {
    expect(() => parseProductInput({
      slug: "produto",
      name: "Produto",
      description: "Descrição",
      category: "Categoria",
      sku: "SKU",
      priceInCents: 0,
      quantity: 1,
    })).toThrow(ContractError);
    expect(() => parseProductInput({
      slug: "produto",
      name: "Produto",
      description: "Descrição",
      category: "Categoria",
      sku: "SKU",
      priceInCents: 100,
      quantity: 1,
      imageUrls: ["http://unsafe.example/image.png"],
    })).toThrow("Images must use /gueton/, /uploads/products/ paths or HTTPS URLs.");
  });

  it("accepts validated product personalization fields", () => {
    const product = parseProductInput({
      slug: "caderno-personalizado",
      name: "Caderno Personalizado",
      description: "Caderno feito para presentear.",
      category: "Papelaria",
      sku: "CAD-1",
      priceInCents: 5000,
      quantity: 3,
      customizationOptions: [
        { id: "nome", label: "Nome", type: "text", required: true, maxLength: 30 },
        { id: "capa", label: "Capa", type: "radio", options: [{ value: "fosca", label: "Fosca" }, { value: "brilho", label: "Brilho", priceAdjustmentInCents: 1500 }] },
      ],
    });

    expect(product.customizationOptions).toHaveLength(2);
    expect(() => parseProductInput({
      slug: "caderno-personalizado",
      name: "Caderno Personalizado",
      description: "Caderno feito para presentear.",
      category: "Papelaria",
      sku: "CAD-1",
      priceInCents: 5000,
      quantity: 3,
      customizationOptions: [{ id: "capa", label: "Capa", type: "radio", options: [{ value: "brilho", label: "Brilho", priceAdjustmentInCents: -1 }] }],
    })).toThrow(ContractError);
  });
});
