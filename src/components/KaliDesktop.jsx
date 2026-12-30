import { forwardRef, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import ProjectCover from './ProjectCover.jsx';
import AmbientWallpaper from './AmbientWallpaper.jsx';
import ProjectDemo from './ProjectDemo.jsx';
import {
  isSfxEnabled,
  playKeyClick,
  playLoginSuccess,
  playStaticTick,
  playUiChime,
  subscribeSfx,
  toggleSfx,
} from '../sfx.js';

const THEMES = [
  { id: 'purple', label: 'Purple Team', accent: '#a78bfa', accent2: '#5ee6ff', accentRgb: '167, 139, 250', wallFilter: 'none' },
  { id: 'red', label: 'Red Team', accent: '#ff5c8a', accent2: '#fbbf24', accentRgb: '255, 92, 138', wallFilter: 'hue-rotate(105deg) saturate(1.22)' },
  { id: 'blue', label: 'Blue Team', accent: '#60a5fa', accent2: '#5ee6ff', accentRgb: '96, 165, 250', wallFilter: 'hue-rotate(-22deg) saturate(1.15)' },
  { id: 'matrix', label: 'Matrix CRT', accent: '#4ade80', accent2: '#6effbe', accentRgb: '74, 222, 128', wallFilter: 'hue-rotate(-95deg) saturate(1.2)' },
];

// ─── İçerik (GitHub profili + CV'den) — bilgiler değişince sadece burayı güncelle ───
export const P = {
  user: 'onur',
  host: 'kali',
  name: 'Emin Onur Tuğran',
  domain: 'onurtugran.local',
  github: 'https://github.com/OnurTugran',
  linkedin: 'https://www.linkedin.com/in/onur-tu%C4%9Fran/',
  tryhackme: 'https://tryhackme.com/p/DiSSgusted',
  // Canlı TryHackMe rozeti için: tryhackme.com → profil → "Badges" → public profile rozetinin
  // iframe kodundaki userPublicId=… sayısını buraya yaz. Boşsa rozet yerine profil kartı gösterilir.
  thmPublicId: '',
  hackthebox: 'https://profile.hackthebox.com/profile/019c7a26-1d1c-7311-a270-86b7403c5956',
  email: 'onur.tugran034@gmail.com',
  // CV repoda tutulmuyor (kişisel bilgi). .env.local içinde VITE_CV_FILE=cv/… varsa CV sekmesi/bağlantıları görünür.
  cv: import.meta.env.VITE_CV_FILE ? `${import.meta.env.BASE_URL}${import.meta.env.VITE_CV_FILE}` : null,
};

const TABS = [
  { id: 'hakkimda', label: 'Hakkımda' },
  { id: 'projeler', label: 'Projeler' },
  { id: 'yetkinlikler', label: 'Yetkinlikler' },
  { id: 'cv', label: 'CV' },
  { id: 'iletisim', label: 'İletişim' },
].filter((t) => t.id !== 'cv' || P.cv);

// GitHub'daki öne çıkan depolar (açıklamalar depo açıklamalarından).
const REPO = (name) => `${P.github}/${name}`;
const PROJECTS = [
  {
    name: 'llm-guard-auditor',
    side: 'purple',
    text: 'Yapay zeka sohbet sistemlerini OWASP LLM Top 10 senaryolarıyla deneyen güvenlik denetim aracı.',
    tags: ['Python', 'LLM güvenliği', 'OWASP LLM Top 10'],
    problem: 'LLM tabanlı sohbet sistemleri prompt injection, sistem promptu sızıntısı ve hassas bilgi ifşası gibi klasik taramaların görmediği açıklar taşıyabiliyor.',
    redAngle: 'Hazır saldırı senaryolarını API, WebSocket ya da gerçek tarayıcı üzerinden hedefe gönderir ve yanıtları toplar.',
    blueAngle: 'Yanıtları kural/canary kontrolü ve LLM hakem ya da yerel denetçiyle değerlendirir; emin olamadığını skora katmaz, kanıtlı rapor üretir.',
  },
  {
    name: 'SSRF-Ghost',
    side: 'red',
    text: 'WAF/filtre atlatma teknikleriyle SSRF zafiyeti tespiti yapan çok kanallı Python aracı.',
    tags: ['Python', 'Web güvenliği', 'SSRF'],
    problem: 'Modern uygulamalardaki URL doğrulamaları ve WAF kuralları, alternatif IP yazımlarıyla aşılabiliyor.',
    redAngle: 'PortSwigger stok kontrolü laboratuvarı için yazıldı: /24 ağdaki adresleri decimal, hex, octal ve nip.io gibi biçimlere çevirip eşzamanlı dener.',
    blueAngle: 'Metin eşleştiren filtrelerin neden yetmediğini gösterir: adres önce normalize edilmeli, çıkış trafiği allowlist ile sınırlanmalı.',
    log: 'src=10.0.1.20 dest_ip=169.254.169.254 dest_port=80 uri_path=/latest/meta-data/',
    rule: 'index=egress dest_ip=169.254.0.0/16\n| stats count by src, uri_path',
  },
  {
    name: 'google-dork-auditor',
    side: 'purple',
    text: 'Google dork sorgularıyla hassas veri sızıntılarını tespit eden GUI/CLI OSINT denetim aracı.',
    tags: ['Python', 'OSINT', 'GUI/CLI'],
    problem: 'Arama motorları tarafından indekslenmiş unutulmuş .env, yedek veya yapılandırma dosyaları dışarıya kritik bilgi sızdırabilir.',
    redAngle: 'Hedef alan adı için hazır ya da özel dork sorguları kurar; tarayıcıda açar veya Selenium ile aratır.',
    blueAngle: 'Sızan dosyaları kapatmak için Nginx, Apache ve Google URL kaldırma adımlarını içeren bir savunma rehberi sunar.',
  },
  {
    name: 'Stealth-TCP-SYN-Scanner',
    side: 'red',
    text: 'Scapy tabanlı, SYN paketleriyle çalışan gizli (stealth) port tarayıcı.',
    tags: ['Python', 'Scapy', 'Ağ keşfi'],
    problem: 'Tam TCP el sıkışması (connect scan) yapan taramalar hem yavaş kalır hem de uygulama katmanı loglarında doğrudan iz bırakır.',
    redAngle: 'Scapy ile yalnızca SYN paketi gönderir; SYN/ACK gelirse el sıkışmayı tamamlamadan RST yollar.',
    blueAngle: 'Yarım açık (half-open) bağlantıların IDS/SIEM tarafında nasıl göründüğünü incelemek için laboratuvar trafiği üretir.',
    log: 'src=203.0.113.10 dest=10.0.1.20 dest_port=22 flags=SYN\nsrc=203.0.113.10 dest=10.0.1.20 dest_port=80 flags=SYN',
    rule: 'index=firewall flags=SYN\n| bin _time span=10s\n| stats dc(dest_port) AS port by _time, src\n| where port >= 5',
  },
  {
    name: 'BHP-Net-Tool',
    side: 'red',
    text: 'Socket programlama ve threading üzerine kurulu, eğitim amaçlı Netcat klonu.',
    tags: ['Python', 'Socket', 'Threading'],
    problem: 'Hazır ağ araçlarının bulunmadığı izole laboratuvarlarda temel TCP dinleme, dosya aktarımı ve komut kabuğu mekanizmasını anlamak.',
    redAngle: 'Her bağlantıyı ayrı thread ile karşılayan TCP istemci/sunucu; dosya yükleme, komut çalıştırma ve etkileşimli kabuk modları var.',
    blueAngle: 'Standart dışı portlarda sürekli açık kalan outbound TCP oturumlarını ve soket anomalilerini incelemek için laboratuvar trafiği üretir.',
  },
  {
    name: 'Log-Analayzer',
    side: 'blue',
    text: 'Windows sistem loglarını Isolation Forest ile analiz eden anomali tespit aracı.',
    tags: ['Python', 'Isolation Forest', 'Log analizi'],
    problem: 'Statik imza kuralları, bilinen saldırı kalıplarının dışına çıkan yeni veya düşük gürültülü yetki/oturum anomalilerini kaçırabilir.',
    redAngle: 'Saldırı denemelerinin Security, System ve Application loglarında bıraktığı kayıtları okur.',
    blueAngle: 'Son 200 kayıttaki aykırı olay kimliklerini (EventID) Isolation Forest ile ayırıp CSV olarak kaydeder. Model şimdilik yalnızca EventID kullanıyor.',
    log: 'EventID=4625 LogonType=3 TargetUserName=admin IpAddress=203.0.113.10',
    rule: 'index=wineventlog EventCode=4625\n| bin _time span=5m\n| stats count by _time, src_ip, user\n| where count >= 10',
  },
  {
    name: 'omniverse',
    side: 'tool',
    text: 'Dosya dönüştürücü, sıkıştırıcı, PDF birleştirici ve medya indirici (Windows, PyQt6).',
    tags: ['Python', 'PyQt6', 'Masaüstü'],
    problem: 'Günlük dosya, PDF ve medya işlemleri için güvenilmez çevrimiçi web servislerine dosya yüklemek gizlilik riski oluşturur.',
    redAngle: 'Dosyalar bilgisayarda işlendiği için hassas belgeler üçüncü taraf sunuculara yüklenmez.',
    blueAngle: 'Dönüştürme, sıkıştırma ve PDF birleştirme yerelde yapılır; yalnızca medya indirici internete bağlanır.',
  },
];

const TERMINALS = [
  {
    id: 't1',
    title: `${P.user}@${P.host}: ~`,
    pos: 'left-[3%] right-[3%] top-[52%] max-sm:max-h-[42%] sm:left-auto sm:right-[2%] sm:top-[max(44px,6%)] sm:w-[34%] sm:max-h-[calc(49%-max(44px,6%)-14px)]',
    script: [
      { cmd: 'whoami' },
      { out: 'Emin Onur Tuğran — Yazılım Mühendisliği 3. sınıf' },
      { cmd: 'cat rol.txt' },
      { out: 'Purple Team — saldırıyı anlayan, savunmayı kuran.' },
      { out: 'Thinks like an attacker, builds like a defender.', dim: true },
      { cmd: 'ls ~/projeler' },
      { out: PROJECTS.map((p) => `${p.name}/`).join('  '), tone: 'text-[#8ab4ff]' },
      { cmd: 'cat yetkinlikler.txt' },
      { out: 'red    → Metasploit, Burp Suite, Nmap, SQLMap, Gobuster, John', tone: 'text-[#ff8a8a]' },
      { out: 'blue   → Wireshark, Tcpdump, log analizi', tone: 'text-[#8ab4ff]' },
      { out: 'purple → Cyber Kill Chain, saldırı → tespit döngüsü', tone: 'text-[#c4a1ff]' },
      { out: 'öğreniyorum → Splunk, Active Directory, PowerShell, DFIR, Hydra', dim: true },
      { cmd: 'echo $GITHUB' },
      { out: 'github.com/OnurTugran' },
    ],
  },
  {
    id: 't2',
    title: `${P.user}@${P.host}: ~/tarama`,
    pos: 'left-[3%] right-[3%] top-10 max-sm:max-h-[42%] sm:left-auto sm:right-[2%] sm:top-[49%] sm:w-[34%] sm:max-h-[calc(51%-120px)]',
    script: [
      { cmd: `nmap -sV ${P.domain}` },
      { out: `Nmap scan report for ${P.domain}`, dim: true },
      { out: 'PORT      STATE  SERVICE', head: true },
      { port: '22/tcp  ', tab: 'hakkimda' },
      { port: '80/tcp  ', tab: 'projeler' },
      { port: '443/tcp ', tab: 'yetkinlikler' },
      ...(P.cv ? [{ port: '8443/tcp', tab: 'cv' }] : []),
      { port: '8080/tcp', tab: 'iletisim' },
      { out: '# bir porta tıkla → ilgili sekme açılır', dim: true },
    ],
  },
];

// ─── Küçük yardımcılar ───
let zTop = 40;
const bringToFront = (el) => {
  if (el) el.style.zIndex = String(++zTop);
};

export function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);
  return now;
}
export const hhmm = (d) => d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
export const day = (d) => d.toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric', month: 'short' });

