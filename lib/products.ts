export type Product = { slug: string; name: string; description: string; price: number; category: string; emoji: string; production: string };
export const products: Product[] = [
 { slug: "caneca-afeto", name: "Caneca Afeto", description: "Uma caneca personalizada para transformar o café em memória.", price: 59.9, category: "Para celebrar", emoji: "?", production: "5 a 7 dias úteis" },
 { slug: "quadro-memoria", name: "Quadro Memória", description: "Arte afetiva impressa para guardar uma história especial.", price: 89.9, category: "Para guardar", emoji: "?", production: "7 a 10 dias úteis" },
 { slug: "chaveiro-nome", name: "Chaveiro Seu Jeito", description: "Um detalhe pequeno, feito com o seu nome e a sua história.", price: 34.9, category: "Para presentear", emoji: "?", production: "3 a 5 dias úteis" },
];
export const formatPrice = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export function getProduct(slug: string) { return products.find((product) => product.slug === slug); }
