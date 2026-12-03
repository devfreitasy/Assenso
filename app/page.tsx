"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  AreaChart,
  Bell,
  BellRing,
  CalendarPlus,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  CreditCard,
  Download,
  FileUp,
  LayoutDashboard,
  Menu,
  Moon,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  ReceiptText,
  Search,
  Settings,
  SlidersHorizontal,
  Sun,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
  Upload,
  X,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTheme } from "next-themes";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Toaster } from "@/components/ui/sonner";

type PageKey = "overview" | "subscriptions" | "reminders" | "settings";
type Frequency = "monthly" | "yearly";
type SubscriptionStatus = "active" | "pending" | "do-not-renew";
type CurrencyCode = "BRL" | "USD" | "EUR" | "GBP" | "JPY" | "CAD" | "AUD" | "CHF";
type RateStatus = "loading" | "ready" | "cached" | "error";
type Category =
  | "Streaming"
  | "Música"
  | "Software"
  | "Armazenamento"
  | "Educação"
  | "Outros";

type PriceSnapshot = {
  amount: number;
  currency: CurrencyCode;
  changedAt: string;
};

type Subscription = {
  id: string;
  name: string;
  category: Category;
  amount: number;
  currency: CurrencyCode;
  frequency: Frequency;
  nextCharge: string;
  paymentMethod: string;
  reminderDays: number;
  status: SubscriptionStatus;
  logoDomain?: string;
  priceHistory?: PriceSnapshot[];
};

type FormState = {
  name: string;
  category: Category;
  amount: number;
  currency: CurrencyCode;
  frequency: Frequency;
  nextCharge: string;
  paymentMethod: string;
  reminderDays: number;
  logoDomain: string;
};

type RateTable = Partial<Record<CurrencyCode, number>>;

type CurrencyContextValue = {
  currency: CurrencyCode;
  rates: RateTable;
  rateStatus: RateStatus;
  rateDate: string;
};

type WebTool = {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: { readOnlyHint?: boolean; untrustedContentHint?: boolean };
  execute: (input: unknown) => unknown | Promise<unknown>;
};

type WebModelContext = {
  registerTool: (tool: WebTool, options?: { signal?: AbortSignal }) => void | Promise<void>;
};

const STORAGE_KEY = "assenso-subscriptions-v1";
const PROFILE_KEY = "assenso-profile-v1";
const EXCHANGE_RATES_KEY = "assenso-exchange-rates-v1";

const INITIAL_RATE_DATE = "2026-09-14";
const INITIAL_RATES: RateTable = {
  EUR: 1,
  BRL: 5.9263,
  USD: 1.1601,
  GBP: 0.85769,
  JPY: 178.76,
  CAD: 1.6066,
  AUD: 1.6197,
  CHF: 0.94535,
};

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: "BRL",
  rates: INITIAL_RATES,
  rateStatus: "cached",
  rateDate: INITIAL_RATE_DATE,
});

const currencyOptions: Array<{ code: CurrencyCode; label: string }> = [
  { code: "BRL", label: "Real brasileiro" },
  { code: "USD", label: "Dólar americano" },
  { code: "EUR", label: "Euro" },
  { code: "GBP", label: "Libra esterlina" },
  { code: "JPY", label: "Iene japonês" },
  { code: "CAD", label: "Dólar canadense" },
  { code: "AUD", label: "Dólar australiano" },
  { code: "CHF", label: "Franco suíço" },
];

const serviceCatalog: Array<{
  name: string;
  aliases: string[];
  category: Category;
  domain: string;
  slug?: string;
  logoUrl?: string;
}> = [
  { name: "Netflix", aliases: ["netflix"], category: "Streaming", domain: "netflix.com", slug: "netflix" },
  { name: "Spotify", aliases: ["spotify"], category: "Música", domain: "spotify.com", slug: "spotify" },
  { name: "Adobe Creative Cloud", aliases: ["adobe creative cloud", "adobe"], category: "Software", domain: "adobe.com", slug: "adobecreativecloud" },
  { name: "Prime Video", aliases: ["amazon prime", "prime video", "amazon prime video"], category: "Streaming", domain: "primevideo.com", slug: "primevideo" },
  { name: "Globoplay", aliases: ["globoplay"], category: "Streaming", domain: "globoplay.globo.com", slug: "globoplay" },
  { name: "Disney+", aliases: ["disney+", "disney plus"], category: "Streaming", domain: "disneyplus.com", slug: "disneyplus" },
  { name: "Max", aliases: ["max", "hbo max"], category: "Streaming", domain: "max.com" },
  { name: "YouTube Premium", aliases: ["youtube premium", "youtube"], category: "Streaming", domain: "youtube.com", slug: "youtube" },
  { name: "Apple Music", aliases: ["apple music"], category: "Música", domain: "music.apple.com", slug: "applemusic" },
  { name: "Apple TV+", aliases: ["apple tv+", "apple tv plus"], category: "Streaming", domain: "tv.apple.com", slug: "appletv" },
  { name: "Amazon Music", aliases: ["amazon music"], category: "Música", domain: "music.amazon.com", slug: "amazonmusic" },
  { name: "Deezer", aliases: ["deezer"], category: "Música", domain: "deezer.com", slug: "deezer" },
  { name: "Google One", aliases: ["google one"], category: "Armazenamento", domain: "one.google.com", slug: "googleone" },
  { name: "iCloud+", aliases: ["icloud+", "icloud"], category: "Armazenamento", domain: "icloud.com", slug: "icloud" },
  { name: "Dropbox", aliases: ["dropbox"], category: "Armazenamento", domain: "dropbox.com", slug: "dropbox" },
  { name: "OneDrive", aliases: ["onedrive", "one drive"], category: "Armazenamento", domain: "onedrive.com", slug: "microsoftonedrive" },
  { name: "Microsoft 365", aliases: ["microsoft 365", "office 365"], category: "Software", domain: "microsoft.com", slug: "microsoft365" },
  { name: "Canva", aliases: ["canva", "canva pro"], category: "Software", domain: "canva.com", slug: "canva" },
  { name: "Notion", aliases: ["notion"], category: "Software", domain: "notion.so", slug: "notion" },
  { name: "Figma", aliases: ["figma"], category: "Software", domain: "figma.com", slug: "figma" },
  { name: "GitHub", aliases: ["github", "github copilot"], category: "Software", domain: "github.com", slug: "github" },
  { name: "ChatGPT Plus", aliases: ["chatgpt", "chatgpt plus", "openai"], category: "Software", domain: "chatgpt.com", slug: "openai" },
  { name: "Claude", aliases: ["claude", "claude pro", "anthropic"], category: "Software", domain: "claude.ai", slug: "anthropic" },
  { name: "Perplexity Pro", aliases: ["perplexity", "perplexity pro"], category: "Software", domain: "perplexity.ai", slug: "perplexity" },
  { name: "Google Gemini", aliases: ["gemini", "google gemini"], category: "Software", domain: "gemini.google.com", slug: "googlegemini" },
  { name: "Slack", aliases: ["slack"], category: "Software", domain: "slack.com", slug: "slack" },
  { name: "Zoom", aliases: ["zoom", "zoom pro"], category: "Software", domain: "zoom.us", slug: "zoom" },
  { name: "Todoist", aliases: ["todoist", "todoist pro"], category: "Software", domain: "todoist.com", slug: "todoist" },
  { name: "Evernote", aliases: ["evernote"], category: "Software", domain: "evernote.com", slug: "evernote" },
  { name: "Grammarly", aliases: ["grammarly"], category: "Software", domain: "grammarly.com", slug: "grammarly" },
  { name: "JetBrains", aliases: ["jetbrains", "all products pack"], category: "Software", domain: "jetbrains.com", slug: "jetbrains" },
  { name: "Crunchyroll", aliases: ["crunchyroll"], category: "Streaming", domain: "crunchyroll.com", slug: "crunchyroll" },
  { name: "Paramount+", aliases: ["paramount+", "paramount plus"], category: "Streaming", domain: "paramountplus.com", slug: "paramountplus" },
  { name: "MUBI", aliases: ["mubi"], category: "Streaming", domain: "mubi.com", slug: "mubi" },
  { name: "Twitch", aliases: ["twitch"], category: "Streaming", domain: "twitch.tv", slug: "twitch" },
  { name: "Xbox Game Pass", aliases: ["xbox game pass", "game pass", "xbox"], category: "Outros", domain: "xbox.com", slug: "xbox" },
  { name: "PlayStation Plus", aliases: ["playstation plus", "ps plus", "playstation"], category: "Outros", domain: "playstation.com", slug: "playstation" },
  { name: "Nintendo Switch Online", aliases: ["nintendo switch online", "nintendo"], category: "Outros", domain: "nintendo.com", slug: "nintendoswitch" },
  { name: "LinkedIn Premium", aliases: ["linkedin", "linkedin premium"], category: "Outros", domain: "linkedin.com", slug: "linkedin" },
  { name: "NordVPN", aliases: ["nordvpn", "nord vpn"], category: "Software", domain: "nordvpn.com", slug: "nordvpn" },
  { name: "Proton", aliases: ["proton", "proton unlimited", "proton vpn"], category: "Software", domain: "proton.me", slug: "proton" },
  { name: "Duolingo", aliases: ["duolingo", "super duolingo"], category: "Educação", domain: "duolingo.com", slug: "duolingo" },
  { name: "Alura", aliases: ["alura"], category: "Educação", domain: "alura.com.br", logoUrl: "https://cdn.rcd.gg/PreMiD/websites/A/Alura/assets/logo.png" },
  { name: "Coursera", aliases: ["coursera", "coursera plus"], category: "Educação", domain: "coursera.org", slug: "coursera" },
  { name: "Udemy", aliases: ["udemy"], category: "Educação", domain: "udemy.com", slug: "udemy" },
  { name: "Skillshare", aliases: ["skillshare"], category: "Educação", domain: "skillshare.com", slug: "skillshare" },
  { name: "Audible", aliases: ["audible"], category: "Educação", domain: "audible.com", slug: "audible" },
  { name: "Kindle Unlimited", aliases: ["kindle unlimited", "kindle"], category: "Educação", domain: "amazon.com", slug: "kindle" },
  { name: "Meli+", aliases: ["meli+", "meli plus", "mercado livre"], category: "Outros", domain: "mercadolivre.com.br", slug: "mercadolivre" },
  { name: "iFood Clube", aliases: ["ifood clube", "ifood"], category: "Outros", domain: "ifood.com.br", slug: "ifood" },
];

