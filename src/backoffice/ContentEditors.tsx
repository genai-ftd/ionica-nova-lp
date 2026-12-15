import { useEffect, useRef, useState } from "react";
import { type CmsFaq, type CmsQuote, type CmsStat, MAX_STATS, initials } from "@/cms";
import { QUOTES_PER_VIEW, QuoteCard, StatItem } from "@/components/CmsBlocks";
import { Button, FaqAccordionItem, Icon } from "@/components/ions/primitives";
import { Field, moveItem, vtName } from "./shared";

type FocusItem = { id: string; n: number } | null;

const blank = (v: string) => !v.trim();

/** Foca um campo do item depois que ele abriu. */
function focusIn(id: string, selector: string) {
  window.setTimeout(() => {
    const el = document.querySelector<HTMLElement>(`[data-item="${id}"] ${selector}`);
    el?.focus({ preventScroll: true });
    el?.closest("li")?.scrollIntoView({ block: "nearest" });
  }, 60);
}

/** Estado comum das listas: item aberto, adicionar, mover, editar, ocultar e remover. */
function useItems<T extends { id: string; visible: boolean }>(items: T[], commit: (next: T[]) => void, focusItem: FocusItem, what: string) {
  const [openId, setOpenId] = useState<string | null>(null);
  const addRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!focusItem) return;
    setOpenId(focusItem.id);
    focusIn(focusItem.id, '[aria-invalid="true"]');
  }, [focusItem]);

  return {
    openId,
    addRef,
    toggle: (id: string) => setOpenId((cur) => (cur === id ? null : id)),
    add: (item: T) => {
      commit([...items, item]);
      setOpenId(item.id);
      focusIn(item.id, ".field-control");
    },
    update: (id: string, patch: Partial<T>) => commit(items.map((it) => (it.id === id ? { ...it, ...patch } : it))),
    move: (i: number, d: -1 | 1) => moveItem(items, i, d, commit),
    remove: (item: T, name: string) => {
      if (!window.confirm(`Remover ${what} “${name}”? Sai do site quando você publicar.`)) return;
      commit(items.filter((it) => it.id !== item.id));
      addRef.current?.focus();
    },
  };
}

function ItemRow({
  id,
  index,
  count,
  name,
  meta,
  lead,
  open,
  incomplete,
  visible,
  canShow = true,
  onToggle,
  onMove,
  onVisible,
  onRemove,
  children,
}: {
  id: string;
  index: number;
  count: number;
  name: string;
  meta?: string;
  lead?: React.ReactNode;
  open: boolean;
  incomplete: boolean;
  visible: boolean;
  canShow?: boolean;
  onToggle: () => void;
  onMove: (d: -1 | 1) => void;
  onVisible: (v: boolean) => void;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  return (
    <li data-item={id} className={`bo-item${open ? " open" : ""}${visible ? "" : " off"}`} style={vtName("item", id)}>
      <div className="bo-item-head">
        <button type="button" className="bo-item-toggle" aria-expanded={open} aria-controls={`item-${id}`} onClick={onToggle}>
          {lead}
          <span className="bo-item-tx">
            <b>{name}</b>
            {meta && <small>{meta}</small>}
          </span>
          {incomplete ? <span className="bo-pill warn">Incompleto</span> : !visible && <span className="bo-pill">Oculto</span>}
          <span className="bo-item-edit">{open ? "Fechar" : "Editar"}</span>
        </button>
        <div className="bo-list-actions">
          <button type="button" className="bo-icon-btn" aria-label={`Subir: ${name}`} disabled={index === 0} onClick={() => onMove(-1)}>
            <Icon name="up" />
          </button>
          <button type="button" className="bo-icon-btn flip" aria-label={`Descer: ${name}`} disabled={index === count - 1} onClick={() => onMove(1)}>
            <Icon name="up" />
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={visible}
            aria-label={`Exibir no site: ${name}`}
            className={`bo-switch sm${visible ? " on" : ""}`}
            disabled={!visible && !canShow}
            onClick={() => onVisible(!visible)}
          >
            <span />
          </button>
          <button type="button" className="bo-icon-btn danger" aria-label={`Remover: ${name}`} onClick={onRemove}>
            <Icon name="trash" />
          </button>
        </div>
      </div>
      {open && (
        <div className="bo-item-body" id={`item-${id}`}>
          {children}
        </div>
      )}
    </li>
  );
}

function ListHead({ id, title, hint, addLabel, addRef, onAdd }: { id: string; title: string; hint: string; addLabel: string; addRef: React.Ref<HTMLButtonElement>; onAdd: () => void }) {
  return (
    <div className="bo-list-head">
      <div>
        <h2 id={id}>{title}</h2>
        <p className="bo-hint">{hint}</p>
      </div>
      <Button variant="secondary" icon="plus" buttonRef={addRef} onClick={onAdd}>
        {addLabel}
      </Button>
    </div>
  );
}

/* --------------------------------------------------------- Depoimentos */

/** Recorta a foto num quadrado pequeno: o site mostra em 48 px. */
function fileToAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return reject(new Error("Use uma foto em PNG, JPG ou WEBP."));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const c = document.createElement("canvas");
      c.width = c.height = 160;
      c.getContext("2d")!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 160, 160);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Não deu para abrir a foto. Escolha outro arquivo."));
    };
    img.src = url;
  });
}

