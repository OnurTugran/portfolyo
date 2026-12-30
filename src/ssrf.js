// SSRF-Ghost sayfasındaki deneme: aynı IPv4 adresinin farklı yazımları ve iki filtre.
// Hepsi tarayıcıda hesaplanır, hiçbir yere istek gönderilmez.
const INTERNAL = /^(0|10|127|169\.254|192\.168|172\.(1[6-9]|2\d|3[01]))\./;

export function ipVariants(ip) {
  const parts = ip.trim().split('.');
  if (parts.length !== 4 || !parts.every((p) => /^\d{1,3}$/.test(p) && String(+p) === p && +p <= 255)) return null;
  const num = parts.reduce((n, p) => n * 256 + +p, 0);
  return [
    ['Normal', parts.join('.')],
    ['Decimal', String(num)],
    ['Hex', `0x${num.toString(16).padStart(8, '0')}`],
    ['Octal', parts.map((p) => `0${(+p).toString(8).padStart(3, '0')}`).join('.')],
  ];
}

// Zayıf filtre: gelen metne olduğu gibi bakar.
export const naiveBlocks = (host) => INTERNAL.test(host);
// Doğru filtre: önce URL ayrıştırıcısıyla gerçek adrese çevirir, sonra bakar.
export const safeBlocks = (host) => INTERNAL.test(new URL(`http://${host}/`).hostname);