const navigation: Array<{ id: PageKey; label: string; icon: typeof AreaChart }> = [
  { id: "overview", label: "Visão geral", icon: LayoutDashboard },
  { id: "subscriptions", label: "Assinaturas", icon: ReceiptText },
  { id: "reminders", label: "Lembretes", icon: Bell },
  { id: "settings", label: "Configurações", icon: Settings },
];

const categories: Category[] = [
  "Streaming",
  "Música",
  "Software",
  "Armazenamento",
  "Educação",
  "Outros",
];

const paymentMethods = [
  "Cartão de crédito",
  "Cartão de débito",
  "Pix",
  "Boleto",
  "Outro",
];

const emptyForm: FormState = {
  name: "",
  category: "Streaming",
  amount: 0,
  currency: "BRL",
  frequency: "monthly",
  nextCharge: "",
  paymentMethod: "Cartão de crédito",
  reminderDays: 3,
  logoDomain: "",
};

function toISODate(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

function dateAfter(days: number) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

function createDemoSubscriptions(): Subscription[] {
  return [
    {
      id: "netflix",
      name: "Netflix",
      category: "Streaming",
      amount: 55.9,
      currency: "BRL",
      frequency: "monthly",
      nextCharge: dateAfter(3),
      paymentMethod: "Cartão de crédito",
      reminderDays: 3,
      status: "pending",
    },
    {
      id: "spotify",
      name: "Spotify",
      category: "Música",
      amount: 21.9,
      currency: "BRL",
      frequency: "monthly",
      nextCharge: dateAfter(7),
      paymentMethod: "Cartão de crédito",
      reminderDays: 5,
      status: "active",
    },
    {
      id: "google-one",
      name: "Google One",
      category: "Armazenamento",
      amount: 9.9,
      currency: "BRL",
      frequency: "monthly",
      nextCharge: dateAfter(11),
      paymentMethod: "Pix",
      reminderDays: 3,
      status: "active",
    },
    {
      id: "adobe",
      name: "Adobe Creative Cloud",
      category: "Software",
      amount: 104,
      currency: "BRL",
      frequency: "monthly",
      nextCharge: dateAfter(5),
      paymentMethod: "Cartão de crédito",
      reminderDays: 5,
      status: "pending",
    },
    {
      id: "alura",
      name: "Alura",
      category: "Educação",
      amount: 1020,
      currency: "BRL",
      frequency: "yearly",
      nextCharge: dateAfter(26),
      paymentMethod: "Boleto",
      reminderDays: 7,
      status: "active",
    },
  ];
}

function parseDate(date: string) {
  return new Date(`${date}T12:00:00`);
}

function daysUntil(date: string) {
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  return Math.ceil((parseDate(date).getTime() - now.getTime()) / 86_400_000);
}

function normalizeServiceName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9+]+/g, " ")
    .trim();
}

function findCatalogService(name: string) {
  const normalized = normalizeServiceName(name);
  if (!normalized) return undefined;
  return serviceCatalog.find((service) =>
    service.aliases.some((alias) => {
      const normalizedAlias = normalizeServiceName(alias);
      return normalized === normalizedAlias || normalized.includes(normalizedAlias);
    }),
  );
}

function isCurrencyCode(value: unknown): value is CurrencyCode {
  return currencyOptions.some((option) => option.code === value);
}

function normalizeDomain(value: string) {
  const trimmed = value.trim().toLowerCase();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return trimmed.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
  }
}

function logoSourcesFor(name: string, logoDomain = "") {
  const match = findCatalogService(name);
  const domain = normalizeDomain(logoDomain || match?.domain || "");
  const guessedSlug = normalizeServiceName(name).replace(/[^a-z0-9]/g, "");
  const slug = match?.slug || (guessedSlug.length >= 2 ? guessedSlug : "");
  const sources = [
    match?.logoUrl || "",
    slug ? `https://cdn.simpleicons.org/${encodeURIComponent(slug)}/0a0a0a` : "",
    domain
      ? `https://www.google.com/s2/favicons?domain_url=${encodeURIComponent(`https://${domain}`)}&sz=128`
      : "",
    domain ? `https://${domain}/favicon.ico` : "",
  ].filter(Boolean);
  return [...new Set(sources)];
}

function formatMoney(amount: number, currency: CurrencyCode) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
    currencyDisplay: "symbol",
  }).format(amount);
}

function currencySymbol(currency: CurrencyCode) {
  return (
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
    })
      .formatToParts(0)
      .find((part) => part.type === "currency")?.value || currency
  );
}

function convertCurrency(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  rates: RateTable,
) {
  if (from === to) return amount;
  const fromRate = rates[from];
  const toRate = rates[to];
  if (!fromRate || !toRate) return null;
  return (amount / fromRate) * toRate;
}

function subscriptionCurrency(subscription: Subscription) {
  return isCurrencyCode(subscription.currency) ? subscription.currency : "BRL";
}

function subscriptionAmountIn(subscription: Subscription, currency: CurrencyCode, rates: RateTable) {
  return convertCurrency(subscription.amount, subscriptionCurrency(subscription), currency, rates);
}

function formatSubscriptionMoney(subscription: Subscription, currency: CurrencyCode, rates: RateTable) {
  const converted = subscriptionAmountIn(subscription, currency, rates);
  return converted === null
    ? formatMoney(subscription.amount, subscriptionCurrency(subscription))
    : formatMoney(converted, currency);
}

function formatRateDate(value: string) {
  if (!value) return "data indisponível";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" })
    .format(parseDate(value))
    .replace(".", "");
}

const fullDate = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const shortDate = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
});

function monthlyValue(subscription: Subscription, currency: CurrencyCode, rates: RateTable) {
  const converted = subscriptionAmountIn(subscription, currency, rates);
  const amount = converted ?? (subscriptionCurrency(subscription) === currency ? subscription.amount : 0);
  return subscription.frequency === "yearly" ? amount / 12 : amount;
}

function statusLabel(status: SubscriptionStatus) {
  if (status === "pending") return "Aguardando decisão";
  if (status === "do-not-renew") return "Não renovar";
  return "Ativa";
}

function serviceTone(name: string) {
  const tones = ["tone-1", "tone-2", "tone-3", "tone-4", "tone-5"];
  const value = name.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return tones[value % tones.length];
}

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand" aria-label="Assenso">
      <svg className="brand-mark" viewBox="0 0 44 44" aria-hidden="true">
        <path d="M34 34V18.5C34 11.6 28.4 6 21.5 6S9 11.6 9 18.5" />
        <path d="M9 25.5C9 32.4 14.6 38 21.5 38c4.2 0 7.9-2 10.2-5.1" />
      </svg>
      {!compact && <span>ASSENSO</span>}
    </div>
  );
}

function ServiceAvatar({
  name,
  logoDomain = "",
  variant = "default",
}: {
  name: string;
  logoDomain?: string;
  variant?: "default" | "prominent" | "stack";
}) {
  const sources = useMemo(() => logoSourcesFor(name, logoDomain), [name, logoDomain]);
  const sourceKey = sources.join("|");
  const [sourceState, setSourceState] = useState({ key: sourceKey, index: 0 });
  const sourceIndex = sourceState.key === sourceKey ? sourceState.index : 0;

  return (
    <span
      className={`service-avatar service-avatar--${variant} ${serviceTone(name)}`}
      aria-hidden="true"
    >
      {sources[sourceIndex] ? (
        // External service icons use multiple fallbacks that are not compatible with Next Image optimization.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={sources[sourceIndex]}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() =>
            setSourceState((current) => ({
              key: sourceKey,
              index: current.key === sourceKey ? current.index + 1 : 1,
            }))
          }
        />
      ) : (
        name.slice(0, 1).toUpperCase()
      )}
    </span>
  );
}

function UserAvatar({ name, photo, large = false }: { name: string; photo: string; large?: boolean }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "IF";

  return (
    <span className={large ? "avatar large has-photo" : "avatar has-photo"}>
      {photo ? (
        // Profile photos are local data URLs and never pass through a remote image optimizer.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt={`Foto de perfil de ${name}`} />
      ) : initials}
    </span>
  );
}

function resizeProfilePhoto(file: File) {
  return new Promise<string>((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Selecione uma imagem válida."));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error("A imagem deve ter no máximo 10 MB."));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const size = Math.min(image.naturalWidth, image.naturalHeight);
      const sourceX = (image.naturalWidth - size) / 2;
      const sourceY = (image.naturalHeight - size) / 2;
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 256;
      const context = canvas.getContext("2d");
      if (!context) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Não foi possível processar a imagem."));
        return;
      }
      context.drawImage(image, sourceX, sourceY, size, size, 0, 0, 256, 256);
      URL.revokeObjectURL(objectUrl);
      resolve(canvas.toDataURL("image/jpeg", 0.84));
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Não foi possível abrir a imagem."));
    };
    image.src = objectUrl;
  });
}

function StatusBadge({ status }: { status: SubscriptionStatus }) {
  return (
    <span className={`status-badge status-${status}`}>
      <span aria-hidden="true" />
      {statusLabel(status)}
    </span>
  );
}

