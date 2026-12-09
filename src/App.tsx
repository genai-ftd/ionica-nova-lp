import React, { useCallback, useEffect, useRef, useState } from "react";
import { IMG } from "@/data/images";
import { noticeInk, noticeIsLive, useCms } from "@/cms";
import {
  Button,
  FaqAccordionItem,
  Heading,
  Icon,
  InteractiveTrigger,
  IonicaLogo,
  IonsSpriteDefs,
  LinkAction,
  SparkIcon,
  StoreBadges,
  SuggestionChip,
  SvIcon,
  Tag,
  UnderlineTabs,
  useExitPresence,
} from "@/components/ions/primitives";
import {
  AppPhoneMockup,
  BOOKS,
  HeroIndicatorsStage,
  IntelligenceStage,
  lvl,
  OdometerValue,
  PlatformStage,
  ProfileScene,
} from "@/components/ProductStage";
import { AppModals, ModalState, SupportFab } from "@/components/ModalsAndSupport";

const LOGIN_URL = "https://home.souionica.com.br";

const NAV_LINKS = [
  ["Perfis", "#perfis"],
  ["Plataforma", "#plataforma"],
  ["Inteligência iônica", "#ia"],
  ["App", "#app"],
  ["Ajuda", "#faq"],
] as const;

const LOGIN_OPTIONS = [
  ["building", "Sou gestor(a)"],
  ["teacher", "Sou professor(a)"],
  ["family", "Sou da família"],
  ["student", "Sou estudante"],
] as const;

const STATS_ITEMS = [
  ["+10 mil", "escolas no Brasil"],
  ["+1 milhão", "acessos por mês"],
  ["+84 mil", "atividades realizadas"],
  ["+52 mil", "aulas virtuais assistidas"],
] as const;


const PROFILES = [
  {
    tab: "Gestores",
    tag: "Para gestores",
    heading: "Todas as turmas em uma tela, com dados para decidir",
    body: "Relatórios de desempenho, notas e uso, com implantação e formação da equipe.",
    checks: [
      "Relatórios por turma, componente curricular e estudante",
      "Implantação e formação da equipe",
      "Acesso por perfil, conforme a LGPD",
    ],
  },
  {
    tab: "Professores",
    tag: "Para professores",
    heading: "Planeje, dê aula e corrija no mesmo lugar",
    body: "Livros digitais FTD, atividades com o Banco de questões e IA para planejar.",
    checks: [
      "Planejamento, aulas e atividades juntos",
      "Banco de questões e Questões Inteligentes",
      "Busca Inteligente nos materiais FTD",
    ],
  },
  {
    tab: "Famílias",
    tag: "Para famílias",
    heading: "A rotina escolar do seu filho no celular",
    body: "Notas, atividades e avisos da escola no app iônica.",
    checks: [
      "Notificações de atividades publicadas e corrigidas",
      "Notas do seu filho",
      "App para Android e iPhone",
    ],
  },
  {
    tab: "Estudantes",
    tag: "Para estudantes",
    heading: "Livros, aulas e atividades no app",
    body: "Estude no celular, até sem internet, com os livros e as atividades da escola.",
    checks: [
      "Livros digitais com leitura sem internet",
      "Atividades com prazo e aviso de correção",
      "Notas e avisos da escola no app",
    ],
  },
] as const;

const PLATFORM_TABS = [
  {
    key: "biblioteca",
    title: "Biblioteca digital",
    shot: "biblioteca",
    checks: [
      "+14 mil livros digitais FTD",
      "+32 mil recursos exclusivos",
      "Leitura sem internet no app",
    ],
  },
  {
    key: "aulas",
    title: "Aulas e salas virtuais",
    shot: "aula",
    checks: [
      "Aulas ao vivo ou gravadas",
      "Uma sala para cada turma",
      "+52 mil aulas virtuais assistidas",
    ],
  },
  {
    key: "atividades",
    title: "Atividades e avaliações",
    shot: "atividade",
    checks: [
      "Monte a atividade com o Banco de questões",
      "Crie questões ou gere com IA",
      "+84 mil atividades realizadas",
    ],
  },
  {
    key: "relatorios",
    title: "Relatórios",
    shot: "geral",
    checks: [
      "Por turma, componente curricular e estudante",
      "Cores que mostram força, atenção e fragilidade",
      "Relatório em PDF para as reuniões pedagógicas",
    ],
  },
  {
    key: "comunicacao",
    title: "Comunicação",
    shot: "comunicacao",
    checks: [
      "Agenda da turma",
      "Entregas dos estudantes",
      "Recados da escola no celular",
    ],
  },
  {
    key: "app",
    title: "App",
    shot: "app-tela",
    checks: [
      "Livros, atividades e notificações",
      "Para estudantes e famílias",
      "App Store e Google Play",
    ],
  },
] as const;