export function Clock({ showDate = false, className = 'tabular-nums' }) {
  const now = useClock();
  return <span className={className}>{showDate ? `${day(now)} ${hhmm(now)}` : hhmm(now)}</span>;
}

export const Icon = {
  home: (
    <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
      <path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5" />
      <path d="M10 20v-5h4v5" />
    </svg>
  ),
  folderLg: (
    <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
      <path d="M3 10h18" opacity="0.5" />
    </svg>
  ),
  file: (
    <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
      <path d="M6 3h8l4 4v14H6Z" />
      <path d="M14 3v4h4M9 12h6M9 15h6M9 18h4" opacity="0.6" />
    </svg>
  ),
  terminalLg: (
    <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.3">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m7 10 3 2-3 2M12 15h5" strokeLinecap="round" />
    </svg>
  ),
  terminal: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m7 10 3 2-3 2M12 15h5" strokeLinecap="round" />
    </svg>
  ),
  globe: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17" />
    </svg>
  ),
  folder: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    </svg>
  ),
  lock: (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  ),
  power: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M12 3v8M7 6.5a7 7 0 1 0 10 0" />
    </svg>
  ),
  wifi: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0" />
      <circle cx="12" cy="19" r="0.8" fill="currentColor" />
    </svg>
  ),
};

export function Wallpaper({ theme }) {
  return <AmbientWallpaper theme={theme} />;
}

// Canlı interaktif Kali kilit ekranı
function LockScreen({ theme, onUnlock }) {
  const accent = theme?.accent || '#367bf0';
  const accent2 = theme?.accent2 || '#5ee6ff';

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        playLoginSuccess();
        onUnlock();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onUnlock]);

  return (
    <div
      data-lock-screen
      role="dialog"
      aria-modal="true"
      aria-label="Kali kilit ekranı"
      className="k-toast absolute inset-0 z-[80] overflow-hidden bg-black text-white"
    >
      <img
        src={`${import.meta.env.BASE_URL}assets/uzaktan_masaustu.jpg`}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
        decoding="async"
      />
      <svg
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ mixBlendMode: 'screen' }}
        aria-hidden="true"
      >
        <defs>
          <filter id="lock-kali-mask-boost" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0 0 1.55 0 -0.12  0 0 1.55 0 -0.12  0 0 1.55 0 -0.12  0 0 0 1 0" />
          </filter>
          <filter id="lock-kali-bloom" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
          <linearGradient id="lock-kali-sweep-grad" x1="0" y1="0" x2="1" y2="0.28">
            <stop offset="0%" stopColor={accent} stopOpacity="0" />
            <stop offset="32%" stopColor={accent2} stopOpacity="0.65" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="70%" stopColor={accent} stopOpacity="0.45" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </linearGradient>
          <mask id="lock-kali-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
            <rect x="0" y="0" width="1920" height="1080" fill="#000" />
            <image
              href={`${import.meta.env.BASE_URL}assets/uzaktan_masaustu.jpg`}
              x="0"
              y="0"
              width="1920"
              height="1080"
              preserveAspectRatio="xMidYMid meet"
              filter="url(#lock-kali-mask-boost)"
            />
          </mask>
        </defs>
        <g mask="url(#lock-kali-mask)">
          <rect className="kali-dragon-sweep" x="-480" y="-80" width="460" height="1240" fill="url(#lock-kali-sweep-grad)" opacity="0.72" />
        </g>
        <g filter="url(#lock-kali-bloom)" opacity="0.82">
          <g mask="url(#lock-kali-mask)">
            <rect className="kali-dragon-sweep" x="-480" y="-80" width="460" height="1240" fill="url(#lock-kali-sweep-grad)" opacity="0.72" />
          </g>
        </g>
      </svg>

      <div className="absolute inset-0 grid place-items-center bg-black/45 px-4 backdrop-blur-sm">
        <div className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-white/15 bg-[#080b18]/85 p-8 text-center shadow-[0_32px_90px_rgba(0,0,0,0.85)] backdrop-blur-md">
          <Clock showDate className="font-mono text-2xl tracking-wide text-white tabular-nums sm:text-3xl" />
          <div className="relative mt-6 h-24 w-24">
            <div
              className="k-lock-ring absolute -inset-1 rounded-full border-2 border-dashed"
              style={{ borderColor: accent }}
              aria-hidden="true"
            />
            <span className="block h-full w-full overflow-hidden rounded-full border border-white/20 bg-black">
              <img src={`${import.meta.env.BASE_URL}assets/profil.jpg`} alt="" className="h-full w-full object-cover" />
            </span>
          </div>
          <p className="mt-4 font-mono text-sm font-bold text-white">
            {P.user}@{P.host}
          </p>
          <p className="mt-1 font-mono text-[11px] tracking-[0.16em] text-white/65">SESSION LOCKED · LEAST PRIVILEGE</p>
          <button
            type="button"
            onClick={() => {
              playLoginSuccess();
              onUnlock();
            }}
            className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md px-4 py-2.5 font-mono text-xs font-medium text-white shadow-[0_0_24px_-4px_var(--k-accent,#367bf0)] transition hover:brightness-110"
            style={{ backgroundColor: accent }}
          >
            <span>Oturumu Aç</span>
            <span aria-hidden="true">→</span>
          </button>
          <p className="mt-3 font-mono text-[11px] text-white/65">Enter veya Space tuşuyla da açılabilir</p>
        </div>
      </div>
    </div>
  );
}

const clamp = (v, lo, hi) => (lo > hi ? lo : Math.min(hi, Math.max(lo, v)));

function clampWinOffset(el, cur, nx, ny) {
  const parent = el.offsetParent || document.documentElement;
  const pr = parent.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return { x: nx, y: ny };
  const baseLeft = r.left - cur.x;
  const baseTop = r.top - cur.y;
  return {
    x: clamp(nx, pr.left + 80 - r.width - baseLeft, pr.right - 80 - baseLeft),
    y: clamp(ny, pr.top + 32 - baseTop, pr.bottom - 36 - baseTop),
  };
}

// ─── Pencere çerçevesi: başlık çubuğundan sürüklenir, küçültülür/büyütülür, tıklanınca öne gelir ───
function Win({ id, active, onFocus, className, closed, minimized, maximized, onMinimize, onToggleMax, onClose, bar, children, label }) {
  const ref = useRef(null);
  const off = useRef({ x: 0, y: 0 });
  const dragCleanupRef = useRef(null);
  const hidden = closed || minimized;

  // Kapalı/küçültülmüş → açık geçişinde hafifçe büyüyerek belirir.
  const prevHidden = useRef(hidden);
  useEffect(() => {
    const wasHidden = prevHidden.current;
    prevHidden.current = hidden;
    if (!wasHidden || hidden || !ref.current) return;
    gsap.fromTo(
      ref.current,
      { autoAlpha: 0, scale: 0.95, y: 12 },
      { autoAlpha: 1, scale: 1, y: 0, duration: 0.35, ease: 'back.out(1.4)', clearProps: 'transform' },
    );
  }, [hidden]);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.style.translate = maximized ? '0px 0px' : `${off.current.x}px ${off.current.y}px`;
  }, [maximized]);

  useEffect(() => () => dragCleanupRef.current?.(), []);

  useEffect(() => {
    const onResize = () => {
      const el = ref.current;
      if (!el || maximized || (off.current.x === 0 && off.current.y === 0)) return;
      const next = clampWinOffset(el, off.current, off.current.x, off.current.y);
      if (next.x !== off.current.x || next.y !== off.current.y) {
        off.current = next;
        el.style.translate = `${next.x}px ${next.y}px`;
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [maximized]);

  const startDrag = (e) => {
    if (maximized || e.button !== 0 || e.target.closest('button, a, input, [role=tablist]')) return;
    const el = ref.current;
    if (!el) return;
    dragCleanupRef.current?.();
    const parent = el.offsetParent || document.documentElement;
    const pr = parent.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const baseLeft = r.left - off.current.x;
    const baseTop = r.top - off.current.y;
    const minX = pr.left + 80 - r.width - baseLeft;
    const maxX = pr.right - 80 - baseLeft;
    const minY = pr.top + 32 - baseTop;
    const maxY = pr.bottom - 36 - baseTop;
    const sx = e.clientX - off.current.x;
    const sy = e.clientY - off.current.y;
    const move = (ev) => {
      const next = {
        x: clamp(ev.clientX - sx, minX, maxX),
        y: clamp(ev.clientY - sy, minY, maxY),
      };
      off.current = next;
      el.style.translate = `${next.x}px ${next.y}px`;
    };
    const end = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      dragCleanupRef.current = null;
    };
    dragCleanupRef.current = end;
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  return (
    <section
      ref={ref}
      data-win={id}
      aria-label={label}
      onPointerDownCapture={() => {
        bringToFront(ref.current);
        onFocus?.(id);
      }}
      className={`absolute flex flex-col overflow-hidden rounded-lg border bg-[#12141c]/95 backdrop-blur transition-[border-color,box-shadow] duration-200 ${active
        ? 'k-win-active'
        : 'border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_60px_-12px_rgba(0,0,0,0.75)]'
        } ${hidden ? 'hidden' : ''} ${maximized ? 'inset-x-0 top-8 bottom-0 sm:left-2 sm:right-2 sm:top-10 sm:bottom-2' : className}`}
    >
      <div
        onPointerDown={startDrag}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty('--wx', `${(e.clientX - r.left).toFixed(1)}px`);
        }}
        onDoubleClick={(e) => {
          if (!e.target.closest('button, a, input')) onToggleMax?.();
        }}
        className={`k-win-bar-sheen touch-none flex shrink-0 select-none items-center gap-2 bg-[#1b1e27] pl-6 sm:pl-3 pr-1.5 ${active ? 'border-b border-white/10' : ''
          } ${maximized ? '' : 'sm:cursor-grab'}`}
      >
        <div className="min-w-0 flex-1">{bar}</div>
        <div className="flex items-center gap-1 text-white/55">
          <button
            type="button"
            onClick={onMinimize}
            aria-label={`${label} penceresini küçült`}
            className="grid h-5 w-5 place-items-center rounded text-[13px] leading-none hover:bg-white/10 hover:text-white"
          >
            –
          </button>
          <button
            type="button"
            onClick={onToggleMax}
            aria-label={maximized ? `${label} penceresini eski boyutuna getir` : `${label} penceresini büyüt`}
            className="grid h-5 w-5 place-items-center rounded text-[10px] leading-none hover:bg-white/10 hover:text-white"
          >
            ▢
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={`${label} penceresini kapat`}
            className="grid h-5 w-5 place-items-center rounded text-[13px] leading-none hover:bg-[#e5484d] hover:text-white"
          >
            ×
          </button>
        </div>
      </div>
      {children}
    </section>
  );
}

