/**
 * Baby's size by week. Approximate published averages: crown to rump up to week 19, head to heel after.
 * TODO(content, medical): Femi9's doctor confirms. Only the papaya and the week 22 picture exist,
 * so other weeks reuse the baby picture until the 40 week images arrive.
 */
export interface WeekSize { like: string; cm: number; grams: number; image?: string }
const w = (like: string, cm: number, grams: number, image?: string): WeekSize => ({ like, cm, grams, image });

export const WEEKS: Record<number, WeekSize> = {
  4: w('a poppy seed', 0.1, 1), 5: w('a sesame seed', 0.2, 1), 6: w('a lentil', 0.5, 1), 7: w('a blueberry', 1, 1),
  8: w('a kidney bean', 1.6, 1), 9: w('a grape', 2.3, 2), 10: w('a date', 3.1, 4), 11: w('a fig', 4.1, 7),
  12: w('a lime', 5.4, 14), 13: w('a pea pod', 7.4, 23), 14: w('a lemon', 8.7, 43), 15: w('an apple', 10.1, 70),
  16: w('an avocado', 11.6, 100), 17: w('a pear', 13, 140), 18: w('a sweet potato', 14.2, 190), 19: w('a mango', 15.3, 240),
  20: w('a banana', 25.6, 300), 21: w('a carrot', 26.7, 360), 22: w('a papaya', 27.8, 430, 'papaya'), 23: w('a large mango', 28.9, 501),
  24: w('an ear of corn', 30, 600), 25: w('a cauliflower', 34.6, 660), 26: w('a head of lettuce', 35.6, 760), 27: w('a cabbage', 36.6, 875),
  28: w('a brinjal', 37.6, 1005), 29: w('a small pumpkin', 38.6, 1153), 30: w('a large cabbage', 39.9, 1319), 31: w('a coconut', 41.1, 1502),
  32: w('a snake gourd', 42.4, 1702), 33: w('a pineapple', 43.7, 1918), 34: w('a musk melon', 45, 2146), 35: w('a honeydew melon', 46.2, 2383),
  36: w('a bunch of greens', 47.4, 2622), 37: w('a bottle gourd', 48.6, 2859), 38: w('a large leek', 49.8, 3083), 39: w('a small watermelon', 50.7, 3288),
  40: w('a watermelon', 51.2, 3462),
};
export const weekSize = (week: number) => WEEKS[Math.min(40, Math.max(4, week))];

/** Tests to book, by week. TODO(medical): sample. */
export const TESTS = [{ name: 'Sugar test', fromWeek: 24, toWeek: 28 }];