function AvatarField({ quote, onChange }: { quote: CmsQuote; onChange: (src: string) => void }) {
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const pick = async (f: File | undefined) => {
    if (!f) return;
    try {
      setError("");
      onChange(await fileToAvatar(f));
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return (
    <div className="bo-field">
      <p className="bo-label">Foto (opcional)</p>
      <div className="bo-avatar-row">
        {quote.avatar ? <img className="bo-avatar-pic" src={quote.avatar} alt="" /> : <span className="bo-avatar-pic ini">{initials(quote.name)}</span>}
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          hidden
          aria-label="Arquivo da foto"
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <button type="button" className="bo-chip" onClick={() => inputRef.current?.click()}>
          {quote.avatar ? "Trocar foto" : "Escolher foto"}
        </button>
        {quote.avatar && (
          <button type="button" className="bo-chip" onClick={() => onChange("")}>
            Usar iniciais
          </button>
        )}
      </div>
      {error ? (
        <p className="bo-error" role="alert">
          {error}
        </p>
      ) : (
        <p className="bo-hint">Publique nome e foto só com autorização da pessoa.</p>
      )}
    </div>
  );
}

export function QuoteEditor({ quotes, setQuotes, focusItem }: { quotes: CmsQuote[]; setQuotes: (q: CmsQuote[]) => void; focusItem: FocusItem }) {
  const list = useItems(quotes, setQuotes, focusItem, "o depoimento de");
  const visible = quotes.filter((q) => q.visible);

  return (
    <div className="bo-editor wide">
      <section className="bo-card" aria-labelledby="q-h">
        <ListHead
          id="q-h"
          title={`Depoimentos (${quotes.length})`}
          hint="Até 3 aparecem lado a lado no site. A partir do 4º, viram um carrossel."
          addLabel="Novo depoimento"
          addRef={list.addRef}
          onAdd={() => list.add({ id: `q${Date.now()}`, text: "", name: "", role: "", school: "", avatar: "", visible: true })}
        />
        {quotes.length === 0 && <p className="bo-empty">Nenhum depoimento. A seção fica fora do site até você criar um.</p>}
        <ul className="bo-items">
          {quotes.map((q, i) => {
            const tried = focusItem?.id === q.id;
            const label = [q.name, q.role].filter(Boolean).join(", ") || "Depoimento sem nome";
            return (
              <ItemRow
                key={q.id}
                id={q.id}
                index={i}
                count={quotes.length}
                name={label}
                meta={q.text}
                lead={q.avatar ? <img className="bo-avatar-pic sm" src={q.avatar} alt="" /> : <span className="bo-avatar-pic sm ini">{initials(q.name)}</span>}
                open={list.openId === q.id}
                incomplete={blank(q.text) || blank(q.name)}
                visible={q.visible}
                onToggle={() => list.toggle(q.id)}
                onMove={(d) => list.move(i, d)}
                onVisible={(v) => list.update(q.id, { visible: v })}
                onRemove={() => list.remove(q, label)}
              >
                <Field id={`${q.id}-t`} label="Depoimento" counter={`${q.text.length}/180`} hint="As aspas entram sozinhas." error={tried && blank(q.text) ? "Escreva o depoimento." : ""}>
                  <textarea
                    id={`${q.id}-t`}
                    className="field-control bo-textarea"
                    rows={3}
                    maxLength={180}
                    value={q.text}
                    aria-invalid={blank(q.text)}
                    aria-describedby={tried && blank(q.text) ? `${q.id}-t-err` : undefined}
                    onChange={(e) => list.update(q.id, { text: e.target.value })}
                  />
                </Field>
                <div className="bo-row2">
                  <Field id={`${q.id}-n`} label="Nome" error={tried && blank(q.name) ? "Digite o nome da pessoa." : ""}>
                    <input
                      id={`${q.id}-n`}
                      className="field-control"
                      maxLength={40}
                      value={q.name}
                      aria-invalid={blank(q.name)}
                      aria-describedby={tried && blank(q.name) ? `${q.id}-n-err` : undefined}
                      onChange={(e) => list.update(q.id, { name: e.target.value })}
                    />
                  </Field>
                  <Field id={`${q.id}-r`} label="Papel (opcional)">
                    <input id={`${q.id}-r`} className="field-control" maxLength={30} placeholder="gestora, professor, mãe" value={q.role} onChange={(e) => list.update(q.id, { role: e.target.value })} />
                  </Field>
                </div>
                <Field id={`${q.id}-s`} label="Escola e cidade (opcional)">
                  <input id={`${q.id}-s`} className="field-control" maxLength={60} value={q.school} onChange={(e) => list.update(q.id, { school: e.target.value })} />
                </Field>
                <AvatarField quote={q} onChange={(avatar) => list.update(q.id, { avatar })} />
              </ItemRow>
            );
          })}
        </ul>
      </section>

      <aside className="bo-preview after" aria-label="Pré-visualização">
        <div className="bo-preview-head">
          <h2>Pré-visualização</h2>
          <span className={`bo-pill${visible.length ? " ok" : ""}`}>{visible.length ? `${visible.length} no site${visible.length > QUOTES_PER_VIEW ? " · carrossel" : ""}` : "Seção oculta"}</span>
        </div>
        <div className="bo-preview-scroll">
          {visible.map((q) => (
            <QuoteCard key={q.id} quote={q.text ? q : { ...q, text: "Escreva o depoimento" }} />
          ))}
          {!visible.length && <p className="bo-muted">Sem depoimentos visíveis, a seção “Quem usa conta” some do site.</p>}
        </div>
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------- Números */

/** Números que também são citados em outros pontos da LP */
const STAT_ALSO: Record<string, string> = {
  escolas: "Este número também aparece no topo da página.",
  atividades: "Este número também aparece em Plataforma, na aba Atividades e avaliações.",
  aulas: "Este número também aparece em Plataforma, na aba Aulas e salas virtuais.",
};

export function StatEditor({
  stats,
  setStats,
  source,
  setSource,
  focusItem,
}: {
  stats: CmsStat[];
  setStats: (s: CmsStat[]) => void;
  source: string;
  setSource: (s: string) => void;
  focusItem: FocusItem;
}) {
  const list = useItems(stats, setStats, focusItem, "o número");
  const visible = stats.filter((s) => s.visible);
  const full = visible.length >= MAX_STATS;

  return (
    <div className="bo-logos">
      <section className="bo-card" aria-labelledby="s-prev-h">
        <div className="bo-preview-head">
          <h2 id="s-prev-h">Como aparece no site</h2>
          <span className={`bo-pill${visible.length ? " ok" : ""}`}>
            {visible.length} de {MAX_STATS}
          </span>
        </div>
        {visible.length ? (
          <div className="bo-stats">
            <dl className="stats" style={{ "--stats-n": visible.length } as React.CSSProperties}>
              {visible.map((s) => (
                <StatItem key={s.id} stat={s} />
              ))}
            </dl>
            {source && <p className="cap">{source}</p>}
          </div>
        ) : (
          <p className="bo-muted">Sem números visíveis, a faixa mostra só os logos das escolas.</p>
        )}
      </section>

      <section className="bo-card" aria-labelledby="s-h">
        <ListHead
          id="s-h"
          title={`Números (${stats.length})`}
          hint={full ? "A faixa já tem 4 números visíveis. Oculte um para exibir outro." : "Até 4 números visíveis."}
          addLabel="Novo número"
          addRef={list.addRef}
          onAdd={() => list.add({ id: `s${Date.now()}`, value: "", label: "", visible: !full })}
        />
        {stats.length === 0 && <p className="bo-empty">Nenhum número. Crie o primeiro para a faixa voltar ao site.</p>}
        <ul className="bo-items">
          {stats.map((s, i) => {
            const tried = focusItem?.id === s.id;
            const label = [s.value, s.label].filter(Boolean).join(" ") || "Número sem valor";
            return (
              <ItemRow
                key={s.id}
                id={s.id}
                index={i}
                count={stats.length}
                name={label}
                open={list.openId === s.id}
                incomplete={blank(s.value) || blank(s.label)}
                visible={s.visible}
                canShow={!full}
                onToggle={() => list.toggle(s.id)}
                onMove={(d) => list.move(i, d)}
                onVisible={(v) => list.update(s.id, { visible: v })}
                onRemove={() => list.remove(s, label)}
              >
                <div className="bo-row2">
                  <Field id={`${s.id}-v`} label="Número" counter={`${s.value.length}/10`} hint="Curto, como +10 mil ou 98%." error={tried && blank(s.value) ? "Digite o número." : ""}>
                    <input
                      id={`${s.id}-v`}
                      className="field-control"
                      maxLength={10}
                      value={s.value}
                      aria-invalid={blank(s.value)}
                      aria-describedby={tried && blank(s.value) ? `${s.id}-v-err` : undefined}
                      onChange={(e) => list.update(s.id, { value: e.target.value })}
                    />
                  </Field>
                  <Field id={`${s.id}-l`} label="Descrição" counter={`${s.label.length}/32`} error={tried && blank(s.label) ? "Diga o que o número conta." : ""}>
                    <input
                      id={`${s.id}-l`}
                      className="field-control"
                      maxLength={32}
                      value={s.label}
                      aria-invalid={blank(s.label)}
                      aria-describedby={tried && blank(s.label) ? `${s.id}-l-err` : undefined}
                      onChange={(e) => list.update(s.id, { label: e.target.value })}
                    />
                  </Field>
                </div>
                {STAT_ALSO[s.id] && (
                  <p className="bo-note">
                    <Icon name="circle-info" /> {STAT_ALSO[s.id]}
                  </p>
                )}
              </ItemRow>
            );
          })}
        </ul>
        <Field id="s-src" label="Fonte dos números" counter={`${source.length}/120`} hint="Aparece em letras pequenas embaixo da faixa. Inclua o período.">
          <input id="s-src" className="field-control" maxLength={120} value={source} onChange={(e) => setSource(e.target.value)} />
        </Field>
      </section>
    </div>
  );
}

/* ----------------------------------------------------------------- FAQ */

export function FaqEditor({ faqs, setFaqs, focusItem }: { faqs: CmsFaq[]; setFaqs: (f: CmsFaq[]) => void; focusItem: FocusItem }) {
  const list = useItems(faqs, setFaqs, focusItem, "a pergunta");
  const visible = faqs.filter((f) => f.visible);

  return (
    <div className="bo-editor wide">
      <section className="bo-card" aria-labelledby="f-h">
        <ListHead
          id="f-h"
          title={`Perguntas (${faqs.length})`}
          hint="Coloque no começo as dúvidas que mais travam a contratação."
          addLabel="Nova pergunta"
          addRef={list.addRef}
          onAdd={() => list.add({ id: `f${Date.now()}`, question: "", answer: "", visible: true })}
        />
        {faqs.length === 0 && <p className="bo-empty">Nenhuma pergunta. A seção fica fora do site até você criar uma.</p>}
        <ul className="bo-items">
          {faqs.map((f, i) => {
            const tried = focusItem?.id === f.id;
            const label = f.question || "Pergunta sem texto";
            return (
              <ItemRow
                key={f.id}
                id={f.id}
                index={i}
                count={faqs.length}
                name={label}
                open={list.openId === f.id}
                incomplete={blank(f.question) || blank(f.answer)}
                visible={f.visible}
                onToggle={() => list.toggle(f.id)}
                onMove={(d) => list.move(i, d)}
                onVisible={(v) => list.update(f.id, { visible: v })}
                onRemove={() => list.remove(f, label)}
              >
                <Field id={`${f.id}-q`} label="Pergunta" counter={`${f.question.length}/90`} error={tried && blank(f.question) ? "Escreva a pergunta." : ""}>
                  <input
                    id={`${f.id}-q`}
                    className="field-control"
                    maxLength={90}
                    value={f.question}
                    aria-invalid={blank(f.question)}
                    aria-describedby={tried && blank(f.question) ? `${f.id}-q-err` : undefined}
                    onChange={(e) => list.update(f.id, { question: e.target.value })}
                  />
                </Field>
                <Field id={`${f.id}-a`} label="Resposta" counter={`${f.answer.length}/400`} hint="Responda na primeira frase e explique depois." error={tried && blank(f.answer) ? "Escreva a resposta." : ""}>
                  <textarea
                    id={`${f.id}-a`}
                    className="field-control bo-textarea"
                    rows={4}
                    maxLength={400}
                    value={f.answer}
                    aria-invalid={blank(f.answer)}
                    aria-describedby={tried && blank(f.answer) ? `${f.id}-a-err` : undefined}
                    onChange={(e) => list.update(f.id, { answer: e.target.value })}
                  />
                </Field>
              </ItemRow>
            );
          })}
        </ul>
      </section>

      <aside className="bo-preview after" aria-label="Pré-visualização">
        <div className="bo-preview-head">
          <h2>Pré-visualização</h2>
          <span className={`bo-pill${visible.length ? " ok" : ""}`}>{visible.length ? `${visible.length} no site` : "Seção oculta"}</span>
        </div>
        <p className="bo-hint">A pergunta que você edita abre aqui também.</p>
        <div className="bo-preview-scroll">
          {visible.length ? (
            <div className="accs">
              {visible.map((f) => (
                <FaqAccordionItem
                  key={f.id}
                  question={f.question || "Escreva a pergunta"}
                  answer={f.answer || "Escreva a resposta"}
                  open={list.openId === f.id}
                  onToggle={() => list.toggle(f.id)}
                />
              ))}
            </div>
          ) : (
            <p className="bo-muted">Sem perguntas visíveis, a seção e o link “Ajuda” do menu somem do site.</p>
          )}
        </div>
      </aside>
    </div>
  );
}