const IA_FEATURES = [
  {
    key: "busca",
    title: "Busca Inteligente",
    icon: "search",
    audience: "Professores e gestores",
    desc: "Faça uma pergunta e receba uma resposta, resultados dos seus materiais FTD, conteúdos complementares e questões do Banco de questões.",
  },
  {
    key: "questoes",
    title: "Questões Inteligentes",
    icon: "list-check",
    audience: "Professores e gestores",
    desc: "Em Minhas questões, a IA sugere questões a partir do tema que você informar.",
  },
  {
    key: "planoia",
    title: "Plano de Aula com IA",
    icon: "lightbulb",
    audience: "Professores e gestores",
    desc: "Prepare, defina o tema e adapte o plano para os perfis de aprendizagem da turma.",
  },
] as const;

const QUOTES = [
  {
    text: "Com os relatórios por turma, passamos a acompanhar as entregas toda semana.",
    avatar: IMG.av3,
    name: "Nome, gestora",
    role: "Escola, cidade",
  },
  {
    text: "Planejo a aula e aplico a atividade no mesmo lugar, sem trocar de plataforma.",
    avatar: IMG.av2,
    name: "Nome, professor",
    role: "Escola",
  },
  {
    text: "Vejo pelo celular quando sai uma atividade nova e quando ela é corrigida.",
    avatar: IMG.av1,
    name: "Nome, mãe",
    role: "Escola",
  },
] as const;

const JOURNEY_STEPS = [
  [
    "Demonstração guiada",
    "Um consultor FTD mostra a plataforma no contexto da sua escola.",
  ],
  [
    "Implantação e formação",
    "Acessos para a equipe e formação para professores.",
  ],
  [
    "Acompanhamento",
    "Suporte da Central de Relacionamento e relatórios de uso.",
  ],
] as const;

const APP_BENEFITS = [
  ["book", "Leitura sem internet", "Baixe os livros e leia sem gastar dados móveis."],
  ["clipboard", "Atividades com prazo", "Veja o que falta entregar e quando."],
  ["bell", "Avisos de correção", "Notificação quando uma atividade é publicada ou corrigida."],
  ["eye", "Acessibilidade", "Audiodescrição, modo escuro e tamanho de fonte ajustável."],
] as const;

const SECURITY_ITEMS = [
  [
    "shield",
    "Dados tratados conforme a LGPD",
    "A FTD Educação trata os dados de estudantes, famílias e equipe conforme a Lei Geral de Proteção de Dados.",
  ],
  [
    "user-shield",
    "Acesso por perfil",
    "Gestão, professores, estudantes e famílias entram com o próprio login e veem o que é do seu perfil.",
  ],
  [
    "headset",
    "Suporte da Central de Relacionamento",
    "Atendimento pelo 0800 772 2300, de segunda a sexta, das 8h às 18h.",
  ],
] as const;

const PARTNERS = [
  {
    key: "geppetto",
    name: "Geppetto",
    src: `${import.meta.env.BASE_URL}assets/partners/geppetto.png`,
    desc: "Recursos digitais lúdicos para a Educação Infantil e os anos iniciais, integrados à iônica.",
  },
  {
    key: "pontue",
    name: "Pontue",
    src: `${import.meta.env.BASE_URL}assets/partners/pontue.png`,
    desc: "Plataforma de redação: o estudante escreve, envia e recebe correção detalhada para acompanhar a evolução.",
  },
  {
    key: "consultoria",
    name: "Consultoria On-line",
    src: `${import.meta.env.BASE_URL}assets/partners/consultoria-online.svg`,
    desc: "Cursos on-line da FTD para a formação de professores e da equipe gestora, com certificado.",
  },
] as const;

/* pontos dos parceiros no anel (viewBox 0–100): topo, direita e esquerda */
const HUB_POINTS = [
  [50, 12],
  [82.9, 69],
  [17.1, 69],
] as const;

/* as ligações saem do anel interno (raio 24), sem encostar no símbolo */
const hubStart = (v: number) => 50 + ((v - 50) * 24) / 38;

const FAQ_ITEMS = [
  [
    "Como a escola contrata a iônica?",
    "O primeiro passo é a demonstração guiada. Nela, um consultor FTD conhece a escola e apresenta as condições de contratação.",
  ],
  [
    "A iônica funciona sem o material impresso?",
    "O acesso à iônica é para escolas que adotam o material didático ou o sistema de ensino da FTD. As opções de uso são apresentadas na demonstração.",
  ],
  [
    "Quanto custa?",
    "As condições variam de escola para escola. O consultor FTD apresenta a proposta na demonstração guiada.",
  ],
  [
    "Quem tem acesso e com qual login?",
    "Gestores, professores, estudantes e famílias, cada um com o próprio perfil. No primeiro acesso, a pessoa informa um código de ativação. Depois, também pode entrar com a conta Google ou Microsoft.",
  ],
  [
    "Funciona no celular?",
    "Sim. A iônica funciona no computador e tem app para celular e tablet, na App Store e no Google Play.",
  ],
  [
    "Os livros digitais funcionam sem internet?",
    "Sim. No app iônica, o estudante baixa os livros e lê sem conexão.",
  ],
  [
    "Como os dados dos estudantes são protegidos?",
    "Os dados são tratados conforme a LGPD, e cada pessoa entra com o próprio perfil: gestão, professor, estudante ou família.",
  ],
  [
    "Como funciona o suporte?",
    "A Central de Relacionamento atende pelo 0800 772 2300, de segunda a sexta, das 8h às 18h. A Central de ajuda reúne os tutoriais.",
  ],
] as const;

