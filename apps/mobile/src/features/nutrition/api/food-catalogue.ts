import type { Food } from '@fitness/core';

/**
 * Starter food list with everyday regional foods (product plan: desi and Middle Eastern foods
 * first). Values per 100 g are typical home-cooked averages. A server catalogue and barcode
 * lookup replace this behind the same repository interface.
 */
const food = (
  id: string,
  en: string,
  ur: string,
  servingG: number,
  kcal: number,
  proteinG: number,
  carbsG: number,
  fatG: number,
): Food => ({ id, name: { en, ur }, servingG, per100g: { kcal, proteinG, carbsG, fatG } });

export const FOOD_CATALOGUE: readonly Food[] = [
  food('roti', 'Roti (whole wheat)', 'روٹی (گندم)', 40, 264, 9, 50, 3.7),
  food('paratha', 'Paratha', 'پراٹھا', 80, 300, 7, 42, 11),
  food('naan', 'Naan', 'نان', 90, 290, 9, 50, 5.7),
  food('plain-rice', 'Boiled rice', 'ابلے چاول', 150, 130, 2.7, 28, 0.3),
  food('chicken-biryani', 'Chicken biryani', 'چکن بریانی', 280, 165, 9, 20, 5.5),
  food('daal-chawal', 'Daal chawal', 'دال چاول', 300, 135, 5, 24, 2.5),
  food('daal', 'Daal (lentil curry)', 'دال', 200, 110, 6.5, 15, 2.8),
  food('chana', 'Chana (chickpea curry)', 'چنے', 200, 150, 7, 20, 5),
  food('chicken-karahi', 'Chicken karahi', 'چکن کڑاہی', 200, 190, 17, 4, 12),
  food('chicken-tikka', 'Chicken tikka', 'چکن تکہ', 150, 165, 25, 3, 6),
  food('aloo-gosht', 'Aloo gosht', 'آلو گوشت', 250, 140, 9, 8, 8),
  food('sabzi', 'Mixed vegetable sabzi', 'مکس سبزی', 150, 90, 2.5, 9, 5),
  food('shami-kebab', 'Shami kebab', 'شامی کباب', 60, 230, 14, 10, 15),
  food('raita', 'Raita', 'رائتہ', 100, 60, 3, 5, 3),
  food('salad', 'Kachumber salad', 'کچومر سلاد', 100, 25, 1, 5, 0.2),
  food('egg-boiled', 'Boiled egg', 'ابلا انڈا', 50, 155, 13, 1.1, 11),
  food('omelette', 'Omelette', 'آملیٹ', 120, 154, 11, 1, 12),
  food('chai', 'Chai with milk and sugar', 'دودھ پتی چائے', 200, 55, 1.6, 8, 1.6),
  food('milk', 'Milk (whole)', 'دودھ', 250, 61, 3.2, 4.8, 3.3),
  food('yogurt', 'Yogurt (dahi)', 'دہی', 150, 61, 3.5, 4.7, 3.3),
  food('lassi', 'Sweet lassi', 'میٹھی لسی', 250, 90, 3, 14, 2.5),
  food('banana', 'Banana', 'کیلا', 120, 89, 1.1, 23, 0.3),
  food('apple', 'Apple', 'سیب', 180, 52, 0.3, 14, 0.2),
  food('mango', 'Mango', 'آم', 200, 60, 0.8, 15, 0.4),
  food('dates', 'Dates (khajoor)', 'کھجور', 24, 282, 2.5, 75, 0.4),
  food('roasted-chana', 'Roasted chana', 'بھنے چنے', 40, 364, 19, 58, 6),
  food('almonds', 'Almonds', 'بادام', 28, 579, 21, 22, 50),
  food('oats', 'Oats (dry)', 'جو کا دلیہ', 40, 389, 17, 66, 7),
  food('bread', 'Bread (slice)', 'ڈبل روٹی', 30, 265, 9, 49, 3.2),
  food('hummus', 'Hummus', 'حمص', 60, 166, 8, 14, 10),
  food('falafel', 'Falafel', 'فلافل', 70, 333, 13, 32, 18),
  food('chicken-breast', 'Chicken breast (grilled)', 'چکن بریسٹ (گرل)', 150, 165, 31, 0, 3.6),
  food('samosa', 'Samosa', 'سموسہ', 60, 262, 4, 32, 13),
  food('pakora', 'Pakora', 'پکوڑے', 80, 300, 7, 30, 17),
  food('kheer', 'Kheer', 'کھیر', 150, 140, 4, 22, 4),
];
