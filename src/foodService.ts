import { CookingMethod, FoodProduct } from './types';

export const COOKING_METHOD_LABELS: Record<CookingMethod, string> = {
  raw: 'Сырой / как на упаковке',
  boiled: 'Варёный',
  fried: 'Жареный',
  baked: 'Запечённый',
  stewed: 'Тушёный',
  grilled: 'На гриле',
};

const BASE_DATE = '2026-01-01T00:00:00.000Z';

function item(
  id: string,
  name: string,
  cookingMethod: CookingMethod,
  kcal: number,
  protein: number,
  fat: number,
  carbs: number,
  brand = 'Базовый продукт'
): FoodProduct {
  return {
    id,
    name,
    brand,
    cookingMethod,
    isVerifiedNutrition: true,
    caloriesPer100g: kcal,
    proteinPer100g: protein,
    fatPer100g: fat,
    carbsPer100g: carbs,
    source: 'builtin',
    createdAt: BASE_DATE,
  };
}

export const VERIFIED_BASE_PRODUCTS: FoodProduct[] = [
  // Картофель
  item('base_potato_raw', 'Картофель', 'raw', 77, 2.0, 0.4, 16.3),
  item('base_potato_boiled', 'Картофель отварной', 'boiled', 82, 2.0, 0.4, 16.7),
  item('base_potato_baked', 'Картофель запечённый', 'baked', 93, 2.5, 0.1, 21.2),
  item('base_potato_fried', 'Картофель жареный (на масле)', 'fried', 192, 2.8, 9.5, 23.4),

  // Куриная грудка
  item('base_chicken_raw', 'Куриная грудка (филе)', 'raw', 113, 23.6, 1.9, 0.4),
  item('base_chicken_boiled', 'Куриная грудка отварная', 'boiled', 137, 29.8, 1.8, 0.5),
  item('base_chicken_grilled', 'Куриная грудка на гриле', 'grilled', 151, 30.5, 3.2, 0.0),
  item('base_chicken_fried', 'Куриная грудка жареная', 'fried', 184, 27.4, 7.8, 0.8),
  item('base_chicken_baked', 'Куриная грудка запечённая', 'baked', 148, 28.9, 3.4, 0.4),
  item('base_chicken_stewed', 'Куриная грудка тушёная', 'stewed', 142, 26.8, 3.6, 0.6),

  // Куриное бедро
  item('base_thigh_raw', 'Куриное бедро без кожи', 'raw', 121, 19.7, 4.7, 0.0),
  item('base_thigh_baked', 'Куриное бедро запечённое', 'baked', 179, 24.8, 8.6, 0.0),
  item('base_thigh_fried', 'Куриное бедро жареное', 'fried', 216, 23.5, 13.4, 0.3),

  // Говядина и свинина
  item('base_beef_raw', 'Говядина (вырезка)', 'raw', 158, 20.2, 8.5, 0.0),
  item('base_beef_boiled', 'Говядина отварная', 'boiled', 214, 25.8, 12.1, 0.0),
  item('base_beef_stewed', 'Говядина тушёная', 'stewed', 232, 16.8, 18.3, 0.0),
  item('base_beef_fried', 'Говядина жареная (стейк)', 'fried', 252, 24.5, 17.0, 0.0),
  item('base_pork_raw', 'Свинина нежирная', 'raw', 142, 19.4, 7.1, 0.0),
  item('base_pork_fried', 'Свинина жареная', 'fried', 268, 22.8, 19.4, 0.0),
  item('base_pork_baked', 'Свинина запечённая', 'baked', 235, 23.6, 15.4, 0.0),

  // Крупы и макароны
  item('base_buckwheat_raw', 'Гречневая крупа (ядрица)', 'raw', 308, 12.6, 3.3, 57.1),
  item('base_buckwheat_boiled', 'Гречневая каша на воде', 'boiled', 101, 4.2, 1.1, 18.7),
  item('base_rice_raw', 'Рис белый шлифованный', 'raw', 344, 6.7, 0.7, 78.9),
  item('base_rice_boiled', 'Рис отварной на воде', 'boiled', 116, 2.2, 0.2, 24.9),
  item('base_oats_raw', 'Овсяные хлопья (Геркулес)', 'raw', 352, 12.3, 6.2, 61.8),
  item('base_oats_boiled', 'Овсяная каша на воде', 'boiled', 88, 3.0, 1.7, 15.0),
  item('base_pasta_raw', 'Макароны из твёрдых сортов', 'raw', 344, 12.5, 1.3, 70.5),
  item('base_pasta_boiled', 'Макароны отварные', 'boiled', 131, 4.8, 0.5, 26.8),

  // Яйца
  item('base_egg_raw', 'Яйцо куриное С1', 'raw', 157, 12.7, 11.5, 0.7),
  item('base_egg_boiled', 'Яйцо куриное вкрутую', 'boiled', 160, 12.9, 11.6, 0.8),
  item('base_egg_fried', 'Яичница-глазунья (на масле)', 'fried', 243, 13.6, 20.4, 0.8),
  item('base_omelet', 'Омлет из яиц с молоком', 'fried', 184, 10.6, 14.8, 2.1),

  // Рыба
  item('base_salmon_raw', 'Лосось / сёмга филе', 'raw', 208, 20.0, 13.6, 0.0),
  item('base_salmon_baked', 'Лосось запечённый', 'baked', 219, 21.8, 14.3, 0.0),
  item('base_salmon_fried', 'Лосось жареный', 'fried', 256, 21.2, 18.7, 0.0),
  item('base_pollock_raw', 'Минтай филе', 'raw', 72, 15.9, 0.9, 0.0),
  item('base_pollock_boiled', 'Минтай отварной', 'boiled', 79, 17.6, 1.0, 0.0),
  item('base_pollock_fried', 'Минтай жареный', 'fried', 127, 16.5, 6.2, 1.2),

  // Молочные продукты, хлеб, фрукты
  item('base_tvorog_5', 'Творог 5%', 'raw', 121, 17.2, 5.0, 1.8),
  item('base_milk_25', 'Молоко 2.5%', 'raw', 54, 2.9, 2.5, 4.8),
  item('base_sour_cream_15', 'Сметана 15%', 'raw', 162, 2.6, 15.0, 3.6),
  item('base_cheese_ru', 'Сыр Российский 50%', 'raw', 364, 23.2, 29.5, 0.0),
  item('base_bread_white', 'Хлеб пшеничный (батон)', 'raw', 262, 7.5, 2.9, 51.4),
  item('base_bread_rye', 'Хлеб ржаной / Бородинский', 'raw', 208, 6.8, 1.3, 40.7),
  item('base_banana', 'Банан', 'raw', 96, 1.5, 0.5, 21.0),
  item('base_apple', 'Яблоко свежее', 'raw', 47, 0.4, 0.4, 9.8),
];

