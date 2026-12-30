import { useState } from 'react';
import { ipVariants, naiveBlocks, safeBlocks } from '../ssrf.js';

const inputClass =
  'h-11 min-w-0 rounded border border-white/20 bg-black/40 px-3 font-mono text-base text-white focus:border-[var(--k-accent,#a78bfa)] focus:outline-none sm:text-sm';

function Verdict({ blocked }) {
  return <td className={`py-1.5 pl-3 text-right ${blocked ? 'text-[#6effbe]' : 'text-[#ff8a8a]'}`}>{blocked ? 'Engelledi' : 'Geçirdi'}</td>;
}

function SsrfDemo() {
  const [ip, setIp] = useState('192.168.0.1');
  const variants = ipVariants(ip);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="demo-ip" className="text-white">
          Bir IP yaz, hangi yazımın filtreyi geçtiğini gör
        </label>
        <input
          id="demo-ip"
          value={ip}
          onChange={(e) => setIp(e.target.value)}
          inputMode="decimal"
          autoComplete="off"
          spellCheck="false"
          maxLength={15}
          aria-invalid={!variants}
          aria-describedby="demo-ip-sonuc"
          className={`${inputClass} w-44`}
        />
      </div>
      {variants && (
        <table className="mt-3 w-full font-mono text-[11px] text-white/85 sm:text-xs">
          <thead>
            <tr className="text-white/65">
              <th className="py-1.5 text-left font-normal">Yazım</th>
              <th className="py-1.5 pl-3 text-right font-normal">Zayıf filtre</th>
              <th className="py-1.5 pl-3 text-right font-normal">Doğru filtre</th>
            </tr>
          </thead>
          <tbody>
            {variants.map(([name, host]) => (
              <tr key={name} className="border-t border-white/[0.07]">
                <td className="py-1.5">
                  <span className="hidden text-white/65 sm:inline-block sm:w-16">{name}</span> {host}
                </td>
                <Verdict blocked={naiveBlocks(host)} />
                <Verdict blocked={safeBlocks(host)} />
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p id="demo-ip-sonuc" role="status" className="mt-3 text-xs leading-relaxed text-white/75">
        {!variants
          ? 'Geçerli bir IPv4 adresi yaz, örneğin 10.0.0.8'
          : safeBlocks(variants[0][1])
            ? 'Dördü de aynı iç adres. Zayıf filtre metne bakar ve kanar; doğru filtre önce adresi çevirir. İstek gönderilmez.'
            : 'Bu bir iç ağ adresi değil, iki filtrenin de geçirmesi doğru. İstek gönderilmez.'}
      </p>
    </>
  );
}

const DORKS = [
  ['Açıkta kalan .env dosyaları', 'filetype:env'],
  ['Unutulmuş yedekler', '(ext:bak | ext:old | ext:sql)'],
  ['Açık dizin listeleri', 'intitle:"index of"'],
  ['Yayında kalan loglar', 'filetype:log'],
];

function DorkDemo() {
  const [domain, setDomain] = useState('example.com');
  const site = domain.trim().toLowerCase();
  const valid = /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(site);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="demo-domain" className="text-white">
          Kendi alan adını yaz, sorguları Google&apos;da aç
        </label>
        <input
          id="demo-domain"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck="false"
          maxLength={253}
          aria-invalid={!valid}
          aria-describedby="demo-domain-not"
          className={`${inputClass} w-56`}
        />
      </div>
      {valid && (
        <ul className="mt-3">
          {DORKS.map(([label, dork]) => {
            const query = `site:${site} ${dork}`;
            return (
              <li key={dork} className="border-t border-white/[0.07]">
                <a
                  href={`https://www.google.com/search?q=${encodeURIComponent(query)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="group/dork flex! w-full min-h-11 items-center justify-between gap-3 py-2"
                >
                  <span className="min-w-0">
                    <span className="block text-[13px] text-white/85">{label}</span>
                    <span className="block break-words font-mono text-[11px] text-[#c4a1ff]">{query}</span>
                  </span>
                  <span className="shrink-0 text-xs text-white/75 group-hover/dork:text-white">Ara ↗</span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
      <p id="demo-domain-not" role="status" className="mt-3 text-xs leading-relaxed text-white/75">
        {valid
          ? 'Sonuç çıkmaması iyi haber. Yalnızca sana ait ya da izinli olduğun alan adlarında kullan.'
          : 'Geçerli bir alan adı yaz, örneğin example.com'}
      </p>
    </>
  );
}

const DEMOS = { 'SSRF-Ghost': SsrfDemo, 'google-dork-auditor': DorkDemo };

// Proje sayfasında gerçekten çalışan deneme; tarayıcıda çalışamayan projelerde görünmez.
export default function ProjectDemo({ name }) {
  const Demo = DEMOS[name];
  if (!Demo) return null;
  return (
    <section aria-label="Canlı deneme" className="rounded-md border border-[var(--k-accent,#a78bfa)]/40 bg-[#0f121a] p-3.5 text-sm">
      <Demo />
    </section>
  );
}
