/**
 * Tela inicial do app iônica (Figma: "Home - ESCOLA 1", nós 8:502 claro e 7:358 escuro),
 * renderizada em seu sistema de coordenadas original de 360 × 741 e escalada dentro do mockup.
 */
export type AppTheme = "light" | "dark";

const BASE = `${import.meta.env.BASE_URL}assets/app-home`;

const ASSETS: Record<AppTheme, Record<string, string>> = {
  light: {
    bell: "7f091.svg",
    dots: "c00e2.svg",
    divider: "baf61.svg",
    cardDivider: "96868.svg",
    headerDivider: "5189e.svg",
    house: "523ce.svg",
    cap: "0efd2.svg",
    books: "b642a.svg",
    gear: "3db42.svg",
  },
  dark: {
    bell: "979bc.svg",
    dots: "d17f5.svg",
    divider: "24599.svg",
    cardDivider: "684f2.svg",
    headerDivider: "c2807.svg",
    house: "21faf.svg",
    cap: "1cbd1.svg",
    books: "6bc99.svg",
    gear: "74a23.svg",
  },
};

const BOOK_COVERS = [
  ["livro-c7ba5.webp", "lg"],
  ["livro-d6d48.webp", "sm"],
  ["livro-04023.webp", "sm"],
  ["livro-f5324.webp", "sm"],
] as const;

const COURSES = [
  { accent: "c1", title: ["Língua Portuguesa", "2° bimestre"], teacher: true },
  { accent: "c2", title: ["Ciências da Natureza "], teacher: false },
  { accent: "c3", title: ["Matemática"], teacher: false },
  { accent: "c4", title: ["Ciências Humanas (Sociologia) 1 ° bimestre"], teacher: true },
] as const;

const NAV_ITEMS = [
  ["cap", "Cursos"],
  ["books", "Materiais"],
  ["gear", "Ajustes"],
] as const;

export default function AppHomeScreen({ theme }: { theme: AppTheme }) {
  const a = (key: string) => `${BASE}/${theme}/${ASSETS[theme][key]}`;
  const shared = (file: string) => `${BASE}/${theme}/${file}`;

  return (
    <div className={`ah ah-${theme}`} aria-hidden="true">
      <div className="ah-content">
        <div className="ah-books-block">
          <div className="ah-carousel">
            <div className="ah-carousel-head">
              <div className="ah-carousel-titles">
                <p className="ah-h">Livros</p>
                <p className="ah-sub">Acessados por último</p>
              </div>
              <img className="ah-dots" src={a("dots")} alt="" loading="lazy" />
            </div>
            <div className="ah-carousel-row">
              {BOOK_COVERS.map(([file, size]) => (
                <div key={file} className={`ah-book ${size}`}>
                  <img src={`${BASE}/${file}`} alt="" loading="lazy" />
                </div>
              ))}
            </div>
          </div>
          <span className="ah-btn ah-btn-abs">acessar</span>
        </div>

        <img className="ah-divider" src={a("divider")} alt="" loading="lazy" />

        <div className="ah-courses">
          <p className="ah-h ah-h-tight">Cursos</p>
          <div className="ah-cards">
            {COURSES.map((c) => (
              <div key={c.accent} className="ah-card">
                <span className={`ah-card-accent ${c.accent}`} />
                <div className="ah-card-body">
                  <div className="ah-card-inner">
                    <div className="ah-card-text">
                      <div className={`ah-card-title${c.title.length > 1 ? " two" : ""}`}>
                        {c.title.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                      </div>
                      <p className="ah-card-sub">2º Ano do Ensino Médio</p>
                    </div>
                    {c.teacher && (
                      <div className="ah-card-teacher">
                        <img className="ah-card-divider" src={a("cardDivider")} alt="" loading="lazy" />
                        <div className="ah-teacher">
                          <p>Professores(as)</p>
                          <img src={shared("23644.png")} alt="" width={32} height={32} loading="lazy" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <span className="ah-btn">acessar</span>
        </div>
      </div>

      <div className="ah-header">
        <div className="ah-header-bar">
          <div className="ah-header-row">
            <img className="ah-logo" src={shared("14034.svg")} alt="" loading="lazy" />
            <div className="ah-header-actions">
              <span className="ah-bell">
                <img src={a("bell")} alt="" loading="lazy" />
              </span>
              <span className="ah-avatar">
                <img src={shared("037fb.svg")} alt="" loading="lazy" />
                <span>PF</span>
              </span>
            </div>
          </div>
          <img className="ah-hotspot" src={shared("e2619.svg")} alt="" loading="lazy" />
        </div>
        <img className="ah-header-divider" src={a("headerDivider")} alt="" loading="lazy" />
      </div>

      <div className="ah-nav">
        <div className="ah-nav-row">
          <span className="ah-nav-item">
            <span className="ah-nav-home">
              <img src={a("house")} alt="" loading="lazy" />
            </span>
          </span>
          {NAV_ITEMS.map(([key, label]) => (
            <span key={key} className="ah-nav-item">
              <img src={a(key)} alt="" loading="lazy" />
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
