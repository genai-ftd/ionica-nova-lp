// Conteúdo controlado pelo back-office (protótipo).
// Na versão final isto vem de uma API; aqui fica no localStorage do navegador,
// então o site e o back-office abertos no mesmo navegador conversam entre si.
import { useEffect, useState } from "react";

export type NoticeAction = "none" | "link" | "button";
export type NoticeIcon = "none" | "bullhorn" | "calendar" | "star" | "sparkles" | "bell";

export interface CmsNotice {
  enabled: boolean;
  label: string;
  text: string;
  action: NoticeAction;
  actionLabel: string;
  /** Vazio: abre o pop-up do evento que já existe no site */
  actionUrl: string;
  newTab: boolean;
  bg: string;
  icon: NoticeIcon;
  dismissible: boolean;
  /** AAAA-MM-DD, opcional */
  start: string;
  end: string;
}

export interface CmsLogo {
  id: string;
  name: string;
  src: string;
  visible: boolean;
}

export interface Cms {
  notice: CmsNotice;
  logos: CmsLogo[];
  updatedAt: string | null;
  updatedBy: string | null;
}

const KEY = "ionica-cms-v1";
const SCHOOLS = `${import.meta.env.BASE_URL}assets/schools`;

export const NOTICE_COLORS: { name: string; value: string }[] = [
  { name: "Roxo escuro", value: "#2E0A52" },
  { name: "Roxo iônica", value: "#4E008E" },
  { name: "Violeta", value: "#8600F4" },
  { name: "Lilás", value: "#F4E8FE" },
  { name: "Laranja", value: "#FF7500" },
  { name: "Rosa", value: "#FF0098" },
  { name: "Grafite", value: "#1E1A22" },
];

export const DEFAULT_CMS: Cms = {
  notice: {
    enabled: true,
    label: "Novidade",
    text: "Formação com inscrições abertas: primeiros passos na iônica.",
    action: "link",
    actionLabel: "Saiba mais",
    actionUrl: "",
    newTab: false,
    bg: "#2E0A52",
    icon: "none",
    dismissible: true,
    start: "",
    end: "",
  },
  logos: [
    { id: "horizonte", name: "Colégio Horizonte", src: `${SCHOOLS}/colegio-horizonte.svg`, visible: true },
    { id: "ipe", name: "Escola Ipê Amarelo", src: `${SCHOOLS}/escola-ipe-amarelo.svg`, visible: true },
    { id: "aurora", name: "Instituto Aurora", src: `${SCHOOLS}/instituto-aurora.svg`, visible: true },
    { id: "vale-verde", name: "Colégio Vale Verde", src: `${SCHOOLS}/colegio-vale-verde.svg`, visible: true },
    { id: "monte-alto", name: "Escola Monte Alto", src: `${SCHOOLS}/escola-monte-alto.svg`, visible: true },
    { id: "saber-vivo", name: "Colégio Saber Vivo", src: `${SCHOOLS}/colegio-saber-vivo.svg`, visible: true },
  ],
  updatedAt: null,
  updatedBy: null,
};

export function loadCms(): Cms {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_CMS;
    const data = JSON.parse(raw) as Partial<Cms>;
    return {
      ...DEFAULT_CMS,
      ...data,
      notice: { ...DEFAULT_CMS.notice, ...(data.notice || {}) },
      logos: Array.isArray(data.logos) ? data.logos : DEFAULT_CMS.logos,
    };
  } catch {
    return DEFAULT_CMS;
  }
}

/** Retorna false quando o navegador recusa (cota cheia ou armazenamento bloqueado). */
export function saveCms(cms: Cms): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(cms));
    return true;
  } catch {
    return false;
  }
}

export function resetCms() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* sem armazenamento: nada a limpar */
  }
}

/** Lê o conteúdo e acompanha mudanças feitas no back-office em outra aba. */
export function useCms(): Cms {
  const [cms, setCms] = useState<Cms>(loadCms);
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === KEY) setCms(loadCms());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return cms;
}

/** Aviso dentro do período (datas opcionais, inclusivas). */
export function noticeIsLive(n: CmsNotice, today = new Date()): boolean {
  if (!n.enabled) return false;
  const d = today.toISOString().slice(0, 10);
  if (n.start && d < n.start) return false;
  if (n.end && d > n.end) return false;
  return true;
}

function luminance(hex: string): number {
  const m = hex.replace("#", "").match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) return 0;
  const [r, g, b] = m.slice(1).map((h) => {
    const c = parseInt(h, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Texto branco ou escuro, o que contrastar mais com o fundo escolhido. */
export function noticeInk(bg: string): string {
  return contrastRatio(bg, "#FFFCFF") >= contrastRatio(bg, "#1E1A22") ? "#FFFCFF" : "#1E1A22";
}
