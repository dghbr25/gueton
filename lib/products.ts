export type Product = { slug: string; name: string; description: string; price: number; category: string; emoji: string; production: string };
export const products: Product[] = [
 { slug: "caneca-afeto", name: "Caneca Afeto", description: "Uma caneca personalizada para transformar o caf? em mem?ria.", price: 59.9, category: "Canecas e Garrafas", emoji: "?", production: "5 a 7 dias ?teis" },
 { slug: "quadro-memoria", name: "Quadro Mem?ria", description: "Arte afetiva impressa para guardar uma hist?ria especial.", price: 89.9, category: "Presentes", emoji: "?", production: "7 a 10 dias ?teis" },
 { slug: "chaveiro-nome", name: "Chaveiro Seu Jeito", description: "Um detalhe pequeno, feito com o seu nome e a sua hist?ria.", price: 34.9, category: "Personalizados", emoji: "?", production: "3 a 5 dias ?teis" },
];
export const formatPrice = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export function getProduct(slug: string) { return products.find((product) => product.slug === slug); }
