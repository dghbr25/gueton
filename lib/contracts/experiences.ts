import { ContractError, isRecord } from "@/lib/contracts/http";

export const experienceKeys = ["v2", "v3"] as const;
export type ExperienceKey = (typeof experienceKeys)[number];

export const experienceMeta: Record<ExperienceKey, { label: string; href: string }> = {
  v2: { label: "V2 editorial", href: "/v2" },
  v3: { label: "Principal · Gueton 2027", href: "/" },
};

export type ExperienceLink = { label: string; href: string };

export type V2Config = {
  intro: { eyebrow: string; title: string };
  intents: Array<{ name: string; query: string; image: string | null }>;
  banner: { image: string | null; alt: string; href: string; cta: string };
  launches: { eyebrow: string; title: string };
  promos: Array<{ title: string; href: string; image: string | null; alt: string }>;
};

export type V3Config = {
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    primaryCta: ExperienceLink;
    secondaryCta: ExperienceLink;
    image: string | null;
    imageAlt: string;
    floatingLabel: string;
  };
  collections: { eyebrow: string; title: string; items: Array<{ name: string; image: string | null }> };
  featured: { eyebrow: string; title: string; productSlugs: string[] };
  about: { eyebrow: string; title: string; paragraphs: string[] };
  companies: { eyebrow: string; title: string; text: string; buttonLabel: string };
  contact: { eyebrow: string; title: string; text: string; email: string; hours: string; whatsappMessage: string };
  cta: { eyebrow: string; title: string; text: string; buttonLabel: string; whatsappMessage: string };
};

export type ExperienceConfigMap = { v2: V2Config; v3: V3Config };

export type ExperienceRecord<K extends ExperienceKey = ExperienceKey> = {
  key: K;
  enabled: boolean;
  config: ExperienceConfigMap[K];
};

export function isExperienceKey(value: unknown): value is ExperienceKey {
  return typeof value === "string" && (experienceKeys as readonly string[]).includes(value);
}

export function getDefaultConfig<K extends ExperienceKey>(key: K): ExperienceConfigMap[K] {
  const defaults: ExperienceConfigMap = {
    v2: {
      intro: { eyebrow: "Encontre pelo sentimento", title: "Presentes para cada história" },
      intents: [
        { name: "Para ela", query: "Presentes", image: "/gueton/marketing/gueton-banner-desktop-wide.png" },
        { name: "Para mães e avós", query: "Presentes", image: "/gueton/marketing/gueton-banner-mobile-card.png" },
        { name: "Para ele", query: "Canecas e Garrafas", image: "/gueton/marketing/gueton-banner-campanha-01.png" },
        { name: "Para pais e avós", query: "Presentes", image: "/gueton/marketing/gueton-banner-campanha-02.png" },
        { name: "Para crianças", query: "Kits", image: "/gueton/marketing/gueton-banner-campanha-03.png" },
        { name: "Para casais", query: "Presentes", image: "/gueton/marketing/gueton-banner-desktop-hero.png" },
      ],
      banner: {
        image: "/gueton/marketing/gueton-banner-campanha-01.png",
        alt: "Coleção Gueton para celebrar histórias a dois",
        href: "/catalogo?categoria=Presentes",
        cta: "Conheça a coleção",
      },
      launches: { eyebrow: "Acabou de chegar", title: "Lançamentos" },
      promos: [
        { title: "Canecas e garrafas", href: "/catalogo?categoria=Canecas%20e%20Garrafas", image: "/gueton/marketing/gueton-banner-desktop-strip.png", alt: "Canecas e garrafas personalizadas Gueton" },
        { title: "Kits para celebrar", href: "/catalogo?categoria=Kits", image: "/gueton/marketing/gueton-banner-desktop-wide.png", alt: "Kits para presentear Gueton" },
      ],
    },
    v3: {
      hero: {
        badge: "Papelaria criativa",
        title: "Ideias que ganham forma. Histórias que ficam.",
        subtitle: "Presentes e peças personalizadas, criados com cuidado para acompanhar momentos especiais.",
        primaryCta: { label: "Explorar catálogo", href: "/catalogo" },
        secondaryCta: { label: "Criar meu projeto", href: "/#contato" },
        image: null,
        imageAlt: "Peças personalizadas Gueton para presentear",
        floatingLabel: "Criado com significado",
      },
      collections: {
        eyebrow: "Encontre o que inspira você",
        title: "Feito para cada ocasião",
        items: [
          { name: "Presentes", image: null },
          { name: "Personalizados", image: null },
          { name: "Kits", image: null },
          { name: "Canecas e Garrafas", image: null },
        ],
      },
      featured: {
        eyebrow: "Peças escolhidas com carinho",
        title: "Destaques Gueton",
        productSlugs: ["caneca-afeto", "caneca-amor-em-detalhes", "caderno-personalizado", "quadro-memoria"],
      },
      about: {
        eyebrow: "Sobre a Gueton",
        title: "Personalização que transforma ideias em produtos com significado.",
        paragraphs: [
          "Desenvolvemos produtos personalizados para pessoas, empresas, escolas, igrejas, profissionais e instituições. Cada projeto é pensado com cuidado, atenção aos detalhes e acabamento de qualidade.",
          "Nossas peças são produzidas de acordo com cada projeto. Para itens personalizados, o prazo de produção é de até 20 dias úteis após a aprovação da arte e/ou confirmação do pedido, conforme as condições de cada produto.",
          "O prazo de produção é diferente do prazo de transporte. A modalidade de envio e o prazo de entrega devem ser confirmados no atendimento.",
        ],
      },
      companies: {
        eyebrow: "Projetos em quantidade",
        title: "Personalizados para empresas e igrejas",
        text: "Desenvolvemos produtos personalizados para empresas, escolas, igrejas e instituições. Envie sua ideia para avaliarmos as possibilidades, quantidades e prazo do seu projeto.",
        buttonLabel: "Solicitar um orçamento",
      },
      contact: {
        eyebrow: "Fale com a Gueton",
        title: "Conte o que você imaginou.",
        text: "Para projetos personalizados, pedidos em quantidade e dúvidas sobre materiais, pagamento ou envio, fale diretamente com nosso atendimento.",
        email: "guetonpersonalizados@gmail.com",
        hours: "Segunda a sexta: 9h às 18h · Sábado: 9h às 12h",
        whatsappMessage: "Olá! Quero solicitar um orçamento para um produto personalizado.",
      },
      cta: {
        eyebrow: "Um projeto com a sua identidade",
        title: "Sua ideia merece virar algo especial.",
        text: "Conte o que imaginou para a gente criar um presente ou projeto personalizado junto com você.",
        buttonLabel: "Falar com a Gueton",
        whatsappMessage: "Olá! Quero conversar sobre um projeto personalizado.",
      },
    },
  };
  return structuredClone(defaults[key]);
}