// ─── Terminal & Canlı Kabuk Motoru ───
const AUTH_LOG = [
  'Nov 20 17:01:04 kali sshd[412]: Accepted publickey for onur from 10.0.13.10 port 51822',
  'Nov 20 17:04:19 kali systemd[1]: Started purple-loop.service (Blue Team Sensor)',
  'Nov 20 17:09:42 kali sshd[889]: FAILED password for root from 185.220.101.4 — root GUI disabled',
  'Nov 20 17:11:03 kali siem-agent[509]: ALERT [CRT-01] fsociety00.dat anomalisi token=RkxBR3twdXJwbGVfbG9vcF9jbG9zZWR9',
  'Nov 20 17:11:05 kali kernel: [UFW BLOCK] IN=eth0 SRC=185.220.101.4 PROTO=TCP DPT=22',
];
const CTF_FLAG = 'FLAG{purple_loop_closed}';

const TERM_COMMANDS = [
  'help',
  'neofetch',
  'fastfetch',
  'clear',
  'whoami',
  'id',
  'uname -a',
  'pwd',
  'date',
  'ls',
  'ls -la',
  'ls ~/projeler',
  'cat rol.txt',
  'cat yetkinlikler.txt',
  'cat .notes',
  'cat .auth.log',
  'grep FAILED .auth.log',
  'grep CRT-01 .auth.log',
  'base64 -d ',
  'submit ',
  'open hakkimda',
  'open projeler',
  'open yetkinlikler',
  'open iletisim',
  'nmap onurtugran.local',
];

const KALI_ASCII = [
  ' ..............            ',
  '         ..,;:ccc,.        ',
  "       ......''';lxO.      ",
  ".....''''''''''';ld;       ",
  '           .;;;:::;,,.     ',
  '      ..;;;::::;;;;;;;:.   ',
  '    .::::;;;;::::::;;;;;:  ',
  "   .:::;'          ';;;;:  ",
  "  .::'              ';;:.  ",
  "  ;:'                 ';   ",
];

function decodeBase64Safe(str) {
  try {
    const bin = atob(str.trim());
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
}

function CopyCommand({ command }) {
  const [status, setStatus] = useState('');
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(''), 1800);
    return () => clearTimeout(timer);
  }, [status]);
  return (
    <button type="button" className="float-right ml-2 px-1 text-[11px] text-white/65 hover:text-white"
      onClick={async (event) => {
        event.stopPropagation();
        try {
          await navigator.clipboard.writeText(command);
          setStatus('Kopyalandı');
        } catch {
          setStatus('Kopyalanamadı');
        }
      }}>
      <span aria-live="polite">{status || 'Kopyala'}</span>
    </button>
  );
}

function Prompt({ children, directory = '~' }) {
  return (
    <>
      <div className="whitespace-pre">
        <span className="text-[#5fb87a]">┌──(</span>
        <span className="font-bold text-[#6f9cff]">
          {P.user}㉿{P.host}
        </span>
        <span className="text-[#5fb87a]">)-[</span>
        <span className="font-bold text-white">{directory}</span>
        <span className="text-[#5fb87a]">]</span>
      </div>
      <div className="whitespace-pre">
        <span className="text-[#5fb87a]">└─</span>
        <span className="font-bold text-[#6f9cff]">$ </span>
        {children}
      </div>
    </>
  );
}

