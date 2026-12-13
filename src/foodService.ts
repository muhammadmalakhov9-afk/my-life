import { CookingMethod, FoodProduct } from './types';

export const COOKING_METHOD_LABELS: Record<CookingMethod, string> = {
  raw: 'Сырой / как на упаковке',
  boiled: 'Варёный',
  fried: 'Жареный',
  baked: 'Запечённый',
  stewed: 'Тушёный',
  grilled: 'На гриле',
};

const p = (
  id: string,
  name: string,
  cookingMethod: CookingMethod,
  kcal: number,
  prot: number,
  fat: number,
  carbs: number
): FoodProduct => ({
  id,
  name,
  brand: 'Базовый справочник',
  cookingMethod,
  isVerifiedNutrition: true,
  caloriesPer100g: kcal,
  proteinPer100g: prot,
  fatPer100g: fat,
  carbsPer100g: carbs,
  source: 'builtin',
  createdAt: '2026-01-01T00:00:00.000Z',
});

export const VERIFIED_BASE_PRODUCTS: FoodProduct[] = [
  p('b_chk_raw', 'Куриная грудка (филе)', 'raw', 113, 23.6, 1.9, 0.4),
  p('b_chk_boil', 'Куриная грудка (филе)', 'boiled', 137, 29.8, 1.8, 0.5),
  p('b_chk_fry', 'Куриная грудка (филе)', 'fried', 197, 26.5, 9.4, 1.2),
  p('b_chk_bake', 'Куриная грудка (филе)', 'baked', 148, 28.9, 3.1, 0.4),
  p('b_chk_stew', 'Куриная грудка (филе)', 'stewed', 142, 27.4, 3.2, 0.6),
  p('b_chk_grl', 'Куриная грудка (филе)', 'grilled', 151, 30.5, 3.2, 0),

  p('b_thg_raw', 'Куриное бедро без кожи', 'raw', 119, 19.7, 4.3, 0),
  p('b_thg_boil', 'Куриное бедро без кожи', 'boiled', 153, 24.8, 5.8, 0),
  p('b_thg_fry', 'Куриное бедро без кожи', 'fried', 229, 23.5, 14.8, 0.5),
  p('b_thg_bake', 'Куриное бедро без кожи', 'baked', 179, 24.2, 8.9, 0),

  p('b_pot_raw', 'Картофель', 'raw', 77, 2.0, 0.4, 16.3),
  p('b_pot_boil', 'Картофель', 'boiled', 82, 2.0, 0.4, 16.7),
  p('b_pot_fry', 'Картофель жареный на масле', 'fried', 192, 2.8, 9.5, 23.4),
  p('b_pot_bake', 'Картофель', 'baked', 93, 2.5, 0.1, 21.2),

  p('b_buck_raw', 'Гречневая крупа (ядрица)', 'raw', 308, 12.6, 3.3, 57.1),
  p('b_buck_boil', 'Гречневая каша на воде', 'boiled', 101, 4.2, 1.1, 18.7),
  p('b_rice_raw', 'Рис белый шлифованный', 'raw', 344, 6.7, 0.7, 78.9),
  p('b_rice_boil', 'Рис отварной на воде', 'boiled', 116, 2.2, 0.2, 24.9),
  p('b_oat_raw', 'Овсяные хлопья Геркулес', 'raw', 352, 12.3, 6.2, 61.8),
  p('b_oat_boil', 'Каша овсяная на воде', 'boiled', 88, 3.0, 1.7, 15.0),
  p('b_past_raw', 'Макароны из твёрдых сортов', 'raw', 344, 10.4, 1.1, 71.5),
  p('b_past_boil', 'Макароны отварные', 'boiled', 112, 3.5, 0.4, 23.2),

  p('b_egg_raw', 'Яйцо куриное С1', 'raw', 157, 12.7, 11.5, 0.7),
  p('b_egg_boil', 'Яйцо куриное вкрутую', 'boiled', 160, 12.9, 11.6, 0.8),
  p('b_egg_fry', 'Яичница-глазунья на масле', 'fried', 243, 13.6, 20.4, 0.8),
  p('b_egg_oml', 'Омлет из яиц и молока', 'fried', 184, 9.6, 15.4, 1.9),

  p('b_beef_raw', 'Говядина (вырезка)', 'raw', 187, 18.9, 12.4, 0),
  p('b_beef_boil', 'Говядина', 'boiled', 254, 25.8, 16.8, 0),
  p('b_beef_fry', 'Говядина', 'fried', 278, 25.4, 19.6, 0),
  p('b_beef_stew', 'Говядина', 'stewed', 232, 16.8, 18.3, 0),

  p('b_pork_raw', 'Свинина нежирная', 'raw', 259, 16.0, 21.6, 0),
  p('b_pork_fry', 'Свинина', 'fried', 335, 22.4, 27.3, 0),
  p('b_pork_bake', 'Свинина', 'baked', 295, 23.1, 22.5, 0),

  p('b_sal_raw', 'Сёмга / лосось свежий', 'raw', 208, 20.0, 13.4, 0),
  p('b_sal_bake', 'Сёмга / лосось', 'baked', 219, 21.5, 14.2, 0),
  p('b_sal_grl', 'Сёмга / лосось', 'grilled', 224, 22.1, 14.5, 0),
  p('b_pol_raw', 'Минтай (филе)', 'raw', 72, 15.9, 0.9, 0),
  p('b_pol_fry', 'Минтай', 'fried', 127, 16.8, 5.4, 2.6),

  p('b_tvorog5', 'Творог 5%', 'raw', 121, 17.2, 5.0, 1.8),
  p('b_milk25', 'Молоко 2.5%', 'raw', 54, 2.9, 2.5, 4.8),
  p('b_cheese', 'Сыр Российский 50%', 'raw', 363, 24.1, 29.5, 0.3),
  p('b_smet15', 'Сметана 15%', 'raw', 162, 2.6, 15.0, 3.6),
  p('b_bread_w', 'Хлеб пшеничный нарезной', 'raw', 265, 7.5, 2.9, 50.9),
  p('b_bread_r', 'Хлеб ржаной Бородинский', 'raw', 208, 6.9, 1.3, 40.7),
  p('b_banana', 'Банан', 'raw', 96, 1.5, 0.5, 21.0),
  p('b_apple', 'Яблоко свежее', 'raw', 47, 0.4, 0.4, 9.8),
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

function mapOffItemToProduct(item: OffRawProduct): FoodProduct | null {
  const name = (item.product_name_ru || item.product_name || '').trim();
  if (!name) return null;

  const n = item.nutriments || {};
  const kcal = Number(n['energy-kcal_100g'] ?? n['energy-kcal'] ?? 0);
  const protein = Number(n.proteins_100g ?? 0);
  const fat = Number(n.fat_100g ?? 0);
  const carbs = Number(n.carbohydrates_100g ?? 0);

  if (kcal === 0 && protein === 0 && fat === 0 && carbs === 0) {
    return null;
  }

  return {
    id: `off_${item.code || Math.random().toString(36).slice(2, 10)}`,
    name,
    brand: (item.brands || '').split(',')[0]?.trim() || undefined,
    barcode: item.code || undefined,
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

async function fetchOffSearch(domain: string, query: string): Promise<FoodProduct[]> {
  const url = `https://${domain}/cgi/search.pl?search_terms=${encodeURIComponent(
    query
  )}&search_simple=1&action=process&json=1&page_size=20&fields=code,product_name,product_name_ru,brands,nutriments`;

  const response = await fetch(url);
  if (!response.ok) return [];
  const data = await response.json();
  const products: OffRawProduct[] = Array.isArray(data?.products) ? data.products : [];
  return products.map(mapOffItemToProduct).filter((p): p is FoodProduct => p !== null);
}

export async function searchOnlineProducts(query: string): Promise<FoodProduct[]> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return [];

  const ruResults = await fetchOffSearch('ru.openfoodfacts.org', cleanQuery);
  if (ruResults.length >= 6) {
    return ruResults;
  }

  const worldResults = await fetchOffSearch('world.openfoodfacts.org', cleanQuery);
  const seen = new Set(ruResults.map((item) => item.barcode || item.name.toLowerCase()));
  const merged = [...ruResults];

  for (const item of worldResults) {
    const key = item.barcode || item.name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(item);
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
