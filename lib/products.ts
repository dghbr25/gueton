export type ProductSection = "mais-vendidos" | "presentes" | "personalizados" | "kits" | "novidades";
export type Product = { slug:string; name:string; description:string; price:number; category:string; section:ProductSection; emoji:string; production:string; rating:number; reviewCount:number; badge?:string };
export const products: Product[] = [
{slug:"caneca-afeto",name:"Caneca Afeto",description:"Uma caneca para transformar o café em memória.",price:59.9,category:"Canecas",section:"mais-vendidos",emoji:"☕",production:"5 a 7 dias úteis",rating:4.9,reviewCount:28,badge:"Queridinho"},
{slug:"quadro-memoria",name:"Quadro Memória",description:"Arte afetiva para guardar uma história especial.",price:89.9,category:"Presentes",section:"presentes",emoji:"🖼️",production:"7 a 10 dias úteis",rating:4.8,reviewCount:16,badge:"Presente"},
{slug:"chaveiro-nome",name:"Chaveiro Seu Jeito",description:"Um detalhe pequeno, feito com o seu nome.",price:34.9,category:"Personalizados",section:"personalizados",emoji:"🔑",production:"3 a 5 dias úteis",rating:4.7,reviewCount:12},
{slug:"kit-celebrar",name:"Kit Celebrar",description:"Uma combinação pronta para comemorar junto.",price:119.9,category:"Kits",section:"kits",emoji:"🎁",production:"7 a 10 dias úteis",rating:4.9,reviewCount:9,badge:"Edição especial"},
{slug:"planner-leve",name:"Planner Leve",description:"Organização bonita para começar uma nova fase.",price:49.9,category:"Papelaria",section:"novidades",emoji:"📓",production:"3 a 5 dias úteis",rating:4.6,reviewCount:7,badge:"Novidade"}];
export const formatPrice=(v:number)=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}); export const getProduct=(slug:string)=>products.find(p=>p.slug===slug);
