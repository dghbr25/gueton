import { getProduct } from "@/lib/products";
import { resolveCustomization } from "@/lib/product-customization";

describe("product customization", () => {
  const product = getProduct("kit-maternidade-personalizado")!;
  const fields = product.customizationOptions!;

  it("uses configured defaults and requires identifying details and deadline acknowledgment", () => {
    const result = resolveCustomization(fields, {
      familia: "mae-solo",
      "nome-capa": "  Helena  ",
      tema: "bosque",
      "aceite-prazo": true,
    });

    expect(result.values["nome-capa"]).toBe("Helena");
    expect(result.values["cor-caixa"]).toBe("natural");
    expect(result.priceAdjustmentInCents).toBe(0);
    expect(() => resolveCustomization(fields, { familia: "mae-solo", tema: "bosque"     })).toThrow("Nome para a capa é obrigatório.");
    expect(() => resolveCustomization(fields, {
      familia: "mae-solo",
      "nome-capa": "Helena",
      tema: "bosque",
    })).toThrow("Estou ciente do prazo de produção informado acima. é obrigatório.");
  });

  it("calculates every selected add-on in cents and rejects forged options", () => {
    const result = resolveCustomization(fields, {
      familia: "outra",
      "nome-capa": "Helena",
      tema: "jardim",
      "cor-caixa": "rosa",
      acabamento: "metalizado",
      cantoneira: "dourada",
      chaveiro: "nome",
      "capa-protetora": true,
      "aceite-prazo": true,
    });

    expect(result.priceAdjustmentInCents).toBe(9000);
    expect(() => resolveCustomization(fields, {
      familia: "outra",
      "nome-capa": "Helena",
      tema: "jardim",
      "cor-caixa": "premium-gratis",
      "aceite-prazo": true,
    })).toThrow("Cor da caixa: selecione uma opção válida.");
  });
});