function Terminal({
  t,
  active,
  onFocus,
  closed,
  minimized,
  maximized,
  onMinimize,
  onToggleMax,
  onClose,
  openTab,
  execReq,
  onCtfSolve,
  onTriggerGlitch,
}) {
  const interactive = t.id === 't1';
  const directory = t.title.split(': ')[1];
  const [history, setHistory] = useState([]);
  const [clearedBase, setClearedBase] = useState(false);
  const [input, setInput] = useState('');
  const [cmdHist, setCmdHist] = useState([]);
  const [histCursor, setHistCursor] = useState(-1);
  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const lastSeqRef = useRef(0);
  const lastEntry = history.at(-1);
  const unknown = lastEntry?.lines.some((line) => line.out?.startsWith('zsh: komut bulunamadı:'));
  const prefix = unknown ? lastEntry.cmd.trim().toLowerCase().slice(0, 2) : '';
  const suggestion = prefix && TERM_COMMANDS.find((cmd) => cmd.startsWith(prefix));

  const runCommand = (raw, silent = false) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (!silent) playKeyClick();
    setCmdHist((h) => [...h, trimmed]);
    setHistCursor(-1);
    const low = trimmed.toLowerCase();

    if (low === 'clear') {
      setClearedBase(true);
      setHistory([]);
      return;
    }

    const lines = [];
    if (low.includes('rm -rf')) {
      lines.push({ out: '[SIEM] Yetkisiz yıkıcı işlem engellendi (MITRE T1485 — Data Destruction).', tone: 'text-[#ff8a8a]' });
      lines.push({ out: '[BLUE] Süreç izole edildi; alarm kaydedildi.', tone: 'text-[#8ab4ff]' });
      playStaticTick();
      onTriggerGlitch?.();
    } else if (low === 'sudo su' || low === 'su root' || low.startsWith('sudo ')) {
      lines.push({ out: `[PAM] root oturumu devre dışı (least privilege) — aktif kullanıcı: ${P.user}`, tone: 'text-[#ff8a8a]' });
    } else if (low === 'fsociety') {
      lines.push({ out: '[CRT-01] fsociety00.dat karantinada. İpucu: ls -la && cat .auth.log', tone: 'text-[#c4a1ff]' });
    } else if (low === 'help' || low === '?') {
      lines.push({ out: 'Kullanılabilir komutlar:', tone: 'text-white' });
      lines.push({ out: '  sistem/özet  : neofetch, whoami, id, uname -a, ls, ls -la, cat <dosya>, grep <desen> .auth.log, base64 -d <kod>' });
      lines.push({ out: '  navigasyon   : open <hakkimda|projeler|yetkinlikler|iletisim>, nmap onurtugran.local' });
      lines.push({ out: '  mini-ctf     : ~/.auth.log içindeki gizli tokeni çözüp "submit FLAG{...}" ile bildir', tone: 'text-[#6effbe]' });
    } else if (low === 'neofetch' || low === 'fastfetch') {
      lines.push({ neofetch: true });
    } else if (low === 'whoami') {
      lines.push({ out: P.user });
    } else if (low === 'id') {
      lines.push({ out: `uid=1000(${P.user}) gid=1000(${P.user}) groups=1000(${P.user}),27(sudo-disabled),131(wireshark)` });
    } else if (low === 'uname -a') {
      lines.push({ out: `Linux ${P.host} 6.8.11-kali-amd64 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux` });
    } else if (low === 'pwd') {
      lines.push({ out: `/home/${P.user}` });
    } else if (low === 'date') {
      lines.push({ out: new Date().toLocaleString('tr-TR') });
    } else if (low === 'ls') {
      lines.push({ out: 'projeler/  rol.txt  yetkinlikler.txt', tone: 'text-[#8ab4ff]' });
    } else if (low === 'ls -la' || low === 'ls -al') {
      lines.push({ out: 'drwx------  .         -rw-r--r--  rol.txt', dim: true });
      lines.push({ out: '-rw-------  .auth.log -rw-r--r--  yetkinlikler.txt', tone: 'text-[#c4a1ff]' });
      lines.push({ out: '-rw-r--r--  .notes    drwxr-xr-x  projeler/' });
    } else if (low === 'ls ~/projeler' || low === 'ls projeler') {
      lines.push({ out: PROJECTS.map((p) => `${p.name}/`).join('  '), tone: 'text-[#8ab4ff]' });
    } else if (low === 'cat rol.txt') {
      lines.push({ out: 'Purple Team — saldırıyı anlayan, savunmayı kuran.' });
    } else if (low === 'cat yetkinlikler.txt') {
      lines.push({ out: 'red    → Metasploit, Burp Suite, Nmap, SQLMap, Gobuster, John', tone: 'text-[#ff8a8a]' });
      lines.push({ out: 'blue   → Wireshark, Tcpdump, log analizi', tone: 'text-[#8ab4ff]' });
      lines.push({ out: 'purple → Cyber Kill Chain, saldırı → tespit döngüsü', tone: 'text-[#c4a1ff]' });
      lines.push({ out: 'öğreniyorum → Splunk, Active Directory, PowerShell, DFIR, Hydra', dim: true });
    } else if (low === 'cat .notes') {
      lines.push({ out: '# CRT-01 uyarısı için: grep CRT-01 .auth.log → base64 -d <token> → submit <FLAG>', tone: 'text-[#c4a1ff]' });
    } else if (low === 'cat .auth.log' || low === 'cat ~/.auth.log') {
      AUTH_LOG.forEach((line) =>
        lines.push({
          out: line,
          tone: line.includes('ALERT') ? 'text-[#ff8a8a]' : line.includes('FAILED') ? 'text-[#fbbf24]' : undefined,
        }),
      );
    } else if (low.startsWith('grep ')) {
      const rest = trimmed.slice(5).trim();
      const parts = rest.split(/\s+/);
      const pattern = (parts[0] || '').replace(/^["']|["']$/g, '');
      const target = (parts[1] || '.auth.log').toLowerCase();
      if (!pattern) {
        lines.push({ out: 'Kullanım: grep <desen> .auth.log', tone: 'text-[#ff8a8a]' });
      } else if (target.includes('auth.log')) {
        const hits = AUTH_LOG.filter((l) => l.toLowerCase().includes(pattern.toLowerCase()));
        if (hits.length) hits.forEach((h) => lines.push({ out: h, tone: 'text-[#6effbe]' }));
        else lines.push({ out: `Eşleşme bulunamadı: ${pattern}`, dim: true });
      } else {
        lines.push({ out: `Dosya bulunamadı: ${parts[1]}`, tone: 'text-[#ff8a8a]' });
      }
    } else if (low.startsWith('base64 -d ') || low.startsWith('base64 --decode ')) {
      const payload = trimmed.replace(/^base64\s+(-d|--decode)\s+/i, '').replace(/^["']|["']$/g, '');
      const decoded = decodeBase64Safe(payload);
      if (decoded) lines.push({ out: decoded, tone: 'text-[#6effbe]' });
      else lines.push({ out: 'base64: geçersiz girdi', tone: 'text-[#ff8a8a]' });
    } else if (low.startsWith('submit ') || trimmed === CTF_FLAG) {
      const candidate = low.startsWith('submit ') ? trimmed.slice(7).trim() : trimmed;
      if (candidate === CTF_FLAG) {
        lines.push({ out: '[✓] INCIDENT CONTAINED — CTF SOLVED', tone: 'text-[#6effbe]' });
        lines.push({ out: '[PURPLE] CRT-01 anomalisi kapatıldı. Üst panelde "⚑ CTF" rozeti açıldı!', tone: 'text-[#c4a1ff]' });
        playLoginSuccess();
        onCtfSolve?.();
      } else {
        lines.push({ out: `[✗] Geçersiz flag: "${candidate}" (.auth.log içindeki token= değerini base64 -d ile çöz)`, tone: 'text-[#ff8a8a]' });
      }
    } else if (low.startsWith('open ')) {
      const target = low.slice(5).trim();
      const foundTab = TABS.find((tb) => tb.id === target);
      if (foundTab) {
        openTab(foundTab.id);
        lines.push({ out: `[+] Tarayıcıda /${foundTab.id} açıldı.`, tone: 'text-[#6effbe]' });
      } else {
        lines.push({ out: `Bilinmeyen sekme: ${target} (seçenekler: ${TABS.map((x) => x.id).join(', ')})`, tone: 'text-[#ff8a8a]' });
      }
    } else if (low === 'nmap' || low.startsWith('nmap ')) {
      lines.push({ out: `Starting Nmap 7.95 against ${P.domain}...`, dim: true });
      lines.push({ out: 'PORT      STATE  SERVICE', head: true });
      lines.push({ port: '22/tcp  ', tab: 'hakkimda' });
      lines.push({ port: '80/tcp  ', tab: 'projeler' });
      lines.push({ port: '443/tcp ', tab: 'yetkinlikler' });
      if (P.cv) lines.push({ port: '8443/tcp', tab: 'cv' });
      lines.push({ port: '8080/tcp', tab: 'iletisim' });
    } else {
      lines.push({ out: `zsh: komut bulunamadı: ${trimmed.split(/\s+/)[0]} ("help" yaz)`, tone: 'text-[#ff8a8a]' });
    }

    setHistory((h) => [...h, { cmd: trimmed, lines }]);
  };

  useEffect(() => {
    if (!interactive || !execReq || execReq.seq === lastSeqRef.current) return;
    lastSeqRef.current = execReq.seq;
    runCommand(execReq.cmd);
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  });

  useEffect(() => {
    if (!interactive || !bodyRef.current) return;
    bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [history, clearedBase, interactive, closed, minimized]);

  const onSubmit = (e) => {
    e.preventDefault();
    const val = input;
    setInput('');
    runCommand(val);
  };

  const onInputKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!cmdHist.length) return;
      const nextIdx = histCursor === -1 ? cmdHist.length - 1 : Math.max(0, histCursor - 1);
      setHistCursor(nextIdx);
      setInput(cmdHist[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histCursor === -1) return;
      if (histCursor >= cmdHist.length - 1) {
        setHistCursor(-1);
        setInput('');
      } else {
        const nextIdx = histCursor + 1;
        setHistCursor(nextIdx);
        setInput(cmdHist[nextIdx]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const q = input.trim().toLowerCase();
      if (!q) return;
      const match = TERM_COMMANDS.find((c) => c.toLowerCase().startsWith(q));
      if (match) setInput(match);
    }
  };

  return (
    <Win
      id={t.id}
      active={active}
      onFocus={onFocus}
      label={`Terminal: ${t.title}`}
      closed={closed}
      minimized={minimized}
      maximized={maximized}
      onMinimize={onMinimize}
      onToggleMax={onToggleMax}
      onClose={onClose}
      className={t.pos}
      bar={<p className="truncate py-1.5 text-center font-mono text-[11px] text-white/55">{t.title}</p>}
    >
      {/* Kaydırılabilir gövde: eski satırlar için yukarı kaydırılabilir; yeni satırlar altta. */}
      <div
        ref={bodyRef}
        data-term-body
        onClick={() => interactive && inputRef.current?.focus({ preventScroll: true })}
        className="k-scroll min-h-0 flex-1 overflow-y-auto px-3 py-2.5 font-mono text-[12px] leading-[1.55] text-white/85 [overflow-wrap:anywhere] sm:text-[13px]"
      >
        <div className="flex min-h-full flex-col justify-end">
          {!clearedBase &&
            t.script.map((s, i) => {
              if (s.cmd)
                return (
                  <div key={i} data-line className={i ? 'mt-1.5' : ''}>
                    <Prompt directory={directory}>
                      <span data-type className="k-type">
                        {s.cmd}
                      </span>
                    </Prompt>
                  </div>
                );
              if (s.port)
                return (
                  <button
                    key={i}
                    type="button"
                    data-line
                    onClick={() => openTab(s.tab)}
                    className="block w-full whitespace-pre rounded-sm text-left hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none"
                  >
                    {s.port}  <span className="text-[#5fb87a]">open</span>   <span className="underline decoration-white/25 underline-offset-2">{s.tab}</span>
                  </button>
                );
              return (
                <div
                  key={i}
                  data-line
                  className={`whitespace-pre-wrap ${s.dim ? 'text-white/40' : ''} ${s.head ? 'font-bold text-white' : ''} ${s.tone ?? ''}`}
                >
                  {s.out}
                </div>
              );
            })}

          {interactive &&
            history.map((entry, idx) => (
              <div key={idx} className="mt-2 border-t border-white/10 pt-2">
                <CopyCommand command={entry.cmd} />
                <Prompt directory={directory}>
                  <span className="whitespace-pre-wrap break-all text-white">{entry.cmd}</span>
                </Prompt>
                {entry.lines.map((ln, j) =>
                  ln.neofetch ? (
                    <div key={j} className="my-2 grid min-w-0 grid-cols-1 gap-3 rounded border border-white/10 bg-white/[0.02] p-2.5 min-[1400px]:grid-cols-[auto_minmax(0,1fr)]">
                      <pre className="min-w-0 whitespace-pre-wrap leading-[1.2] text-[#6f9cff]">{KALI_ASCII.join('\n')}</pre>
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-bold text-[#6effbe]">
                          {P.user}@{P.host}
                        </p>
                        <p className="text-white/30">─────────────────</p>
                        <p>
                          <span className="text-[#8ab4ff]">OS:</span> Kali GNU/Linux Rolling
                        </p>
                        <p>
                          <span className="text-[#8ab4ff]">Role:</span> Purple Team (Red / Blue)
                        </p>
                        <p>
                          <span className="text-[#8ab4ff]">Edu:</span> İZÜ Yazılım Müh. (3. sınıf)
                        </p>
                        <p>
                          <span className="text-[#8ab4ff]">Certs:</span> NATO STO · Huawei ICT
                        </p>
                        <p>
                          <span className="text-[#8ab4ff]">Langs:</span> Python, C++, C, SQL
                        </p>
                        <p>
                          <span className="text-[#8ab4ff]">Repos:</span> {PROJECTS.length} güvenlik &amp; araç deposu
                        </p>
                        <p>
                          <span className="text-[#8ab4ff]">Status:</span>{' '}
                          <span className="text-[#6effbe]">Güvenlik ekibinde staj arıyor</span>
                        </p>
                        <div className="flex gap-1 pt-1.5" aria-hidden="true">
                          {['bg-[#1f2430]', 'bg-[#ff8a8a]', 'bg-[#5fb87a]', 'bg-[#fbbf24]', 'bg-[#6f9cff]', 'bg-[#c4a1ff]', 'bg-[#5ee6ff]', 'bg-white/80'].map(
                            (bg) => (
                              <span key={bg} className={`h-2.5 w-3.5 rounded-[2px] ${bg}`} />
                            ),
                          )}
                        </div>
                      </div>
                    </div>
                  ) : ln.port ? (
                    <button
                      key={j}
                      type="button"
                      onClick={() => openTab(ln.tab)}
                      className="block w-full whitespace-pre rounded-sm text-left hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none"
                    >
                      {ln.port}  <span className="text-[#5fb87a]">open</span>   <span className="underline decoration-white/25 underline-offset-2">{ln.tab}</span>
                    </button>
                  ) : (
                    <div
                      key={j}
                      className={`whitespace-pre-wrap ${ln.dim ? 'text-white/45' : ''} ${ln.head ? 'font-bold text-white' : ''} ${ln.tone ?? ''}`}
                    >
                      {ln.out}
                    </div>
                  ),
                )}
              </div>
            ))}

          {interactive ? (
            <div data-term-input className="mt-2 border-t border-white/10 pt-2">
              {unknown && (
                <button type="button" className="mb-1 text-[#c4a1ff] hover:underline"
                  onClick={() => setInput(suggestion || 'help')}>
                  {suggestion ? 'Bunu mu demek istedin?' : 'Komutları listele'} → {suggestion || 'help'}
                </button>
              )}
              <div className="mb-1.5 flex flex-wrap gap-1" onClick={(e) => e.stopPropagation()}>
                {['help', 'neofetch', 'ls -la', 'cat .auth.log', 'open projeler'].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      runCommand(chip);
                      inputRef.current?.focus({ preventScroll: true });
                    }}
                    className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[11px] text-white/80 transition hover:border-[#a78bfa]/50 hover:bg-white/10 hover:text-white"
                  >
                    {chip}
                  </button>
                ))}
              </div>
              <form onSubmit={onSubmit}>
                <Prompt directory={directory}>
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={onInputKeyDown}
                    placeholder='komut yaz ("help")…'
                    aria-label="Terminal komut girişi"
                    autoComplete="off"
                    spellCheck="false"
                    className="min-w-[120px] flex-1 bg-transparent text-white placeholder:text-white/30 focus:outline-none"
                  />
                </Prompt>
              </form>
            </div>
          ) : (
            <div className="mt-1.5">
              <Prompt directory={directory}>
                <span className="k-cursor" aria-hidden="true" />
              </Prompt>
            </div>
          )}
        </div>
      </div>
    </Win>
  );
}

// ─── Tarayıcı sekmelerinin içerikleri ───
const Label = ({ children }) => (
  <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/65">{children}</p>
);

const SIDE = {
  red: { label: 'red', tone: 'text-[#ff8a8a]' },
  blue: { label: 'blue', tone: 'text-[#8ab4ff]' },
  purple: { label: 'purple', tone: 'text-[#c4a1ff]' },
  tool: { label: 'araç', tone: 'text-white/55' },
};

function ProjectTags({ tags }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5 font-mono text-[11px] text-white/75">
      {tags.map((tag) => <li key={tag} className="rounded border border-white/10 bg-white/[0.035] px-1.5 py-0.5">{tag}</li>)}
    </ul>
  );
}

const ExtLink = ({ href, children, className = '' }) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    className={`underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-[#a78bfa] ${className}`}
  >
    {children}
  </a>
);

