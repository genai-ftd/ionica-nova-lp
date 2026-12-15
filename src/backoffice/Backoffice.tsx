import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Icon, IonicaLogo, IonsSpriteDefs } from "@/components/ions/primitives";
import {
  type Cms,
  type CmsLogo,
  type CmsNotice,
  type NoticeIcon,
  NOTICE_COLORS,
  cmsProblems,
  contrastRatio,
  loadCms,
  noticeInk,
  noticeIsLive,
  resetCms,
  saveCms,
} from "@/cms";
import { FaqEditor, QuoteEditor, StatEditor } from "./ContentEditors";
import { Field, Switch, moveItem, vtName } from "./shared";

const SITE_URL = import.meta.env.BASE_URL;
const SESSION_KEY = "ionica-bo-session";
const MENU_KEY = "ionica-bo-menu";

type Page = "aviso" | "logos" | "depoimentos" | "numeros" | "faq";

/** Só o conteúdo editável, sem a data e o autor da publicação */
const contentOf = ({ updatedAt: _a, updatedBy: _b, ...content }: Cms) => content;

function readSession(): string | null {
  try {
    return sessionStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

function readMini(): boolean {
  try {
    return localStorage.getItem(MENU_KEY) === "mini";
  } catch {
    return false;
  }
}

/* ---------------------------------------------------------------- Login */

function Login({ onLogin }: { onLogin: (email: string) => void }) {
  // Login simulado: o formulário já vem preenchido, é só clicar em Entrar
  const email = "marketing@ftd.com.br";
  const [busy, setBusy] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    window.setTimeout(() => onLogin(email), 500);
  };

  return (
    <main className="bo-login">
      <form className="bo-login-card" onSubmit={submit}>
        <IonicaLogo className="bo-login-logo" />
        <h1>Back-office da nova LP</h1>
        <p className="bo-muted">Entre para editar o conteúdo do site.</p>

        <div className="field">
          <label htmlFor="bo-email">E-mail</label>
          <input id="bo-email" className="field-control" type="email" value={email} readOnly />
        </div>

        <div className="field">
          <label htmlFor="bo-pass">Senha</label>
          <input id="bo-pass" className="field-control" type="password" value="prototipo" readOnly />
        </div>

        <Button type="submit" busy={busy} disabled={busy} className="bo-full">
          {busy ? "Entrando…" : "Entrar"}
        </Button>

      </form>
    </main>
  );
}

/* --------------------------------------------------------------- Shared */

function NoticePreview({ notice, narrow = false }: { notice: CmsNotice; narrow?: boolean }) {
  const ink = noticeInk(notice.bg);
  return (
    <div className={`bo-notice${narrow ? " narrow" : ""}`} style={{ background: notice.bg, color: ink }}>
      {notice.icon !== "none" && <Icon name={notice.icon} className="nt-ic" />}
      <p>
        {notice.label && <b>{notice.label}</b>}
        {notice.label && notice.text ? " · " : ""}
        {notice.text || <span className="bo-ghost">Escreva o texto do aviso</span>}{" "}
        {notice.action === "link" && <u>{notice.actionLabel || "Saiba mais"}</u>}
      </p>
      {notice.action === "button" && <span className="bo-notice-btn">{notice.actionLabel || "Saiba mais"}</span>}
      {notice.dismissible && <Icon name="xmark" className="bo-notice-x" />}
    </div>
  );
}

function PublishBar({
  dirty,
  saved,
  onPublish,
  onDiscard,
}: {
  dirty: boolean;
  saved: Cms;
  onPublish: () => void;
  onDiscard: () => void;
}) {
  const when = saved.updatedAt
    ? new Date(saved.updatedAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })
    : null;
  return (
    <div className="bo-bar">
      <p className="bo-bar-status" aria-live="polite">
        {dirty ? (
          <>
            <span className="bo-dot warn" /> Alterações ainda não publicadas
          </>
        ) : when ? (
          <>
            <span className="bo-dot ok" /> Publicado em {when} por {saved.updatedBy}
          </>
        ) : (
          <>
            <span className="bo-dot ok" /> Site com o conteúdo padrão
          </>
        )}
      </p>
      <div className="bo-bar-actions">
        <Button variant="tertiary" disabled={!dirty} onClick={onDiscard}>
          Descartar alterações
        </Button>
        <Button disabled={!dirty} onClick={onPublish} icon="send">
          Publicar no site
        </Button>
      </div>
    </div>
  );
}