function SidebarContent({
  activePage,
  onNavigate,
  collapsed = false,
  onCollapse,
  userName,
  profilePhoto,
  pendingCount,
}: {
  activePage: PageKey;
  onNavigate: (page: PageKey) => void;
  collapsed?: boolean;
  onCollapse?: () => void;
  userName: string;
  profilePhoto: string;
  pendingCount: number;
}) {
  return (
    <div className="sidebar-inner">
      <div className="sidebar-brand-row">
        <Logo compact={collapsed} />
        {onCollapse && (
          <button
            className="sidebar-collapse"
            onClick={onCollapse}
            aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
          >
            {collapsed ? <ChevronRight /> : <ChevronLeft />}
          </button>
        )}
      </div>

      <nav className="sidebar-nav" aria-label="Navegação principal">
        <p className={collapsed ? "visually-hidden" : "sidebar-label"}>Painel</p>
        {navigation.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={activePage === item.id ? "nav-item active" : "nav-item"}
              onClick={() => onNavigate(item.id)}
              aria-current={activePage === item.id ? "page" : undefined}
              title={collapsed ? item.label : undefined}
            >
              <Icon />
              {!collapsed && <span>{item.label}</span>}
              {!collapsed && item.id === "reminders" && pendingCount > 0 && <em>{pendingCount}</em>}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-profile">
        <UserAvatar name={userName} photo={profilePhoto} />
        {!collapsed && (
          <div>
            <strong>{userName}</strong>
            <span>Conta pessoal</span>
          </div>
        )}
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  detail,
  eyebrow,
}: {
  label: string;
  value: string;
  detail: string;
  eyebrow?: string;
}) {
  return (
    <article className="metric-card reveal">
      <div className="metric-topline">
        <span>{label}</span>
        {eyebrow && <small>{eyebrow}</small>}
      </div>
      <strong>{value}</strong>
      <p>{detail}</p>
    </article>
  );
}

function CustomChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  const { currency } = useContext(CurrencyContext);
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <span>{label}</span>
      <strong>{formatMoney(payload[0].value, currency)}</strong>
    </div>
  );
}

function SpendingChart({ monthlySpend }: { monthlySpend: number }) {
  const { currency } = useContext(CurrencyContext);
  const [period, setPeriod] = useState<6 | 12>(6);
  const data = useMemo(() => {
    const formatter = new Intl.DateTimeFormat("pt-BR", { month: "short" });
    const variations = [0.76, 0.82, 0.79, 0.91, 0.88, 1, 0.93, 0.98, 1.05, 0.96, 1.02, 1];
    return Array.from({ length: period }, (_, index) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (period - 1 - index));
      return {
        month: formatter.format(date).replace(".", ""),
        value: Number((monthlySpend * variations[12 - period + index]).toFixed(2)),
      };
    });
  }, [monthlySpend, period]);

  return (
    <section className="panel chart-panel reveal">
      <div className="panel-heading chart-heading">
        <div>
          <span className="eyebrow">Histórico</span>
          <h2>Gastos com assinaturas</h2>
        </div>
        <div className="segmented-control" aria-label="Período do gráfico">
          <button className={period === 6 ? "active" : ""} onClick={() => setPeriod(6)}>
            6 meses
          </button>
          <button className={period === 12 ? "active" : ""} onClick={() => setPeriod(12)}>
            12 meses
          </button>
        </div>
      </div>
      <div className="chart-value-row">
        <strong>{formatMoney(monthlySpend, currency)}</strong>
        <span>estimativa mensal atual</span>
      </div>
      <div className="chart-wrap" aria-label="Gráfico de evolução dos gastos">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 16, right: 12, left: -24, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 5" />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={72}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              tickFormatter={(value) => `${currencySymbol(currency)} ${Math.round(value)}`}
            />
            <ChartTooltip content={<CustomChartTooltip />} cursor={{ stroke: "var(--border)" }} />
            <Line
              type="monotone"
              dataKey="value"
              stroke="var(--foreground)"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, fill: "var(--background)", stroke: "var(--foreground)", strokeWidth: 2 }}
              animationDuration={900}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function UpcomingCharges({
  subscriptions,
  onViewAll,
}: {
  subscriptions: Subscription[];
  onViewAll: () => void;
}) {
  const { currency, rates } = useContext(CurrencyContext);
  const upcoming = [...subscriptions]
    .filter((item) => item.status !== "do-not-renew")
    .sort((a, b) => parseDate(a.nextCharge).getTime() - parseDate(b.nextCharge).getTime())
    .slice(0, 4);

  return (
    <section className="panel upcoming-panel reveal">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Agenda</span>
          <h2>Próximas cobranças</h2>
        </div>
        <button className="text-button" onClick={onViewAll}>
          Ver todas
          <ChevronRight />
        </button>
      </div>
      <div className="charge-list">
        {upcoming.length ? (
          upcoming.map((subscription) => {
            const days = daysUntil(subscription.nextCharge);
            return (
              <div className="charge-row" key={subscription.id}>
                <ServiceAvatar name={subscription.name} logoDomain={subscription.logoDomain} />
                <div className="charge-name">
                  <strong>{subscription.name}</strong>
                  <span>{days === 0 ? "Hoje" : `em ${days} ${days === 1 ? "dia" : "dias"}`}</span>
                </div>
                <div className="charge-value">
                  <strong>{formatSubscriptionMoney(subscription, currency, rates)}</strong>
                  <span>{shortDate.format(parseDate(subscription.nextCharge))}</span>
                </div>
              </div>
            );
          })
        ) : (
          <p className="compact-empty">Nenhuma cobrança programada.</p>
        )}
      </div>
    </section>
  );
}