export default function App() {
  const [noticeOpen, setNoticeOpen] = useState(true);
  const cms = useCms();
  const notice = cms.notice;
  const noticeShown = noticeOpen && noticeIsLive(notice);
  const schoolLogos = cms.logos.filter((l) => l.visible);
  // Repete os logos até encher a faixa (cada trilha precisa de ~10 itens para o loop não abrir buraco)
  const marqueeLogos = schoolLogos.length
    ? Array.from({ length: Math.max(1, Math.ceil(10 / schoolLogos.length)) }, () => schoolLogos).flat()
    : [];
  const [headerStuck, setHeaderStuck] = useState(false);
  const [mobileCtaVisible, setMobileCtaVisible] = useState(false);
  const [backToTopVisible, setBackToTopVisible] = useState(false);
  const [loginMenuOpen, setLoginMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [profileTab, setProfileTab] = useState(0);
  const [platformTab, setPlatformTab] = useState(0);
  const [iaTab, setIaTab] = useState(0);
  const [openFaqs, setOpenFaqs] = useState<Record<number, boolean>>({});

  const [modal, setModal] = useState<ModalState>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const loginDdRef = useRef<HTMLDivElement>(null);
  const loginBtnRef = useRef<HTMLButtonElement>(null);
  const closeDrawerBtnRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const heroCtaRef = useRef<HTMLButtonElement>(null);
  const finalCtaRef = useRef<HTMLButtonElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const iaBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const toastTimerRef = useRef<number | null>(null);
  const [toastShown, toastClosing] = useExitPresence(toastMsg);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 4200);
  }, []);

  // Sticky header shadow & mobile sticky CTA visibility (between Hero CTA exit and Final CTA entry)
  useEffect(() => {
    const evaluateScroll = () => {
      setHeaderStuck(window.scrollY > 8);

      const heroBtn = heroCtaRef.current;
      const finalBtn = finalCtaRef.current;
      if (!heroBtn || !finalBtn) return;

      const hdrBottom = headerRef.current
        ? headerRef.current.getBoundingClientRect().bottom
        : 0;
      const heroRect = heroBtn.getBoundingClientRect();
      const finalRect = finalBtn.getBoundingClientRect();

      const passedHeroCta = heroRect.bottom <= hdrBottom;
      const reachedOrPassedFinalCta = finalRect.top <= window.innerHeight;
      setMobileCtaVisible(passedHeroCta && !reachedOrPassedFinalCta);

      const footerEl = footerRef.current;
      if (footerEl) {
        const footerRect = footerEl.getBoundingClientRect();
        setBackToTopVisible(footerRect.top <= window.innerHeight - 24);
      }
    };

    evaluateScroll();
    window.addEventListener("scroll", evaluateScroll, { passive: true });
    window.addEventListener("resize", evaluateScroll, { passive: true });

    let ro: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(evaluateScroll);
      ro.observe(document.body);
    }

    return () => {
      window.removeEventListener("scroll", evaluateScroll);
      window.removeEventListener("resize", evaluateScroll);
      ro?.disconnect();
    };
  }, []);

  // Close login dropdown on outside click or Escape
  useEffect(() => {
    if (!loginMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (loginDdRef.current && !loginDdRef.current.contains(e.target as Node)) {
        setLoginMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLoginMenuOpen(false);
        loginBtnRef.current?.focus();
      }
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [loginMenuOpen]);

  // Full-screen mobile drawer lock & Escape
  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    closeDrawerBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  const handleIaKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const keys = ["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const n = IA_FEATURES.length;
    const next =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? n - 1
          : (idx + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : n - 1)) % n;
    setIaTab(next);
    iaBtnRefs.current[next]?.focus();
  };

  const activeProfile = PROFILES[profileTab];
  const activePlatform = PLATFORM_TABS[platformTab];
  const activeIa = IA_FEATURES[iaTab];

  return (
    <div id="top" className={mobileCtaVisible ? "has-mcta" : undefined}>
      <IonsSpriteDefs />

      {/* Aviso no topo: conteúdo, cor, ação e período vêm do back-office */}
      {noticeShown && (
        <div
          className="notice"
          id="notice"
          style={{ background: notice.bg, color: noticeInk(notice.bg) }}
        >
          <div className="wrap">
            {notice.icon !== "none" && <Icon name={notice.icon} className="nt-ic" />}
            <p>
              {notice.label && <b>{notice.label}</b>}
              {notice.label && notice.text ? " · " : ""}
              {notice.text}{" "}
              {notice.action === "link" &&
                (notice.actionUrl ? (
                  <a
                    className="nt-more"
                    href={notice.actionUrl}
                    target={notice.newTab ? "_blank" : undefined}
                    rel={notice.newTab ? "noopener noreferrer" : undefined}
                  >
                    {notice.actionLabel}
                  </a>
                ) : (
                  <InteractiveTrigger
                    className="nt-more"
                    onClick={() => setModal({ kind: "evento" })}
                  >
                    {notice.actionLabel}
                  </InteractiveTrigger>
                ))}
            </p>
            {notice.action === "button" &&
              (notice.actionUrl ? (
                <a
                  className="nt-btn"
                  href={notice.actionUrl}
                  target={notice.newTab ? "_blank" : undefined}
                  rel={notice.newTab ? "noopener noreferrer" : undefined}
                >
                  {notice.actionLabel}
                </a>
              ) : (
                <InteractiveTrigger
                  className="nt-btn"
                  onClick={() => setModal({ kind: "evento" })}
                >
                  {notice.actionLabel}
                </InteractiveTrigger>
              ))}
            {notice.dismissible && (
              <InteractiveTrigger
                className="nt-close"
                ariaLabel="Fechar aviso"
                onClick={() => setNoticeOpen(false)}
              >
                <Icon name="xmark" />
              </InteractiveTrigger>
            )}
          </div>
        </div>
      )}

      {/* Cabeçalho fixo */}
      <header ref={headerRef} className={`hdr${headerStuck ? " stuck" : ""}`} id="hdr">
        <div className="wrap">
          <LinkAction className="logo" href="#top" ariaLabel="iônica, início da página">
            <IonicaLogo />
          </LinkAction>

          <nav className="nav" aria-label="Seções da página">
            {NAV_LINKS.map(([label, href]) => (
              <LinkAction key={href} href={href} className="nav-link">
                {label}
              </LinkAction>
            ))}
          </nav>

          <div ref={loginDdRef} className={`dd login${loginMenuOpen ? " open" : ""}`}>
            <InteractiveTrigger
              buttonRef={loginBtnRef}
              className="login-trigger"
              ariaExpanded={loginMenuOpen}
              onClick={() => setLoginMenuOpen((o) => !o)}
            >
              Entrar <Icon name="chevron-down" />
            </InteractiveTrigger>
            <div className="menu">
              {LOGIN_OPTIONS.map(([iconName, label]) => (
                <LinkAction
                  key={label}
                  href={LOGIN_URL}
                  external
                  className="menu-item"
                  onClick={() => setLoginMenuOpen(false)}
                >
                  <Icon name={iconName} />
                  <span>{label}</span>
                </LinkAction>
              ))}
            </div>
          </div>

          <Button
            variant="primary"
            className="cta"
            onClick={() => setModal({ kind: "demo" })}
          >
            Agende uma demonstração
          </Button>

          <LinkAction className="login-m" href={LOGIN_URL} external>
            Entrar
          </LinkAction>

          <InteractiveTrigger
            className="burger"
            ariaLabel="Abrir menu"
            onClick={() => setDrawerOpen(true)}
          >
            <Icon name="bars" />
          </InteractiveTrigger>
        </div>
      </header>

      {/* Menu em tela cheia no mobile */}
      {drawerOpen && (
        <div className="drawer" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="top">
            <LinkAction
              className="logo"
              href="#top"
              ariaLabel="iônica, início da página"
              onClick={() => setDrawerOpen(false)}
            >
              <IonicaLogo />
            </LinkAction>
            <InteractiveTrigger
              buttonRef={closeDrawerBtnRef}
              className="burger"
              ariaLabel="Fechar menu"
              onClick={() => setDrawerOpen(false)}
            >
              <Icon name="xmark" />
            </InteractiveTrigger>
          </div>

          <nav aria-label="Seções da página">
            {NAV_LINKS.map(([label, href]) => (
              <LinkAction
                key={href}
                href={href}
                className="drawer-link"
                onClick={() => setDrawerOpen(false)}
              >
                {label}
              </LinkAction>
            ))}
          </nav>

          <div className="bot">
            <Button
              variant="primary"
              onClick={() => {
                setDrawerOpen(false);
                setModal({ kind: "demo" });
              }}
            >
              Agende uma demonstração
            </Button>
            <LinkAction
              href={LOGIN_URL}
              external
              className="btn out"
              onClick={() => setDrawerOpen(false)}
            >
              Entrar
            </LinkAction>
          </div>
        </div>
      )}

      <main id="main" tabIndex={-1}>
        {/* Hero */}
        <section className="hero">
          <div className="wrap">
            <div className="hero-copy">
              <Tag>Plataforma digital da FTD Educação</Tag>
              <Heading level={1}>
                Livros digitais, aulas e acompanhamento da escola em um só ambiente
              </Heading>
              <p className="lede">
                A iônica reúne o material FTD em versão digital, ferramentas para aulas e
                atividades e relatórios para a gestão, com acesso para professores, estudantes e
                famílias no computador e no celular.
              </p>
              <div className="btns stack">
                <Button
                  variant="secondary"
                  onClick={() => setModal({ kind: "video" })}
                >
                  Ver vídeo de 2 min
                </Button>
                <Button
                  buttonRef={heroCtaRef}
                  variant="primary"
                  onClick={() => setModal({ kind: "demo" })}
                >
                  Agende uma demonstração
                </Button>
              </div>
              <div className="sou">
                <span>Sou…</span>
                {(["Gestor(a)", "Professor(a)", "Família", "Estudante"] as const).map(
                  (label, i) => (
                    <SuggestionChip
                      key={label}
                      href="#perfis"
                      onClick={() => {
                        setProfileTab(i);
                      }}
                    >
                      {label}
                    </SuggestionChip>
                  ),
                )}
              </div>
            </div>

            <HeroIndicatorsStage />
          </div>
        </section>

        {/* Números e faixa de logos de escolas em movimento */}
        <section className="sec proof">
          <div className="wrap">
            <dl className="stats">
              {STATS_ITEMS.map(([num, label]) => (
                <div key={label} className="stat">
                  <dt className="sr">{label}</dt>
                  <dd>
                    <OdometerValue text={num} />
                    <span>{label}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="cap">Fonte: FTD Educação e Portal do Parceiro da iônica. [período]</p>
            <Heading level={2} scale="proof">
              Escolas que usam a iônica
            </Heading>
          </div>

          {marqueeLogos.length > 0 && (
            <div className="mq" role="region" aria-label="Logos de escolas que usam a iônica">
              <ul className="mq-t">
                {marqueeLogos.map((logo, i) => (
                  <li key={`a-${logo.id}-${i}`} className="mq-i mq-logo">
                    <img src={logo.src} alt={logo.name} loading="lazy" decoding="async" />
                  </li>
                ))}
                {marqueeLogos.map((logo, i) => (
                  <li key={`b-${logo.id}-${i}`} className="mq-i mq-logo" aria-hidden="true">
                    <img src={logo.src} alt="" loading="lazy" decoding="async" />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Pilares: Para escolas que usam o material FTD e querem ir além do livro */}
        <section className="sec tint">
          <div className="wrap">
            <div className="shead">
              <Heading level={2}>
                Para escolas que usam o material FTD e querem ir além do livro
              </Heading>
            </div>

            <div className="bento">
              <div className="tile">
                <div className="tx">
                  <Heading level={3}>Conteúdo em um lugar só</Heading>
                  <p className="muted">
                    Livros digitais, aulas e atividades no mesmo ambiente, sem depender de várias
                    plataformas.
                  </p>
                </div>
                <div className="frag" aria-hidden="true">
                  <div className="card-ui fr-lib">
                    <div className="m-shelf">
                      <b>Livros · Acessados recentemente</b>
                      <small>
                        Mais <SvIcon name="down" />
                      </small>
                    </div>
                    <div className="fr-covers">
                      {BOOKS.map(([k]) => (
                        <img key={k} className="bk" src={IMG[k]} alt="" loading="lazy" />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="tile or">
                <div className="tx">
                  <Heading level={3}>Aprendizagem visível</Heading>
                  <p className="muted">
                    Relatórios por turma e por estudante, com cores que mostram onde agir.
                  </p>
                </div>
                <div className="frag" aria-hidden="true">
                  <div className="card-ui fr-rel">
                    <div className="m-tr m-th">
                      <span>Componente curricular</span>
                      <span>Acerto</span>
                    </div>
                    {(
                      [
                        ["Língua Portuguesa", 78],
                        ["Matemática", 55],
                        ["Ciências", 74],
                      ] as const
                    ).map(([compName, val]) => (
                      <div key={compName} className="m-tr">
                        <span>{compName}</span>
                        <span>
                          <b className={`pill ${lvl(val)}`}>{val}%</b>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="tile pk">
                <div className="tx">
                  <Heading level={3}>Família por perto</Heading>
                  <p className="muted">
                    Avisos de atividades publicadas e corrigidas no celular.
                  </p>
                </div>
                <div className="frag" aria-hidden="true">
                  <div className="card-ui fr-not">
                    <div className="ap-ni new">
                      <span className="m-av o">RC</span>
                      <span>
                        Uma atividade acabou de ser corrigida em <b>Ciências da Natureza</b>.
                        <small>Há 2 horas</small>
                      </span>
                    </div>
                    <div className="ap-ni">
                      <span className="m-av">MS</span>
                      <span>
                        Nova atividade publicada em <b>Língua Portuguesa</b>.
                        <small>Há 6 horas</small>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Perfis: Uma iônica para cada pessoa da escola */}
        <section className="sec" id="perfis">
          <div className="wrap">
            <div className="shead">
              <Heading level={2}>Uma iônica para cada pessoa da escola</Heading>
              <p className="lede">
                Gestão, professores, famílias e estudantes, cada um com o próprio perfil e o que
                precisa ver.
              </p>
            </div>

            <div>
              <UnderlineTabs
                idPrefix="pf"
                ariaLabel="Perfis"
                items={PROFILES.map((p) => p.tab)}
                activeIndex={profileTab}
                onSelect={setProfileTab}
              />
              <div
                key={activeProfile.tab}
                id="pf-p"
                role="tabpanel"
                aria-labelledby={`pf-t${profileTab}`}
                className="pf sw"
              >
                <div className="pf-copy">
                  <Tag>{activeProfile.tag}</Tag>
                  <Heading level={3} scale="h2">
                    {activeProfile.heading}
                  </Heading>
                  <p className="lede">{activeProfile.body}</p>
                  <ul className="checks">
                    {activeProfile.checks.map((item) => (
                      <li key={item}>
                        <Icon name="circle-check" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <ProfileScene index={profileTab} />
              </div>
            </div>
          </div>
        </section>

        {/* Plataforma: Veja a plataforma por dentro */}
        <section className="sec tint" id="plataforma">
          <div className="wrap">
            <div className="shead">
              <Heading level={2}>Veja a plataforma por dentro</Heading>
              <p className="lede">
                Experimente os recortes: eles respondem como a plataforma.
              </p>
            </div>

            <div>
              <UnderlineTabs
                idPrefix="plat"
                ariaLabel="Recursos da plataforma"
                items={PLATFORM_TABS.map((t) => t.title)}
                activeIndex={platformTab}
                onSelect={setPlatformTab}
              />
              <div
                key={activePlatform.key}
                id="plat-p"
                role="tabpanel"
                aria-labelledby={`plat-t${platformTab}`}
                className="tabp sw"
              >
                <div>
                  <PlatformStage shotKey={activePlatform.shot} />
                </div>
                <div className="info">
                  <Heading level={3}>{activePlatform.title}</Heading>
                  <ul className="checks">
                    {activePlatform.checks.map((item) => (
                      <li key={item}>
                        <Icon name="circle-check" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="btns">
                    <Button
                      variant="primary"
                      icon="play"
                      onClick={() =>
                        setModal({ kind: "video", topic: activePlatform.title })
                      }
                    >
                      Ver vídeo de 2 min
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Inteligência iônica (3 recursos: Busca Inteligente, Questões Inteligentes, Plano de Aula com IA) */}
        <section className="sec dark onb" id="ia">
          <div className="wrap">
            <div className="ia-top">
              <div className="shead">
                <Heading level={2}>
                  <span className="ai-t">
                    <SparkIcon className="grad" />
                    Inteligência iônica
                  </span>
                </Heading>
                <p className="lede">
                  IA para professores e gestores, a partir dos materiais FTD. O professor revisa o
                  que a IA gera antes de usar com a turma.
                </p>
              </div>
              <img src={IMG.cena_estudante} alt="" loading="lazy" />
            </div>

            <div className="ia-x">
              <div
                className="ia-list"
                role="tablist"
                aria-label="Funcionalidades de IA"
                aria-orientation="vertical"
              >
                {IA_FEATURES.map((feat, i) => (
                  <InteractiveTrigger
                    key={feat.key}
                    buttonRef={(el) => {
                      iaBtnRefs.current[i] = el;
                    }}
                    className="ia-it"
                    role="tab"
                    id={`ia-t${i}`}
                    ariaSelected={iaTab === i}
                    ariaControls="ia-p"
                    tabIndex={iaTab === i ? 0 : -1}
                    onClick={() => setIaTab(i)}
                    onKeyDown={(e) => handleIaKeyDown(e, i)}
                  >
                    <Icon name={feat.icon} className="ico" />
                    <span>
                      <b>{feat.title}</b>
                      <small>{feat.audience}</small>
                      <em>
                        <span>{feat.desc}</span>
                      </em>
                    </span>
                  </InteractiveTrigger>
                ))}
              </div>

              <div
                key={activeIa.key}
                id="ia-p"
                role="tabpanel"
                aria-labelledby={`ia-t${iaTab}`}
                className="sw"
              >
                <IntelligenceStage featureKey={activeIa.key} />
              </div>
            </div>
          </div>
        </section>

        {/* Depoimentos */}
        <section className="sec">
          <div className="wrap">
            <div className="shead">
              <Heading level={2}>Quem usa conta</Heading>
            </div>
            <div className="grid-cards g3">
              {QUOTES.map((q) => (
                <figure key={q.name} className="quote">
                  <Icon name="quote" className="qi" />
                  <blockquote>“{q.text}”</blockquote>
                  <figcaption className="who">
                    <img src={q.avatar} alt="" width={48} height={48} />
                    <span>
                      <b>{q.name}</b>
                      <span>{q.role}</span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Como levar a iônica para a sua escola */}
        <section className="sec tint">
          <div className="wrap">
            <div className="shead">
              <Heading level={2}>Como levar a iônica para a sua escola</Heading>
            </div>
            <div className="journey">
              <img className="rocket" src={IMG.foguete} alt="" aria-hidden="true" />
              <ol className="steps">
                {JOURNEY_STEPS.map(([stepTitle, stepDesc]) => (
                  <li key={stepTitle} className="step">
                    <div>
                      <Heading level={3}>{stepTitle}</Heading>
                      <p className="muted">{stepDesc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="btns btns-mt">
              <Button variant="primary" onClick={() => setModal({ kind: "demo" })}>
                Agende uma demonstração
              </Button>
            </div>
          </div>
        </section>

        {/* A iônica no celular */}
        <section className="sec lilac" id="app">
          <div className="wrap cel">
            <div className="cel-copy">
              <Heading level={2}>A iônica no celular</Heading>
              <p className="lede">
                Estudantes e famílias acessam livros, atividades e avisos da escola pelo app.
              </p>
              <ul className="cel-f">
                {APP_BENEFITS.map(([iconName, title, desc]) => (
                  <li key={title}>
                    <span className="ico">
                      <Icon name={iconName} />
                    </span>
                    <span>
                      <b>{title}</b>
                      <small>{desc}</small>
                    </span>
                  </li>
                ))}
              </ul>
              <StoreBadges />
            </div>

            <AppPhoneMockup />
          </div>
        </section>

        {/* Integrações e parceiros */}
        <section className="sec">
          <div className="wrap integrations-grid">
            <div className="shead shead-flush">
              <Heading level={2}>Integrações e parceiros</Heading>
              <p className="lede">A iônica se conecta a ferramentas que a escola já usa.</p>
            </div>
            <div className="hub">
              {/* anéis fixos em volta do símbolo da iônica */}
              <svg className="hub-art" viewBox="0 0 100 100" aria-hidden="true">
                <defs>
                  <radialGradient id="hub-glow">
                    <stop offset="45%" className="hub-glow-a" />
                    <stop offset="80%" className="hub-glow-b" />
                    <stop offset="100%" className="hub-glow-a" />
                  </radialGradient>
                </defs>
                <circle className="hub-disc" cx="50" cy="50" r="47" />
                <circle className="hub-ring" cx="50" cy="50" r="38" />
                <circle className="hub-ring inner" cx="50" cy="50" r="24" />
              </svg>
              <div className="hub-core" aria-hidden="true">
                <img src={`${import.meta.env.BASE_URL}assets/68622.svg`} alt="" width={26} height={24} />
              </div>
              {/* parceiros e ligações giram devagar em volta do símbolo; param no hover ou no foco */}
              <div className="hub-spin">
                <svg className="hub-art" viewBox="0 0 100 100" aria-hidden="true">
                  {HUB_POINTS.map(([x, y], idx) => (
                    <g key={idx} className={`hub-link l${idx + 1}`}>
                      <line x1={hubStart(x)} y1={hubStart(y)} x2={x} y2={y} pathLength={100} />
                      <line
                        className="hub-pulse"
                        x1={hubStart(x)}
                        y1={hubStart(y)}
                        x2={x}
                        y2={y}
                        pathLength={100}
                      />
                    </g>
                  ))}
                </svg>
                <ul className="hub-nodes" aria-label="Parceiros conectados à iônica">
                  {PARTNERS.map((partner, idx) => (
                    <li key={partner.name} className={`hub-node n${idx + 1}`}>
                      <InteractiveTrigger
                        className="hub-card"
                        ariaLabel={`${partner.name}. ${partner.desc}`}
                      >
                        <img className={`hub-logo ${partner.key}`} src={partner.src} alt="" />
                      </InteractiveTrigger>
                      <span className="hub-tip" aria-hidden="true">
                        <b>{partner.name}</b>
                        {partner.desc}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Segurança e privacidade */}
        <section className="sec" id="seguranca">
          <div className="wrap split-ilu">
            <div>
              <div className="shead">
                <Heading level={2}>Segurança e privacidade</Heading>
              </div>
              <ul className="safe">
                {SECURITY_ITEMS.map(([iconName, title, desc]) => (
                  <li key={title}>
                    <Icon name={iconName} />
                    <span>
                      <b>{title}</b>
                      <small>{desc}</small>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <img className="ilu3d" src={IMG.gestora_lupa} alt="" loading="lazy" />
          </div>
        </section>

        {/* Perguntas frequentes (Accordion variante FAQ) */}
        <section className="sec tint" id="faq">
          <div className="wrap faq">
            <div className="side">
              <Heading level={2}>Perguntas frequentes</Heading>
              <p className="muted">Não achou sua dúvida?</p>
              <LinkAction
                href="https://centraldeajuda.souionica.com.br/"
                external
                className="btn ter"
              >
                Mais respostas na Central de ajuda
                <Icon name="external" />
              </LinkAction>
            </div>
            <div className="accs">
              {FAQ_ITEMS.map(([q, a], idx) => (
                <FaqAccordionItem
                  key={q}
                  question={q}
                  answer={a}
                  open={!!openFaqs[idx]}
                  onToggle={() =>
                    setOpenFaqs((prev) => ({ ...prev, [idx]: !prev[idx] }))
                  }
                />
              ))}
            </div>
          </div>
        </section>

        {/* Card final CTA */}
        <section className="sec final-band">
          <div className="wrap">
            <div className="band onb">
              <div className="copy">
                <Heading level={2}>Veja a iônica funcionando na sua escola</Heading>
                <p>Demonstração guiada com um consultor FTD.</p>
                <div className="btns stack">
                  <Button
                    buttonRef={finalCtaRef}
                    variant="primary"
                    onClick={() => setModal({ kind: "demo" })}
                  >
                    Agende uma demonstração
                  </Button>
                  <Button
                    variant="secondary"
                    icon="whatsapp"
                    onClick={() =>
                      showToast(
                        "No site publicado, este botão abre a conversa com a FTD no WhatsApp.",
                      )
                    }
                  >
                    Falar no WhatsApp
                  </Button>
                </div>
              </div>
              <img className="c3d" src={IMG.cena_gestor} alt="" loading="lazy" />
            </div>
          </div>
        </section>
      </main>

      {/* Rodapé */}
      <footer ref={footerRef} className="ftr">
        <div className="ftr-full">
          <div className="wrap">
            <div className="brand">
              <LinkAction className="logo" href="#top" ariaLabel="iônica, início da página">
                <IonicaLogo />
              </LinkAction>
              <p>
                Plataforma digital da FTD Educação.
                <br />
                Central de Relacionamento 0800 772 2300.
                <br />
                Segunda a sexta, das 8h às 18h.
              </p>
              <StoreBadges />
            </div>

            <div className="cols">
              <div>
                <Heading level={4} scale="ftr">
                  Nesta página
                </Heading>
                <LinkAction href="#perfis" className="ftr-link">
                  Perfis
                </LinkAction>
                <LinkAction href="#plataforma" className="ftr-link">
                  Plataforma
                </LinkAction>
                <LinkAction href="#ia" className="ftr-link">
                  Inteligência iônica
                </LinkAction>
                <LinkAction href="#app" className="ftr-link">
                  App iônica
                </LinkAction>
              </div>

              <div>
                <Heading level={4} scale="ftr">
                  Confiança
                </Heading>
                <LinkAction href="#seguranca" className="ftr-link">
                  Segurança e privacidade
                </LinkAction>
                <LinkAction href="#faq" className="ftr-link">
                  Perguntas frequentes
                </LinkAction>
                <LinkAction href="https://ftd.com.br" external className="ftr-link">
                  FTD Educação
                </LinkAction>
              </div>

              <div>
                <Heading level={4} scale="ftr">
                  Ajuda
                </Heading>
                <LinkAction
                  href="https://centraldeajuda.souionica.com.br/"
                  external
                  className="ftr-link"
                >
                  Central de ajuda
                </LinkAction>
                <span className="ftr-phone">0800 772 2300</span>
              </div>
            </div>

            <p className="legal">
              <span>Privacidade e proteção de dados</span>
              <span>Termos de uso</span>
              <span>Cookies</span>
              <span>© FTD Educação</span>
            </p>
          </div>
        </div>
      </footer>

      {/* Barra CTA fixa mobile */}
      <div className={`mcta${mobileCtaVisible ? " on" : ""}`} aria-hidden={!mobileCtaVisible}>
        <Button
          variant="primary"
          tabIndex={mobileCtaVisible ? 0 : -1}
          onClick={() => setModal({ kind: "demo" })}
        >
          Agende uma demonstração
        </Button>
      </div>

      {/* Botão flutuante de atendimento */}
      <SupportFab onToast={showToast} showBackToTop={backToTopVisible} />

      {/* Modais */}
      <AppModals modal={modal} onClose={() => setModal(null)} onOpenModal={setModal} />

      {/* Toast */}
      {toastShown && (
        <div className={`toast${toastClosing ? " closing" : ""}`} role="status">
          {toastShown}
        </div>
      )}
    </div>
  );
}
