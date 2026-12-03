import React, { useCallback, useEffect, useRef, useState } from "react";
import { IMG, ImageKey } from "@/data/images";
import { Icon, InteractiveTrigger, IonicaLogo, SparkIcon, SvIcon } from "@/components/ions/primitives";
import AppHomeScreen, { AppTheme } from "@/components/AppHomeScreen";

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

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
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

export function NotifSatellite({
  title,
  subtitle,
  className = "",
}: {
  title: string;
  subtitle: string;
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
export function HeroIndicatorsStage() {
  const reduced = useReducedMotion();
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
        onPointerDown={(e) => {
          if (!(e.target as HTMLElement).closest(".demo-ctl")) stopOnUserAction();
        }}
        onKeyDown={(e) => {
          if (!(e.target as HTMLElement).closest(".demo-ctl")) stopOnUserAction();
        }}
      >
        <div ref={stageRef} className="stage has-cw">
          <div className="cw">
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

        <img className="c3d astro" src={IMG.astronauta} alt="" />

        <ul className="hcs" aria-label="A iônica em números">
          <li className="sat chip-pill hc hc1">
            <Icon name="circle-check" />
            <span>
              <b>+10 mil</b> escolas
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
    </div>
  );
}

/* ---------- Perfis: Foto real em 2 camadas sobrepondo cards de UI flutuantes ---------- */
const PROFILE_PHOTO_CFG = [
  {
    k: "g",
    bg: IMG.pf_g_bg,
    cut: IMG.pf_g_cut,
    c: ["L M", "tk g-tk mob mL", "R B mob-top tk"],
  },
  {
    k: "p",
    bg: IMG.pf_p_bg,
    cut: IMG.pf_p_cut,
    c: ["tk p-tk1", "L B mob mL", "tk p-tk2 mob-top"],
  },
  {
    k: "f",
    bg: IMG.pf_f_bg,
    cut: IMG.pf_f_cut,
    c: ["R T-fam tk", "R B mob mL", "L M mob-fam tk-mob"],
  },
  {
    k: "e",
    bg: IMG.pf_e_bg,
    cut: IMG.pf_e_cut,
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
            subtitle="Desempenho · hoje, 08:12"
            className={`pfs p2 ${cfg.c[1]}`}
          />
          <div className={`sat chip-pill pfs p3 ${cfg.c[2]}`}>
            Matemática <b className="pill md">55%</b>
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
            <SparkIcon /> Plano de aula criado com IA
          </div>
          <div className={`sat chip-pill pfs p3 ${cfg.c[2]}`}>
            <Icon name="list-check" /> 3 questões do Banco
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
            title="Nova atividade publicada"
            subtitle="Língua Portuguesa · 8º ano B"
            className={`pfs p2 ${cfg.c[1]}`}
          />
          <div className={`sat chip-pill pfs p3 ${cfg.c[2]}`}>
            <Icon name="chart" /> Notas do 2º bimestre
          </div>
        </>
      );
    }
    return (
      <>
        <div className={`sat due pfs p1 ${cfg.c[0]}`}>
          <small>Entrega para 08/10</small>
          <b>Frações equivalentes</b>
          <span className="pill lo">Faltam 2 horas</span>
        </div>
        <div className={`sat chip-pill pfs p2 ${cfg.c[1]}`}>
          <SvIcon name="phone" /> Atlas Geográfico baixado
        </div>
        <div className={`sat chip-pill pfs p3 ${cfg.c[2]}`}>
          <Icon name="bell" /> Atividade corrigida · nota 9,0
        </div>
      </>
    );
  };

  return (
    <div className={`pf-art photo ph-${cfg.k}`}>
      <div className="ph">
        <img className="bg" src={cfg.bg} alt="" />
      </div>
      <div className="ph cut" aria-hidden="true">
        <img className="ct" src={cfg.cut} alt="" />
      </div>
      {renderSatellites()}
    </div>
  );
}