function RenewalQueue({
  subscriptions,
  onKeep,
  onReject,
}: {
  subscriptions: Subscription[];
  onKeep: (subscription: Subscription) => void;
  onReject: (subscription: Subscription) => void;
}) {
  const { currency, rates } = useContext(CurrencyContext);
  const pending = subscriptions.filter((item) => item.status === "pending");
  return (
    <section className="decision-section reveal">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Precisa da sua atenção</span>
          <h2>Aguardando sua decisão</h2>
        </div>
        <div className="decision-summary" aria-label={`${pending.length} assinaturas aguardando decisão`}>
          {pending.length > 0 && (
            <div className="decision-logo-stack" aria-hidden="true">
              {pending.slice(0, 4).map((subscription) => (
                <ServiceAvatar
                  key={`pending-logo-${subscription.id}`}
                  name={subscription.name}
                  logoDomain={subscription.logoDomain}
                  variant="stack"
                />
              ))}
            </div>
          )}
          <span className="count-pill" aria-hidden="true">{pending.length}</span>
        </div>
      </div>
      {pending.length ? (
        <div className="decision-grid">
          {pending.map((subscription) => (
            <article className="decision-card" key={subscription.id}>
              <div className="decision-service">
                <ServiceAvatar name={subscription.name} logoDomain={subscription.logoDomain} variant="prominent" />
                <div>
                  <strong>{subscription.name}</strong>
                  <span>{subscription.category}</span>
                </div>
                <div className="decision-price">
                  <strong>{formatSubscriptionMoney(subscription, currency, rates)}</strong>
                  <span>{subscription.frequency === "monthly" ? "/mês" : "/ano"}</span>
                </div>
              </div>
              <div className="decision-question">
                <CalendarDays />
                <p>
                  Renova em <strong>{daysUntil(subscription.nextCharge)} dias</strong>. Deseja manter esta
                  assinatura no próximo ciclo?
                </p>
              </div>
              <div className="decision-actions">
                <Button variant="outline" onClick={() => onReject(subscription)}>
                  Não renovar
                </Button>
                <Button onClick={() => onKeep(subscription)}>
                  <Check />
                  Manter assinatura
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state inline-empty">
          <span className="empty-icon"><Check /></span>
          <div>
            <h3>Tudo decidido</h3>
            <p>Nenhuma renovação precisa da sua atenção agora.</p>
          </div>
        </div>
      )}
    </section>
  );
}

function BudgetIntelligence({
  subscriptions,
  budgetAmount,
  budgetCurrency,
  onConfigure,
}: {
  subscriptions: Subscription[];
  budgetAmount: number;
  budgetCurrency: CurrencyCode;
  onConfigure: () => void;
}) {
  const { currency, rates } = useContext(CurrencyContext);
  const active = subscriptions.filter((item) => item.status !== "do-not-renew");
  const monthlySpend = active.reduce(
    (sum, item) => sum + monthlyValue(item, currency, rates),
    0,
  );
  const convertedBudget = convertCurrency(budgetAmount, budgetCurrency, currency, rates);
  const budget = convertedBudget ?? (budgetCurrency === currency ? budgetAmount : 0);
  const largest = [...active].sort(
    (a, b) => monthlyValue(b, currency, rates) - monthlyValue(a, currency, rates),
  )[0];
  const annualSavings = subscriptions
    .filter((item) => item.status === "do-not-renew")
    .reduce((sum, item) => sum + monthlyValue(item, currency, rates) * 12, 0);

  if (!budgetAmount) {
    return (
      <section className="budget-panel budget-empty reveal">
        <span className="budget-icon"><Target /></span>
        <div>
          <span className="eyebrow">Planejamento inteligente</span>
          <h2>Defina um limite mensal</h2>
          <p>O Assenso acompanha seu consumo e avisa quando as assinaturas se aproximarem do orçamento.</p>
        </div>
        <Button variant="outline" onClick={onConfigure}>Definir orçamento</Button>
      </section>
    );
  }

  const percentage = budget ? (monthlySpend / budget) * 100 : 0;
  const remaining = budget - monthlySpend;

  return (
    <section className="budget-panel reveal" aria-label="Inteligência de orçamento">
      <div className="budget-main">
        <div className="budget-heading">
          <div>
            <span className="eyebrow">Orçamento mensal</span>
            <h2>{percentage <= 100 ? "Seus gastos estão sob controle" : "Seu limite foi ultrapassado"}</h2>
          </div>
          <strong>{Math.round(percentage)}%</strong>
        </div>
        <div className="budget-progress" aria-label={`${Math.round(percentage)}% do orçamento utilizado`}>
          <span style={{ width: `${Math.min(Math.max(percentage, 0), 100)}%` }} />
        </div>
        <div className="budget-values">
          <span>{formatMoney(monthlySpend, currency)} utilizados</span>
          <span>Limite de {formatMoney(budget, currency)}</span>
        </div>
        <p className={remaining < 0 ? "budget-alert" : ""}>
          {remaining >= 0
            ? `${formatMoney(remaining, currency)} disponíveis neste mês.`
            : `${formatMoney(Math.abs(remaining), currency)} acima do limite definido.`}
        </p>
      </div>
      <div className="insight-list">
        <div>
          <span>Projeção anual</span>
          <strong>{formatMoney(monthlySpend * 12, currency)}</strong>
        </div>
        <div>
          <span>Maior custo mensal</span>
          <strong>{largest ? largest.name : "—"}</strong>
          <small>{largest ? formatMoney(monthlyValue(largest, currency, rates), currency) : "Sem dados"}</small>
        </div>
        <div>
          <span>Economia marcada</span>
          <strong>{formatMoney(annualSavings, currency)}</strong>
          <small>estimativa anual</small>
        </div>
      </div>
    </section>
  );
}

function Overview({
  subscriptions,
  budgetAmount,
  budgetCurrency,
  onNavigate,
  onKeep,
  onReject,
}: {
  subscriptions: Subscription[];
  budgetAmount: number;
  budgetCurrency: CurrencyCode;
  onNavigate: (page: PageKey) => void;
  onKeep: (subscription: Subscription) => void;
  onReject: (subscription: Subscription) => void;
}) {
  const { currency, rates } = useContext(CurrencyContext);
  const active = subscriptions.filter((item) => item.status !== "do-not-renew");
  const monthlySpend = active.reduce((sum, item) => sum + monthlyValue(item, currency, rates), 0);
  const pending = subscriptions.filter((item) => item.status === "pending");
  const next = [...active].sort(
    (a, b) => parseDate(a.nextCharge).getTime() - parseDate(b.nextCharge).getTime(),
  )[0];

  return (
    <>
      <section className="metrics-grid" aria-label="Resumo das assinaturas">
        <MetricCard
          label="Gasto mensal"
          value={formatMoney(monthlySpend, currency)}
          detail="Equivalente mensal das assinaturas"
          eyebrow="Atual"
        />
        <MetricCard
          label="Assinaturas ativas"
          value={String(active.length)}
          detail={`${subscriptions.filter((item) => item.frequency === "yearly").length} com cobrança anual`}
        />
        <MetricCard
          label="Próxima cobrança"
          value={next ? `Em ${daysUntil(next.nextCharge)} dias` : "—"}
          detail={next ? `${next.name} · ${formatSubscriptionMoney(next, currency, rates)}` : "Nenhuma cobrança próxima"}
        />
        <MetricCard
          label="Renovações pendentes"
          value={String(pending.length)}
          detail={pending.length ? "Revise antes da cobrança" : "Tudo em dia"}
          eyebrow={pending.length ? "Ação necessária" : undefined}
        />
      </section>

      <div className="dashboard-grid">
        <SpendingChart monthlySpend={monthlySpend} />
        <UpcomingCharges subscriptions={subscriptions} onViewAll={() => onNavigate("reminders")} />
      </div>

      <BudgetIntelligence
        subscriptions={subscriptions}
        budgetAmount={budgetAmount}
        budgetCurrency={budgetCurrency}
        onConfigure={() => onNavigate("settings")}
      />

      <RenewalQueue subscriptions={subscriptions} onKeep={onKeep} onReject={onReject} />
    </>
  );
}

function SubscriptionForm({
  initial,
  subscriptions,
  defaultReminder,
  onSave,
  open,
  onOpenChange,
}: {
  initial: Subscription | null;
  subscriptions: Subscription[];
  defaultReminder: number;
  onSave: (data: FormState) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { currency: displayCurrency } = useContext(CurrencyContext);
  const [form, setForm] = useState<FormState>(() =>
    initial
      ? {
          name: initial.name,
          category: initial.category,
          amount: initial.amount,
          currency: subscriptionCurrency(initial),
          frequency: initial.frequency,
          nextCharge: initial.nextCharge,
          paymentMethod: initial.paymentMethod,
          reminderDays: initial.reminderDays,
          logoDomain: initial.logoDomain || findCatalogService(initial.name)?.domain || "",
        }
      : {
          ...emptyForm,
          currency: displayCurrency,
          nextCharge: dateAfter(7),
          reminderDays: defaultReminder,
        },
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const duplicate = subscriptions.find(
    (subscription) =>
      subscription.id !== initial?.id &&
      normalizeServiceName(subscription.name) === normalizeServiceName(form.name),
  );

  function validate() {
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = "Informe o nome do serviço.";
    if (!form.amount || form.amount <= 0) nextErrors.amount = "Informe um valor maior que zero.";
    if (!form.nextCharge || Number.isNaN(parseDate(form.nextCharge).getTime())) {
      nextErrors.nextCharge = "Informe uma data válida.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    window.setTimeout(() => {
      onSave({ ...form, name: form.name.trim(), logoDomain: normalizeDomain(form.logoDomain) });
      setSaving(false);
      onOpenChange(false);
    }, 280);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="subscription-dialog sm:max-w-[680px]">
        <DialogHeader>
          <span className="dialog-kicker">{initial ? "Editar cadastro" : "Novo cadastro"}</span>
          <DialogTitle>{initial ? "Editar assinatura" : "Nova assinatura"}</DialogTitle>
          <DialogDescription>
            Adicione somente as informações necessárias para acompanhar a próxima cobrança.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate>
          <div className="form-grid">
            <div className="form-field full-field">
              <Label htmlFor="subscription-name">Nome do serviço</Label>
              <div className="service-name-field">
                <ServiceAvatar name={form.name || "Assinatura"} logoDomain={form.logoDomain} />
                <Input
                  id="subscription-name"
                  list="assenso-service-catalog"
                  placeholder="Ex.: Netflix"
                  value={form.name}
                  onChange={(event) => {
                    const name = event.target.value;
                    const match = findCatalogService(name);
                    setForm({
                      ...form,
                      name,
                      category: match?.category || form.category,
                      logoDomain: match?.domain || "",
                    });
                  }}
                  aria-invalid={Boolean(errors.name)}
                  autoComplete="off"
                />
                <datalist id="assenso-service-catalog">
                  {serviceCatalog.map((service) => <option value={service.name} key={service.name} />)}
                </datalist>
              </div>
              {form.name && (
                <span className="logo-detection-note">
                  {findCatalogService(form.name)
                    ? "Logo, site e categoria identificados automaticamente."
                    : "Informe o site abaixo para localizarmos a logo correta."}
                </span>
              )}
              {duplicate && (
                <span className="duplicate-note">Você já possui {duplicate.name} cadastrada. Confirme se é outro plano ou conta.</span>
              )}
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="form-field full-field">
              <Label htmlFor="subscription-domain">Site do serviço <span className="label-optional">opcional</span></Label>
              <Input
                id="subscription-domain"
                type="text"
                inputMode="url"
                placeholder="Ex.: alura.com.br"
                value={form.logoDomain}
                onChange={(event) => setForm({ ...form, logoDomain: event.target.value })}
                onBlur={() => setForm((current) => ({ ...current, logoDomain: normalizeDomain(current.logoDomain) }))}
                autoComplete="url"
              />
              <span className="logo-detection-note">Usado somente para buscar a identidade visual do serviço.</span>
            </div>

            <div className="form-field">
              <Label htmlFor="subscription-category">Categoria</Label>
              <Select
                value={form.category}
                onValueChange={(value) => setForm({ ...form, category: value as Category })}
              >
                <SelectTrigger id="subscription-category" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem value={category} key={category}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="form-field">
              <Label htmlFor="subscription-value">Valor</Label>
              <div className="money-input">
                <span>{currencySymbol(form.currency)}</span>
                <Input
                  id="subscription-value"
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  value={form.amount || ""}
                  onChange={(event) => setForm({ ...form, amount: Number(event.target.value) })}
                  aria-invalid={Boolean(errors.amount)}
                />
              </div>
              {errors.amount && <span className="field-error">{errors.amount}</span>}
            </div>

            <div className="form-field">
              <Label htmlFor="subscription-currency">Moeda da cobrança</Label>
              <Select
                value={form.currency}
                onValueChange={(value) => setForm({ ...form, currency: value as CurrencyCode })}
              >
                <SelectTrigger id="subscription-currency" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {currencyOptions.map((option) => (
                    <SelectItem value={option.code} key={option.code}>
                      {option.label} ({option.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="form-field">
              <Label htmlFor="subscription-frequency">Frequência</Label>
              <Select
                value={form.frequency}
                onValueChange={(value) => setForm({ ...form, frequency: value as Frequency })}
              >
                <SelectTrigger id="subscription-frequency" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Mensal</SelectItem>
                  <SelectItem value="yearly">Anual</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="form-field">
              <Label htmlFor="subscription-date">Próxima cobrança</Label>
              <Input
                id="subscription-date"
                type="date"
                value={form.nextCharge}
                onChange={(event) => setForm({ ...form, nextCharge: event.target.value })}
                aria-invalid={Boolean(errors.nextCharge)}
              />
              {errors.nextCharge && <span className="field-error">{errors.nextCharge}</span>}
            </div>

            <div className="form-field">
              <Label htmlFor="subscription-payment">Método de pagamento</Label>
              <Select
                value={form.paymentMethod}
                onValueChange={(value) => setForm({ ...form, paymentMethod: value })}
              >
                <SelectTrigger id="subscription-payment" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {paymentMethods.map((method) => (
                    <SelectItem value={method} key={method}>{method}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="form-field">
              <Label htmlFor="subscription-reminder">Lembrar com antecedência</Label>
              <Select
                value={String(form.reminderDays)}
                onValueChange={(value) => setForm({ ...form, reminderDays: Number(value) })}
              >
                <SelectTrigger id="subscription-reminder" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 3, 5, 7, 15, 30].map((days) => (
                    <SelectItem value={String(days)} key={days}>
                      {days} {days === 1 ? "dia antes" : "dias antes"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="dialog-footer">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Salvando..." : initial ? "Salvar alterações" : "Adicionar assinatura"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function SubscriptionsPage({
  subscriptions,
  onEdit,
  onDelete,
  onView,
}: {
  subscriptions: Subscription[];
  onEdit: (subscription: Subscription) => void;
  onDelete: (subscription: Subscription) => void;
  onView: (subscription: Subscription) => void;
}) {
  const { currency, rates } = useContext(CurrencyContext);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | SubscriptionStatus>("all");
  const [sort, setSort] = useState<"date" | "highest" | "lowest">("date");

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return subscriptions
      .filter((item) => filter === "all" || item.status === filter)
      .filter((item) => item.name.toLocaleLowerCase("pt-BR").includes(normalizedQuery))
      .sort((a, b) => {
        const aValue = subscriptionAmountIn(a, currency, rates) ?? 0;
        const bValue = subscriptionAmountIn(b, currency, rates) ?? 0;
        if (sort === "highest") return bValue - aValue;
        if (sort === "lowest") return aValue - bValue;
        return parseDate(a.nextCharge).getTime() - parseDate(b.nextCharge).getTime();
      });
  }, [subscriptions, filter, query, sort, currency, rates]);

  const hasFilters = query || filter !== "all" || sort !== "date";

  return (
    <section className="page-section reveal">
      <div className="subscription-toolbar">
        <div className="search-box">
          <Search />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar assinatura"
            aria-label="Buscar assinatura"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Limpar busca"><X /></button>
          )}
        </div>
        <Select value={filter} onValueChange={(value) => setFilter(value as typeof filter)}>
          <SelectTrigger className="toolbar-select" aria-label="Filtrar por status">
            <SlidersHorizontal />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="active">Ativas</SelectItem>
            <SelectItem value="pending">Pendentes</SelectItem>
            <SelectItem value="do-not-renew">Não renovar</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={(value) => setSort(value as typeof sort)}>
          <SelectTrigger className="toolbar-select" aria-label="Ordenar assinaturas">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date">Próxima cobrança</SelectItem>
            <SelectItem value="highest">Maior valor</SelectItem>
            <SelectItem value="lowest">Menor valor</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length ? (
        <div className="subscriptions-panel">
          <div className="table-scroll">
            <table className="subscription-table">
              <thead>
                <tr>
                  <th>Serviço</th>
                  <th>Valor</th>
                  <th>Próxima cobrança</th>
                  <th>Pagamento</th>
                  <th>Status</th>
                  <th><span className="visually-hidden">Ações</span></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((subscription) => (
                  <tr key={subscription.id}>
                    <td>
                      <button className="service-cell" onClick={() => onView(subscription)}>
                        <ServiceAvatar name={subscription.name} logoDomain={subscription.logoDomain} />
                        <span>
                          <strong>{subscription.name}</strong>
                          <small>{subscription.category}</small>
                        </span>
                      </button>
                    </td>
                    <td>
                      <strong>{formatSubscriptionMoney(subscription, currency, rates)}</strong>
                      <small>
                        {subscription.frequency === "monthly" ? "mensal" : "anual"}
                        {subscriptionCurrency(subscription) !== currency ? ` · cobrado em ${subscriptionCurrency(subscription)}` : ""}
                      </small>
                    </td>
                    <td>
                      <strong>{fullDate.format(parseDate(subscription.nextCharge))}</strong>
                      <small>em {daysUntil(subscription.nextCharge)} dias</small>
                    </td>
                    <td>{subscription.paymentMethod}</td>
                    <td><StatusBadge status={subscription.status} /></td>
                    <td>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label={`Ações de ${subscription.name}`}>
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onView(subscription)}>
                            <ReceiptText /> Ver detalhes
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onEdit(subscription)}>
                            <Pencil /> Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem variant="destructive" onClick={() => onDelete(subscription)}>
                            <Trash2 /> Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mobile-subscription-list">
            {filtered.map((subscription) => (
              <article className="mobile-subscription-card" key={subscription.id}>
                <div className="mobile-card-top">
                  <ServiceAvatar name={subscription.name} logoDomain={subscription.logoDomain} />
                  <div>
                    <strong>{subscription.name}</strong>
                    <span>{subscription.category}</span>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" aria-label={`Ações de ${subscription.name}`}>
                        <MoreHorizontal />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onView(subscription)}>Ver detalhes</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onEdit(subscription)}>Editar</DropdownMenuItem>
                      <DropdownMenuItem variant="destructive" onClick={() => onDelete(subscription)}>Excluir</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="mobile-card-details">
                  <span><small>Valor convertido</small><strong>{formatSubscriptionMoney(subscription, currency, rates)}</strong></span>
                  <span><small>Próxima cobrança</small><strong>{shortDate.format(parseDate(subscription.nextCharge))}</strong></span>
                </div>
                <StatusBadge status={subscription.status} />
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="empty-state page-empty">
          <span className="empty-icon"><Search /></span>
          <h3>{hasFilters ? "Nenhuma assinatura encontrada" : "Nenhuma assinatura cadastrada"}</h3>
          <p>{hasFilters ? "Ajuste os filtros ou tente outro nome." : "Adicione sua primeira assinatura para começar."}</p>
          {hasFilters && (
            <Button
              variant="outline"
              onClick={() => { setQuery(""); setFilter("all"); setSort("date"); }}
            >
              Limpar filtros
            </Button>
          )}
        </div>
      )}
    </section>
  );
}

function RemindersPage({
  subscriptions,
  onReview,
}: {
  subscriptions: Subscription[];
  onReview: (subscription: Subscription) => void;
}) {
  const { currency, rates } = useContext(CurrencyContext);
  const relevant = [...subscriptions]
    .filter((item) => item.status !== "do-not-renew" && daysUntil(item.nextCharge) >= 0 && daysUntil(item.nextCharge) <= 30)
    .sort((a, b) => daysUntil(a.nextCharge) - daysUntil(b.nextCharge));

  const groups = [
    { label: "Hoje", items: relevant.filter((item) => daysUntil(item.nextCharge) === 0) },
    { label: "Próximos 7 dias", items: relevant.filter((item) => daysUntil(item.nextCharge) > 0 && daysUntil(item.nextCharge) <= 7) },
    { label: "Próximos 30 dias", items: relevant.filter((item) => daysUntil(item.nextCharge) > 7 && daysUntil(item.nextCharge) <= 30) },
  ];

  if (!relevant.length) {
    return (
      <div className="empty-state page-empty reveal">
        <span className="empty-icon"><Check /></span>
        <h3>Tudo em dia</h3>
        <p>Nenhuma cobrança próxima precisa da sua atenção.</p>
      </div>
    );
  }

  return (
    <section className="reminder-groups reveal">
      {groups.map((group) =>
        group.items.length ? (
          <div className="reminder-group" key={group.label}>
            <div className="reminder-group-title">
              <h2>{group.label}</h2>
              <span>{group.items.length}</span>
            </div>
            <div className="reminder-list">
              {group.items.map((subscription) => {
                const days = daysUntil(subscription.nextCharge);
                return (
                  <article className="reminder-row" key={subscription.id}>
                    <div className="reminder-date">
                      <strong>{parseDate(subscription.nextCharge).getDate()}</strong>
                      <span>{new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(parseDate(subscription.nextCharge)).replace(".", "")}</span>
                    </div>
                    <ServiceAvatar name={subscription.name} logoDomain={subscription.logoDomain} />
                    <div className="reminder-main">
                      <strong>{subscription.name}</strong>
                      <span>{days === 0 ? "Cobrança prevista para hoje" : `Cobrança em ${days} ${days === 1 ? "dia" : "dias"}`}</span>
                    </div>
                    <div className="reminder-price">
                      <strong>{formatSubscriptionMoney(subscription, currency, rates)}</strong>
                      <span>{subscription.frequency === "monthly" ? "mensal" : "anual"}</span>
                    </div>
                    <StatusBadge status={subscription.status} />
                    <Button variant="outline" onClick={() => onReview(subscription)}>Revisar assinatura</Button>
                  </article>
                );
              })}
            </div>
          </div>
        ) : null,
      )}
    </section>
  );
}

function PriceChangeInsight({ subscription }: { subscription: Subscription }) {
  const { currency, rates } = useContext(CurrencyContext);
  const previous = subscription.priceHistory?.at(-1);
  if (!previous) return null;
  const previousValue = convertCurrency(previous.amount, previous.currency, currency, rates);
  const currentValue = subscriptionAmountIn(subscription, currency, rates);
  if (previousValue === null || currentValue === null || previousValue === 0) return null;
  const difference = currentValue - previousValue;
  const percentage = (difference / previousValue) * 100;
  const increased = difference >= 0;
  const Icon = increased ? TrendingUp : TrendingDown;

  return (
    <div className={increased ? "price-change price-up" : "price-change price-down"}>
      <span><Icon /></span>
      <div>
        <strong>{increased ? "Preço aumentou" : "Preço diminuiu"} {Math.abs(percentage).toFixed(1)}%</strong>
        <small>
          Antes {formatMoney(previousValue, currency)} · alteração registrada em {formatRateDate(previous.changedAt.slice(0, 10))}
        </small>
      </div>
    </div>
  );
}

function SettingsPage({
  userName,
  onUserName,
  profilePhoto,
  onProfilePhoto,
  currency,
  onCurrency,
  rateStatus,
  rateDate,
  onRefreshRates,
  monthlyBudget,
  budgetCurrency,
  onMonthlyBudget,
  defaultReminder,
  onDefaultReminder,
  onExportData,
  onImportData,
  onExportCalendar,
  onClear,
}: {
  userName: string;
  onUserName: (name: string) => void;
  profilePhoto: string;
  onProfilePhoto: (photo: string) => void;
  currency: CurrencyCode;
  onCurrency: (currency: CurrencyCode) => void;
  rateStatus: RateStatus;
  rateDate: string;
  onRefreshRates: () => void;
  monthlyBudget: number;
  budgetCurrency: CurrencyCode;
  onMonthlyBudget: (amount: number, currency: CurrencyCode) => void;
  defaultReminder: number;
  onDefaultReminder: (days: number) => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
  onExportCalendar: () => void;
  onClear: () => void;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const { rates } = useContext(CurrencyContext);
  const isDark = resolvedTheme === "dark";
  const convertedBudget = convertCurrency(monthlyBudget, budgetCurrency, currency, rates);
  const displayedBudget = convertedBudget ?? (budgetCurrency === currency ? monthlyBudget : 0);

  const rateMessage = rateStatus === "loading"
    ? "Atualizando as cotações agora..."
    : rateStatus === "error"
      ? "Não foi possível atualizar. Mantendo a última referência disponível."
      : `${rateStatus === "cached" ? "Última referência salva" : "Cotação atualizada"} em ${formatRateDate(rateDate)}.`;

  async function handlePhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const photo = await resizeProfilePhoto(file);
      onProfilePhoto(photo);
      toast.success("Foto de perfil atualizada.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível usar esta imagem.");
    } finally {
      event.target.value = "";
    }
  }

  function handleImport(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onImportData(file);
    event.target.value = "";
  }

  return (
    <section className="settings-layout reveal">
      <div className="settings-main">
        <div className="settings-section-heading">
          <h2>Perfil</h2>
          <p>Informações usadas somente neste dispositivo.</p>
        </div>
        <div className="settings-card">
          <div className="setting-row profile-photo-setting">
            <UserAvatar name={userName} photo={profilePhoto} large />
            <div className="setting-copy">
              <strong>Foto de perfil</strong>
              <span>PNG, JPG ou WebP de até 10 MB.</span>
            </div>
            <div className="photo-actions">
              <label className="photo-upload" htmlFor="profile-photo-input">
                <Upload />
                {profilePhoto ? "Trocar foto" : "Adicionar foto"}
              </label>
              <input
                id="profile-photo-input"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhoto}
                className="visually-hidden"
              />
              {profilePhoto && (
                <Button variant="ghost" size="sm" onClick={() => { onProfilePhoto(""); toast.success("Foto removida."); }}>
                  Remover
                </Button>
              )}
            </div>
          </div>
          <div className="setting-row profile-setting">
            <span className="setting-icon"><Pencil /></span>
            <div className="setting-copy">
              <strong>Nome do usuário</strong>
              <span>Exibido na saudação e no menu.</span>
            </div>
            <Input
              value={userName}
              onChange={(event) => onUserName(event.target.value)}
              aria-label="Nome do usuário"
              className="setting-control"
            />
          </div>
        </div>

        <div className="settings-section-heading second-heading">
          <h2>Preferências</h2>
          <p>Ajuste a experiência do painel.</p>
        </div>
        <div className="settings-card">
          <div className="setting-row">
            <span className="setting-icon"><Bell /></span>
            <div className="setting-copy">
              <strong>Antecedência padrão</strong>
              <span>Aplicada ao cadastrar novas assinaturas.</span>
            </div>
            <Select value={String(defaultReminder)} onValueChange={(value) => onDefaultReminder(Number(value))}>
              <SelectTrigger className="setting-control" aria-label="Antecedência padrão">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[1, 3, 5, 7, 15, 30].map((days) => (
                  <SelectItem value={String(days)} key={days}>{days} {days === 1 ? "dia" : "dias"}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="setting-row">
            <span className="setting-icon"><CircleDollarSign /></span>
            <div className="setting-copy">
              <strong>Moeda de exibição</strong>
              <span>Converte automaticamente todos os valores. {rateMessage}</span>
            </div>
            <div className="currency-setting-control">
              <Select value={currency} onValueChange={(value) => onCurrency(value as CurrencyCode)}>
                <SelectTrigger className="setting-control" aria-label="Moeda de exibição">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {currencyOptions.map((option) => (
                    <SelectItem value={option.code} key={option.code}>
                      {option.label} ({option.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="icon"
                onClick={onRefreshRates}
                disabled={rateStatus === "loading"}
                aria-label="Atualizar cotações"
                title="Atualizar cotações"
              >
                <RefreshCw className={rateStatus === "loading" ? "spin" : ""} />
              </Button>
            </div>
          </div>
          <div className="setting-row">
            <span className="setting-icon"><Target /></span>
            <div className="setting-copy">
              <strong>Limite mensal</strong>
              <span>Ativa o acompanhamento inteligente do orçamento na visão geral.</span>
            </div>
            <div className="money-input setting-money-input">
              <span>{currencySymbol(currency)}</span>
              <Input
                type="number"
                min="0"
                step="1"
                inputMode="decimal"
                value={displayedBudget || ""}
                placeholder="Sem limite"
                onChange={(event) => onMonthlyBudget(Math.max(0, Number(event.target.value)), currency)}
                aria-label="Limite mensal de assinaturas"
              />
            </div>
          </div>
          <div className="setting-row">
            <span className="setting-icon">{isDark ? <Moon /> : <Sun />}</span>
            <div className="setting-copy">
              <strong>Tema escuro</strong>
              <span>Alterne entre a aparência clara e escura.</span>
            </div>
            <Switch checked={isDark} onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")} aria-label="Ativar tema escuro" />
          </div>
        </div>

        <div className="settings-section-heading second-heading">
          <h2>Portabilidade e dados</h2>
          <p>Leve suas informações com você ou conecte as cobranças ao calendário.</p>
        </div>
        <div className="settings-card">
          <div className="setting-row">
            <span className="setting-icon"><Download /></span>
            <div className="setting-copy">
              <strong>Backup completo</strong>
              <span>Exporte ou restaure assinaturas, preferências e histórico de preços.</span>
            </div>
            <div className="data-actions">
              <Button variant="outline" onClick={onExportData}><Download /> Exportar</Button>
              <label className="photo-upload" htmlFor="backup-import-input"><FileUp /> Importar</label>
              <input
                id="backup-import-input"
                type="file"
                accept="application/json,.json"
                onChange={handleImport}
                className="visually-hidden"
              />
            </div>
          </div>
          <div className="setting-row">
            <span className="setting-icon"><CalendarPlus /></span>
            <div className="setting-copy">
              <strong>Calendário de cobranças</strong>
              <span>Baixe todas as renovações ativas em um arquivo compatível com calendários.</span>
            </div>
            <Button variant="outline" onClick={onExportCalendar}><CalendarPlus /> Baixar calendário</Button>
          </div>
        </div>

        <div className="settings-card danger-card separated-danger-card">
          <div className="setting-row">
            <span className="setting-icon"><Trash2 /></span>
            <div className="setting-copy">
              <strong>Limpar dados de demonstração</strong>
              <span>Remove todas as assinaturas e preferências salvas localmente.</span>
            </div>
            <Button variant="outline" onClick={onClear}>Limpar dados</Button>
          </div>
        </div>
      </div>
      <aside className="privacy-note">
        <span><CreditCard /></span>
        <h3>Privacidade por padrão</h3>
        <p>O Assenso não solicita número de cartão, CPF ou senha. Assinaturas, foto e preferências ficam neste dispositivo; somente cotações públicas são consultadas sem enviar seus dados.</p>
      </aside>
    </section>
  );
}

function normalizeSubscription(input: unknown): Subscription | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Partial<Subscription>;
  if (
    typeof value.name !== "string" || !value.name.trim() ||
    typeof value.amount !== "number" || !Number.isFinite(value.amount) || value.amount <= 0 ||
    typeof value.nextCharge !== "string" || Number.isNaN(parseDate(value.nextCharge).getTime())
  ) return null;

  const history = Array.isArray(value.priceHistory)
    ? value.priceHistory
        .filter((item): item is PriceSnapshot => Boolean(
          item &&
          typeof item.amount === "number" &&
          item.amount > 0 &&
          isCurrencyCode(item.currency) &&
          typeof item.changedAt === "string",
        ))
        .slice(-24)
    : [];

  return {
    id: typeof value.id === "string" && value.id ? value.id : `subscription-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: value.name.trim(),
    category: categories.includes(value.category as Category) ? value.category as Category : "Outros",
    amount: value.amount,
    currency: isCurrencyCode(value.currency) ? value.currency : "BRL",
    frequency: value.frequency === "yearly" ? "yearly" : "monthly",
    nextCharge: value.nextCharge,
    paymentMethod: paymentMethods.includes(value.paymentMethod || "") ? value.paymentMethod as string : "Outro",
    reminderDays: typeof value.reminderDays === "number" && value.reminderDays > 0 ? value.reminderDays : 3,
    status: ["active", "pending", "do-not-renew"].includes(value.status || "")
      ? value.status as SubscriptionStatus
      : "active",
    logoDomain: normalizeDomain(value.logoDomain || findCatalogService(value.name)?.domain || ""),
    priceHistory: history,
  };
}

function downloadTextFile(contents: string, filename: string, type: string) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeCalendarText(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

function calendarDate(value: string) {
  return value.replace(/-/g, "");
}

export default function Home() {
  const [page, setPage] = useState<PageKey>("overview");
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(createDemoSubscriptions);
  const [hydrated, setHydrated] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Subscription | null>(null);
  const [viewing, setViewing] = useState<Subscription | null>(null);
  const [deleting, setDeleting] = useState<Subscription | null>(null);
  const [rejecting, setRejecting] = useState<Subscription | null>(null);
  const [clearOpen, setClearOpen] = useState(false);
  const [userName, setUserName] = useState("Iago Freitas");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>("BRL");
  const [defaultReminder, setDefaultReminder] = useState(3);
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [budgetCurrency, setBudgetCurrency] = useState<CurrencyCode>("BRL");
  const [rates, setRates] = useState<RateTable>(INITIAL_RATES);
  const [rateStatus, setRateStatus] = useState<RateStatus>("cached");
  const [rateDate, setRateDate] = useState(INITIAL_RATE_DATE);

  async function refreshExchangeRates(showFeedback = true) {
    setRateStatus("loading");
    try {
      const response = await fetch("https://api.frankfurter.dev/v2/rates", {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Não foi possível consultar o câmbio.");
      const payload: unknown = await response.json();
      if (!Array.isArray(payload)) throw new Error("Resposta cambial inválida.");

      const nextRates: RateTable = { EUR: 1 };
      const dates: string[] = [];
      payload.forEach((row) => {
        if (!row || typeof row !== "object") return;
        const item = row as { quote?: unknown; rate?: unknown; date?: unknown };
        if (isCurrencyCode(item.quote) && typeof item.rate === "number" && item.rate > 0) {
          nextRates[item.quote] = item.rate;
        }
        if (typeof item.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.date)) dates.push(item.date);
      });

      if (currencyOptions.some((option) => !nextRates[option.code])) {
        throw new Error("Algumas moedas não foram retornadas.");
      }

      const nextDate = dates.sort().at(-1) || toISODate(new Date());
      setRates(nextRates);
      setRateDate(nextDate);
      setRateStatus("ready");
      window.localStorage.setItem(
        EXCHANGE_RATES_KEY,
        JSON.stringify({ rates: nextRates, date: nextDate, savedAt: new Date().toISOString() }),
      );
      if (showFeedback) toast.success("Cotações atualizadas.");
    } catch {
      setRateStatus("cached");
      if (showFeedback) {
        toast.info("Não foi possível atualizar agora.", {
          description: "O Assenso manteve a última cotação salva.",
        });
      }
    }
  }

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- Browser-owned state is intentionally hydrated after mount to keep SSR deterministic. */
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      const profile = window.localStorage.getItem(PROFILE_KEY);
      const cachedRates = window.localStorage.getItem(EXCHANGE_RATES_KEY);
      if (stored) {
        const parsedSubscriptions: unknown = JSON.parse(stored);
        if (Array.isArray(parsedSubscriptions)) {
          setSubscriptions(
            parsedSubscriptions
              .map(normalizeSubscription)
              .filter((item): item is Subscription => Boolean(item)),
          );
        }
      }
      if (profile) {
        const parsed = JSON.parse(profile);
        setUserName(parsed.userName || "Iago Freitas");
        setProfilePhoto(
          typeof parsed.profilePhoto === "string" && parsed.profilePhoto.startsWith("data:image/")
            ? parsed.profilePhoto
            : "",
        );
        setCurrency(isCurrencyCode(parsed.currency) ? parsed.currency : "BRL");
        setDefaultReminder(parsed.defaultReminder || 3);
        setMonthlyBudget(typeof parsed.monthlyBudget === "number" && parsed.monthlyBudget > 0 ? parsed.monthlyBudget : 0);
        setBudgetCurrency(isCurrencyCode(parsed.budgetCurrency) ? parsed.budgetCurrency : "BRL");
      }
      if (cachedRates) {
        const parsed = JSON.parse(cachedRates) as { rates?: RateTable; date?: string };
        if (
          parsed.rates &&
          currencyOptions.every((option) => typeof parsed.rates?.[option.code] === "number") &&
          typeof parsed.date === "string"
        ) {
          setRates(parsed.rates);
          setRateDate(parsed.date);
          setRateStatus("cached");
        }
      }
    } catch {
      toast.error("Não foi possível carregar os dados locais.");
    } finally {
      setHydrated(true);
      void refreshExchangeRates(false);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => void refreshExchangeRates(false), 6 * 60 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(subscriptions));
  }, [subscriptions, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(
      PROFILE_KEY,
      JSON.stringify({
        userName,
        profilePhoto,
        currency,
        defaultReminder,
        monthlyBudget,
        budgetCurrency,
      }),
    );
  }, [userName, profilePhoto, currency, defaultReminder, monthlyBudget, budgetCurrency, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const context = (document as Document & { modelContext?: WebModelContext }).modelContext;
    if (!context?.registerTool) return;

    const lifecycle = new AbortController();
    const finishRender = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    const register = (tool: WebTool) => {
      try {
        void Promise.resolve(context.registerTool(tool, { signal: lifecycle.signal })).catch(() => undefined);
      } catch {
        // WebMCP is optional and unsupported browsers keep the visible interface unchanged.
      }
    };

    register({
      name: "list_subscriptions",
      title: "Listar assinaturas",
      description: "Lista as assinaturas salvas localmente e o gasto mensal equivalente.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      annotations: { readOnlyHint: true, untrustedContentHint: false },
      execute: () => ({
        subscriptions,
        currency,
        exchangeRateDate: rateDate,
        monthlySpend: subscriptions
          .filter((item) => item.status !== "do-not-renew")
          .reduce((sum, item) => sum + monthlyValue(item, currency, rates), 0),
      }),
    });

    register({
      name: "create_subscription",
      title: "Cadastrar assinatura",
      description: "Cadastra uma nova assinatura no armazenamento local do painel.",
      inputSchema: {
        type: "object",
        properties: {
          name: { type: "string", minLength: 1 },
          category: { type: "string", enum: categories },
          amount: { type: "number", exclusiveMinimum: 0 },
          currency: { type: "string", enum: currencyOptions.map((option) => option.code) },
          frequency: { type: "string", enum: ["monthly", "yearly"] },
          nextCharge: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
          paymentMethod: { type: "string", enum: paymentMethods },
          reminderDays: { type: "number", minimum: 1 },
          logoDomain: { type: "string" },
        },
        required: ["name", "category", "amount", "frequency", "nextCharge", "paymentMethod", "reminderDays"],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: false, untrustedContentHint: false },
      async execute(input) {
        const value = input as Partial<FormState>;
        if (
          !value || typeof value.name !== "string" || !value.name.trim() ||
          typeof value.amount !== "number" || value.amount <= 0 ||
          (value.currency !== undefined && !isCurrencyCode(value.currency)) ||
          !categories.includes(value.category as Category) ||
          !["monthly", "yearly"].includes(value.frequency || "") ||
          typeof value.nextCharge !== "string" || Number.isNaN(parseDate(value.nextCharge).getTime()) ||
          !paymentMethods.includes(value.paymentMethod || "") ||
          typeof value.reminderDays !== "number" || value.reminderDays < 1
        ) throw new Error("Dados de assinatura inválidos.");

        const created: Subscription = {
          id: `${value.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
          name: value.name.trim(),
          category: value.category as Category,
          amount: value.amount,
          currency: isCurrencyCode(value.currency) ? value.currency : currency,
          frequency: value.frequency as Frequency,
          nextCharge: value.nextCharge,
          paymentMethod: value.paymentMethod,
          reminderDays: value.reminderDays,
          status: "active",
          logoDomain: normalizeDomain(value.logoDomain || findCatalogService(value.name)?.domain || ""),
          priceHistory: [],
        };
        setSubscriptions((items) => [created, ...items]);
        await finishRender();
        return { id: created.id, status: created.status };
      },
    });

    register({
      name: "record_renewal_decision",
      title: "Registrar decisão de renovação",
      description: "Registra localmente se uma assinatura deve ser mantida ou marcada para não renovar.",
      inputSchema: {
        type: "object",
        properties: {
          subscriptionId: { type: "string", minLength: 1 },
          decision: { type: "string", enum: ["keep", "do-not-renew"] },
        },
        required: ["subscriptionId", "decision"],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: false, untrustedContentHint: false },
      async execute(input) {
        const value = input as { subscriptionId?: string; decision?: string };
        const target = subscriptions.find((item) => item.id === value.subscriptionId);
        if (!target || !["keep", "do-not-renew"].includes(value.decision || "")) {
          throw new Error("Assinatura ou decisão inválida.");
        }
        const nextStatus: SubscriptionStatus = value.decision === "keep" ? "active" : "do-not-renew";
        setSubscriptions((items) => items.map((item) => item.id === target.id ? { ...item, status: nextStatus } : item));
        await finishRender();
        return { id: target.id, status: nextStatus };
      },
    });

    return () => lifecycle.abort();
  }, [hydrated, subscriptions, currency, rates, rateDate]);

  const pendingCount = subscriptions.filter((item) => item.status === "pending").length;
  const pageMeta: Record<PageKey, { title: string; description: string }> = {
    overview: { title: `Bom dia, ${userName.split(" ")[0] || "Iago"}`, description: "Aqui está o resumo das suas assinaturas." },
    subscriptions: { title: "Assinaturas", description: "Gerencie seus serviços recorrentes em um só lugar." },
    reminders: { title: "Lembretes", description: "Acompanhe as cobranças que estão se aproximando." },
    settings: { title: "Configurações", description: "Ajuste as preferências da sua experiência." },
  };

  function navigate(nextPage: PageKey) {
    setPage(nextPage);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openNew() {
    setEditing(null);
    setFormOpen(true);
  }

  function saveSubscription(data: FormState) {
    if (editing) {
      const priceChanged = editing.amount !== data.amount || subscriptionCurrency(editing) !== data.currency;
      setSubscriptions((items) => items.map((item) => item.id === editing.id ? {
        ...item,
        ...data,
        priceHistory: priceChanged
          ? [
              ...(item.priceHistory || []),
              {
                amount: editing.amount,
                currency: subscriptionCurrency(editing),
                changedAt: new Date().toISOString(),
              },
            ].slice(-24)
          : item.priceHistory,
      } : item));
      toast.success("Alterações salvas.");
    } else {
      const newSubscription: Subscription = {
        ...data,
        id: `${data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
        status: daysUntil(data.nextCharge) >= 0 && daysUntil(data.nextCharge) <= data.reminderDays
          ? "pending"
          : "active",
        priceHistory: [],
      };
      setSubscriptions((items) => [newSubscription, ...items]);
      toast.success("Assinatura adicionada.");
    }
    setEditing(null);
  }

  function keepSubscription(subscription: Subscription) {
    setSubscriptions((items) => items.map((item) => item.id === subscription.id ? { ...item, status: "active" } : item));
    toast.success(`${subscription.name} será mantida no próximo ciclo.`, {
      action: {
        label: "Desfazer",
        onClick: () => setSubscriptions((items) => items.map((item) => item.id === subscription.id ? { ...item, status: subscription.status } : item)),
      },
    });
  }

  function rejectSubscription(subscription: Subscription) {
    setSubscriptions((items) => items.map((item) => item.id === subscription.id ? { ...item, status: "do-not-renew" } : item));
    setRejecting(null);
    toast.info("Decisão registrada no Assenso.", {
      description: "O cancelamento no serviço contratado deve ser realizado separadamente.",
      action: {
        label: "Desfazer",
        onClick: () => setSubscriptions((items) => items.map((item) => item.id === subscription.id ? { ...item, status: subscription.status } : item)),
      },
    });
  }

  function deleteSubscription(subscription: Subscription) {
    setSubscriptions((items) => items.filter((item) => item.id !== subscription.id));
    setDeleting(null);
    toast.success("Assinatura excluída.", {
      action: { label: "Desfazer", onClick: () => setSubscriptions((items) => [...items, subscription]) },
    });
  }

  function exportData() {
    const backup = {
      application: "Assenso",
      version: 2,
      exportedAt: new Date().toISOString(),
      profile: {
        userName,
        profilePhoto,
        currency,
        defaultReminder,
        monthlyBudget,
        budgetCurrency,
      },
      subscriptions,
    };
    downloadTextFile(
      JSON.stringify(backup, null, 2),
      `assenso-backup-${toISODate(new Date())}.json`,
      "application/json;charset=utf-8",
    );
    toast.success("Backup exportado.");
  }

  async function importData(file: File) {
    if (file.size > 8 * 1024 * 1024) {
      toast.error("O backup deve ter no máximo 8 MB.");
      return;
    }
    try {
      const payload: unknown = JSON.parse(await file.text());
      if (!payload || typeof payload !== "object") throw new Error("Arquivo inválido.");
      const data = payload as { subscriptions?: unknown; profile?: Record<string, unknown> };
      if (!Array.isArray(data.subscriptions)) throw new Error("Este arquivo não contém assinaturas válidas.");
      const restored = data.subscriptions
        .map(normalizeSubscription)
        .filter((item): item is Subscription => Boolean(item));
      if (data.subscriptions.length > 0 && restored.length === 0) throw new Error("Nenhuma assinatura válida foi encontrada.");
      if (!window.confirm("Importar este backup substituirá os dados atuais do Assenso. Deseja continuar?")) return;

      setSubscriptions(restored);
      const profile = data.profile || {};
      if (typeof profile.userName === "string" && profile.userName.trim()) setUserName(profile.userName);
      if (typeof profile.profilePhoto === "string" && profile.profilePhoto.startsWith("data:image/")) {
        setProfilePhoto(profile.profilePhoto);
      }
      if (isCurrencyCode(profile.currency)) setCurrency(profile.currency);
      if (typeof profile.defaultReminder === "number" && profile.defaultReminder > 0) {
        setDefaultReminder(profile.defaultReminder);
      }
      if (typeof profile.monthlyBudget === "number" && profile.monthlyBudget >= 0) {
        setMonthlyBudget(profile.monthlyBudget);
      }
      if (isCurrencyCode(profile.budgetCurrency)) setBudgetCurrency(profile.budgetCurrency);
      toast.success("Backup restaurado com sucesso.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível importar o backup.");
    }
  }

  function exportCalendar() {
    const active = subscriptions.filter((item) => item.status !== "do-not-renew");
    if (!active.length) {
      toast.info("Não há cobranças ativas para exportar.");
      return;
    }
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const events = active.flatMap((subscription) => [
      "BEGIN:VEVENT",
      `UID:${escapeCalendarText(subscription.id)}@assenso.app`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${calendarDate(subscription.nextCharge)}`,
      `SUMMARY:${escapeCalendarText(`Cobrança · ${subscription.name}`)}`,
      `DESCRIPTION:${escapeCalendarText(`${formatMoney(subscription.amount, subscriptionCurrency(subscription))} · ${subscription.paymentMethod}`)}`,
      `RRULE:FREQ=${subscription.frequency === "monthly" ? "MONTHLY" : "YEARLY"}`,
      "END:VEVENT",
    ]);
    downloadTextFile(
      ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Assenso//Assinaturas//PT-BR", "CALSCALE:GREGORIAN", ...events, "END:VCALENDAR"].join("\r\n"),
      `assenso-calendario-${toISODate(new Date())}.ics`,
      "text/calendar;charset=utf-8",
    );
    toast.success("Calendário de cobranças baixado.");
  }

  function clearData() {
    setSubscriptions([]);
    setUserName("Iago Freitas");
    setProfilePhoto("");
    setCurrency("BRL");
    setDefaultReminder(3);
    setMonthlyBudget(0);
    setBudgetCurrency("BRL");
    setRates(INITIAL_RATES);
    setRateDate(INITIAL_RATE_DATE);
    setRateStatus("cached");
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(PROFILE_KEY);
    window.localStorage.removeItem(EXCHANGE_RATES_KEY);
    setClearOpen(false);
    toast.success("Dados locais removidos.");
  }

  return (
    <CurrencyContext.Provider value={{ currency, rates, rateStatus, rateDate }}>
    <div className={collapsed ? "app-shell sidebar-is-collapsed" : "app-shell"}>
      <aside className="desktop-sidebar">
        <SidebarContent
          activePage={page}
          onNavigate={navigate}
          collapsed={collapsed}
          onCollapse={() => setCollapsed((value) => !value)}
          userName={userName}
          profilePhoto={profilePhoto}
          pendingCount={pendingCount}
        />
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="mobile-menu-wrap">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Abrir menu"><Menu /></Button>
              </SheetTrigger>
              <SheetContent side="left" className="mobile-sheet" showCloseButton={false}>
                <SheetHeader className="visually-hidden">
                  <SheetTitle>Menu principal</SheetTitle>
                  <SheetDescription>Navegue pelas áreas do Assenso.</SheetDescription>
                </SheetHeader>
                <SidebarContent activePage={page} onNavigate={navigate} userName={userName} profilePhoto={profilePhoto} pendingCount={pendingCount} />
              </SheetContent>
            </Sheet>
          </div>

          <div className="page-title">
            <span className="mobile-logo"><Logo /></span>
            <h1>{pageMeta[page].title}</h1>
            <p>{pageMeta[page].description}</p>
          </div>
          <div className="topbar-actions">
            <button className="notification-button" aria-label={`${pendingCount} lembretes pendentes`} onClick={() => navigate("reminders")}>
              {pendingCount ? <BellRing /> : <Bell />}
              {pendingCount > 0 && <span>{pendingCount}</span>}
            </button>
            {page !== "settings" && (
              <Button size="lg" onClick={openNew}>
                <Plus />
                <span>Nova assinatura</span>
              </Button>
            )}
          </div>
        </header>

        <div className="page-content">
          {!hydrated ? (
            <div className="loading-grid" aria-label="Carregando painel">
              {[1, 2, 3, 4].map((item) => <span key={item} />)}
            </div>
          ) : page === "overview" ? (
            <Overview
              subscriptions={subscriptions}
              budgetAmount={monthlyBudget}
              budgetCurrency={budgetCurrency}
              onNavigate={navigate}
              onKeep={keepSubscription}
              onReject={setRejecting}
            />
          ) : page === "subscriptions" ? (
            <SubscriptionsPage subscriptions={subscriptions} onEdit={(item) => { setEditing(item); setFormOpen(true); }} onDelete={setDeleting} onView={setViewing} />
          ) : page === "reminders" ? (
            <RemindersPage subscriptions={subscriptions} onReview={setViewing} />
          ) : (
            <SettingsPage
              userName={userName}
              onUserName={setUserName}
              profilePhoto={profilePhoto}
              onProfilePhoto={setProfilePhoto}
              currency={currency}
              onCurrency={(nextCurrency) => {
                setCurrency(nextCurrency);
                toast.success(`Valores convertidos para ${nextCurrency}.`);
              }}
              rateStatus={rateStatus}
              rateDate={rateDate}
              onRefreshRates={() => void refreshExchangeRates(true)}
              monthlyBudget={monthlyBudget}
              budgetCurrency={budgetCurrency}
              onMonthlyBudget={(amount, nextCurrency) => {
                setMonthlyBudget(amount);
                setBudgetCurrency(nextCurrency);
              }}
              defaultReminder={defaultReminder}
              onDefaultReminder={setDefaultReminder}
              onExportData={exportData}
              onImportData={(file) => void importData(file)}
              onExportCalendar={exportCalendar}
              onClear={() => setClearOpen(true)}
            />
          )}
        </div>
      </main>

      <SubscriptionForm
        key={`${formOpen ? "open" : "closed"}-${editing?.id ?? "new"}-${currency}-${defaultReminder}`}
        initial={editing}
        subscriptions={subscriptions}
        defaultReminder={defaultReminder}
        onSave={saveSubscription}
        open={formOpen}
        onOpenChange={(open) => { setFormOpen(open); if (!open) setEditing(null); }}
      />

      <Dialog open={Boolean(viewing)} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent className="details-dialog">
          {viewing && (
            <>
              <DialogHeader>
                <div className="details-service">
                  <ServiceAvatar name={viewing.name} logoDomain={viewing.logoDomain} />
                  <div>
                    <DialogTitle>{viewing.name}</DialogTitle>
                    <DialogDescription>{viewing.category}</DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <div className="details-grid">
                <div><span>Valor convertido</span><strong>{formatSubscriptionMoney(viewing, currency, rates)}</strong></div>
                <div><span>Valor original</span><strong>{formatMoney(viewing.amount, subscriptionCurrency(viewing))}</strong></div>
                <div><span>Frequência</span><strong>{viewing.frequency === "monthly" ? "Mensal" : "Anual"}</strong></div>
                <div><span>Próxima cobrança</span><strong>{fullDate.format(parseDate(viewing.nextCharge))}</strong></div>
                <div><span>Pagamento</span><strong>{viewing.paymentMethod}</strong></div>
                <div><span>Lembrete</span><strong>{viewing.reminderDays} dias antes</strong></div>
                <div><span>Status</span><StatusBadge status={viewing.status} /></div>
              </div>
              <PriceChangeInsight subscription={viewing} />
              <DialogFooter>
                <Button variant="outline" onClick={() => setViewing(null)}>Fechar</Button>
                <Button onClick={() => { setEditing(viewing); setViewing(null); setFormOpen(true); }}><Pencil /> Editar</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(rejecting)} onOpenChange={(open) => !open && setRejecting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Marcar como “Não renovar”?</AlertDialogTitle>
            <AlertDialogDescription>
              O Assenso registrará sua decisão, mas não cancelará a assinatura diretamente no serviço contratado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => rejecting && rejectSubscription(rejecting)}>
              Confirmar decisão
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>Esta assinatura será removida do seu painel local.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => deleting && deleteSubscription(deleting)}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={clearOpen} onOpenChange={setClearOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Limpar todos os dados locais?</AlertDialogTitle>
            <AlertDialogDescription>Assinaturas e preferências serão removidas deste navegador.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={clearData}>Limpar dados</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Toaster position="bottom-right" closeButton richColors={false} />
    </div>
    </CurrencyContext.Provider>
  );
}