/* --------------------------------------------------------- Notice editor */

const ICONS: { value: NoticeIcon; label: string }[] = [
  { value: "none", label: "Sem ícone" },
  { value: "bullhorn", label: "Megafone" },
  { value: "calendar", label: "Calendário" },
  { value: "star", label: "Estrela" },
  { value: "sparkles", label: "Brilho" },
  { value: "bell", label: "Sino" },
];

function NoticeEditor({ draft, setDraft }: { draft: CmsNotice; setDraft: (n: CmsNotice) => void }) {
  const set = <K extends keyof CmsNotice>(k: K, v: CmsNotice[K]) => setDraft({ ...draft, [k]: v });
  const ink = noticeInk(draft.bg);
  const ratio = contrastRatio(draft.bg, ink);
  const validHex = /^#[0-9a-f]{6}$/i.test(draft.bg);
  const live = noticeIsLive(draft);
  const urlBad = draft.action !== "none" && draft.actionUrl && !/^(https?:\/\/|#|\/)/.test(draft.actionUrl);

  return (
    <div className="bo-editor">
      <div className="bo-form">
        <section className="bo-card">
          <Switch
            id="n-enabled"
            checked={draft.enabled}
            onChange={(v) => set("enabled", v)}
            label="Exibir aviso no site"
            hint="Desligado, a faixa some do topo da página."
          />
        </section>

        <section className="bo-card" aria-labelledby="n-msg-h">
          <h2 id="n-msg-h">Mensagem</h2>
          <Field id="n-label" label="Etiqueta (opcional)" hint="Aparece em negrito antes do texto. Ex.: Novidade, Evento, Inscrições abertas." counter={`${draft.label.length}/20`}>
            <input id="n-label" className="field-control" maxLength={20} value={draft.label} onChange={(e) => set("label", e.target.value)} />
          </Field>
          <Field id="n-text" label="Texto" counter={`${draft.text.length}/120`} hint="Uma frase curta. No celular ela quebra em até 3 linhas.">
            <textarea id="n-text" className="field-control bo-textarea" maxLength={120} rows={2} value={draft.text} onChange={(e) => set("text", e.target.value)} />
          </Field>
        </section>

        <section className="bo-card" aria-labelledby="n-act-h">
          <h2 id="n-act-h">Ação</h2>
          <div className="bo-seg" role="radiogroup" aria-label="Tipo de ação">
            {(
              [
                ["none", "Sem ação"],
                ["link", "Link no texto"],
                ["button", "Botão"],
              ] as const
            ).map(([v, l]) => (
              <button key={v} type="button" role="radio" aria-checked={draft.action === v} className={draft.action === v ? "on" : ""} onClick={() => set("action", v)}>
                {l}
              </button>
            ))}
          </div>
          {draft.action !== "none" && (
            <>
              <Field id="n-al" label={draft.action === "link" ? "Texto do link" : "Texto do botão"} counter={`${draft.actionLabel.length}/24`}>
                <input id="n-al" className="field-control" maxLength={24} value={draft.actionLabel} onChange={(e) => set("actionLabel", e.target.value)} />
              </Field>
              <Field id="n-url" label="Endereço (URL)" hint={urlBad ? "Use um endereço que comece com https://, / ou #." : "Vazio: abre o pop-up do evento que já existe no site."}>
                <input id="n-url" className="field-control" inputMode="url" placeholder="https://" value={draft.actionUrl} aria-invalid={urlBad ? "true" : "false"} onChange={(e) => set("actionUrl", e.target.value)} />
              </Field>
              <label className="bo-check">
                <input type="checkbox" checked={draft.newTab} onChange={(e) => set("newTab", e.target.checked)} /> Abrir em nova aba
              </label>
            </>
          )}
        </section>

        <section className="bo-card" aria-labelledby="n-vis-h">
          <h2 id="n-vis-h">Visual</h2>
          <p className="bo-label" id="n-bg-l">
            Cor de fundo
          </p>
          <div className="bo-swatches" role="radiogroup" aria-labelledby="n-bg-l">
            {NOTICE_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                role="radio"
                aria-checked={draft.bg.toLowerCase() === c.value.toLowerCase()}
                aria-label={c.name}
                title={c.name}
                className="bo-swatch"
                style={{ background: c.value }}
                onClick={() => set("bg", c.value)}
              >
                {draft.bg.toLowerCase() === c.value.toLowerCase() && <Icon name="check" />}
              </button>
            ))}
            <label className="bo-swatch bo-swatch-custom" title="Outra cor">
              <input type="color" value={validHex ? draft.bg : "#2E0A52"} onChange={(e) => set("bg", e.target.value.toUpperCase())} aria-label="Escolher outra cor" />
              <Icon name="droplet" />
            </label>
            <input className="field-control bo-hex" aria-label="Código da cor (hex)" value={draft.bg} maxLength={7} onChange={(e) => set("bg", e.target.value)} />
          </div>
          <p className={`bo-contrast${ratio >= 4.5 ? " ok" : " warn"}`}>
            <Icon name={ratio >= 4.5 ? "circle-check" : "circle-info"} />
            Texto {ink === "#FFFCFF" ? "branco" : "escuro"} escolhido automaticamente · contraste {ratio.toFixed(1).replace(".", ",")}:1
            {ratio >= 4.5 ? " (leitura confortável)" : " (abaixo de 4,5:1, escolha uma cor mais clara ou mais escura)"}
          </p>

          <p className="bo-label" id="n-ic-l">
            Ícone
          </p>
          <div className="bo-chips" role="radiogroup" aria-labelledby="n-ic-l">
            {ICONS.map((ic) => (
              <button key={ic.value} type="button" role="radio" aria-checked={draft.icon === ic.value} className={`bo-chip${draft.icon === ic.value ? " on" : ""}`} onClick={() => set("icon", ic.value)}>
                {ic.value !== "none" && <Icon name={ic.value} />}
                {ic.label}
              </button>
            ))}
          </div>
          <label className="bo-check">
            <input type="checkbox" checked={draft.dismissible} onChange={(e) => set("dismissible", e.target.checked)} /> Mostrar botão de fechar (×)
          </label>
        </section>

        <section className="bo-card" aria-labelledby="n-per-h">
          <h2 id="n-per-h">Período</h2>
          <p className="bo-hint">Opcional. Fora do período, o aviso some sozinho.</p>
          <div className="bo-row2">
            <Field id="n-start" label="Começa em">
              <input id="n-start" type="date" className="field-control" value={draft.start} onChange={(e) => set("start", e.target.value)} />
            </Field>
            <Field id="n-end" label="Termina em">
              <input id="n-end" type="date" className="field-control" value={draft.end} min={draft.start || undefined} onChange={(e) => set("end", e.target.value)} />
            </Field>
          </div>
        </section>
      </div>

      <aside className="bo-preview" aria-label="Pré-visualização">
        <div className="bo-preview-head">
          <h2>Pré-visualização</h2>
          <span className={`bo-pill${live ? " ok" : ""}`}>{live ? "Visível hoje" : draft.enabled ? "Fora do período" : "Desligado"}</span>
        </div>
        <p className="bo-hint bo-desk">Computador</p>
        <div className="bo-frame bo-desk">
          <NoticePreview notice={draft} />
          <div className="bo-fake-hdr">
            <IonicaLogo decorative />
            <span />
            <span />
            <span className="btn-fake" />
          </div>
          <div className="bo-fake-hero">
            <span />
            <span />
            <span className="short" />
          </div>
        </div>
        <p className="bo-hint">Celular</p>
        <div className="bo-frame bo-frame-m">
          <NoticePreview notice={draft} narrow />
          <div className="bo-fake-hdr">
            <IonicaLogo decorative />
          </div>
          <div className="bo-fake-hero">
            <span />
            <span className="short" />
          </div>
        </div>
      </aside>
    </div>
  );
}