/* ---------- Veja a plataforma por dentro (6 recortes) ---------- */
function ActivityDemoStage() {
  const reduced = useReducedMotion();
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
  const reduced = useReducedMotion();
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
    <div className="shot">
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
        <DemoControls
          paused={paused}
          visible={!reduced}
          onToggle={(e) => {
            e.stopPropagation();
            setPaused((p) => !p);
          }}
        />
      </div>
    </div>
  );
}

function QuestoesInteligentesDemo() {
  const reduced = useReducedMotion();
  const [genRound, setGenRound] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Record<number, boolean>>({});
  const [paused, setPaused] = useState(false);
  const [userStopped, setUserStopped] = useState(false);
  const [cursorActive, setCursorActive] = useState(false);
  const [cursorPress, setCursorPress] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: "70%", y: "70%" });

  const stageRef = useRef<HTMLDivElement>(null);
  const genBtnRef = useRef<HTMLButtonElement>(null);
  const firstSelRef = useRef<HTMLButtonElement>(null);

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
        await sleep(2600);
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
                  <SvIcon name="heart" />
                  <span className="b-tags">
                    <i className="gr">Inteligência Artificial</i>
                  </span>
                  <InteractiveTrigger
                    buttonRef={idx === 0 ? firstSelRef : undefined}
                    className="q-sel"
                    ariaPressed={!!selected[idx]}
                    onClick={() => {
                      stopAuto();
                      setSelected((prev) => ({ ...prev, [idx]: !prev[idx] }));
                    }}
                  >
                    <Icon name="check" /> Selecionar
                  </InteractiveTrigger>
                  <p>{text}</p>
                </div>
              ))
            )}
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

function PlanoAulaIADemo() {
  const reduced = useReducedMotion();
  const [adapted, setAdapted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [userStopped, setUserStopped] = useState(false);
  const [cursorActive, setCursorActive] = useState(false);
  const [cursorPress, setCursorPress] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: "70%", y: "70%" });

  const stageRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (reduced || userStopped || paused) {
      setCursorActive(false);
      return;
    }
    let cancelled = false;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

    const clickToggle = async () => {
      const st = stageRef.current;
      const el = toggleRef.current;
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
      setAdapted((v) => !v);
      await sleep(150);
    };

    (async () => {
      while (!cancelled) {
        await sleep(3200);
        if (cancelled) break;
        await clickToggle();
        await sleep(1100);
        if (cancelled) break;
        await clickToggle();
        await sleep(900);
      }
    })();

    return () => {
      cancelled = true;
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
      onPointerDown={(e) => {
        if (!(e.target as HTMLElement).closest(".demo-ctl")) stopAuto();
      }}
    >
      <div ref={stageRef} className="stage">
        <div
          className="comp w-310"
          role="group"
          aria-label="Demonstração interativa: Adaptar para diferentes perfis"
        >
          <b className="pl-t">Adaptar</b>
          <div className="pl-row">
            <span>
              <Icon name="user-shield" />
              <span>
                <b>Adaptar para diferentes perfis</b>
                <small>Ative para selecionar ou criar um perfil de aprendizagem</small>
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
            {adapted ? (
              <span className="m-chip pu">Estudantes com dificuldade de concentração</span>
            ) : (
              <span>Selecione</span>
            )}
          </div>
          <small className="lnk">
            <Icon name="plus" /> Novo perfil
          </small>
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
        className="sat chip-sat pm-d pm-toggle"
        ariaLabel={isDark ? "Mudar o app para o modo claro" : "Mudar o app para o modo escuro"}
        onClick={() => setAppTheme(isDark ? "light" : "dark")}
      >
        <Icon name={isDark ? "sun" : "moon"} /> {isDark ? "Modo claro" : "Modo escuro"}
      </InteractiveTrigger>
    </div>
  );
}

/* ---------- Odômetro para os números (+10 mil, +1 milhão, +84 mil, +52 mil) ---------- */
export function OdometerValue({ text }: { text: string }) {
  const ref = useRef<HTMLElement>(null);
  const [rolled, setRolled] = useState(false);
  const reduced = useReducedMotion();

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
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  if (reduced) {
    return <b>{text}</b>;
  }

  let digitOrder = 0;
  const chars = [...text];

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
    </b>
  );
}

export default HeroIndicatorsStage;
