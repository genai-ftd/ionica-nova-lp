// Conteúdo controlado pelo back-office (protótipo).
// Na versão final isto vem de uma API; aqui fica no localStorage do navegador,
// então o site e o back-office abertos no mesmo navegador conversam entre si.
import { useEffect, useState } from "react";
import { IMG } from "@/data/images";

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

export interface CmsQuote {
  id: string;
  text: string;
  name: string;
  /** Papel na escola: gestora, professor, mãe… */
  role: string;
  school: string;
  /** Vazio: mostra as iniciais do nome */
  avatar: string;
  visible: boolean;
}

export interface CmsStat {
  id: string;
  value: string;
  label: string;
  visible: boolean;
}

export interface CmsFaq {
  id: string;
  question: string;
  answer: string;
  visible: boolean;
}

export interface Cms {
  notice: CmsNotice;
  logos: CmsLogo[];
  quotes: CmsQuote[];
  stats: CmsStat[];
  statsSource: string;
  faqs: CmsFaq[];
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
  quotes: [
    {
      id: "gestora",
      text: "Com os relatórios por turma, passamos a acompanhar as entregas toda semana.",
      name: "Nome",
      role: "gestora",
      school: "Escola, cidade",
      avatar: IMG.av3,
      visible: true,
    },
    {
      id: "professor",
      text: "Planejo a aula e aplico a atividade no mesmo lugar, sem trocar de plataforma.",
      name: "Nome",
      role: "professor",
      school: "Escola",
      avatar: IMG.av2,
      visible: true,
    },
    {
      id: "mae",
      text: "Vejo pelo celular quando sai uma atividade nova e quando ela é corrigida.",
      name: "Nome",
      role: "mãe",
      school: "Escola",
      avatar: IMG.av1,
      visible: true,
    },
  ],
  stats: [
    { id: "escolas", value: "+10 mil", label: "escolas no Brasil", visible: true },
    { id: "acessos", value: "+1 milhão", label: "acessos por mês", visible: true },
    { id: "atividades", value: "+84 mil", label: "atividades realizadas", visible: true },
    { id: "aulas", value: "+52 mil", label: "aulas virtuais assistidas", visible: true },
  ],
  statsSource: "Fonte: FTD Educação e Portal do Parceiro da iônica. [período]",
  faqs: [
    {
      id: "contratar",
      question: "Como a escola contrata a iônica?",
      answer:
        "O primeiro passo é a demonstração guiada. Nela, um consultor FTD conhece a escola e apresenta as condições de contratação.",
      visible: true,
    },
    {
      id: "impresso",
      question: "A iônica funciona sem o material impresso?",
      answer:
        "O acesso à iônica é para escolas que adotam o material didático ou o sistema de ensino da FTD. As opções de uso são apresentadas na demonstração.",
      visible: true,
    },
    {
      id: "custo",
      question: "Quanto custa?",
      answer:
        "As condições variam de escola para escola. O consultor FTD apresenta a proposta na demonstração guiada.",
      visible: true,
    },
    {
      id: "acesso",
      question: "Quem tem acesso e com qual login?",
      answer:
        "Gestores, professores, estudantes e famílias, cada um com o próprio perfil. No primeiro acesso, a pessoa informa um código de ativação. Depois, também pode entrar com a conta Google ou Microsoft.",
      visible: true,
    },
    {
      id: "celular",
      question: "Funciona no celular?",
      answer:
        "Sim. A iônica funciona no computador e tem app para celular e tablet, na App Store e no Google Play.",
      visible: true,
    },
    {
      id: "offline",
      question: "Os livros digitais funcionam sem internet?",
      answer:
        "Sim. No app iônica, o estudante baixa os livros e lê sem conexão.",
      visible: true,
    },
    {
      id: "dados",
      question: "Como os dados dos estudantes são protegidos?",
      answer:
        "Os dados são tratados conforme a LGPD, e cada pessoa entra com o próprio perfil: gestão, professor, estudante ou família.",
      visible: true,
    },
    {
      id: "suporte",
      question: "Como funciona o suporte?",
      answer:
        "A Central de Relacionamento atende pelo 0800 772 2300, de segunda a sexta, das 8h às 18h. A Central de ajuda reúne os tutoriais.",
      visible: true,
    },
  ],
  updatedAt: null,
  updatedBy: null,
};

/** A faixa de números tem no máximo 4 colunas. */
export const MAX_STATS = 4;

export interface CmsProblem {
  page: "depoimentos" | "numeros" | "faq";
  id: string;
  message: string;
}

/** Itens visíveis com campo obrigatório vazio: impedem a publicação. */
export function cmsProblems(cms: Cms): CmsProblem[] {
  const blank = (v: string) => !v.trim();
  return [
    ...cms.quotes
      .filter((q) => q.visible && (blank(q.text) || blank(q.name)))
      .map((q): CmsProblem => ({ page: "depoimentos", id: q.id, message: "Complete o depoimento ou oculte-o para publicar." })),
    ...cms.stats
      .filter((s) => s.visible && (blank(s.value) || blank(s.label)))
      .map((s): CmsProblem => ({ page: "numeros", id: s.id, message: "Complete o número ou oculte-o para publicar." })),
    ...cms.faqs
      .filter((f) => f.visible && (blank(f.question) || blank(f.answer)))
      .map((f): CmsProblem => ({ page: "faq", id: f.id, message: "Complete a pergunta ou oculte-a para publicar." })),
  ];
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (parts[0][0] + last).toUpperCase();
}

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
      quotes: Array.isArray(data.quotes) ? data.quotes : DEFAULT_CMS.quotes,
      stats: Array.isArray(data.stats) ? data.stats : DEFAULT_CMS.stats,
      faqs: Array.isArray(data.faqs) ? data.faqs : DEFAULT_CMS.faqs,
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
