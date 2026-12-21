import type { CustomizationField } from "@/lib/product-customization";

﻿export type ProductSection = "mais-vendidos" | "presentes" | "personalizados" | "kits" | "novidades";
export type ProductVariant = { name:string; image:string };
export type Product = { slug:string; name:string; description:string; price:number; category:string; section:ProductSection; emoji:string; image?:string; images?:string[]; variants?:ProductVariant[]; production:string; rating:number; reviewCount:number; badge?:string; customizationOptions?:CustomizationField[] };
export function findProductBySlug(items: readonly Product[], slug: string): Product | undefined {
  const exactMatch = items.find((product) => product.slug === slug);
  if (exactMatch) return exactMatch;

  try {
    const decodedSlug = decodeURIComponent(slug);
    const normalizedSlug = decodedSlug.normalize("NFC").toLowerCase();
    return items.find((product) => product.slug.normalize("NFC").toLowerCase() === normalizedSlug);
  } catch (error) {
    if (error instanceof URIError) return undefined;
    throw error;
  }
}

export const products: Product[] = [
{slug:"caneca-afeto",name:"Caneca Afeto",description:"Uma caneca para transformar o café em memória.",price:59.9,category:"Canecas e Garrafas",section:"mais-vendidos",emoji:"☕",image:"/gueton/products/canecas/caneca-01.png",production:"5 a 7 dias úteis",rating:4.9,reviewCount:28,badge:"Queridinho"},
{slug:"caneca-amor-em-detalhes",name:"Caneca Amor em Detalhes",description:"Uma estampa afetiva para deixar a rotina mais especial.",price:59.9,category:"Canecas e Garrafas",section:"mais-vendidos",emoji:"☕",image:"/gueton/products/canecas/caneca-02.png",production:"5 a 7 dias úteis",rating:4.8,reviewCount:19},
{slug:"caneca-meu-momento",name:"Caneca Meu Momento",description:"Um presente delicado para celebrar pequenas pausas.",price:64.9,category:"Canecas e Garrafas",section:"presentes",emoji:"☕",image:"/gueton/products/canecas/caneca-03.png",production:"5 a 7 dias úteis",rating:4.8,reviewCount:15},
{slug:"caneca-boas-energias",name:"Caneca Boas Energias",description:"Cores e carinho para acompanhar seus dias.",price:59.9,category:"Canecas e Garrafas",section:"novidades",emoji:"☕",image:"/gueton/products/canecas/caneca-04.png",production:"5 a 7 dias úteis",rating:4.7,reviewCount:13},
{slug:"caneca-florescer",name:"Caneca Florescer",description:"Uma escolha charmosa para presentear alguém querido.",price:64.9,category:"Canecas e Garrafas",section:"presentes",emoji:"☕",image:"/gueton/products/canecas/caneca-05.png",production:"5 a 7 dias úteis",rating:4.9,reviewCount:21,badge:"Presente"},
{slug:"caneca-do-seu-jeito",name:"Caneca do Seu Jeito",description:"Uma caneca especial para personalizar momentos.",price:69.9,category:"Canecas e Garrafas",section:"personalizados",emoji:"☕",image:"/gueton/products/canecas/caneca-06.png",production:"5 a 7 dias úteis",rating:4.8,reviewCount:17},
{slug:"caneca-aconchego",name:"Caneca Aconchego",description:"A companhia perfeita para café, chá e boas histórias.",price:59.9,category:"Canecas e Garrafas",section:"mais-vendidos",emoji:"☕",image:"/gueton/products/canecas/caneca-07.png",production:"5 a 7 dias úteis",rating:4.7,reviewCount:11},
{slug:"caneca-lembranca",name:"Caneca Lembrança",description:"Um detalhe afetivo para guardar todos os dias.",price:64.9,category:"Canecas e Garrafas",section:"presentes",emoji:"☕",image:"/gueton/products/canecas/caneca-08.png",production:"5 a 7 dias úteis",rating:4.8,reviewCount:14},
{slug:"caneca-sorriso",name:"Caneca Sorriso",description:"Uma mensagem leve para começar bem a manhã.",price:59.9,category:"Canecas e Garrafas",section:"novidades",emoji:"☕",image:"/gueton/products/canecas/caneca-09.png",production:"5 a 7 dias úteis",rating:4.6,reviewCount:8},
{slug:"caneca-carinhos",name:"Caneca Carinhos",description:"Feita para transformar um gesto simples em presente.",price:69.9,category:"Canecas e Garrafas",section:"presentes",emoji:"☕",image:"/gueton/products/canecas/caneca-10.png",production:"5 a 7 dias úteis",rating:4.9,reviewCount:18},
{slug:"caneca-inspirar",name:"Caneca Inspirar",description:"Uma peça bonita para acompanhar novas ideias.",price:59.9,category:"Canecas e Garrafas",section:"novidades",emoji:"☕",image:"/gueton/products/canecas/caneca-11.png",production:"5 a 7 dias úteis",rating:4.7,reviewCount:10},
{slug:"caneca-presente-afetivo",name:"Caneca Presente Afetivo",description:"Uma lembrança pronta para emocionar quem você ama.",price:74.9,category:"Canecas e Garrafas",section:"presentes",emoji:"☕",image:"/gueton/products/canecas/caneca-12.png",production:"5 a 7 dias úteis",rating:4.9,reviewCount:23,badge:"Edição especial"},
{slug:"garrafa-ana-julia",name:"Garrafa Ana Júlia",description:"Garrafa personalizada com nome e ilustração afetiva.",price:79.9,category:"Canecas e Garrafas",section:"personalizados",emoji:"🧴",image:"/gueton/products/garrafas/garrafa-01.png",production:"5 a 7 dias úteis",rating:4.9,reviewCount:20},
{slug:"garrafa-forte-e-corajosa",name:"Garrafa Forte e Corajosa",description:"Uma garrafa com mensagem para acompanhar sua rotina.",price:74.9,category:"Canecas e Garrafas",section:"mais-vendidos",emoji:"🧴",image:"/gueton/products/garrafas/garrafa-02.png",production:"5 a 7 dias úteis",rating:4.8,reviewCount:16,badge:"Queridinho"},
{slug:"garrafa-carla",name:"Garrafa Carla",description:"Estampa floral personalizada para levar seu estilo com você.",price:79.9,category:"Canecas e Garrafas",section:"personalizados",emoji:"🧴",image:"/gueton/products/garrafas/garrafa-03.png",production:"5 a 7 dias úteis",rating:4.8,reviewCount:14},
{slug:"garrafa-jaqueline",name:"Garrafa Jaqueline",description:"Uma lembrança personalizada para presentear com carinho.",price:79.9,category:"Canecas e Garrafas",section:"presentes",emoji:"🧴",image:"/gueton/products/garrafas/garrafa-04.png",production:"5 a 7 dias úteis",rating:4.9,reviewCount:18},
{slug:"garrafa-mateus",name:"Garrafa Mateus",description:"Garrafa infantil personalizada para acompanhar todos os passeios.",price:69.9,category:"Canecas e Garrafas",section:"novidades",emoji:"🧴",image:"/gueton/products/garrafas/garrafa-05.png",variants:[{name:"Mateus astronauta",image:"/gueton/products/garrafas/garrafa-05.png"},{name:"Mateus foguete",image:"/gueton/products/garrafas/garrafa-06.png"}],production:"5 a 7 dias úteis",rating:4.7,reviewCount:17},
{slug:"garrafa-teresa",name:"Garrafa Teresa",description:"Garrafa personalizada com flores e mensagem inspiradora.",price:79.9,category:"Canecas e Garrafas",section:"presentes",emoji:"🧴",image:"/gueton/products/garrafas/garrafa-07.png",production:"5 a 7 dias úteis",rating:4.9,reviewCount:17,badge:"Presente"},
{slug:"quadro-memoria",name:"Quadro Memória",description:"Arte afetiva para guardar uma história especial.",price:89.9,category:"Presentes",section:"presentes",emoji:"🖼️",production:"7 a 10 dias úteis",rating:4.8,reviewCount:16,badge:"Presente"},
{slug:"chaveiro-nome",name:"Chaveiro Seu Jeito",description:"Um detalhe pequeno, feito com o seu nome.",price:34.9,category:"Personalizados",section:"personalizados",emoji:"🔑",production:"3 a 5 dias úteis",rating:4.7,reviewCount:12},
{slug:"kit-celebrar",name:"Kit Celebrar",description:"Uma combinação pronta para comemorar junto.",price:119.9,category:"Kits",section:"kits",emoji:"🎁",production:"7 a 10 dias úteis",rating:4.9,reviewCount:9,badge:"Edição especial"},
{slug:"planner-leve",name:"Planner Leve",description:"Organização bonita para começar uma nova fase.",price:49.9,category:"Papelaria",section:"novidades",emoji:"📓",production:"3 a 5 dias úteis",rating:4.6,reviewCount:7,badge:"Novidade"},
{slug:"kit-maternidade-personalizado",name:"Kit Maternidade Personalizado",description:"Um conjunto afetivo com detalhes escolhidos para celebrar a chegada de uma nova história.",price:265,category:"Linha Maternidade",section:"kits",emoji:"🎁",image:"/gueton/kit-isabela.png",production:"Até 20 dias úteis após aprovação da arte",rating:4.9,reviewCount:0,badge:"Personalizável",customizationOptions:[
  {id:"nome-capa",label:"Nome para a capa",type:"text",required:true,maxLength:30,placeholder:"Digite o nome",helpText:"Confira a grafia antes de adicionar ao carrinho."},
  {id:"tema",label:"Tema da arte",type:"select",required:true,options:[{value:"bosque",label:"Bosque"},{value:"jardim",label:"Jardim"},{value:"ceu",label:"Céu estrelado"}]},
  {id:"cor-caixa",label:"Cor da caixa",type:"radio",required:true,defaultValue:"natural",options:[{value:"natural",label:"Natural"},{value:"rosa",label:"Rosa antigo",priceAdjustmentInCents:2000},{value:"azul",label:"Azul suave",priceAdjustmentInCents:2000}]},
  {id:"acabamento",label:"Acabamento da capa",type:"radio",required:true,defaultValue:"fosco",options:[{value:"fosco",label:"Fosco"},{value:"brilho",label:"Brilho"},{value:"metalizado",label:"Metalizado",priceAdjustmentInCents:1500}]},
  {id:"cantoneira",label:"Proteção de cantos",type:"select",required:true,defaultValue:"sem",options:[{value:"sem",label:"Sem proteção"},{value:"dourada",label:"Dourada",priceAdjustmentInCents:1000},{value:"prata",label:"Prateada",priceAdjustmentInCents:1000}]},
  {id:"chaveiro",label:"Chaveiro",type:"select",required:true,defaultValue:"nao",options:[{value:"nao",label:"Sem chaveiro"},{value:"simples",label:"Simples",priceAdjustmentInCents:1000},{value:"nome",label:"Com nome",priceAdjustmentInCents:1500}]},
  {id:"capa-protetora",label:"Incluir capa protetora",type:"checkbox",priceAdjustmentInCents:3000},
  {id:"extra-album",label:"Adicionar álbum do bebê",type:"checkbox",priceAdjustmentInCents:4900},
  {id:"extra-necessaire",label:"Adicionar nécessaire personalizada",type:"checkbox",priceAdjustmentInCents:3900},
  {id:"extra-porta-chupeta",label:"Adicionar porta-chupeta",type:"checkbox",priceAdjustmentInCents:2500},
  {id:"aceite-prazo",label:"Estou ciente do prazo de produção informado acima.",type:"checkbox",required:true},
  {id:"observacoes",label:"Observações para a arte",type:"textarea",maxLength:500,placeholder:"Conte algum detalhe que devemos considerar."},
]}];
export const formatPrice=(v:number)=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}); export const getProduct=(slug:string)=>findProductBySlug(products,slug);