function bad(message: string): never {
  throw new ContractError("BAD_REQUEST", message);
}

function obj(value: unknown, field: string): Record<string, unknown> {
  return isRecord(value) ? value : bad(`${field} must be an object.`);
}

function text(value: unknown, field: string, max: number, required = true): string {
  if (typeof value !== "string") return bad(`${field} must be a string.`);
  const trimmed = value.trim();
  if (required && !trimmed) bad(`${field} is required.`);
  if (trimmed.length > max) bad(`${field} must have at most ${max} characters.`);
  return trimmed;
}

function image(value: unknown, field: string): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string") return bad(`${field} must be a string or null.`);
  const url = value.trim();
  const allowed = url.startsWith("/gueton/") || url.startsWith("/uploads/products/");
  if (!allowed || url.includes("..") || url.includes("\\") || url.includes("?") || url.length > 300) {
    bad(`${field} must use a /gueton/ or /uploads/products/ path.`);
  }
  return url;
}

function href(value: unknown, field: string): string {
  const url = text(value, field, 300);
  const internal = url.startsWith("/") && !url.startsWith("//") && !url.includes("\\");
  if (!internal && !url.startsWith("https://")) bad(`${field} must be an internal path or an HTTPS URL.`);
  return url;
}

function list(value: unknown, field: string, min: number, max: number): unknown[] {
  if (!Array.isArray(value)) return bad(`${field} must be an array.`);
  if (value.length < min || value.length > max) bad(`${field} must contain between ${min} and ${max} items.`);
  return value;
}

function link(value: unknown, field: string): ExperienceLink {
  const record = obj(value, field);
  return { label: text(record.label, `${field}.label`, 40), href: href(record.href, `${field}.href`) };
}