function TabContent({ id, selectedProject, onSelectProject, filter, setFilter }) {
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard?.writeText(P.email).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
      () => { },
    );
  };

  if (id === 'hakkimda')
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
          <Label>Profil</Label>
          <span className="font-mono text-xs text-[#c4a1ff]">{P.user}@{P.host}</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h2 className="font-serif text-4xl leading-none text-white sm:text-5xl">{P.name}</h2>
          <span className="rounded-full border border-[#a78bfa]/40 bg-[#a78bfa]/10 px-3 py-1 font-mono text-[11px] text-[#d9c8ff]">Staja açık</span>
        </div>
        <p className="max-w-prose text-sm leading-relaxed text-white/70 sm:text-[15px]">
          Siber güvenlik süreçleri, ağ altyapıları ve defansif (Blue Team/SOC) temellere odaklanan bir Yazılım Mühendisliği
          öğrencisiyim. Python ve C++ ile kendi ağ analiz araçlarımı geliştiriyor; Burp Suite ve PortSwigger
          laboratuvarlarında web mimarisini ve zafiyetlerini uygulamalı çalışıyorum. Saldırı tarafını anlamak, savunmayı
          daha iyi kurmak için.
        </p>
        <dl className="divide-y divide-white/10 border-y border-white/10 text-sm">
          {[
            ['Hedef pozisyon', 'SOC / Güvenlik ekibi stajyeri'],
            ['Odak', 'Blue Team / SOC, ağ ve web güvenliği'],
            ['Eğitim', 'İstanbul Sabahattin Zaim Üniv. — Yazılım Müh. (3. sınıf)'],
            ['Konum', 'İstanbul'],
            ['Diller', 'İngilizce B2 · İspanyolca A1'],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[7rem_minmax(0,1fr)] items-baseline gap-2 py-2.5 sm:grid-cols-[9rem_minmax(0,1fr)]">
              <dt className="font-mono text-[11px] text-white/65">{k}</dt>
              <dd className={k === 'Hedef pozisyon' ? 'text-[#c4a1ff]' : 'text-white/90'}>{v}</dd>
            </div>
          ))}
        </dl>
        <div>
          <Label>sertifikalar</Label>
          <ul className="mt-3 space-y-1.5 text-sm text-white/70">
            <li>NATO STO Yaz Okulu — Çift Kullanımlı Kuantum Teknolojileri (Delft) · Tem 2026</li>
            <li>Huawei ICT Akademi — Yapay Zeka, Bulut Bilişim, IoT, 5G, Veri Bilimi · Ağu 2025</li>
          </ul>
        </div>
        <div className="flex flex-wrap gap-x-6 font-mono text-xs text-[#c4a1ff]">
          <ExtLink href={P.linkedin}>LinkedIn ↗</ExtLink>
          <ExtLink href={P.github}>GitHub ↗</ExtLink>
          <a className="underline underline-offset-4" href={`mailto:${P.email}`}>E-posta ↗</a>
        </div>
      </div>
    );

  if (id === 'projeler') {
    const proj = selectedProject ? PROJECTS.find((p) => p.name === selectedProject) : null;
    if (proj) {
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onSelectProject(null)}
              className="font-mono text-[11px] text-white/70 underline decoration-white/25 underline-offset-4 hover:text-white"
            >
              ← Projelere Dön
            </button>
            <span className={`font-mono text-[11px] uppercase tracking-[0.2em] ${SIDE[proj.side].tone}`}>
              {SIDE[proj.side].label}
            </span>
          </div>

          <div className="group overflow-hidden rounded-md border border-white/10 bg-[#0b0e16] px-4 py-3">
            <ProjectCover name={proj.name} side={proj.side} />
          </div>

          <div>
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/65">Teknik rapor</p>
            <h2 className="break-words font-mono text-xl text-white sm:text-2xl">{proj.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/75">{proj.text}</p>
            <ProjectTags tags={proj.tags} />
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="rounded-md border border-white/10 bg-[#0f121a] p-3.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/65">01 / Problem</p>
              <p className="mt-1.5 leading-relaxed text-white/75">{proj.problem}</p>
            </div>
            <div className="grid gap-2.5 lg:grid-cols-2">
              <div className="rounded-md border border-white/10 bg-[#0f121a] p-3.5">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#ff8a8a]">02 / Saldırı senaryosu</p>
                <p className="mt-1.5 leading-relaxed text-white/75">{proj.redAngle}</p>
              </div>
              <div className="rounded-md border border-white/10 bg-[#0f121a] p-3.5">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8ab4ff]">03 / Savunma yaklaşımı</p>
                <p className="mt-1.5 leading-relaxed text-white/75">{proj.blueAngle}</p>
              </div>
            </div>
            <ProjectDemo name={proj.name} />
            {proj.rule && (
              <div className="rounded-md border border-white/10 bg-[#0f121a] p-3.5">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8ab4ff]">SOC&apos;ta nasıl yakalanır?</p>
                {[
                  ['Logda görünen', proj.log],
                  ['Örnek Splunk sorgusu', proj.rule],
                ].map(([k, v]) => (
                  <div key={k} className="mt-2.5">
                    <p className="text-white/75">{k}</p>
                    <pre className="mt-1 whitespace-pre-wrap break-words rounded bg-white/[0.05] px-3 py-2 font-mono text-[11px] leading-relaxed text-white/85 sm:text-xs">
                      {v}
                    </pre>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <ExtLink href={REPO(proj.name)} className="font-mono text-xs text-white/75">
              GitHub&apos;da Gör ↗
            </ExtLink>
          </div>
        </div>
      );
    }

    const visible = filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.side === filter);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <Label>Güvenlik projeleri</Label>
          <ExtLink href={P.github} className="font-mono text-[11px] text-white/55">
            github.com/OnurTugran ↗
          </ExtLink>
        </div>
        <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
          {[
            ['all', 'Tümü'],
            ['red', 'Red'],
            ['blue', 'Blue'],
            ['purple', 'Purple'],
            ['tool', 'Araç'],
          ].map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              aria-pressed={filter === k}
              className={`rounded-full border px-2.5 py-0.5 transition ${filter === k
                ? 'border-[var(--k-accent,#a78bfa)]/60 bg-[var(--k-accent,#a78bfa)]/20 text-white'
                : 'border-white/10 bg-white/[0.03] text-white/55 hover:border-white/25 hover:text-white/85'
                }`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {visible.map((p) => (
            <article
              key={p.name}
              onPointerMove={(e) => {
                if (e.pointerType !== 'mouse') return;
                const r = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - r.left;
                const y = e.clientY - r.top;
                const rx = ((0.5 - y / r.height) * 7).toFixed(2);
                const ry = ((x / r.width - 0.5) * 8).toFixed(2);
                e.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}px`);
                e.currentTarget.style.setProperty('--my', `${y.toFixed(1)}px`);
                e.currentTarget.style.setProperty('--rx', `${rx}deg`);
                e.currentTarget.style.setProperty('--ry', `${ry}deg`);
              }}
              onPointerLeave={(e) => {
                e.currentTarget.style.setProperty('--rx', '0deg');
                e.currentTarget.style.setProperty('--ry', '0deg');
              }}
              className="k-holo-card group flex min-w-0 flex-col overflow-hidden rounded-md border border-white/10 bg-[#0f121a] text-left hover:border-[var(--k-accent,#a78bfa)]/55 hover:bg-[#141826] hover:shadow-[0_0_28px_-8px_rgba(var(--k-accent-rgb,167,139,250),0.38)]"
            >
              <span aria-hidden="true" className={`h-0.5 bg-current opacity-75 ${SIDE[p.side].tone}`} />
              <div className="border-b border-white/10 bg-[#0b0e16] px-2 py-1 transition-opacity group-hover:opacity-100 sm:opacity-80">
                <ProjectCover name={p.name} side={p.side} />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="break-words font-mono text-[15px] text-white group-hover:text-[#d9c8ff]">{p.name}</h3>
                  <span className={`font-mono text-[11px] uppercase tracking-[0.2em] ${SIDE[p.side].tone}`}>{SIDE[p.side].label}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-white/65">{p.text}</p>
                <ProjectTags tags={p.tags} />
              </div>
              <div className="flex items-center justify-between border-t border-white/10 px-4 font-mono text-xs">
                <button type="button" onClick={() => onSelectProject(p.name)} aria-label={`${p.name} raporunu incele`}
                  className="min-h-11 text-[#d9c8ff] after:absolute after:inset-0 hover:text-white focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-[#a78bfa]">
                  İncele →
                </button>
                <ExtLink href={REPO(p.name)} className="relative z-10 min-h-11 text-white/75">GitHub ↗</ExtLink>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  if (id === 'yetkinlikler') {
    // [ad, nerede/nasıl, ilgili proje]
    const SKILLS = [
      ['Saldırı', 'text-[#ff8a8a]', [
        ['Burp Suite', 'PortSwigger laboratuvarları', 'SSRF-Ghost'],
        ['Nmap', 'Kendi SYN tarayıcımı da yazdım', 'Stealth-TCP-SYN-Scanner'],
        ['Metasploit'],
        ['SQLMap'],
        ['Gobuster'],
        ['John the Ripper'],
      ]],
      ['Ağ ve savunma', 'text-[#8ab4ff]', [
        ['Log analizi', 'Windows logları için araç yazdım', 'Log-Analayzer'],
        ['Wireshark'],
        ['Tcpdump'],
        ['Cyber Kill Chain'],
      ]],
      ['Öğreniyorum', 'text-[#c4a1ff]', [
        ['Splunk', 'Başlangıç düzeyi'],
        ['Active Directory ve PowerShell', 'Temel düzey'],
        ['Olay müdahalesi'],
        ['Dijital adli bilişim (DFIR)'],
        ['Hydra', 'Mantığını biliyorum, henüz kullanmadım'],
      ]],
    ];
    const TECH_LINKS = {
      Diller: ['SSRF-Ghost', 'BHP-Net-Tool'],
      'Ağ & sistem': ['Stealth-TCP-SYN-Scanner'],
      'Veri & ML': ['Log-Analayzer'],
      Araştırma: ['llm-guard-auditor', 'google-dork-auditor'],
    };
    return (
      <div className="space-y-4">
        <Label>Yetkinlikler ve araçlar</Label>
        <p className="text-sm text-white/70">Saldırı araçlarını sanal makinede, laboratuvar ortamında kullandım. Okla işaretliler ilgili projeyi açar.</p>
        <div className="grid gap-3 lg:grid-cols-3">
          {SKILLS.map(([title, tone, list]) => (
            <div key={title} className="rounded-md border border-white/10 bg-[#0f121a] p-4">
              <h3 className={`border-b border-current/30 pb-2 font-mono text-xs uppercase tracking-[0.12em] ${tone}`}>{title}</h3>
              <ul className="mt-3 space-y-2.5 text-sm text-white/85">
                {list.map(([name, note, target]) => (
                  <li key={name}>
                    {target ? (
                      <button
                        type="button"
                        onClick={() => onSelectProject(target)}
                        title={`Projeyi aç: ${target}`}
                        className="inline-flex items-center gap-1 text-left underline decoration-white/25 underline-offset-4 transition hover:text-[#d9c8ff] hover:decoration-[#a78bfa]"
                      >
                        <span>{name}</span>
                        <span aria-hidden="true" className="font-mono text-[11px] text-[#c4a1ff]">↗</span>
                      </button>
                    ) : (
                      name
                    )}
                    {note && <span className="block text-xs text-white/65">{note}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Label>Geliştirme ve altyapı</Label>
        <dl className="divide-y divide-white/10 border-y border-white/10 text-sm">
          {[
            ['Diller', 'Python, C++, C, SQL, HTML'],
            ['Ağ & sistem', 'Linux CLI, Windows, TCP/IP, OSI'],
            ['Veri & ML', 'Scikit-Learn, TensorFlow'],
            ['Araştırma', 'Yapay zeka güvenliği, kriptografi temelleri, çift kullanımlı kuantum teknolojileri'],
          ].map(([k, v]) => (
            <div key={k} className="grid gap-1.5 p-3 sm:grid-cols-[120px_1fr]">
              <dt className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/65">{k}</dt>
              <dd className="space-y-1.5 text-white/75">
                <p>{v}</p>
                {TECH_LINKS[k] && (
                  <div className="flex flex-wrap gap-1.5">
                    {TECH_LINKS[k].map((projName) => (
                      <button
                        key={projName}
                        type="button"
                        onClick={() => onSelectProject(projName)}
                        className="inline-flex items-center gap-1 rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-[#c4a1ff] transition hover:border-[#a78bfa]/50 hover:bg-[#a78bfa]/15 hover:text-white"
                      >
                        {projName} ↗
                      </button>
                    ))}
                  </div>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    );
  }

  if (id === 'cv')
    return (
      <div className="flex h-full min-h-[420px] flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <Label>~/cv.pdf</Label>
          <span className="flex gap-4 font-mono text-[11px] text-white/60">
            <ExtLink href={P.cv}>yeni sekmede aç ↗</ExtLink>
            <a href={P.cv} download className="underline decoration-white/25 underline-offset-4 hover:text-white">
              indir ↓
            </a>
          </span>
        </div>
        <iframe
          title="Emin Onur Tuğran — CV"
          src={`${P.cv}#view=FitH&toolbar=0`}
          className="min-h-[380px] w-full flex-1 rounded-md border border-white/10 bg-white"
        />
      </div>
    );

  return (
    <div className="space-y-4">
      <Label>~/iletisim</Label>
      <h2 className="font-serif text-4xl leading-none text-white">Bağlantı kur.</h2>
      <ul className="divide-y divide-white/10 rounded-md border border-white/10 bg-[#0f121a] text-sm">
        {[
          ['E-posta', `mailto:${P.email}`, P.email, true],
          ['GitHub', P.github, 'github.com/OnurTugran'],
          ['LinkedIn', P.linkedin, 'linkedin.com/in/onur-tuğran'],
          ['TryHackMe', P.tryhackme, 'tryhackme.com/p/DiSSgusted'],
          ['HackTheBox', P.hackthebox, 'HTB profili'],
          ['CV', P.cv, 'Emin_Onur_Tugran_CV.pdf'],
        ]
          .filter(([, href]) => href)
          .map(([k, href, v, canCopy]) => (
            <li key={k} className="flex items-center justify-between gap-3 p-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/65">{k}</span>
              <span className="flex min-w-0 items-center gap-2.5">
                <ExtLink href={href} className="truncate text-white/80">
                  {v}
                </ExtLink>
                {canCopy && (
                  <button
                    type="button"
                    onClick={copyEmail}
                    aria-label="E-posta adresini kopyala"
                    className="shrink-0 rounded border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-white/75 transition hover:border-[#a78bfa]/60 hover:text-white"
                  >
                    {copied ? '✓ Kopyalandı' : 'Kopyala'}
                  </button>
                )}
              </span>
            </li>
          ))}
      </ul>
      <TryHackMeBadge />
    </div>
  );
}

// Canlı TryHackMe rozeti (ziyaretçinin tarayıcısında TryHackMe'den yüklenir; seviye/rütbe güncel kalır).
function TryHackMeBadge() {
  if (P.thmPublicId)
    return (
      <div>
        <Label>tryhackme</Label>
        <iframe
          title="TryHackMe rozeti"
          src={`https://tryhackme.com/api/v2/badges/public-profile?userPublicId=${P.thmPublicId}`}
          className="mt-3 h-[96px] w-full max-w-[340px] rounded-md border-0"
          loading="lazy"
        />
      </div>
    );
  return (
    <a
      href={P.tryhackme}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-4 rounded-md border border-[#9fef00]/20 bg-[#141c26] p-4 transition-colors hover:border-[#9fef00]/50"
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-[#212c42] font-mono text-lg font-bold text-[#9fef00]">⚑</span>
      <span className="min-w-0">
        <span className="block font-mono text-[11px] uppercase tracking-[0.2em] text-white/65">TryHackMe</span>
        <span className="block truncate text-white/85">DiSSgusted — odaları ve rozetleri gör ↗</span>
      </span>
    </a>
  );
}

function Browser({
  tab,
  project,
  navTo,
  back,
  forward,
  canBack,
  canForward,
  active,
  onFocus,
  closed,
  minimized,
  maximized,
  onMinimize,
  onToggleMax,
  onClose,
}) {
  const [filter, setFilter] = useState('all');
  const [refreshTick, setRefreshTick] = useState(0);
  const tabRefs = useRef({});
  const panelRef = useRef(null);
  useEffect(() => {
    panelRef.current.scrollTop = 0;
  }, [tab, project]);

  useEffect(() => {
    const selected = tabRefs.current[tab];
    const strip = selected.parentElement;
    const edges = () => {
      strip.classList.toggle('fade-left', strip.scrollLeft > 1);
      strip.classList.toggle('fade-right', strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1);
    };
    const align = () => {
      if (!strip.clientWidth || window.innerWidth >= 640) return;
      strip.style.setProperty('--tab-x', selected.offsetLeft + 'px');
      strip.style.setProperty('--tab-width', selected.offsetWidth + 'px');
      strip.scrollLeft = selected.offsetLeft - (strip.clientWidth - selected.offsetWidth) / 2;
      edges();
    };
    const observer = new ResizeObserver(align);
    observer.observe(strip);
    strip.addEventListener('scroll', edges, { passive: true });
    align();
    return () => {
      observer.disconnect();
      strip.removeEventListener('scroll', edges);
    };
  }, [tab]);

  const onTabKeyDown = (e) => {
    const idx = TABS.findIndex((t) => t.id === tab);
    if (idx < 0) return;
    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    if (next >= 0) {
      e.preventDefault();
      const target = TABS[next].id;
      navTo(target, null);
      requestAnimationFrame(() => tabRefs.current[target]?.focus());
    }
  };

  return (
    <Win
      id="tarayici"
      active={active}
      onFocus={onFocus}
      label="Tarayıcı"
      closed={closed}
      minimized={minimized}
      maximized={maximized}
      onMinimize={onMinimize}
      onToggleMax={onToggleMax}
      onClose={onClose}
      className="inset-x-0 top-8 bottom-0 sm:bottom-auto sm:right-auto sm:left-[4%] sm:top-[9%] sm:h-[80%] sm:w-[58%] md:left-[10%] md:w-[52%]"
      bar={
        <div role="tablist" aria-label="Sekmeler" onKeyDown={onTabKeyDown} className="portfolio-tabs flex items-end gap-1 overflow-x-auto pt-1.5 [scrollbar-width:none]">
          {TABS.map((t) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[t.id] = el;
              }}
              id={`tab-${t.id}`}
              type="button"
              role="tab"
              data-tab
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => navTo(t.id, null)}
              className={`flex max-sm:h-11 min-w-max max-w-40 flex-1 items-center gap-1.5 rounded-t-md px-2.5 py-1.5 text-left text-[12px] sm:text-[13px] ${tab === t.id ? 'bg-[#12141c] text-white' : 'text-white/50 hover:bg-white/5 hover:text-white/80'
                }`}
            >
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${tab === t.id ? 'bg-[var(--k-accent,#a78bfa)]' : 'bg-white/30'}`} />
              <span className="truncate">{t.label}</span>
            </button>
          ))}
        </div>
      }
    >
      <div className="flex shrink-0 items-center gap-2 border-b border-white/10 px-3 py-1.5 text-white/50">
        <span className="hidden items-center gap-1 text-sm sm:inline-flex">
          <button
            type="button"
            onClick={back}
            disabled={!canBack}
            aria-label="Geri"
            className="grid h-5 w-5 place-items-center rounded hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
          >
            ←
          </button>
          <button
            type="button"
            onClick={forward}
            disabled={!canForward}
            aria-label="İleri"
            className="grid h-5 w-5 place-items-center rounded hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
          >
            →
          </button>
          <button
            type="button"
            onClick={() => setRefreshTick((r) => r + 1)}
            aria-label="Yenile"
            className="grid h-5 w-5 place-items-center rounded hover:bg-white/10 hover:text-white"
          >
            ↻
          </button>
        </span>
        <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded bg-black/40 px-2.5 py-1 font-mono text-[11px]">
          {Icon.lock}
          <span className="truncate">
            <span className="text-white/45">https://</span>
            <span className="text-white/80">{P.domain}</span>
            <span className="text-white/45">
              /{tab}
              {tab === 'projeler' && project ? `/${project}` : ''}
            </span>
          </span>
        </div>
      </div>
      <div ref={panelRef} className="min-h-0 flex-1 overflow-auto bg-[#0b0d13] p-4 sm:p-8">
        {TABS.map((t) => (
          <div
            key={`${t.id}-${tab === t.id ? refreshTick : 0}`}
            id={`panel-${t.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${t.id}`}
            hidden={tab !== t.id}
            className={tab === t.id ? 'k-fade' : ''}
          >
            <TabContent
              id={t.id}
              selectedProject={tab === 'projeler' ? project : null}
              onSelectProject={(name) => navTo('projeler', name)}
              filter={filter}
              setFilter={setFilter}
            />
          </div>
        ))}
      </div>
    </Win>
  );
}

// ─── Masaüstü ikonları (md+): tıklanınca ilgili sekme/pencere; aktif bölüm seçili görünür ───
function DesktopIcons({ tab, openTab, focusTerminal }) {
  const items = [
    { label: 'Ev', icon: Icon.home, tab: 'hakkimda' },
    { label: 'Projeler', icon: Icon.folderLg, tab: 'projeler' },
    { label: 'Yetkinlikler', icon: Icon.folderLg, tab: 'yetkinlikler' },
    ...(P.cv ? [{ label: 'CV.pdf', icon: Icon.file, tab: 'cv' }] : []),
    { label: 'iletisim.txt', icon: Icon.file, tab: 'iletisim' },
    { label: 'Terminal', icon: Icon.terminalLg, onClick: focusTerminal },
  ];
  return (
    <nav aria-label="Masaüstü" className="absolute left-2 top-12 z-[5] hidden w-[8%] min-w-[72px] max-w-[96px] flex-col gap-1 md:flex">
      {items.map((it) => {
        const active = it.tab && it.tab === tab;
        return (
          <button
            key={it.label}
            type="button"
            data-icon
            onClick={it.onClick ?? (() => openTab(it.tab))}
            className={`flex flex-col items-center gap-1 rounded-md px-1 py-2 text-center text-[11px] leading-tight transition-colors duration-300 ${active ? 'bg-[#367bf0]/25 text-white ring-1 ring-[#6f9cff]/50' : 'text-white/75 hover:bg-white/10'
              }`}
          >
            <span className={active ? 'text-[#9cc0ff]' : 'text-white/80'}>{it.icon}</span>
            <span className="max-w-full truncate [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">{it.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

// ─── Ana bileşen ───
const WINDOW_IDS = ['tarayici', ...TERMINALS.map((t) => t.id)];

const makeInitialOpen = () => {
  const phone = typeof window !== 'undefined' && window.innerWidth < 640;
  return Object.fromEntries(WINDOW_IDS.map((id) => [id, !phone || id === 'tarayici']));
};

const KaliDesktop = forwardRef(function KaliDesktop(_props, ref) {
  const [nav, setNav] = useState({
    history: [{ tab: 'hakkimda', project: null }],
    idx: 0,
  });
  const curNav = nav.history[nav.idx];
  const tab = curNav.tab;
  const project = curNav.project;

  const [opened, setOpened] = useState(makeInitialOpen);
  const [minimized, setMinimized] = useState({});
  const [maximized, setMaximized] = useState({});
  const [activeWin, setActiveWin] = useState('tarayici');
  const [themeId, setThemeId] = useState('purple');
  const [menuOpen, setMenuOpen] = useState(false);
  const [ctxMenu, setCtxMenu] = useState(null);
  const [locked, setLocked] = useState(false);
  const [sfxOn, setSfxOn] = useState(() => isSfxEnabled());
  const [siemToast, setSiemToast] = useState(false);
  const [ctfSolved, setCtfSolved] = useState(false);
  const [ctfOpen, setCtfOpen] = useState(false);
  const [glitching, setGlitching] = useState(false);
  const [execReq, setExecReq] = useState(null);

  const rootRef = useRef(null);
  const menuRef = useRef(null);
  const ctxMenuRef = useRef(null);
  const siemShownRef = useRef(false);
  const themeObj = THEMES.find((t) => t.id === themeId) ?? THEMES[0];

  useEffect(() => subscribeSfx(setSfxOn), []);

  const setRefs = (el) => {
    rootRef.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };
  const front = (id) => {
    bringToFront(rootRef.current?.querySelector(`[data-win="${id}"]`));
    setActiveWin(id);
  };
  const isOpen = (id) => opened[id];

  const openWin = (id) => {
    setOpened((o) => ({ ...o, [id]: true }));
    setMinimized((m) => (m[id] ? { ...m, [id]: false } : m));
    requestAnimationFrame(() => front(id));
  };
  const close = (id) => {
    setOpened((o) => ({ ...o, [id]: false }));
    setMinimized((m) => ({ ...m, [id]: false }));
    setMaximized((m) => ({ ...m, [id]: false }));
  };
  const toggleMin = (id) => setMinimized((m) => ({ ...m, [id]: !m[id] }));
  const toggleMax = (id) => {
    setMaximized((m) => ({ ...m, [id]: !m[id] }));
    requestAnimationFrame(() => front(id));
  };

  const navTo = (nextTab, nextProject = null) => {
    setNav((s) => {
      const cur = s.history[s.idx];
      if (cur.tab === nextTab && cur.project === nextProject) return s;
      const sliced = s.history.slice(0, s.idx + 1);
      return { history: [...sliced, { tab: nextTab, project: nextProject }], idx: sliced.length };
    });
  };
  const back = () => setNav((s) => (s.idx > 0 ? { ...s, idx: s.idx - 1 } : s));
  const forward = () => setNav((s) => (s.idx < s.history.length - 1 ? { ...s, idx: s.idx + 1 } : s));

  const openTab = (id, proj = null) => {
    navTo(id, proj);
    openWin('tarayici');
  };
  // Terminal simgesi: henüz açık olmayan ilk terminali açar.
  const openTerminal = () => openWin(TERMINALS.find((t) => !isOpen(t.id))?.id ?? TERMINALS[0].id);

  const runInTerminal = (cmd) => {
    setExecReq((prev) => ({ seq: (prev?.seq ?? 0) + 1, cmd }));
    openWin('t1');
  };

  const resetDesktop = () => {
    setOpened(makeInitialOpen());
    setMinimized({});
    setMaximized({});
    setMenuOpen(false);
    setCtxMenu(null);
    setActiveWin('tarayici');
    navTo('hakkimda', null);
  };

  const triggerGlitch = () => {
    playStaticTick();
    setGlitching(true);
    setTimeout(() => setGlitching(false), 380);
  };

  const selectTheme = (id) => {
    setThemeId(id);
    playUiChime();
  };

  // Açılışta SIEM CRT-01 bildirimi
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    let hideTimer;
    const onNotify = () => {
      if (siemShownRef.current) return;
      siemShownRef.current = true;
      setSiemToast(true);
      hideTimer = setTimeout(() => setSiemToast(false), 8500);
    };
    el.addEventListener('kali-siem-notify', onNotify);
    return () => {
      el.removeEventListener('kali-siem-notify', onNotify);
      clearTimeout(hideTimer);
    };
  }, []);

  // Whisker menüsü & sağ-tık menüsü dışarı tık / Esc ile kapanır
  useEffect(() => {
    if (!menuOpen && !ctxMenu) return undefined;
    const onDown = (e) => {
      if (menuOpen && !menuRef.current?.contains(e.target)) setMenuOpen(false);
      if (ctxMenu && !ctxMenuRef.current?.contains(e.target)) setCtxMenu(null);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setCtxMenu(null);
      }
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen, ctxMenu]);

  const tasks = [
    { id: 'tarayici', label: 'Tarayıcı', icon: Icon.globe },
    ...TERMINALS.map((t) => ({ id: t.id, label: t.title, icon: Icon.terminal })),
  ].filter((t) => isOpen(t.id));

  const onDesktopContextMenu = (e) => {
    if (e.target.closest('[data-win], [data-k="panel"], button, a, input, [role="menu"]')) return;
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    e.preventDefault();
    const x = clamp(e.clientX - rect.left, 8, Math.max(8, rect.width - 236));
    const y = clamp(e.clientY - rect.top, 40, Math.max(40, rect.height - 290));
    setMenuOpen(false);
    setCtxMenu({ x, y });
  };

  return (
    <div
      ref={setRefs}
      style={{
        '--k-accent': themeObj.accent,
        '--k-accent-2': themeObj.accent2,
        '--k-accent-rgb': themeObj.accentRgb,
      }}
      className={`absolute inset-0 overflow-hidden bg-black font-sans text-white ${glitching ? 'k-glitch' : ''}`}
      aria-label="Kali Linux masaüstü"
    >
      <Wallpaper theme={themeObj} />

      <div data-k="desktop" onContextMenu={onDesktopContextMenu} className="absolute inset-0 [&_button]:min-h-6 [&_button:not([data-tab])]:min-w-6 [&_a]:min-h-6 [&_a]:min-w-6 [&_a]:inline-flex [&_a]:items-center">
        <div data-k="panel" className="relative z-[60] flex h-8 items-center gap-1 sm:gap-2 bg-[#14161d]/95 px-2 text-white/70 shadow-[0_1px_0_rgba(255,255,255,0.06)]">
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setCtxMenu(null);
                setMenuOpen((o) => !o);
              }}
              aria-label="Kali menüsü"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className={`grid h-7 w-7 place-items-center rounded transition ${menuOpen ? 'bg-white/15' : 'hover:bg-white/10'}`}
            >
              <img src={`${import.meta.env.BASE_URL}assets/kali_dragon.png`} alt="" className="h-7 w-7" draggable="false" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label="Kali Whisker Menüsü"
                className="k-toast absolute left-0 top-9 z-[70] w-64 overflow-hidden rounded-lg border border-white/15 bg-[#12151f]/95 p-2 text-xs text-white/85 shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-md"
              >
                <div className="border-b border-white/10 px-2 pb-2 pt-1">
                  <p className="font-mono text-[11px] font-bold text-white">
                    {P.user}@{P.host}
                  </p>
                  <p className="font-mono text-[11px] text-white/65">Purple Team Workstation</p>
                </div>

                <div className="mt-2 space-y-0.5">
                  <p className="px-2 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-white/65">Portfolyo</p>
                  {TABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        openTab(t.id, null);
                        setMenuOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left hover:bg-[#367bf0]/25 hover:text-white"
                    >
                      <span>{t.label}</span>
                      <span className="font-mono text-[11px] text-white/65">/{t.id}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-2 space-y-0.5 border-t border-white/10 pt-2">
                  <p className="px-2 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-white/65">Terminaller</p>
                  {TERMINALS.map((term) => (
                    <button
                      key={term.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        openWin(term.id);
                        setMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left font-mono text-[11px] hover:bg-[#367bf0]/25 hover:text-white"
                    >
                      {Icon.terminal}
                      <span className="truncate">{term.title}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      runInTerminal('ls -la');
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left font-mono text-[11px] text-[#fbbf24] hover:bg-[#fbbf24]/15"
                  >
                    <span>Mini-CTF Başlat</span>
                    <span>⚑</span>
                  </button>
                </div>

                <div className="mt-2 border-t border-white/10 pt-2">
                  <div className="flex items-center justify-between px-2 py-1">
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/65">Tema</span>
                    <span className="flex items-center gap-1.5">
                      {THEMES.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => selectTheme(t.id)}
                          aria-label={`Tema: ${t.label}`}
                          title={t.label}
                          className={`h-3 w-3 rounded-full border transition ${themeId === t.id ? 'scale-125 border-white' : 'border-white/25 opacity-75 hover:opacity-100'}`}
                          style={{ backgroundColor: t.accent }}
                        />
                      ))}
                    </span>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setLocked(true);
                      playUiChime();
                    }}
                    className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left font-mono text-[11px] text-white/75 hover:bg-white/10 hover:text-white"
                  >
                    <span>Ekranı Kilitle</span>
                    {Icon.lock}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={resetDesktop}
                    className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left font-mono text-[11px] text-white/65 hover:bg-white/10 hover:text-white"
                  >
                    <span>Masaüstünü Sıfırla</span>
                    <span>↺</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <span className="flex items-center gap-0.5 sm:gap-1">
            <button type="button" onClick={() => openTab('projeler', null)} aria-label="Dosyalar" className="grid h-6 w-6 place-items-center rounded hover:bg-white/10">
              {Icon.folder}
            </button>
            <button type="button" onClick={openTerminal} aria-label="Terminal aç" className="grid h-6 w-6 place-items-center rounded hover:bg-white/10">
              {Icon.terminal}
            </button>
            <button type="button" onClick={() => openTab(tab, project)} aria-label="Tarayıcı aç" className="grid h-6 w-6 place-items-center rounded hover:bg-white/10">
              {Icon.globe}
            </button>
          </span>
          <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none]">
            {tasks.map((t) => (
              <button
                key={t.id}
                type="button"
                data-task={t.id}
                aria-label={`${t.label} penceresini öne getir`}
                title={t.label}
                onClick={() => {
                  if (minimized[t.id]) toggleMin(t.id);
                  requestAnimationFrame(() => front(t.id));
                }}
                className={`flex min-w-0 max-w-44 items-center justify-center gap-1.5 rounded px-1 md:px-2 py-1 text-[11px] transition hover:bg-white/10 ${minimized[t.id] ? 'bg-white/[0.03] text-white/45' : activeWin === t.id ? 'bg-white/[0.12] text-white' : 'bg-white/[0.06] text-white/80'
                  }`}
              >
                {t.icon}
                <span className="hidden truncate md:inline">{t.label}</span>
              </button>
            ))}
          </div>
          <span className="flex shrink-0 items-center gap-2 pl-1 text-xs sm:gap-2.5">
            {ctfSolved && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setCtfOpen((o) => !o)}
                  className="inline-flex items-center gap-1 rounded border border-[#6effbe]/40 bg-[#6effbe]/15 px-1.5 py-0.5 font-mono text-[11px] text-[#6effbe] hover:bg-[#6effbe]/25"
                >
                  ⚑ CTF
                </button>
                {ctfOpen && (
                  <div className="k-toast absolute right-0 top-7 z-[70] w-64 rounded-lg border border-[#6effbe]/30 bg-[#10151e]/95 p-3 text-xs shadow-2xl backdrop-blur-md">
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#6effbe]">Incident Contained</p>
                    <p className="mt-1.5 text-white/80">
                      CRT-01 anomalisi çözüldü. Güncel staj/iletişim bilgileri için hızlı bağlantılar:
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2 font-mono text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          openTab('iletisim', null);
                          setCtfOpen(false);
                        }}
                        className="rounded bg-[#367bf0] px-2.5 py-1 text-white hover:bg-[#498af3]"
                      >
                        İletişim
                      </button>
                      {P.cv && (
                        <button
                          type="button"
                          onClick={() => {
                            openTab('cv', null);
                            setCtfOpen(false);
                          }}
                          className="rounded border border-white/20 px-2.5 py-1 text-white/85 hover:bg-white/10"
                        >
                          CV
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
            {/* Mini canlı CPU/NET ekolayzer */}
            <span className="hidden h-3.5 items-end gap-[2px] md:inline-flex" title="CPU / NET Telemetri" aria-hidden="true">
              {[0.55, 0.9, 0.4, 0.75, 0.95, 0.5].map((h, i) => (
                <span
                  key={i}
                  className="k-eq-bar w-[2px] rounded-full"
                  style={{
                    height: `${Math.round(h * 12)}px`,
                    backgroundColor: themeObj.accent,
                    animationDelay: `${(i * 0.14).toFixed(2)}s`,
                    animationDuration: `${(0.85 + (i % 3) * 0.25).toFixed(2)}s`,
                  }}
                />
              ))}
            </span>
            {/* 4 Modlu Tema Seçici */}
            <span className="hidden items-center gap-1 sm:inline-flex" role="group" aria-label="Görsel tema">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectTheme(t.id)}
                  aria-label={`Tema: ${t.label}`}
                  aria-pressed={themeId === t.id}
                  title={`Tema: ${t.label}`}
                  className="grid place-items-center"
                >
                  <span className={`h-2.5 w-2.5 cursor-pointer rounded-full border transition ${themeId === t.id ? 'scale-125 border-white shadow-[0_0_8px_currentColor]' : 'border-white/25 opacity-65 hover:opacity-100'
                    }`}
                  style={{ backgroundColor: t.accent, color: t.accent }} />
                </button>
              ))}
            </span>
            {/* Senkron SFX anahtarı */}
            <button
              type="button"
              onClick={() => toggleSfx()}
              aria-pressed={sfxOn}
              aria-label={sfxOn ? 'Ses efektlerini kapat' : 'Ses efektlerini aç'}
              title={`SFX: ${sfxOn ? 'Açık' : 'Kapalı'}`}
              className="inline-flex cursor-pointer items-center gap-1 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px] text-white/70 transition hover:border-white/30 hover:text-white"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${sfxOn ? 'bg-[#6effbe] shadow-[0_0_6px_#6effbe]' : 'bg-white/30'}`} />
              <span className="hidden sm:inline">SFX</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setLocked(true);
                playUiChime();
              }}
              aria-label="Ekranı kilitle"
              title="Ekranı kilitle"
              className="grid h-6 w-6 cursor-pointer place-items-center rounded text-white/65 transition hover:bg-white/10 hover:text-white"
            >
              {Icon.lock}
            </button>
            <span className="hidden sm:inline">{Icon.wifi}</span>
            <Clock />
          </span>
        </div>

        {/* XFCE SIEM Bildirimi (CRT-01 → Masaüstü köprüsü) */}
        {siemToast && !WINDOW_IDS.some((id) => opened[id] && maximized[id] && !minimized[id]) && (
          <div
            role="status"
            className="k-toast absolute right-3 bottom-3 z-[55] grid w-[min(280px,calc(100%-24px))] grid-cols-[1fr_auto] items-center gap-x-1 rounded-lg border border-[#ff4d7d]/35 bg-[#12151f]/95 px-3 py-1.5 text-xs shadow-[0_18px_40px_rgba(0,0,0,0.8)] backdrop-blur-md sm:right-[2%] sm:w-[34%] sm:max-w-[390px] sm:py-2"
          >
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#ff4d7d]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#ff8aa8]">SIEM · CRT-01</span>
            </div>
            <button
              type="button"
              onClick={() => setSiemToast(false)}
              aria-label="Bildirimi kapat"
              className="justify-self-end text-white/65 hover:text-white"
            >
              ×
            </button>
            <p className="text-white/80 sm:col-span-2">
              <code className="font-mono text-[#c4a1ff]">fsociety00.dat</code> anomalisi
              <span className="hidden sm:inline"> algılandı — <code className="font-mono text-white/90">~/.auth.log</code> incele.</span>
            </p>
            <button
              type="button"
              onClick={() => {
                setSiemToast(false);
                runInTerminal('ls -la');
              }}
              className="justify-self-start font-mono text-[11px] text-[#8ab4ff] underline decoration-white/25 underline-offset-4 hover:text-white"
            >
              <span className="hidden sm:inline">Terminalde </span>İncele →
            </button>
          </div>
        )}

        {/* Masaüstü sağ-tık XFCE bağlam menüsü */}
        {ctxMenu && (
          <div
            ref={ctxMenuRef}
            role="menu"
            aria-label="Masaüstü menüsü"
            style={{ left: ctxMenu.x, top: ctxMenu.y }}
            className="k-toast absolute z-[75] w-56 overflow-hidden rounded-lg border border-white/15 bg-[#111420]/95 p-1.5 font-mono text-[11px] text-white/85 shadow-[0_22px_55px_rgba(0,0,0,0.88)] backdrop-blur-md"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                runInTerminal('neofetch');
                setCtxMenu(null);
              }}
              className="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left hover:bg-white/10 hover:text-white"
            >
              <span>Terminal (neofetch)</span>
              {Icon.terminal}
            </button>
            <div className="my-1 border-t border-white/10" />
            <div className="flex items-center justify-between px-2.5 py-1.5">
              <span className="text-[11px] uppercase tracking-[0.16em] text-white/65">Tema</span>
              <span className="flex items-center gap-1.5">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => selectTheme(t.id)}
                    aria-label={`Tema: ${t.label}`}
                    title={t.label}
                    className={`h-3 w-3 rounded-full border transition ${themeId === t.id ? 'scale-125 border-white' : 'border-white/25 opacity-75 hover:opacity-100'}`}
                    style={{ backgroundColor: t.accent }}
                  />
                ))}
              </span>
            </div>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setCtxMenu(null);
                triggerGlitch();
              }}
              className="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-[#ff9bb6] hover:bg-[#ff4d7d]/15"
            >
              <span>Glitch Efekt Testi</span>
              <span>⚡</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setCtxMenu(null);
                setLocked(true);
                playUiChime();
              }}
              className="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left hover:bg-white/10 hover:text-white"
            >
              <span>Ekranı Kilitle</span>
              {Icon.lock}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={resetDesktop}
              className="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-white/65 hover:bg-white/10 hover:text-white"
            >
              <span>Masaüstünü Sıfırla</span>
              <span>↺</span>
            </button>
          </div>
        )}

        <DesktopIcons tab={isOpen('tarayici') ? tab : null} openTab={(id) => openTab(id, null)} focusTerminal={openTerminal} />

        <div className="pointer-events-none absolute inset-0 isolate z-10 [&>*]:pointer-events-auto">
          <Browser
            tab={tab}
            project={project}
            navTo={navTo}
            back={back}
            forward={forward}
            canBack={nav.idx > 0}
            canForward={nav.idx < nav.history.length - 1}
            active={activeWin === 'tarayici'}
            onFocus={setActiveWin}
            closed={!isOpen('tarayici')}
            minimized={!!minimized.tarayici}
            maximized={!!maximized.tarayici}
            onMinimize={() => toggleMin('tarayici')}
            onToggleMax={() => toggleMax('tarayici')}
            onClose={() => close('tarayici')}
          />
          {TERMINALS.map((t) => (
            <Terminal
              key={t.id}
              t={t}
              active={activeWin === t.id}
              onFocus={setActiveWin}
              closed={!isOpen(t.id)}
              minimized={!!minimized[t.id]}
              maximized={!!maximized[t.id]}
              onMinimize={() => toggleMin(t.id)}
              onToggleMax={() => toggleMax(t.id)}
              onClose={() => close(t.id)}
              openTab={(tabId) => openTab(tabId, null)}
              execReq={t.id === 't1' ? execReq : null}
              onCtfSolve={() => setCtfSolved(true)}
              onTriggerGlitch={triggerGlitch}
            />
          ))}
        </div>

        {locked && <LockScreen theme={themeObj} onUnlock={() => setLocked(false)} />}
      </div>
    </div>
  );
});

