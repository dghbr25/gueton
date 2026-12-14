import { ContractError } from "@/lib/contracts/http";
import { getDefaultConfig, parseExperienceConfig, parseExperienceUpdate } from "@/lib/contracts/experiences";

describe("storefront experience contracts", () => {
  it("accepts the default configuration of every experience", () => {
    expect(parseExperienceConfig("v2", getDefaultConfig("v2"))).toEqual(getDefaultConfig("v2"));
    expect(parseExperienceConfig("v3", getDefaultConfig("v3"))).toEqual(getDefaultConfig("v3"));
  });

  it("normalizes blank images to null and trims text", () => {
    const config = getDefaultConfig("v3");
    config.hero.title = "  Novo título  ";
    config.hero.image = "";
    const parsed = parseExperienceUpdate("v3", { enabled: false, config });
    expect(parsed.enabled).toBe(false);
    expect(parsed.config.hero).toMatchObject({ title: "Novo título", image: null });
  });

  it("rejects unsafe image paths and links", () => {
    const withImage = (image: string) => ({ ...getDefaultConfig("v3"), hero: { ...getDefaultConfig("v3").hero, image } });
    expect(() => parseExperienceConfig("v3", withImage("https://evil.example/a.png"))).toThrow(ContractError);
    expect(() => parseExperienceConfig("v3", withImage("/gueton/../../.env"))).toThrow(ContractError);

    const config = getDefaultConfig("v3");
    config.hero.primaryCta.href = "//evil.example";
    expect(() => parseExperienceConfig("v3", config)).toThrow("hero.primaryCta.href");
    config.hero.primaryCta.href = "javascript:alert(1)";
    expect(() => parseExperienceConfig("v3", config)).toThrow(ContractError);
  });

  it("enforces list bounds and a boolean enabled flag", () => {
    const config = getDefaultConfig("v2");
    config.intents = [];
    expect(() => parseExperienceConfig("v2", config)).toThrow("intents");
    expect(() => parseExperienceUpdate("v2", { enabled: "yes", config: getDefaultConfig("v2") })).toThrow("enabled");
  });
});