/* ----------------------------------------------------------- Logo editor */

/** Reduz imagens grandes e devolve um data URL leve (o site deixa em P&B sozinho). */
function fileToLogo(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Não deu para ler o arquivo."));
    if (file.type === "image/svg+xml") {
      if (file.size > 300_000) return reject(new Error("SVG maior que 300 KB. Exporte uma versão mais simples."));
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(file);
      return;
    }
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 480 / img.width, 160 / img.height);
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/png"));
      };
      img.onerror = () => reject(new Error("O arquivo não é uma imagem válida."));
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function LogoEditor({ logos, setLogos }: { logos: CmsLogo[]; setLogos: (l: CmsLogo[]) => void }) {
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const pick = async (f: File | undefined | null) => {
    setError("");
    if (!f) return;
    if (!/^image\/(png|jpeg|svg\+xml|webp)$/.test(f.type)) {
      setError("Use PNG, JPG, WEBP ou SVG.");
      return;
    }
    try {
      setBusy(true);
      setPreview(await fileToLogo(f));
      setFile(f);
      if (!name) setName(f.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " "));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const add = () => {
    if (!preview) {
      setError("Escolha o arquivo do logo.");
      fileRef.current?.focus();
      return;
    }
    if (!name.trim()) {
      setError("Digite o nome da escola. Ele vira o texto alternativo do logo.");
      nameRef.current?.focus();
      return;
    }
    setLogos([...logos, { id: `l${Date.now()}`, name: name.trim(), src: preview, visible: true }]);
    setName("");
    setFile(null);
    setPreview(null);
    setError("");
  };

  const move = (i: number, d: -1 | 1) => moveItem(logos, i, d, setLogos);
  const update = (i: number, patch: Partial<CmsLogo>) => setLogos(logos.map((l, k) => (k === i ? { ...l, ...patch } : l)));
  const remove = (i: number) => {
    if (window.confirm(`Remover o logo de ${logos[i].name}? Ele sai do site quando você publicar.`)) {
      setLogos(logos.filter((_, k) => k !== i));
    }
  };

  const visible = logos.filter((l) => l.visible);

  return (
    <div className="bo-logos">
      <section className="bo-card" aria-labelledby="l-prev-h">
        <div className="bo-preview-head">
          <h2 id="l-prev-h">Como aparece no site</h2>
          <span className="bo-pill ok">{visible.length} visíveis</span>
        </div>
        <p className="bo-hint">Na faixa os logos ficam em preto e branco. Passe o mouse para ver a cor original, como no site.</p>
        <div className="bo-mq">
          {visible.length ? (
            visible.map((l) => (
              <span key={l.id} className="mq-i mq-logo">
                <img src={l.src} alt={l.name} />
              </span>
            ))
          ) : (
            <p className="bo-muted">Nenhum logo visível: a faixa some do site.</p>
          )}
        </div>
      </section>

      <div className="bo-logo-grid">
        <section className="bo-card bo-add" aria-labelledby="l-add-h">
          <h2 id="l-add-h">Adicionar escola</h2>
          <label
            className={`bo-drop${drag ? " drag" : ""}${preview ? " has" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              pick(e.dataTransfer.files[0]);
            }}
          >
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr" onChange={(e) => pick(e.target.files?.[0])} />
            {preview ? (
              <span className="bo-drop-pair">
                <img src={preview} alt="" />
                <img src={preview} alt="" className="gray" />
              </span>
            ) : (
              <>
                <Icon name="file-down" />
                <span>
                  <b>Escolha o arquivo</b> ou arraste aqui
                </span>
                <span className="bo-hint">PNG, JPG, WEBP ou SVG, colorido e de preferência com fundo transparente</span>
              </>
            )}
          </label>
          {preview && <p className="bo-hint">À esquerda o original; à direita, como fica na faixa. {file?.name}</p>}
          <Field id="l-name" label="Nome da escola" hint="Também é lido por leitores de tela.">
            <input ref={nameRef} id="l-name" className="field-control" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
          </Field>
          {error && (
            <p className="bo-error" role="alert">
              {error}
            </p>
          )}
          <Button icon="plus" onClick={add} busy={busy} disabled={busy}>
            Adicionar à lista
          </Button>
        </section>

        <section className="bo-card" aria-labelledby="l-list-h">
          <h2 id="l-list-h">Escolas cadastradas ({logos.length})</h2>
          <ul className="bo-list">
            {logos.map((l, i) => (
              <li key={l.id} className={l.visible ? "" : "off"} style={vtName("logo", l.id)}>
                <span className="bo-list-img">
                  <img src={l.src} alt="" />
                </span>
                <input className="field-control bo-list-name" aria-label={`Nome da escola ${i + 1}`} value={l.name} onChange={(e) => update(i, { name: e.target.value })} />
                <div className="bo-list-actions">
                  <button type="button" className="bo-icon-btn" aria-label={`Subir ${l.name}`} disabled={i === 0} onClick={() => move(i, -1)}>
                    <Icon name="up" />
                  </button>
                  <button type="button" className="bo-icon-btn flip" aria-label={`Descer ${l.name}`} disabled={i === logos.length - 1} onClick={() => move(i, 1)}>
                    <Icon name="up" />
                  </button>
                  <button type="button" role="switch" aria-checked={l.visible} aria-label={`Exibir ${l.name} no site`} className={`bo-switch sm${l.visible ? " on" : ""}`} onClick={() => update(i, { visible: !l.visible })}>
                    <span />
                  </button>
                  <button type="button" className="bo-icon-btn danger" aria-label={`Remover ${l.name}`} onClick={() => remove(i)}>
                    <Icon name="trash" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- Shell */

const NAV: { id: Page; label: string; icon: string; anchor: string; keys: (keyof Cms)[] }[] = [
  { id: "aviso", label: "Aviso do topo", icon: "bullhorn", anchor: "", keys: ["notice"] },
  { id: "logos", label: "Logos das escolas", icon: "school", anchor: "#numeros", keys: ["logos"] },
  { id: "depoimentos", label: "Depoimentos", icon: "comments", anchor: "#depoimentos", keys: ["quotes"] },
  { id: "numeros", label: "Números", icon: "chart-line", anchor: "#numeros", keys: ["stats", "statsSource"] },
  { id: "faq", label: "Perguntas frequentes", icon: "message", anchor: "#faq", keys: ["faqs"] },
];

export default function Backoffice() {
  const [user, setUser] = useState<string | null>(readSession);
  const [page, setPage] = useState<Page>(() => NAV.find((n) => `#${n.id}` === location.hash)?.id ?? "aviso");
  const [mini, setMini] = useState(readMini);
  const toggleMenu = () => {
    setMini(!mini);
    try {
      localStorage.setItem(MENU_KEY, mini ? "full" : "mini");
    } catch {
      /* sem armazenamento: vale só até recarregar */
    }
  };
  const [saved, setSaved] = useState<Cms>(loadCms);
  const [draft, setDraft] = useState<Cms>(saved);
  const [toast, setToast] = useState("");
  const [toastBad, setToastBad] = useState(false);
  // Item que impediu a publicação: o editor abre e foca o campo que falta
  const [focusItem, setFocusItem] = useState<{ id: string; n: number } | null>(null);
  const notify = (text: string, bad = false) => {
    setToastBad(bad);
    setToast(text);
  };
  // Mantém o texto durante o fade de saída (0.2s) para a pílula não sumir vazia
  const [toastShown, setToastShown] = useState("");
  useEffect(() => {
    if (toast) {
      setToastShown(toast);
      return;
    }
    const t = window.setTimeout(() => setToastShown(""), 200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // No celular o menu rola de lado: mantém a área atual à vista
  useEffect(() => {
    document.querySelector(".bo-nav.on")?.scrollIntoView({ inline: "center", block: "nearest", behavior: "instant" });
  }, [page, user]);

  const dirty = useMemo(
    () => JSON.stringify(contentOf(draft)) !== JSON.stringify(contentOf(saved)),
    [draft, saved],
  );

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const login = (email: string) => {
    try {
      sessionStorage.setItem(SESSION_KEY, email);
    } catch {
      /* sem sessão persistente: segue só nesta aba */
    }
    setUser(email);
  };
  const logout = () => {
    if (dirty && !window.confirm("Sair sem publicar as alterações?")) return;
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* nada a limpar */
    }
    setUser(null);
    setDraft(saved);
  };

  const go = (p: Page) => {
    setPage(p);
    setFocusItem(null);
    history.replaceState(null, "", `#${p}`);
    window.scrollTo(0, 0);
  };

  const publish = () => {
    const [problem] = cmsProblems(draft);
    if (problem) {
      if (problem.page !== page) go(problem.page);
      setFocusItem({ id: problem.id, n: Date.now() });
      notify(problem.message, true);
      return;
    }
    setFocusItem(null);
    const next: Cms = { ...draft, updatedAt: new Date().toISOString(), updatedBy: user };
    if (!saveCms(next)) {
      notify("Não deu para salvar: o navegador ficou sem espaço. Use logos e fotos menores.", true);
      return;
    }
    setSaved(next);
    setDraft(next);
    notify("Publicado. Abra o site para ver a mudança.");
  };

  const restore = () => {
    if (!window.confirm("Voltar todo o site ao conteúdo padrão? As edições publicadas em todas as áreas serão perdidas.")) return;
    resetCms();
    const fresh = loadCms();
    setSaved(fresh);
    setDraft(fresh);
    notify("Conteúdo padrão restaurado no site.");
  };

  const current = NAV.find((n) => n.id === page)!;

  if (!user) {
    return (
      <>
        <IonsSpriteDefs />
        <Login onLogin={login} />
      </>
    );
  }

  return (
    <div className={`bo${mini ? " mini" : ""}`}>
      <IonsSpriteDefs />
      <aside className="bo-side">
        <div className="bo-brand">
          <IonicaLogo decorative className="bo-logo" />
          <img className="bo-symbol" src={`${import.meta.env.BASE_URL}assets/68622.svg`} alt="" width={30} height={28} />
          <span className="bo-tagname">Back-office</span>
        </div>
        <nav aria-label="Áreas do site">
          <p className="bo-side-title">Conteúdo do site</p>
          {NAV.map((n) => {
            const changed = n.keys.some((k) => JSON.stringify(draft[k]) !== JSON.stringify(saved[k]));
            return (
              <button key={n.id} type="button" className={`bo-nav${page === n.id ? " on" : ""}`} aria-current={page === n.id ? "page" : undefined} onClick={() => go(n.id)}>
                <Icon name={n.icon} /> <span className="bo-nav-l">{n.label}</span>
                {changed && (
                  <span className="bo-dot warn" title="Alterações não publicadas">
                    <span className="sr">(alterações não publicadas)</span>
                  </span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="bo-side-foot">
          <button type="button" className="bo-nav" onClick={restore}>
            <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 5v5h5" />
              <path d="M4.6 10A8 8 0 1 1 4 14" />
            </svg>{" "}
            <span className="bo-nav-l">Restaurar conteúdo padrão</span>
          </button>
          <button type="button" className="bo-nav" onClick={toggleMenu}>
            <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
              <path d="M9.5 4.5v15" />
              <path d={mini ? "M13.5 9.5 16 12l-2.5 2.5" : "M16 9.5 13.5 12l2.5 2.5"} />
            </svg>{" "}
            <span className="bo-nav-l">{mini ? "Expandir menu" : "Recolher menu"}</span>
          </button>
        </div>
      </aside>

      <div className="bo-main">
        <header className="bo-top">
          <div>
            <p className="bo-crumb">Nova LP iônica / Back-office</p>
            <h1>{current.label}</h1>
          </div>
          <div className="bo-top-actions">
            <a className="btn out" href={SITE_URL + current.anchor} target="_blank" rel="noopener">
              <Icon name="external" /> Ver site
            </a>
            <span className="bo-user" title={user}>
              <span className="bo-avatar" aria-hidden="true">
                {user.slice(0, 1).toUpperCase()}
              </span>
              <span className="bo-user-mail">{user}</span>
            </span>
            <button type="button" className="bo-logout" onClick={logout}>
              Sair
            </button>
          </div>
        </header>

        <main className="bo-content">
          {page === "aviso" && <NoticeEditor draft={draft.notice} setDraft={(n) => setDraft((d) => ({ ...d, notice: n }))} />}
          {page === "logos" && <LogoEditor logos={draft.logos} setLogos={(l) => setDraft((d) => ({ ...d, logos: l }))} />}
          {page === "depoimentos" && <QuoteEditor quotes={draft.quotes} setQuotes={(q) => setDraft((d) => ({ ...d, quotes: q }))} focusItem={focusItem} />}
          {page === "numeros" && (
            <StatEditor
              stats={draft.stats}
              setStats={(v) => setDraft((d) => ({ ...d, stats: v }))}
              source={draft.statsSource}
              setSource={(v) => setDraft((d) => ({ ...d, statsSource: v }))}
              focusItem={focusItem}
            />
          )}
          {page === "faq" && <FaqEditor faqs={draft.faqs} setFaqs={(f) => setDraft((d) => ({ ...d, faqs: f }))} focusItem={focusItem} />}
        </main>

        <PublishBar dirty={dirty} saved={saved} onPublish={publish} onDiscard={() => setDraft(saved)} />
      </div>

      <div className={`bo-toast${toast ? " show" : ""}`} role="status" aria-live="polite">
        {toastShown && (
          <>
            <Icon name={toastBad ? "circle-info" : "circle-check"} /> {toastShown}
          </>
        )}
      </div>
    </div>
  );
}
