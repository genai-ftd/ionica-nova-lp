import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { IMG, ImageKey } from "@/data/images";
import { Icon, InteractiveTrigger, IonicaLogo, SparkIcon, SvIcon } from "@/components/ions/primitives";
import AppHomeScreen, { AppTheme } from "@/components/AppHomeScreen";
import ResponsiveImg from "@/components/ResponsiveImg";

const PER = ["15 dias", "30 dias", "90 dias", "Tudo"] as const;
const RELC = ["Língua Portuguesa", "Matemática", "Ciências", "História"] as const;
const RELD: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [
    [3, 82],
    [2, 48],
    [2, 71],
    [1, 64],
  ],
  [
    [12, 78],
    [10, 55],
    [9, 74],
    [6, 66],
  ],
  [
    [34, 76],
    [29, 61],
    [25, 79],
    [18, 70],
  ],
  [
    [52, 77],
    [44, 63],
    [39, 80],
    [27, 72],
  ],
];

export const BOOKS: ReadonlyArray<readonly [ImageKey, string, string]> = [
  ["livro_atlas", "Atlas Geográfico", "5,7 MB"],
  ["livro_minidicionario", "Minidicionário da Língua Portuguesa", "3,2 MB"],
  ["livro_olho_vivo", "Olho vivo, olho mágico", "4,1 MB"],
  ["livro_composicoes", "Algumas composições", "2,8 MB"],
];

export function lvl(v: number): "ok" | "md" | "lo" {
  return v >= 70 ? "ok" : v >= 50 ? "md" : "lo";
}

function avgOf(d: ReadonlyArray<readonly [number, number]>): number {
  return Math.round(d.reduce((s, x) => s + x[1], 0) / d.length);
}

/** No celular as demonstrações ficam paradas: menos trabalho para o aparelho durante o carregamento. */
const STILL_QUERY = "(prefers-reduced-motion: reduce), (max-width: 699px)";