export function calculateNutritionForGrams(product: FoodProduct, grams: number) {
  const ratio = Math.max(0, grams) / 100;
  return {
    calories: Math.round(product.caloriesPer100g * ratio),
    protein: Math.round(product.proteinPer100g * ratio * 10) / 10,
    fat: Math.round(product.fatPer100g * ratio * 10) / 10,
    carbs: Math.round(product.carbsPer100g * ratio * 10) / 10,
  };
}

interface OffRawProduct {
  code?: string;
  product_name?: string;
  product_name_ru?: string;
  brands?: string;
  nutriments?: {
    'energy-kcal_100g'?: number;
    'energy-kcal'?: number;
    proteins_100g?: number;
    fat_100g?: number;
    carbohydrates_100g?: number;
  };
}

function mapOffItemToProduct(itemData: OffRawProduct): FoodProduct | null {
  const name = (itemData.product_name_ru || itemData.product_name || '').trim();
  if (!name) return null;

  const n = itemData.nutriments || {};
  const kcal = Number(n['energy-kcal_100g'] ?? n['energy-kcal'] ?? 0);
  const protein = Number(n.proteins_100g ?? 0);
  const fat = Number(n.fat_100g ?? 0);
  const carbs = Number(n.carbohydrates_100g ?? 0);

  if (kcal === 0 && protein === 0 && fat === 0 && carbs === 0) {
    return null;
  }

  return {
    id: `off_${itemData.code || Math.random().toString(36).slice(2, 10)}`,
    name,
    brand: (itemData.brands || '').split(',')[0]?.trim() || undefined,
    barcode: itemData.code || undefined,
    cookingMethod: 'raw',
    isVerifiedNutrition: true,
    caloriesPer100g: Math.round(kcal * 10) / 10,
    proteinPer100g: Math.round(protein * 10) / 10,
    fatPer100g: Math.round(fat * 10) / 10,
    carbsPer100g: Math.round(carbs * 10) / 10,
    source: 'openfoodfacts',
    createdAt: new Date().toISOString(),
  };
}

async function fetchOffSearch(url: string): Promise<FoodProduct[]> {
  try {
    const response = await fetch(url);
    if (!response.ok) return [];
    const data = await response.json();
    const products: OffRawProduct[] = Array.isArray(data?.products) ? data.products : [];
    return products.map(mapOffItemToProduct).filter((p): p is FoodProduct => p !== null);
  } catch {
    return [];
  }
}

export async function searchOnlineProducts(query: string): Promise<FoodProduct[]> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return [];

  const fields = 'code,product_name,product_name_ru,brands,nutriments';
  const encoded = encodeURIComponent(cleanQuery);

  const ruUrl = `https://ru.openfoodfacts.org/cgi/search.pl?search_terms=${encoded}&search_simple=1&action=process&json=1&page_size=24&fields=${fields}`;
  const ruResults = await fetchOffSearch(ruUrl);

  if (ruResults.length >= 6) {
    return ruResults;
  }

  const worldUrl = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encoded}&search_simple=1&action=process&json=1&page_size=24&lc=ru&fields=${fields}`;
  const worldResults = await fetchOffSearch(worldUrl);

  const seen = new Set(ruResults.map((p) => p.barcode || p.name.toLowerCase()));
  const merged = [...ruResults];

  for (const prod of worldResults) {
    const key = prod.barcode || prod.name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(prod);
    }
  }

  return merged;
}

export async function lookupProductByBarcode(barcode: string): Promise<FoodProduct | null> {
  const cleanCode = barcode.replace(/\D/g, '');
  if (!cleanCode) return null;

  const endpoints = [
    ['https://ru.openfoodfacts.org/api/v2/product/', cleanCode, '.json'].join(''),
    ['https://world.openfoodfacts.org/api/v2/product/', cleanCode, '.json'].join(''),
  ];

  for (const url of endpoints) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      if (data?.status === 1 && data?.product) {
        const mapped = mapOffItemToProduct({ ...data.product, code: cleanCode });
        if (mapped) return mapped;
      }
    } catch {
      // Пробуем следующий источник
    }
  }

  return null;
}
