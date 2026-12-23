// Site-wide offers. Change these two numbers to update every price and referral message on the site.
export const DISCOUNT = 0.10;   // 10% off every package (set to 0 to switch the discount off)
export const COMMISSION = 0.05; // 5% referral commission

export const pct = (x) => `${Math.round(x * 100)}%`;
const fmt = new Intl.NumberFormat("en-ZA", { maximumFractionDigits: 0 });
export const rand = (n) => `R${fmt.format(n).replace(/\s/g, ",")}`;
export const discounted = (n) => Math.round(n * (1 - DISCOUNT));
