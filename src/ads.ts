export const rewardedId = import.meta.env.VITE_ADMOB_REWARDED_ID;
export async function rewarded(): Promise<boolean> {
  if (!import.meta.env.DEV) return false;
  return window.confirm(
    "محاكاة إعلان اختباري فقط. إكمال العرض للحصول على المكافأة؟",
  );
}