export default KaliDesktop;
export { TABS };

// ─── Scroll timeline'ı: masaüstü kaydırdıkça açılır ───
// Siyah ekran → duvar kağıdı → panel, simgeler → pencereler açılır → terminaller komutlarını yazar.
// Sekmeler scroll'la değişmez; onlar tıklamayla.
export function addDesktopScroll(tl, root) {
  const q = (s) => root.querySelector(s);
  const qa = (s) => [...root.querySelectorAll(s)];
  const wall = q('[data-k="wall"]');
  const panel = q('[data-k="panel"]');
  const win = (id) => q(`[data-win="${id}"]`);
  const termInput = q('[data-task="t1"]') && q('[data-term-input]');

  // Sadece başlangıçta açık olan pencereler scroll timeline'ına dahil edilir.
  const isStartOpen = (id) => !!q(`[data-task="${id}"]`);
  const startWins = WINDOW_IDS.filter(isStartOpen).map(win).filter(Boolean);
  gsap.set(wall, { autoAlpha: 0, scale: 1.12 });
  gsap.set(panel, { yPercent: -100 });
  gsap.set(qa('[data-icon]'), { autoAlpha: 0, x: -14 });
  gsap.set(startWins, { autoAlpha: 0, scale: 0.94, y: 18 });
  gsap.set(qa('[data-task]'), { autoAlpha: 0 });
  if (termInput) gsap.set(termInput, { display: 'none' });
  TERMINALS.filter((t) => isStartOpen(t.id)).forEach((t) => gsap.set(win(t.id).querySelectorAll('[data-line]'), { display: 'none' }));

  // Satırları sırayla göster; komutlar harf harf yazılır; terminal en alta kaydırılır.
  const type = (id, pos) => {
    const body = win(id).querySelector('[data-term-body]');
    const toBottom = () => (body.scrollTop = body.scrollHeight);
    [...win(id).querySelectorAll('[data-line]')].forEach((line, i) => {
      const typed = line.querySelector('[data-type]');
      tl.set(line, { display: '' }, i === 0 ? pos : '>+0.08');
      tl.call(toBottom, null, '>');
      if (typed) {
        const n = typed.textContent.length;
        tl.fromTo(typed, { width: '0ch' }, { width: `${n}ch`, duration: n * 0.04, ease: `steps(${n})` }, '>');
      }
    });
    if (id === 't1' && termInput) {
      tl.set(termInput, { display: '' }, '>+0.08');
      tl.call(toBottom, null, '>');
    }
  };
  const open = (id, pos) => {
    if (!q(`[data-task="${id}"]`)) return; // bu cihazda başlangıçta kapalı pencere
    tl.to(win(id), { autoAlpha: 1, scale: 1, y: 0, duration: 0.6, ease: 'back.out(1.3)' }, pos);
    tl.to(q(`[data-task="${id}"]`), { autoAlpha: 1, duration: 0.2 }, '<');
  };

  // Siyahtan yavaşça doğar (giriş ekranı da siyaha karardı → dikişsiz geçiş).
  tl.to(wall, { autoAlpha: 1, duration: 2.4, ease: 'power1.inOut' }, 0.2);
  tl.to(wall, { scale: 1, duration: 3.4, ease: 'power2.out' }, 0.2);
  tl.to(panel, { yPercent: 0, duration: 0.6, ease: 'power2.out' }, 1.8);
  tl.to(qa('[data-icon]'), { autoAlpha: 1, x: 0, duration: 0.5, stagger: 0.12, ease: 'power2.out' }, 2.1);

  open('tarayici', 2.8);
  TERMINALS.filter((t) => isStartOpen(t.id)).forEach(({ id }, n) => {
    open(id, n ? '>+0.1' : '>+0.2');
    type(id, '>');
  });
  tl.to({}, { duration: 1 });
}
