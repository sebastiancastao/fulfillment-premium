export type ThemeName = "obsidian" | "esmeralda";

export type Screen =
  | "mercado"
  | "producto"
  | "carrito"
  | "seguimiento"
  | "pedidos"
  | "cocina"
  | "repartos";

export type Product = {
  id: string;
  name: string;
  cat: string;
  price: number;
  unit: string;
  origin: string;
  region: string;
  format: string;
  keep: string;
  img: string;
  desc: string;
  pairing: string;
};

export type CartLine = {
  id: string;
  qty: number;
};

export type Order = {
  id: string;
  items: CartLine[];
  total: number;
  placedAt: number;
  slot: string;
};

export type HistoryOrder = {
  id: string;
  day: string;
  month: string;
  status: string;
  summary: string;
  count: number;
  total: number;
};

export type KitchenTicket = {
  id: string;
  code: string;
  dish: string;
  customer: string;
  mins: string;
  col: number;
};

export type Courier = {
  initial: string;
  name: string;
  vehicle: string;
  zone: string;
  status: "En ruta" | "Disponible";
  detail: string;
};

export type ActiveDelivery = {
  code: string;
  courier: string;
  eta: string;
  pct: number;
};

export const PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "Caviar de Esturión del Pacífico",
    cat: "Caviar",
    price: 520000,
    unit: "/ 50 g",
    origin: "Acuicultura · Pacífico",
    region: "Valle del Magdalena, Pacífico",
    format: "Lata 50 g",
    keep: "0-4 °C",
    img: "/assets/raw-01.png",
    desc: "El primer caviar colombiano de altura: granos firmes color ámbar, criados en aguas frías del Pacífico y curados al método Malossol. Final largo a nuez y mantequilla.",
    pairing: "Blinis tibios, crème fraîche y un espumoso brut de altura.",
  },
  {
    id: "p2",
    name: "Café Geisha de Nariño",
    cat: "Café",
    price: 185000,
    unit: "/ 250 g",
    origin: "Lote de subasta · Nariño",
    region: "Buesaco, Nariño",
    format: "Grano 250 g",
    keep: "Hermético, fresco",
    img: "/assets/raw-02.png",
    desc: "Microlote ganador de subasta, fermentación natural extendida. Taza floral y delicada con jazmín, bergamota y un dulzor a panela.",
    pairing: "Método filtrado en V60 para revelar todo su perfil floral.",
  },
  {
    id: "p3",
    name: "Bombones de Cacao de Tumaco",
    cat: "Dulce",
    price: 95000,
    unit: "/ estuche",
    origin: "Cacao fino de aroma · Tumaco",
    region: "Tumaco, Nariño",
    format: "Estuche 12 ud.",
    keep: "16-18 °C",
    img: "/assets/raw-03.png",
    desc: "Ganache de cacao fino de aroma del Pacífico, monovarietal. Notas a fruta roja, flores y un final limpio y prolongado.",
    pairing: "Un café de origen o un ron añejo de Cartagena.",
  },
  {
    id: "p4",
    name: "Langostinos Jumbo del Pacífico",
    cat: "Mar",
    price: 165000,
    unit: "/ 500 g",
    origin: "Bahía Solano · Chocó",
    region: "Bahía Solano, Chocó",
    format: "Bandeja 500 g",
    keep: "Congelado · -18 °C",
    img: "/assets/raw-04.png",
    desc: "Langostinos salvajes capturados de forma artesanal en el Pacífico chocoano. Carne firme y dulce, de calibre excepcional.",
    pairing: "A la plancha con mantequilla de ajo y un blanco fresco.",
  },
  {
    id: "p5",
    name: "Lomo de Wagyu Colombiano",
    cat: "Carnes",
    price: 285000,
    unit: "/ 300 g",
    origin: "Ganadería de altura · Boyacá",
    region: "Altiplano, Boyacá",
    format: "Corte 300 g",
    keep: "2-4 °C",
    img: "/assets/raw-05.png",
    desc: "Wagyu criado en los pastos fríos del altiplano boyacense. Marmoleo intenso que se funde en el paladar, de sabor profundo y untuoso.",
    pairing: "Sellado a fuego alto, sal en escamas y un tinto con cuerpo.",
  },
  {
    id: "p6",
    name: "Queso Paipa Madurado",
    cat: "Quesos",
    price: 88000,
    unit: "/ 250 g",
    origin: "Denominación de origen · Boyacá",
    region: "Paipa, Boyacá",
    format: "Porción 250 g",
    keep: "4-8 °C",
    img: "/assets/raw-06.png",
    desc: "El único queso colombiano con denominación de origen, madurado más de un año. Corteza natural, pasta firme y un perfil a frutos secos y mantequilla.",
    pairing: "Pan de masa madre, miel de la sabana y un vino blanco seco.",
  },
  {
    id: "p7",
    name: "Ron 20 Años",
    cat: "Licores",
    price: 340000,
    unit: "/ botella",
    origin: "Reserva · Cartagena",
    region: "Cartagena de Indias",
    format: "Botella 70 cl",
    keep: "Ambiente, vertical",
    img: "/assets/raw-07.png",
    desc: "Ron de solera envejecido hasta 20 años en barricas de roble. Aromas a caramelo, café tostado y vainilla, con un final sedoso y especiado.",
    pairing: "Solo, con hielo en piedra, o con un chocolate de Tumaco.",
  },
  {
    id: "p8",
    name: "Selección de Frutas Exóticas",
    cat: "Frutas",
    price: 120000,
    unit: "/ canasta",
    origin: "Gulupa · mangostino · lulo",
    region: "Cosecha del día · Colombia",
    format: "Canasta surtida",
    keep: "4-8 °C",
    img: "/assets/raw-08.png",
    desc: "Canasta de frutas exóticas seleccionadas en su punto: gulupa, mangostino, lulo, granadilla y uchuva. Cosecha del día de pequeños productores.",
    pairing: "Al natural, en cóctel de autor o con burrata fresca.",
  },
  {
    id: "p9",
    name: "Miel de Abeja Angelita",
    cat: "Dulce",
    price: 72000,
    unit: "/ 200 ml",
    origin: "Abeja nativa sin aguijón · Andes",
    region: "Bosque andino, Colombia",
    format: "Frasco 200 ml",
    keep: "Ambiente seco",
    img: "/assets/raw-09.png",
    desc: "Miel rara de abeja angelita, nativa y sin aguijón. Textura líquida, acidez sutil y un perfil floral y cítrico irrepetible.",
    pairing: "Sobre queso paipa, en infusiones o a cucharadas.",
  },
];

