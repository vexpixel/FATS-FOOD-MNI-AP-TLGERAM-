import type { FoodCategoryId, MenuItem } from '../types/menu';

export interface CategoryMeta {
  id: FoodCategoryId;
  label: string;
  shortName: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'burgers', label: '🍔 Burgerlar', shortName: 'Burgerlar' },
  { id: 'pizzas', label: '🍕 Pitsalar', shortName: 'Pitsalar' },
  { id: 'lavash', label: '🌯 Lavash', shortName: 'Lavash' },
  { id: 'drinks', label: '🥤 Ichimliklar', shortName: 'Ichimliklar' },
];

export const CATEGORY_FALLBACK_IMAGES: Record<FoodCategoryId, string> = {
  burgers: '/src/assets/images/burger_double_cheese_1797175803818.jpg',
  pizzas: '/src/assets/images/pizza_pepperoni_fire_1797175803082.jpg',
  lavash: '/src/assets/images/lavash_beef_grill_1797175802655.jpg',
  drinks: '/src/assets/images/drink_iced_citrus_1797175805988.jpg',
};

export const DELIVERY_FEE = 12000;
export const FREE_DELIVERY_THRESHOLD = 100000;

export function formatUZS(amount: number): string {
  const formatted = amount
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formatted} so'm`;
}

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'burger-double-cheese',
    category: 'burgers',
    name: 'Double Cheese Burger',
    description: "2 ta mol go'shti kotleti, eritilgan cheddar va maxsus sous",
    fullDescription:
      "Yumshoq kunjutli briosh bulochka ichida ikki qavat suvli mol go'shti kotleti, haqiqiy cheddar pishlog'i, karamellangan piyoz, yangi salat bargi va firma sousi.",
    price: 42000,
    weight: '340 g',
    prepTime: '12 daq',
    image: '/src/assets/images/burger_double_cheese_1797175803818.jpg',
    popular: true,
    addons: [
      { id: 'extra-cheese', label: "Qo'shimcha cheddar pishlog'i", price: 6000 },
      { id: 'jalapeno', label: 'Achchiq xalapenyo', price: 4000 },
    ],
  },
  {
    id: 'burger-crispy-chicken',
    category: 'burgers',
    name: 'Crispy Chicken Burger',
    description: 'Qarsildoq tovuq filesi, karam salati va asal-xantal sousi',
    fullDescription:
      "Maxsus ziravorlarda marinadlangan qarsildoq tovuq filesi, tuzlangan bodring, yangi karam salati va mayin asal-xantal sousi bilan tayyorlangan.",
    price: 35000,
    weight: '290 g',
    prepTime: '10 daq',
    image: '/src/assets/images/burger_crispy_chicken_1797175801458.jpg',
    popular: true,
    addons: [
      { id: 'extra-cheese', label: "Qo'shimcha cheddar pishlog'i", price: 6000 },
      { id: 'spicy-sauce', label: 'Achchiq chili sous', price: 3000 },
    ],
  },
  {
    id: 'burger-bbq-grill',
    category: 'burgers',
    name: 'BBQ Grill Burger',
    description: "Tutunli BBQ sousi, gril kotlet va qarsildoq piyoz halqalari",
    fullDescription:
      "Ochiq olovda pishirilgan mol go'shti kotleti, tutunli BBQ sousi, yangi pomidor va qarsildoq piyoz halqalari bilan klassik ta'm.",
    price: 39000,
    weight: '310 g',
    prepTime: '12 daq',
    image: '/src/assets/images/burger_bbq_grill_1797266683336.jpg',
    addons: [
      { id: 'extra-patty', label: "Qo'shimcha kotlet", price: 14000 },
      { id: 'extra-cheese', label: "Qo'shimcha pishloq", price: 6000 },
    ],
  },
  {
    id: 'pizza-pepperoni-fire',
    category: 'pizzas',
    name: 'Pepperoni Fire (32 sm)',
    description: 'Dudlangan pepperoni, motsarella va xushbo‘y rayhon barglari',
    fullDescription:
      "Yupqa va qarsildoq chetli xamir ustida italyan pomidor sousi, cho'ziluvchan motsarella pishlog'i, dudlangan pepperoni bo'laklari va yangi rayhon.",
    price: 68000,
    weight: '560 g',
    prepTime: '18 daq',
    image: '/src/assets/images/pizza_pepperoni_fire_1797175803082.jpg',
    popular: true,
    addons: [
      { id: 'cheese-crust', label: 'Pishloqli bortik', price: 12000 },
      { id: 'extra-pepperoni', label: "Qo'shimcha pepperoni", price: 10000 },
    ],
  },
  {
    id: 'pizza-meat-supreme',
    category: 'pizzas',
    name: "Go'shtli Supreme (32 sm)",
    description: "Gril mol go'shti, bulg'or qalampiri, qizil piyoz va zaytun",
    fullDescription:
      "To'yimli mol go'shti bo'laklari, shirin bulg'or qalampiri, qizil piyoz, qora zaytun va ikki karra motsarella pishlog'i bilan boyitilgan pitsa.",
    price: 78000,
    weight: '640 g',
    prepTime: '20 daq',
    image: '/src/assets/images/pizza_meat_supreme_1797175801741.jpg',
    popular: true,
    addons: [
      { id: 'cheese-crust', label: 'Pishloqli bortik', price: 12000 },
      { id: 'garlic-sauce', label: 'Sarimsoqli sous (bortik uchun)', price: 4000 },
    ],
  },
  {
    id: 'pizza-quattro',
    category: 'pizzas',
    name: "To'rt Pishloq (32 sm)",
    description: 'Motsarella, cheddar, parmezan va dor-blyu uyg‘unligi',
    fullDescription:
      "Pishloq ishqibozlari uchun maxsus retsept: qaymoqli asos ustida to'rt xil asl pishloq va yengil oregano ziravori.",
    price: 64000,
    weight: '520 g',
    prepTime: '16 daq',
    image: '/src/assets/images/pizza_quattro_cheese_1797266680264.jpg',
    addons: [
      { id: 'cheese-crust', label: 'Pishloqli bortik', price: 12000 },
    ],
  },
  {
    id: 'lavash-beef-grill',
    category: 'lavash',
    name: "Mol Go'shtli Lavash",
    description: "Grilda pishgan mol go'shti, kartoshka fri va sarimsoqli sous",
    fullDescription:
      "Issiq qarsildoq lavash noni ichida yumshoq mol go'shti bo'laklari, yangi bodring va pomidor, kartoshka fri hamda maxsus oq sarimsoqli sous.",
    price: 34000,
    weight: '330 g',
    prepTime: '8 daq',
    image: '/src/assets/images/lavash_beef_grill_1797175802655.jpg',
    popular: true,
    addons: [
      { id: 'extra-cheese', label: "Eritilgan pishloq qo'shish", price: 5000 },
      { id: 'halal-spicy', label: 'Achchiq qalampir sousi', price: 3000 },
    ],
  },
  {
    id: 'lavash-chicken-cheese',
    category: 'lavash',
    name: 'Pishloqli Tovuq Lavash',
    description: "Yumshoq tovuq go'shti, cheddar pishloq va qaymoqli sous",
    fullDescription:
      "Grilda qovurilgan tovuq filesi, eritilgan cheddar pishloq qatlami, yangi sabzavotlar va mayin qaymoqli sous.",
    price: 31000,
    weight: '310 g',
    prepTime: '8 daq',
    image: '/src/assets/images/lavash_chicken_cheese_1797266680579.jpg',
    addons: [
      { id: 'extra-cheese', label: "Qo'shimcha pishloq", price: 5000 },
      { id: 'fries-inside', label: "Ichiga qo'shimcha fri", price: 4000 },
    ],
  },
  {
    id: 'drink-mango-citrus',
    category: 'drinks',
    name: 'Mango-Marakuya Limonad',
    description: 'Muzdek gazlangan sitrusli mualliflik ichimligi, 0.4 L',
    fullDescription:
      "Tabiiy mango va marakuya pyuresi, yangi apelsin bo'lagi, yalpiz bargi va tiniq muz bo'laklari bilan tayyorlangan tetiklashtiruvchi limonad.",
    price: 18000,
    weight: '400 ml',
    prepTime: '3 daq',
    image: '/src/assets/images/drink_iced_citrus_1797175805988.jpg',
    popular: true,
  },
  {
    id: 'drink-classic-cola',
    category: 'drinks',
    name: 'Muzdek Klassik Cola',
    description: 'Limon bo‘lagi va muz bilan sovutilgan ichimlik, 0.5 L',
    fullDescription:
      "Burger va pitsa bilan mukammal uyg'unlashadigan muzdek gazlangan klassik ichimlik, yangi limon tilimi bilan.",
    price: 12000,
    weight: '500 ml',
    prepTime: '2 daq',
    image: '/src/assets/images/drink_classic_cola_1797266680796.jpg',
  },
];