function parseV2(input: unknown): V2Config {
  const root = obj(input, "config");
  const intro = obj(root.intro, "intro");
  const banner = obj(root.banner, "banner");
  const launches = obj(root.launches, "launches");
  return {
    intro: { eyebrow: text(intro.eyebrow, "intro.eyebrow", 60), title: text(intro.title, "intro.title", 100) },
    intents: list(root.intents, "intents", 1, 8).map((item, index) => {
      const record = obj(item, `intents[${index}]`);
      return {
        name: text(record.name, `intents[${index}].name`, 40),
        query: text(record.query, `intents[${index}].query`, 60),
        image: image(record.image, `intents[${index}].image`),
      };
    }),
    banner: {
      image: image(banner.image, "banner.image"),
      alt: text(banner.alt, "banner.alt", 140),
      href: href(banner.href, "banner.href"),
      cta: text(banner.cta, "banner.cta", 40),
    },
    launches: { eyebrow: text(launches.eyebrow, "launches.eyebrow", 60), title: text(launches.title, "launches.title", 100) },
    promos: list(root.promos, "promos", 0, 4).map((item, index) => {
      const record = obj(item, `promos[${index}]`);
      return {
        title: text(record.title, `promos[${index}].title`, 60),
        href: href(record.href, `promos[${index}].href`),
        image: image(record.image, `promos[${index}].image`),
        alt: text(record.alt, `promos[${index}].alt`, 140, false),
      };
    }),
  };
}

function parseV3(input: unknown): V3Config {
  const root = obj(input, "config");
  const hero = obj(root.hero, "hero");
  const collections = obj(root.collections, "collections");
  const featured = obj(root.featured, "featured");
  const cta = obj(root.cta, "cta");
  return {
    hero: {
      badge: text(hero.badge, "hero.badge", 40),
      title: text(hero.title, "hero.title", 120),
      subtitle: text(hero.subtitle, "hero.subtitle", 260),
      primaryCta: link(hero.primaryCta, "hero.primaryCta"),
      secondaryCta: link(hero.secondaryCta, "hero.secondaryCta"),
      image: image(hero.image, "hero.image"),
      imageAlt: text(hero.imageAlt, "hero.imageAlt", 140, false),
      floatingLabel: text(hero.floatingLabel, "hero.floatingLabel", 40, false),
    },
    collections: {
      eyebrow: text(collections.eyebrow, "collections.eyebrow", 60),
      title: text(collections.title, "collections.title", 100),
      items: list(collections.items, "collections.items", 1, 8).map((item, index) => {
        const record = obj(item, `collections.items[${index}]`);
        return { name: text(record.name, `collections.items[${index}].name`, 60), image: image(record.image, `collections.items[${index}].image`) };
      }),
    },
    featured: {
      eyebrow: text(featured.eyebrow, "featured.eyebrow", 60),
      title: text(featured.title, "featured.title", 100),
      productSlugs: list(featured.productSlugs, "featured.productSlugs", 1, 8).map((slug, index) => text(slug, `featured.productSlugs[${index}]`, 120)),
    },
    about: {
      eyebrow: text(obj(root.about, "about").eyebrow, "about.eyebrow", 60),
      title: text(obj(root.about, "about").title, "about.title", 140),
      paragraphs: list(obj(root.about, "about").paragraphs, "about.paragraphs", 1, 5).map((paragraph, index) => text(paragraph, `about.paragraphs[${index}]`, 500)),
    },
    companies: {
      eyebrow: text(obj(root.companies, "companies").eyebrow, "companies.eyebrow", 60),
      title: text(obj(root.companies, "companies").title, "companies.title", 140),
      text: text(obj(root.companies, "companies").text, "companies.text", 500),
      buttonLabel: text(obj(root.companies, "companies").buttonLabel, "companies.buttonLabel", 60),
    },
    contact: {
      eyebrow: text(obj(root.contact, "contact").eyebrow, "contact.eyebrow", 60),
      title: text(obj(root.contact, "contact").title, "contact.title", 140),
      text: text(obj(root.contact, "contact").text, "contact.text", 500),
      email: text(obj(root.contact, "contact").email, "contact.email", 160),
      hours: text(obj(root.contact, "contact").hours, "contact.hours", 200),
      whatsappMessage: text(obj(root.contact, "contact").whatsappMessage, "contact.whatsappMessage", 240),
    },
    cta: {
      eyebrow: text(cta.eyebrow, "cta.eyebrow", 60),
      title: text(cta.title, "cta.title", 120),
      text: text(cta.text, "cta.text", 260),
      buttonLabel: text(cta.buttonLabel, "cta.buttonLabel", 40),
      whatsappMessage: text(cta.whatsappMessage, "cta.whatsappMessage", 200),
    },
  };
}

export function parseExperienceConfig<K extends ExperienceKey>(key: K, input: unknown): ExperienceConfigMap[K] {
  return (key === "v2" ? parseV2(input) : parseV3(input)) as ExperienceConfigMap[K];
}

export function parseExperienceUpdate<K extends ExperienceKey>(key: K, input: unknown): { enabled: boolean; config: ExperienceConfigMap[K] } {
  const body = obj(input, "body");
  if (typeof body.enabled !== "boolean") bad("enabled must be a boolean.");
  return { enabled: body.enabled, config: parseExperienceConfig(key, body.config) };
}