export const SLOTS = ["18:00 - 19:00", "19:00 - 20:00", "20:00 - 21:00", "21:00 - 22:00"];

export const STAGE_LABELS = [
  "Pedido confirmado",
  "En preparación",
  "Empaquetando en frío",
  "En reparto",
  "Entregado",
];

export const STAGE_DESC = [
  "Hemos recibido tu pedido y los productos están reservados.",
  "Nuestros chefs preparan y verifican cada producto.",
  "Sellado al vacío y embalado con acumuladores de frío.",
  "Tu repartidor está en camino hacia tu mesa.",
  "¡Que aproveche! Tu pedido ha llegado.",
];

export const STAGE_OFFSETS = [0, 8, 18, 24, 40];

export const HISTORY: HistoryOrder[] = [
  {
    id: "NR-2287",
    day: "12",
    month: "jun",
    status: "Entregado",
    summary: "Caviar del Pacífico · Café Geisha de Nariño",
    count: 3,
    total: 723000,
  },
  {
    id: "NR-2241",
    day: "04",
    month: "jun",
    status: "Entregado",
    summary: "Ron  20 Años · Lomo de Wagyu",
    count: 2,
    total: 643000,
  },
  {
    id: "NR-2190",
    day: "27",
    month: "may",
    status: "Entregado",
    summary: "Langostinos del Pacífico · Bombones de Tumaco · Frutas",
    count: 4,
    total: 398000,
  },
];

export const BASE_TICKETS: KitchenTicket[] = [
  { id: "t1", code: "NR-2310", dish: "Langostinos del Pacífico · Mantequilla de ajo", customer: "A. Holguín", mins: "hace 2 min", col: 0 },
  { id: "t2", code: "NR-2309", dish: "Lomo de Wagyu · Sal en escamas", customer: "M. Sáenz", mins: "hace 6 min", col: 0 },
  { id: "t3", code: "NR-2307", dish: "Caviar del Pacífico · Blinis", customer: "L. Restrepo", mins: "hace 9 min", col: 1 },
  { id: "t4", code: "NR-2305", dish: "Queso Paipa · Miel de angelita", customer: "R. Char", mins: "hace 12 min", col: 1 },
  { id: "t5", code: "NR-2302", dish: "Café Geisha · Bombones de Tumaco", customer: "D. Echavarría", mins: "hace 15 min", col: 2 },
  { id: "t6", code: "NR-2298", dish: "Frutas exóticas · Burrata fresca", customer: "S. Gaviria", mins: "hace 19 min", col: 3 },
];

export const COURIERS: Courier[] = [
  { initial: "M", name: "Mateo Restrepo", vehicle: "Furgón refrigerado", zone: "Chicó", status: "En ruta", detail: "2 entregas" },
  { initial: "V", name: "Valentina O.", vehicle: "Moto eléctrica", zone: "Rosales", status: "En ruta", detail: "1 entrega" },
  { initial: "J", name: "Julián M.", vehicle: "Furgón refrigerado", zone: "Usaquén", status: "Disponible", detail: "En base" },
  { initial: "N", name: "Natalia G.", vehicle: "Moto eléctrica", zone: "La Cabrera", status: "Disponible", detail: "En base" },
];

export const ACTIVE_DELIVERIES: ActiveDelivery[] = [
  { code: "NR-2306", courier: "Mateo Restrepo", eta: "8 min", pct: 72 },
  { code: "NR-2304", courier: "Valentina O.", eta: "14 min", pct: 45 },
  { code: "NR-2301", courier: "Mateo Restrepo", eta: "21 min", pct: 22 },
];