function subscribeStill(onChange: () => void) {
  const mq = window.matchMedia(STILL_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** O HTML gerado no build sai parado; no navegador vale a tela de quem abriu. */
function useStillDemo(): boolean {
  return useSyncExternalStore(
    subscribeStill,
    () => window.matchMedia(STILL_QUERY).matches,
    () => true,
  );
}

function DemoControls({
  paused,
  visible,
  onToggle,
}: {
  paused: boolean;
  visible: boolean;
  onToggle: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  if (!visible) return null;
  return (
    <InteractiveTrigger className="demo-ctl" ariaPressed={paused} onClick={onToggle}>
      {paused ? (
        <>
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M3 1.5v9l7.5-4.5z" fill="currentColor" />
          </svg>
          Retomar demonstração
        </>
      ) : (
        <>
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" fill="currentColor" />
          </svg>
          Pausar demonstração
        </>
      )}
    </InteractiveTrigger>
  );
}

function AnimatedCursor({
  active,
  pressing,
  pos,
}: {
  active: boolean;
  pressing: boolean;
  pos: { x: string; y: string };
}) {
  return (
    <div
      className={`cursor${active ? " on" : ""}${pressing ? " press" : ""}`}
      style={{ "--cur-x": pos.x, "--cur-y": pos.y } as React.CSSProperties}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M5 2.5l14.5 9-6.6 1.5-3.3 6.5z"
          fill="var(--n1050)"
          stroke="var(--n50)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/** Texto de chip com versão curta para telas pequenas (até 379 px); só uma fica visível por vez. */
function FitText({ full, short }: { full: string; short: string }) {
  return (
    <span className="fit">
      <span className="fit-full">{full}</span>
      <span className="fit-short">{short}</span>
    </span>
  );
}

export function NotifSatellite({
  title,
  subtitle,
  className = "",
}: {
  title: React.ReactNode;
  subtitle: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`sat notif${className ? ` ${className}` : ""}`}>
      <span className="ap">
        <IonicaLogo decorative />
      </span>
      <span>
        <b>{title}</b>
        <small>{subtitle}</small>
      </span>
      <small className="t">agora</small>
    </div>
  );
}

/* ---------- Hero: Card de Indicadores Interativo + Donut + Chips + Astronauta 3D ---------- */
/** `schools`: número de escolas vindo do back-office, para o topo não divergir da faixa de números. */
export function HeroIndicatorsStage({ schools = "+10 mil" }: { schools?: string }) {
  const reduced = useStillDemo();
  const [periodIdx, setPeriodIdx] = useState(1);
  const [displayRows, setDisplayRows] = useState<Array<[number, number]>>(() =>
    RELD[1].map(([n, p]) => [n, p]),
  );
  const [displayAvg, setDisplayAvg] = useState(() => avgOf(RELD[1]));
  const [indStyle, setIndStyle] = useState<{ w: string; x: string }>({ w: "0px", x: "0px" });

  const artRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [inView, setInView] = useState(true);
  const [paused, setPaused] = useState(false);
  const [userStopped, setUserStopped] = useState(false);
  const [cursorActive, setCursorActive] = useState(false);
  const [cursorPress, setCursorPress] = useState(false);
  const [pressedIdx, setPressedIdx] = useState<number | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: string; y: string }>({ x: "70%", y: "70%" });

  const syncIndicator = useCallback((idx: number) => {
    const btn = btnRefs.current[idx];
    if (!btn) return;
    setIndStyle({ w: `${btn.offsetWidth}px`, x: `${btn.offsetLeft}px` });
  }, []);

  useEffect(() => {
    syncIndicator(periodIdx);
    const onResize = () => syncIndicator(periodIdx);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [periodIdx, syncIndicator]);

  // Tween values when periodIdx changes
  const prevTargetRef = useRef(1);
  useEffect(() => {
    const fromData = RELD[prevTargetRef.current];
    const toData = RELD[periodIdx];
    const fromAvg = avgOf(fromData);
    const toAvg = avgOf(toData);
    prevTargetRef.current = periodIdx;

    if (reduced) {
      setDisplayRows(toData.map(([n, p]) => [n, p]));
      setDisplayAvg(toAvg);
      return;
    }

    let rafId = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 700);
      const e = 1 - Math.pow(1 - p, 3);
      setDisplayRows(
        toData.map(([tn, tp], i) => [
          Math.round(fromData[i][0] + (tn - fromData[i][0]) * e),
          Math.round(fromData[i][1] + (tp - fromData[i][1]) * e),
        ]),
      );
      setDisplayAvg(Math.round(fromAvg + (toAvg - fromAvg) * e));
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [periodIdx, reduced]);

  // IntersectionObserver for autoplay
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setInView(entry.isIntersecting));
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Subtle pointer parallax on desktop
  useEffect(() => {
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      const a = artRef.current;
      if (!a) return;
      const r = a.getBoundingClientRect();
      if (r.bottom < 0) return;
      const px = ((e.clientX - (r.left + r.width / 2)) / window.innerWidth).toFixed(3);
      const py = ((e.clientY - (r.top + r.height / 2)) / window.innerHeight).toFixed(3);
      a.style.setProperty("--px", px);
      a.style.setProperty("--py", py);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, [reduced]);

  // Autoplay loop matching HTML
  useEffect(() => {
    if (reduced || userStopped || paused || !inView) {
      if (paused || userStopped) setCursorActive(false);
      return;
    }
    let cancelled = false;
    const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));
    const sequence = [2, 3, 0, 1];

    (async () => {
      let step = 0;
      while (!cancelled) {
        await sleep(2200);
        if (cancelled) break;
        const targetIdx = sequence[step % sequence.length];
        step += 1;
        const st = stageRef.current;
        const btn = btnRefs.current[targetIdx];
        if (!st || !btn) continue;
        const a = st.getBoundingClientRect();
        const b = btn.getBoundingClientRect();
        setCursorPos({
          x: `${b.left - a.left + Math.min(b.width * 0.6, 40)}px`,
          y: `${b.top - a.top + b.height * 0.55}px`,
        });
        setCursorActive(true);
        await sleep(850);
        if (cancelled) break;
        setCursorPress(true);
        setPressedIdx(targetIdx);
        await sleep(130);
        if (cancelled) break;
        setCursorPress(false);
        setPressedIdx(null);
        setPeriodIdx(targetIdx);
        await sleep(150);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reduced, userStopped, paused, inView]);

  const targetAvg = avgOf(RELD[periodIdx]);

  const stopOnUserAction = () => {
    if (!userStopped) {
      setUserStopped(true);
      setCursorActive(false);
    }
  };

  return (
    <div ref={artRef} className="art shotart">
      <div
        className="shot astrohero pinsat has-donut"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false);
        }}
        onPointerDown={(e) => {
          if (!(e.target as HTMLElement).closest(".demo-ctl")) stopOnUserAction();
        }}
        onKeyDown={(e) => {
          if (!(e.target as HTMLElement).closest(".demo-ctl")) stopOnUserAction();
        }}
      >
        <div ref={stageRef} className="stage has-cw">
          <div className="cw">
            {/* Camada do meio: a mão cobre só o canto vazio do painel; o índice e as etiquetas passam na frente */}
            <span className={`astro${paused ? " still" : ""}`} aria-hidden="true">
              {/* No celular a ilustração não aparece, então também não é baixada */}
              <picture>
                <source media="(max-width: 699px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
                <img src={IMG.astronautaFlutuando} alt="" width={1024} height={640} />
              </picture>
            </span>
            <div
              className="comp w-330"
              role="group"
              aria-label="Demonstração interativa: índice de acerto por componente curricular"
            >
              <div className="c-h">
                <b>Indicadores</b>
                <small>Atualizado hoje, 08:12</small>
              </div>
              <div
                className="m-seg"
                data-unmeasured={indStyle.w === "0px" || undefined}
                style={{ "--ind-w": indStyle.w, "--ind-x": indStyle.x } as React.CSSProperties}
              >
                {PER.map((label, i) => (
                  <InteractiveTrigger
                    key={label}
                    buttonRef={(el) => {
                      btnRefs.current[i] = el;
                    }}
                    className={`m-seg-btn${pressedIdx === i ? " pressed" : ""}`}
                    ariaPressed={periodIdx === i}
                    onClick={() => {
                      stopOnUserAction();
                      setPeriodIdx(i);
                    }}
                  >
                    {label}
                  </InteractiveTrigger>
                ))}
                <i className="ind" aria-hidden="true" />
              </div>
              <div className="m-tbl">
                <div className="m-tr m-th">
                  <span>Componente curricular</span>
                  <span>Corrigidas</span>
                  <span>Acerto</span>
                </div>
                {RELC.map((compName, i) => {
                  const [corr, pct] = displayRows[i];
                  const finalPct = RELD[periodIdx][i][1];
                  return (
                    <div key={compName} className="m-tr">
                      <span>{compName}</span>
                      <span>{corr}</span>
                      <span>
                        <b className={`pill ${lvl(finalPct)}`}>{pct}%</b>
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="m-leg">
                <span>
                  <i className="ok" />
                  Força
                </span>
                <span>
                  <i className="md" />
                  Atenção
                </span>
                <span>
                  <i className="lo" />
                  Fragilidade
                </span>
              </div>
            </div>

            <div className="sat donut">
              <svg viewBox="0 0 36 36" aria-hidden="true">
                <circle cx="18" cy="18" r="15.9" className="trk" />
                <circle
                  cx="18"
                  cy="18"
                  r="15.9"
                  pathLength={100}
                  className="val"
                  style={{ "--v": targetAvg } as React.CSSProperties}
                />
              </svg>
              <div>
                <small>Índice de acerto da turma</small>
                <b>{displayAvg}%</b>
              </div>
            </div>

            <ul className="hcs" aria-label="A iônica em números">
              <li className="sat chip-pill hc hc1">
                <Icon name="circle-check" />
                <span>
                  <b>{schools}</b> escolas
                </span>
              </li>
              <li className="sat chip-pill hc hc2">
                <Icon name="circle-check" />
                <span>
                  <b>+14 mil</b> livros digitais
                </span>
              </li>
              <li className="sat chip-pill hc hc3">
                <Icon name="circle-check" />
                <span>
                  <b>Infantil ao Médio</b> toda a Educação Básica
                </span>
              </li>
            </ul>
          </div>

          <AnimatedCursor active={cursorActive} pressing={cursorPress} pos={cursorPos} />
        </div>
      </div>
    </div>
  );
}

/* ---------- Perfis: Foto real em 2 camadas sobrepondo cards de UI flutuantes ---------- */
const PROFILE_PHOTO_CFG = [
  {
    k: "g",
    bg: "pf_g_bg",
    cut: "pf_g_cut",
    c: ["L M", "tk g-tk mob mL", "R B mob-top tk"],
  },
  {
    k: "p",
    bg: "pf_p_bg",
    cut: "pf_p_cut",
    c: ["tk p-tk1", "L B mob mL", "tk p-tk2 mob-top"],
  },
  {
    k: "f",
    bg: "pf_f_bg",
    cut: "pf_f_cut",
    c: ["R T-fam tk", "R B mob mL", "L M mob-fam tk-mob"],
  },
  {
    k: "e",
    bg: "pf_e_bg",
    cut: "pf_e_cut",
    c: ["tk e-tk mob-top-left", "R M2", "L B mob mL"],
  },
] as const;

export function ProfileScene({ index }: { index: number }) {
  const cfg = PROFILE_PHOTO_CFG[index];

  const renderSatellites = () => {
    if (index === 0) {
      return (
        <>
          <div className={`sat chip-pill pfs p1 ${cfg.c[0]}`}>
            <Icon name="chart-line" /> 8º ano B · 92% de entregas
          </div>
          <NotifSatellite
            title="Relatório atualizado"
            subtitle={<FitText full="Desempenho · hoje, 08:12" short="Desempenho · hoje" />}
            className={`pfs p2 ${cfg.c[1]}`}
          />
          <div className={`sat chip-pill pfs p3 ${cfg.c[2]}`}>
            <FitText full="Matemática" short="Mat." /> <b className="pill md">55%</b>
          </div>
        </>
      );
    }
    if (index === 1) {
      return (
        <>
          <NotifSatellite
            title="Atividade entregue"
            subtitle="Frações equivalentes · 24 de 24"
            className={`pfs p1 ${cfg.c[0]}`}
          />
          <div className={`sat chip-pill pfs p2 ${cfg.c[1]}`}>
            <SparkIcon /> <FitText full="Plano de aula criado com IA" short="Plano de aula com IA" />
          </div>
          <div className={`sat chip-pill pfs p3 ${cfg.c[2]}`}>
            <Icon name="list-check" /> <FitText full="3 questões do Banco" short="3 questões" />
          </div>
        </>
      );
    }
    if (index === 2) {
      return (
        <>
          <NotifSatellite
            title="Atividade corrigida"
            subtitle="Ciências da Natureza · nota 9,0"
            className={`pfs p1 ${cfg.c[0]}`}
          />
          <NotifSatellite
            title={<FitText full="Nova atividade publicada" short="Nova atividade" />}
            subtitle={<FitText full="Língua Portuguesa · 8º ano B" short="Português · 8º ano B" />}
            className={`pfs p2 ${cfg.c[1]}`}
          />
          <div className={`sat chip-pill pfs p3 ${cfg.c[2]}`}>
            <Icon name="chart" /> <FitText full="Notas do 2º bimestre" short="Notas" />
          </div>
        </>
      );
    }
    return (
      <>
        <div className={`sat due pfs p1 ${cfg.c[0]}`}>
          <small>
            <FitText full="Entrega para 08/10" short="Até 08/10" />
          </small>
          <b>
            <FitText full="Frações equivalentes" short="Frações" />
          </b>
          <span className="pill lo">
            <FitText full="Faltam 2 horas" short="2 horas" />
          </span>
        </div>
        <div className={`sat chip-pill pfs p2 ${cfg.c[1]}`}>
          <SvIcon name="phone" /> Atlas Geográfico baixado
        </div>
        <div className={`sat chip-pill pfs p3 ${cfg.c[2]}`}>
          <Icon name="bell" /> <FitText full="Atividade corrigida · nota 9,0" short="Corrigida · nota 9,0" />
        </div>
      </>
    );
  };

  return (
    <div className={`pf-art photo ph-${cfg.k}`}>
      <div className="ph">
        <ResponsiveImg k={cfg.bg} className="bg" />
      </div>
      <div className="ph cut" aria-hidden="true">
        <ResponsiveImg k={cfg.cut} className="ct" />
      </div>
      {renderSatellites()}
    </div>
  );
}

/* ---------- Veja a plataforma por dentro (5 recortes) ---------- */
function ActivityDemoStage() {
  const reduced = useStillDemo();
  const [questions, setQuestions] = useState<Array<{ code: string; text: string; isNew?: boolean }>>([
    {
      code: "EF06MA07",
      text: "Usando frações equivalentes, compare os pares de frações e escreva > ou < entre elas.",
    },
  ]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [userStopped, setUserStopped] = useState(false);
  const [cursorActive, setCursorActive] = useState(false);
  const [cursorPress, setCursorPress] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: "70%", y: "70%" });

  const stageRef = useRef<HTMLDivElement>(null);
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const srcBtnRef = useRef<HTMLButtonElement>(null);

  const addQuestion = useCallback(() => {
    setMenuOpen(false);
    setQuestions((prev) => {
      const n = prev.length + 1;
      if (n > 3) return prev;
      return [
        ...prev,
        {
          code: `EF06MA0${n + 6}`,
          text:
            n === 2
              ? "Ana comeu 3/6 de uma pizza e Bia comeu 1/2. Quem comeu mais? Explique usando frações equivalentes."
              : "Simplifique a fração 12/18 até a forma irredutível.",
          isNew: true,
        },
      ];
    });
  }, []);

  useEffect(() => {
    if (reduced || userStopped || paused) {
      setCursorActive(false);
      return;
    }
    let cancelled = false;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

    const moveAndClick = async (el: HTMLElement | null, action: () => void) => {
      const st = stageRef.current;
      if (!st || !el) return;
      const a = st.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      setCursorPos({
        x: `${b.left - a.left + Math.min(b.width * 0.6, 40)}px`,
        y: `${b.top - a.top + b.height * 0.55}px`,
      });
      setCursorActive(true);
      await sleep(850);
      if (cancelled) return;
      setCursorPress(true);
      await sleep(130);
      if (cancelled) return;
      setCursorPress(false);
      action();
      await sleep(150);
    };

    (async () => {
      while (!cancelled) {
        await sleep(2200);
        if (cancelled) break;
        await moveAndClick(addBtnRef.current, () => setMenuOpen(true));
        await sleep(700);
        if (cancelled) break;
        await moveAndClick(srcBtnRef.current, () => addQuestion());
        await sleep(2800);
        if (cancelled) break;
        setQuestions((prev) => prev.slice(0, 1));
        setMenuOpen(false);
        await sleep(400);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reduced, userStopped, paused, addQuestion]);

  const stopAuto = () => {
    if (!userStopped) {
      setUserStopped(true);
      setCursorActive(false);
    }
  };

  return (
    <div
      className="shot pinsat"
      onPointerDown={(e) => {
        if (!(e.target as HTMLElement).closest(".demo-ctl")) stopAuto();
      }}
    >
      <div ref={stageRef} className="stage has-cw">
        <div className="cw">
          <div
            className="comp w-320"
            role="group"
            aria-label="Demonstração interativa: montagem de atividade"
          >
            <div className="c-h">
              <b>Atividade · Frações equivalentes</b>
              <small>6º ano B</small>
            </div>
            <div className="a-list">
              {questions.map((q, idx) => (
                <div key={q.code} className={`a-q${q.isNew ? " new" : ""}`}>
                  <i className="a-n">{idx + 1}</i>
                  <span>
                    <span className="b-tags">
                      <SvIcon name="heart" />
                      <i className="nt">Banco de questões</i>
                      <small>{q.code}</small>
                    </span>
                    {q.text}
                    <span className="a-ft">
                      <small>
                        <SvIcon name="trash" /> Remover
                      </small>
                      <small>
                        <SvIcon name="eye" /> Mostrar questão
                      </small>
                    </span>
                  </span>
                </div>
              ))}
            </div>
            <div className="a-add">
              <InteractiveTrigger
                buttonRef={addBtnRef}
                className="a-btn"
                onClick={() => {
                  stopAuto();
                  setMenuOpen((o) => !o);
                }}
              >
                <SvIcon name="plusc" /> Adicionar questões
              </InteractiveTrigger>
              {menuOpen && (
                <div className="a-menu">
                  <span>Minhas questões</span>
                  <InteractiveTrigger
                    buttonRef={srcBtnRef}
                    className="a-menu-btn"
                    onClick={() => {
                      stopAuto();
                      addQuestion();
                    }}
                  >
                    Banco de questões
                  </InteractiveTrigger>
                  <span>Criar questão</span>
                </div>
              )}
            </div>
          </div>

          <div className="sat due">
            <small>Entrega para 08/10</small>
            <b>Frações equivalentes</b>
            <span className="pill lo">Faltam 2 horas</span>
          </div>
        </div>

        <AnimatedCursor active={cursorActive} pressing={cursorPress} pos={cursorPos} />
        <DemoControls
          paused={paused}
          visible={!reduced && !userStopped}
          onToggle={(e) => {
            e.stopPropagation();
            setPaused((p) => !p);
          }}
        />
      </div>
    </div>
  );
}

export function PlatformStage({ shotKey }: { shotKey: string }) {
  if (shotKey === "biblioteca") {
    return (
      <div className="shot pinsat">
        <div className="stage or has-cw">
          <div className="cw">
            <div className="comp w-300" role="img" aria-label="Recorte ilustrativo: biblioteca no app">
              <div className="m-shelf">
                <b>Livros · Acessados recentemente</b>
                <small>
                  Mais <SvIcon name="down" />
                </small>
              </div>
              <div className="ap-covers">
                {BOOKS.slice(0, 3).map(([k]) => (
                  <img key={k} className="bk" src={IMG[k]} alt="" loading="lazy" />
                ))}
              </div>
            </div>
            <div className="sat chip-pill">
              <SvIcon name="phone" /> Baixado · 5,7 MB
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (shotKey === "aula") {
    return (
      <div className="shot pinsat">
        <div className="stage pk has-cw">
          <div className="cw">
            <div className="comp w-300" role="img" aria-label="Recorte ilustrativo: aula ao vivo">
              <div className="m-video">
                <Icon name="teacher" />
                <em>Ciências · 7º ano B</em>
              </div>
              <div className="c-h">
                <span>
                  <b>Aula ao vivo</b>
                  <br />
                  <small>Prof. Carla · 14h</small>
                </span>
                <span className="m-btn">Entrar na aula</span>
              </div>
            </div>
            <div className="sat chip-pill">
              <i className="live" aria-hidden="true" />
              Ao vivo · 24 estudantes
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (shotKey === "atividade") {
    return <ActivityDemoStage />;
  }

  if (shotKey === "geral") {
    const rows: ReadonlyArray<readonly [string, string, number, "ok" | "md"]> = [
      ["Componente curricular", "Língua Portuguesa", 53, "md"],
      ["Tópicos", "Fusos horários", 67, "md"],
      ["Objetivos de aprendizagem", "EF06GE03", 82, "ok"],
    ];
    return (
      <div className="shot">
        <div className="stage or">
          <div
            className="comp w-300"
            role="img"
            aria-label="Recorte ilustrativo: indicadores por componente, tópico e objetivo"
          >
            {rows.map(([h, v, p, c]) => (
              <div key={h} className="c-ind">
                <small>
                  {h} <Icon name="circle-info" />
                </small>
                <span>
                  <b>{v}</b>
                  <b className={`pill ${c}`}>{p}%</b>
                  <SvIcon name="down" />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (shotKey === "comunicacao") {
    const items = [
      ["Reunião de pais", "Quinta, 19h", ""],
      ["Passeio ao museu", "Autorização até sexta", "o"],
    ] as const;
    return (
      <div className="shot">
        <div className="stage or">
          <div className="comp w-280" role="img" aria-label="Recorte ilustrativo: recados da escola">
            <div className="c-h">
              <b>Recados</b>
            </div>
            {items.map(([t, s, tone]) => (
              <div key={t} className="m-row">
                <span className={`m-av${tone ? ` ${tone}` : ""}`}>
                  <Icon name="bell" />
                </span>
                <span>
                  <b>{t}</b>
                  <br />
                  <small>{s}</small>
                </span>
                <span />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // app-tela
  return (
    <div className="shot">
      <div className="stage or has-appw">
        <div className="appw">
          <div className="app-card" role="img" aria-label="Tela ilustrativa do app iônica: início">
            <div className="ap-top">
              <IonicaLogo className="wl" decorative />
              <span className="ap-bell">
                <Icon name="bell" />
                <em>2</em>
              </span>
              <span className="m-av">AS</span>
            </div>
            <div className="ap-body">
              <b className="ap-h">Livros</b>
              <small className="ap-s">Acessados recentemente</small>
              <div className="ap-covers">
                {BOOKS.slice(0, 3).map(([k]) => (
                  <img key={k} className="bk" src={IMG[k]} alt="" loading="lazy" />
                ))}
              </div>
              <span className="ap-out">Acessar</span>
              <b className="ap-h2">
                Atividades <small>(06/05 a 10/05)</small>
              </b>
              <div className="ap-kpi">
                <b>5</b>
                <span>
                  atividades
                  <br />
                  publicadas
                </span>
              </div>
              <div className="ap-2">
                <span>
                  <small>Pendentes</small>
                  <b>2</b>
                </span>
                <span>
                  <small>Entregues</small>
                  <b>3</b>
                </span>
              </div>
            </div>
            <div className="ap-nav">
              {(
                [
                  ["home", "Início"],
                  ["student", "Cursos"],
                  ["book", "Materiais"],
                  ["gear", "Ajustes"],
                ] as const
              ).map(([icName, label]) => (
                <span key={label} className={label === "Início" ? "on" : ""}>
                  <Icon name={icName} />
                  <small>{label}</small>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <NotifSatellite
        title="Nova atividade publicada"
        subtitle="Língua Portuguesa · 8º ano B"
        className="shot-sat-bottom"
      />
    </div>
  );
}

/* ---------- Inteligência iônica (3 recursos: Busca Inteligente, Questões Inteligentes, Plano de Aula com IA) ---------- */
const FULL_BUSCA_ANSWER =
  "Fusos horários são faixas da superfície da Terra que seguem o mesmo horário. Cada fuso corresponde a 15 graus de longitude, ou uma hora de diferença.";

const QIA_SETS: ReadonlyArray<ReadonlyArray<string>> = [
  [
    "Escreva três frações equivalentes a 2/3 e explique como encontrou cada uma.",
    "Represente 3/4 e 6/8 em barras e diga se são equivalentes.",
  ],
  [
    "Compare 2/5 e 4/10 usando o mesmo denominador.",
    "Ordene 1/3, 1/2 e 1/6 do menor para o maior.",
  ],
];

function BuscaInteligenteDemo() {
  const reduced = useStillDemo();
  const [showQuery, setShowQuery] = useState(true);
  const [showAns, setShowAns] = useState(true);
  const [streamText, setStreamText] = useState(FULL_BUSCA_ANSWER);
  const [showResultsHeader, setShowResultsHeader] = useState(true);
  const [showResultsBooks, setShowResultsBooks] = useState(true);
  const [paused, setPaused] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(FULL_BUSCA_ANSWER).catch(() => undefined);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  useEffect(() => {
    if (reduced || paused) return;
    let cancelled = false;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const words = FULL_BUSCA_ANSWER.split(" ");

    (async () => {
      while (!cancelled) {
        await sleep(3200);
        if (cancelled) break;
        setShowQuery(false);
        setShowAns(false);
        setShowResultsHeader(false);
        setShowResultsBooks(false);
        setStreamText("");
        await sleep(600);
        if (cancelled) break;
        setShowQuery(true);
        await sleep(700);
        if (cancelled) break;
        setShowAns(true);
        for (let i = 1; i <= words.length; i += 1) {
          if (cancelled) break;
          setStreamText(words.slice(0, i).join(" "));
          await sleep(60);
        }
        if (cancelled) break;
        setShowResultsHeader(true);
        await sleep(260);
        if (cancelled) break;
        setShowResultsBooks(true);
        await sleep(2600);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reduced, paused]);

  const results = [
    ["Fusos horários no Brasil", "Estudante", "Pág. 24"],
    ["Movimentos da Terra", "Professor(a)", "Pág. 18"],
    ["Mapa-múndi político", "Estudante", "Pág. 40"],
  ] as const;

  return (
    <div className="shot" onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false);
      }}>
      <div className="stage">
        <div
          className="comp w-340"
          role="group"
          aria-label="Demonstração interativa: Busca Inteligente"
        >
          <div className="c-h">
            <b className="c-ai">
              <SparkIcon /> Busca Inteligente <em>BETA</em>
            </b>
          </div>
          {showQuery && <div className="b-q">O que são fusos horários?</div>}
          {showAns && (
            <div className="b-ans">
              <p>{streamText}</p>
              <InteractiveTrigger
                className="b-copy"
                ariaLabel={copied ? "Resposta copiada" : "Copiar resposta"}
                title={copied ? "Copiado" : "Copiar resposta"}
                onClick={handleCopy}
              >
                {copied ? <Icon name="check" /> : <SvIcon name="copy" />}
              </InteractiveTrigger>
            </div>
          )}
          {showResultsHeader && (
            <p className="b-h">Existem 5 resultados sobre esse tema em seus materiais</p>
          )}
          {showResultsBooks && (
            <div className="b-books">
              {results.map(([title, aud, pg]) => (
                <span key={title} className="b-book">
                  <img className="bk bk-top" src={IMG.livro_atlas} alt="" loading="lazy" />
                  <b>{title}</b>
                  <span className="b-tags">
                    <i className={aud === "Estudante" ? "nt" : ""}>{aud}</i>
                    <i className="or">{pg}</i>
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const HEART_SHAPE =
  "M4.67152 2.91724C5.32274 2.73126 6.0057 2.68017 6.67738 2.76685C7.34922 2.85361 7.99699 3.07575 8.57973 3.42114C9.13036 3.74752 9.61091 4.17837 9.99867 4.68677C10.1313 4.51242 10.2769 4.34464 10.4362 4.18579H10.4371C11.3639 3.27092 12.6124 2.75497 13.9147 2.74927C15.2172 2.74368 16.4702 3.24935 17.4049 4.15649C18.3395 5.06361 18.8822 6.30077 18.9157 7.60278C18.9489 8.90467 18.4704 10.1686 17.5836 11.1223L17.5817 11.1243L11.0905 17.6204C10.9474 17.7634 10.7764 17.8769 10.5895 17.9543C10.4027 18.0316 10.2018 18.0715 9.99965 18.0715C9.79739 18.0715 9.59667 18.0318 9.40981 17.9543C9.22294 17.8769 9.05286 17.7634 8.90981 17.6204L2.41469 11.1252C2.39651 11.1064 2.37943 11.086 2.36293 11.0657C1.90622 10.5658 1.55553 9.97784 1.33363 9.33813C1.11179 8.69834 1.02274 8.01937 1.07191 7.34399C1.12117 6.66866 1.30852 6.01026 1.62074 5.40942C1.93307 4.8086 2.36488 4.27726 2.8893 3.84888C3.41376 3.4206 4.02048 3.10329 4.67152 2.91724Z";

function QuestoesInteligentesDemo() {
  const reduced = useStillDemo();
  const [genRound, setGenRound] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Record<number, boolean>>({});
  // Pelo enunciado, não pela posição: o favorito continua na questão depois de gerar outras
  const [favs, setFavs] = useState<Record<string, boolean>>({});
  const [paused, setPaused] = useState(false);
  const [userStopped, setUserStopped] = useState(false);
  const [cursorActive, setCursorActive] = useState(false);
  const [cursorPress, setCursorPress] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: "70%", y: "70%" });

  const stageRef = useRef<HTMLDivElement>(null);
  const genBtnRef = useRef<HTMLButtonElement>(null);
  const firstSelRef = useRef<HTMLLabelElement>(null);
  const favRef = useRef<HTMLButtonElement>(null);

  const triggerGenerate = useCallback(() => {
    setLoading(true);
    setSelected({});
    setTimeout(
      () => {
        setGenRound((g) => g + 1);
        setLoading(false);
      },
      reduced ? 0 : 1100,
    );
  }, [reduced]);

  useEffect(() => {
    if (reduced || userStopped || paused) {
      setCursorActive(false);
      return;
    }
    let cancelled = false;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

    const moveAndClick = async (el: HTMLElement | null, action: () => void) => {
      const st = stageRef.current;
      if (!st || !el) return;
      const a = st.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      setCursorPos({
        x: `${b.left - a.left + Math.min(b.width * 0.6, 40)}px`,
        y: `${b.top - a.top + b.height * 0.55}px`,
      });
      setCursorActive(true);
      await sleep(850);
      if (cancelled) return;
      setCursorPress(true);
      await sleep(130);
      if (cancelled) return;
      setCursorPress(false);
      action();
      await sleep(150);
    };

    (async () => {
      while (!cancelled) {
        await sleep(2400);
        if (cancelled) break;
        await moveAndClick(genBtnRef.current, triggerGenerate);
        await sleep(2000);
        if (cancelled) break;
        await moveAndClick(firstSelRef.current, () =>
          setSelected((prev) => ({ ...prev, 0: !prev[0] })),
        );
        await sleep(700);
        if (cancelled) break;
        await moveAndClick(favRef.current, () => favRef.current?.click());
        await sleep(2400);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reduced, userStopped, paused, triggerGenerate]);

  const stopAuto = () => {
    if (!userStopped) {
      setUserStopped(true);
      setCursorActive(false);
    }
  };

  const items = QIA_SETS[(genRound - 1) % QIA_SETS.length];

  return (
    <div
      className="shot"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false);
      }}
      onPointerDown={(e) => {
        if (!(e.target as HTMLElement).closest(".demo-ctl")) stopAuto();
      }}
    >
      <div ref={stageRef} className="stage">
        <div
          className="comp w-320"
          role="group"
          aria-label="Demonstração interativa: Questões Inteligentes"
        >
          <div className="c-h">
            <b>Minhas questões</b>
            <InteractiveTrigger
              buttonRef={genBtnRef}
              className="q-ai"
              busy={loading}
              onClick={() => {
                stopAuto();
                if (!loading) triggerGenerate();
              }}
            >
              Criar questões <SparkIcon />
            </InteractiveTrigger>
          </div>
          <div className="q-list">
            {loading ? (
              <>
                <small className="q-lt">Gerando questões sobre frações…</small>
                {[0, 1, 2].map((k) => (
                  <div key={k} className="q-c sk">
                    <div className="m-sk w-40" />
                    <div className="m-sk w-92" />
                    <div className="m-sk w-70" />
                  </div>
                ))}
              </>
            ) : (
              items.map((text, idx) => (
                <div key={text} className="q-c">
                  <InteractiveTrigger
                    buttonRef={idx === 1 ? favRef : undefined}
                    className="q-fav"
                    ariaPressed={!!favs[text]}
                    ariaLabel={`Favoritar questão ${idx + 1}`}
                    onClick={() => {
                      stopAuto();
                      setFavs((prev) => ({ ...prev, [text]: !prev[text] }));
                    }}
                  >
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                      <path d={HEART_SHAPE} />
                    </svg>
                  </InteractiveTrigger>
                  <span className="b-tags">
                    <i className="gr">Inteligência Artificial</i>
                  </span>
                  <label ref={idx === 0 ? firstSelRef : undefined} className="q-sel">
                    <input
                      type="checkbox"
                      checked={!!selected[idx]}
                      aria-label={`Selecionar questão ${idx + 1}`}
                      onChange={() => {
                        stopAuto();
                        setSelected((prev) => ({ ...prev, [idx]: !prev[idx] }));
                      }}
                    />
                    <i aria-hidden="true">
                      <Icon name="check" />
                    </i>
                    Selecionar
                  </label>
                  <p>{text}</p>
                </div>
              ))
            )}
          </div>
        </div>
        <AnimatedCursor active={cursorActive} pressing={cursorPress} pos={cursorPos} />
      </div>
    </div>
  );
}

const PLAN_STEPS = [
  ["Preparar", "Ano, componente e duração das aulas"],
  ["Definir", "Tema e habilidades da BNCC"],
  ["Adaptar", "Inclusão e recursos"],
] as const;

const PLAN_PROFILE = "Estudantes com dificuldade de concentração";

const PLAN_RESULT = [
  ["comments", "Tema e conteúdo da aula", "Reconhecer frações equivalentes e usar a reta numérica para comparar quantidades."],
  ["clock", "Duração estimada", "2 aulas (100 minutos no total)"],
  ["list-check", "Conteúdo programático", "Atividades curtas, com pausas e apoio visual em cada etapa."],
] as const;

/** Três passos (Preparar, Definir, Adaptar) e, ao criar, o plano pronto para o professor revisar. */
function PlanoAulaIADemo() {
  const reduced = useStillDemo();
  const [adapted, setAdapted] = useState(false);
  const [phase, setPhase] = useState<"form" | "creating" | "result">("form");
  const [paused, setPaused] = useState(false);
  const [userStopped, setUserStopped] = useState(false);
  const [cursorActive, setCursorActive] = useState(false);
  const [cursorPress, setCursorPress] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: "70%", y: "70%" });

  const stageRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const createRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const focusResult = useRef(false);

  const showResult = phase === "result";

  useEffect(() => {
    if (phase !== "creating") return;
    const t = setTimeout(() => setPhase("result"), reduced ? 0 : 1200);
    return () => clearTimeout(t);
  }, [phase, reduced]);

  // Quem criou o plano pelo teclado continua no plano, não perde o foco
  useEffect(() => {
    if (showResult && focusResult.current) backRef.current?.focus({ preventScroll: true });
    focusResult.current = false;
  }, [showResult]);

  useEffect(() => {
    if (reduced || userStopped || paused) {
      setCursorActive(false);
      return;
    }
    let cancelled = false;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

    const click = async (el: HTMLElement | null, action: () => void) => {
      const st = stageRef.current;
      if (!st || !el || cancelled) return;
      const a = st.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      setCursorPos({
        x: `${b.left - a.left + Math.min(b.width * 0.6, 40)}px`,
        y: `${b.top - a.top + b.height * 0.55}px`,
      });
      setCursorActive(true);
      await sleep(850);
      if (cancelled) return;
      setCursorPress(true);
      await sleep(130);
      if (cancelled) return;
      setCursorPress(false);
      action();
      await sleep(150);
    };

    (async () => {
      while (!cancelled) {
        setPhase("form");
        setAdapted(false);
        await sleep(1800);
        await click(toggleRef.current, () => setAdapted(true));
        await sleep(1100);
        await click(createRef.current, () => setPhase("creating"));
        if (cancelled) break;
        setCursorActive(false);
        await sleep(6200);
      }
    })();

    return () => {
      cancelled = true;
      setCursorPress(false);
    };
  }, [reduced, userStopped, paused]);

  const stopAuto = () => {
    if (!userStopped) {
      setUserStopped(true);
      setCursorActive(false);
    }
  };

  return (
    <div
      className="shot"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false);
      }}
      onPointerDown={(e) => {
        if (!(e.target as HTMLElement).closest(".demo-ctl")) stopAuto();
      }}
    >
      <div ref={stageRef} className="stage">
        <div className="comp w-390 pl" role="group" aria-label="Demonstração interativa: Plano de Aula com IA">
          {/* As duas telas ocupam a mesma célula: a altura não muda quando o plano aparece */}
          <div className="pl-view" inert={showResult} data-off={showResult || undefined}>
            <div className="c-h">
              <b>Criar plano de aula</b>
              <InteractiveTrigger
                buttonRef={createRef}
                className="q-ai"
                busy={phase === "creating"}
                onClick={() => {
                  stopAuto();
                  if (phase !== "form") return;
                  focusResult.current = true;
                  setPhase("creating");
                }}
              >
                {phase === "creating" ? "Criando plano…" : "Criar plano"} <SparkIcon />
              </InteractiveTrigger>
            </div>
            <div className="pl-grid">
              <ol className="pl-steps">
                {PLAN_STEPS.map(([title, desc], i) => (
                  <li key={title} className={i === 2 ? "on" : "ok"}>
                    <i aria-hidden="true">{i === 2 ? 3 : <Icon name="check" />}</i>
                    <span>
                      <b>{title}</b>
                      <small>{desc}</small>
                    </span>
                  </li>
                ))}
              </ol>
              <div className="pl-f">
                <b className="pl-t">Adaptar</b>
                <div className="pl-row">
                  <span>
                    <Icon name="user-shield" />
                    <span>
                      <b>Adaptar para diferentes perfis</b>
                      <small>Ative para selecionar ou criar um perfil</small>
                    </span>
                  </span>
                  <InteractiveTrigger
                    buttonRef={toggleRef}
                    className={`tog${adapted ? " on" : ""}`}
                    ariaPressed={adapted}
                    ariaLabel="Adaptar para diferentes perfis"
                    onClick={() => {
                      stopAuto();
                      setAdapted((v) => !v);
                    }}
                  >
                    <span className="sr">Alternar adaptação</span>
                  </InteractiveTrigger>
                </div>
                <small className="pl-l">Perfil de aprendizagem</small>
                <div className="pl-sel">
                  {adapted ? <span className="m-chip pu">{PLAN_PROFILE}</span> : <span>Selecione</span>}
                </div>
                <div className="pl-row">
                  <span>
                    <Icon name="layer" />
                    <b>Recursos (opcional)</b>
                  </span>
                  <small>1 de 1 selecionado</small>
                </div>
              </div>
            </div>
          </div>

          <div className="pl-view pl-res" inert={!showResult} data-off={!showResult || undefined}>
            <div className="c-h">
              <b>Frações equivalentes</b>
              <InteractiveTrigger
                buttonRef={backRef}
                className="pl-back"
                onClick={() => {
                  stopAuto();
                  setPhase("form");
                }}
              >
                <Icon name="arrow-left" /> Criar outro
              </InteractiveTrigger>
            </div>
            <div className="pl-chips">
              <span className="m-chip">6º ano</span>
              <span className="m-chip">Matemática</span>
              {adapted && <span className="m-chip pu">{PLAN_PROFILE}</span>}
            </div>
            {PLAN_RESULT.map(([icon, title, desc], i) => (
              <div key={title} className="pl-sec">
                <b>
                  <Icon name={icon} /> {title}
                  {i === 2 && adapted && <em>Adaptado</em>}
                </b>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
        <AnimatedCursor active={cursorActive} pressing={cursorPress} pos={cursorPos} />
      </div>
    </div>
  );
}

export function IntelligenceStage({ featureKey }: { featureKey: string }) {
  if (featureKey === "busca") return <BuscaInteligenteDemo />;
  if (featureKey === "questoes") return <QuestoesInteligentesDemo />;
  return <PlanoAulaIADemo />;
}

/* ---------- A iônica no celular: Mockup + componentes flutuantes ---------- */
export function AppPhoneMockup() {
  const pmRef = useRef<HTMLDivElement>(null);
  const [appTheme, setAppTheme] = useState<AppTheme>("light");
  const isDark = appTheme === "dark";
  const [themeTried, setThemeTried] = useState(false);

  // O modo escuro do app escurece a seção inteira (fundo, textos, ícones e lojas)
  useEffect(() => {
    const sec = pmRef.current?.closest("section");
    sec?.classList.toggle("app-dk", isDark);
    return () => sec?.classList.remove("app-dk");
  }, [isDark]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
      return;
    }
    const pm = pmRef.current;
    if (!pm) return;
    const r = pm.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const depths: Record<string, number> = { "pm-a": 14, "pm-b": 18, "pm-c": 10, "pm-d": 12 };
    pm.querySelectorAll<HTMLElement>(".sat").forEach((s) => {
      const k = Object.keys(depths).find((c) => s.classList.contains(c)) || "pm-a";
      s.style.setProperty("--px", `${(x * depths[k]).toFixed(1)}px`);
      s.style.setProperty("--py", `${(y * depths[k]).toFixed(1)}px`);
    });
    const ph = pm.querySelector<HTMLElement>(".pm-phone");
    if (ph) {
      ph.style.setProperty("--qx", `${(-x * 6).toFixed(1)}px`);
      ph.style.setProperty("--qy", `${(-y * 6).toFixed(1)}px`);
    }
  };

  const handlePointerLeave = () => {
    const pm = pmRef.current;
    if (!pm) return;
    pm.querySelectorAll<HTMLElement>(".sat, .pm-phone").forEach((s) => {
      ["--px", "--py", "--qx", "--qy"].forEach((v) => s.style.removeProperty(v));
    });
  };

  return (
    <div
      ref={pmRef}
      className="pm"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="pm-bg" aria-hidden="true" />
      <div
        className="pm-phone"
        role="img"
        aria-label={`App iônica no celular: tela inicial no modo ${isDark ? "escuro" : "claro"}`}
      >
        <i className="pm-k k1" />
        <i className="pm-k k2" />
        <i className="pm-k k3" />
        <i className="pm-k k4" />
        <div className="pm-bezel">
          <div className="pm-screen">
            <AppHomeScreen theme={appTheme} />
            <i className="pm-island" />
          </div>
        </div>
      </div>
      <i className="pm-floor" aria-hidden="true" />

      <NotifSatellite
        title="Atividade corrigida"
        subtitle="Ciências da Natureza · nota 9,0"
        className="pm-a"
      />
      <div className="sat pm-b pm-book">
        <img className="bk" src={IMG.livro_atlas} alt="" loading="lazy" />
        <span>
          <b>Atlas Geográfico</b>
          <small>
            <Icon name="download" /> Baixado · 5,7 MB
          </small>
        </span>
      </div>
      <div className="sat chip-sat pm-c">
        <Icon name="eye" /> Audiodescrição
      </div>
      <InteractiveTrigger
        className={`sat pm-d tsw${isDark ? " on" : ""}${themeTried ? "" : " hint"}`}
        ariaPressed={isDark}
        onClick={() => {
          setAppTheme(isDark ? "light" : "dark");
          setThemeTried(true);
        }}
      >
        <span className="tsw-tx">
          <b>Modo escuro</b>
          <small>{themeTried ? (isDark ? "Ligado" : "Desligado") : "Toque para testar"}</small>
        </span>
        <span className="tsw-tr" aria-hidden="true">
          <Icon name="sun" />
          <Icon name="moon" />
          <i>
            <Icon name={isDark ? "moon" : "sun"} />
          </i>
        </span>
      </InteractiveTrigger>
    </div>
  );
}

/* ---------- Odômetro para os números (+10 mil, +1 milhão, +84 mil, +52 mil) ---------- */
export function OdometerValue({ text }: { text: string }) {
  const ref = useRef<HTMLElement>(null);
  const [rolled, setRolled] = useState(false);
  const reduced = useStillDemo();

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setRolled(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            io.disconnect();
            requestAnimationFrame(() => setRolled(true));
          }
        });
      },
      // Rola só quando o número já está inteiro na tela, acima do quarto de baixo:
      // assim o usuário vê a contagem, em vez de pegar só o final dela.
      { threshold: 1, rootMargin: "0px 0px -25% 0px" },
    );
    io.observe(el);
    // Se a página pular por cima dos números (link de menu, rolagem rápida), eles não ficam no zero
    const onScroll = () => {
      if (el.getBoundingClientRect().bottom < 0) {
        io.disconnect();
        window.removeEventListener("scroll", onScroll);
        setRolled(true);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [reduced]);

  // "+10 mil" → número "+10" e unidade "mil", que aparece menor ao lado
  const cut = text.search(/\d\D*$/) + 1;
  const num = cut > 0 ? text.slice(0, cut) : text;
  const unit = cut > 0 ? text.slice(cut).trim() : "";
  const unitEl = unit ? <span className="u"> {unit}</span> : null;

  if (reduced) {
    return (
      <b>
        {num}
        {unitEl}
      </b>
    );
  }

  let digitOrder = 0;
  const chars = [...num];

  return (
    <b ref={ref}>
      {chars.map((ch, idx) => {
        if (!/\d/.test(ch)) {
          return <React.Fragment key={idx}>{ch}</React.Fragment>;
        }
        const k = digitOrder++;
        const d = Number(ch);
        return (
          <React.Fragment key={idx}>
            <span className="sr">{ch}</span>
            <span className="odo" aria-hidden="true">
              <i
                style={
                  {
                    "--odo-y": rolled ? `-${d * 1.2}em` : "0em",
                    "--odo-delay": `${k * 70}ms`,
                  } as React.CSSProperties
                }
              >
                {"0123456789".split("").map((num) => (
                  <span key={num}>{num}</span>
                ))}
              </i>
            </span>
          </React.Fragment>
        );
      })}
      {unitEl}
    </b>
  );
}

export default HeroIndicatorsStage;
