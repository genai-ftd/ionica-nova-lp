// Blocos de conteúdo gerenciado: a LP e a pré-visualização do back-office usam os mesmos.
import { useCallback, useEffect, useRef, useState } from "react";
import { type CmsQuote, type CmsStat, initials } from "@/cms";
import { Heading, Icon } from "@/components/ions/primitives";
import { OdometerValue } from "@/components/ProductStage";

export function QuoteCard({ quote }: { quote: CmsQuote }) {
  return (
    <figure className="quote">
      <Icon name="quote" className="qi" />
      <blockquote>“{quote.text}”</blockquote>
      <figcaption className="who">
        {quote.avatar ? (
          <img src={quote.avatar} alt="" width={48} height={48} loading="lazy" />
        ) : (
          <span className="ini" aria-hidden="true">
            {initials(quote.name)}
          </span>
        )}
        <span>
          <b>{[quote.name, quote.role].filter(Boolean).join(", ")}</b>
          {quote.school && <span>{quote.school}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

/** Até 3 depoimentos ficam lado a lado; a partir do 4º, a lista rola de lado. No celular, rola com 2 ou mais. */
export const QUOTES_PER_VIEW = 3;

export function QuotesBlock({ title, quotes }: { title: string; quotes: CmsQuote[] }) {
  const carousel = quotes.length > 1;
  const few = quotes.length <= QUOTES_PER_VIEW;
  const trackRef = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const sync = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const start = el.scrollLeft <= 2;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    setEdge((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!carousel || !el) return;
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [carousel, quotes.length, sync]);

  const scrolls = !(edge.start && edge.end);

  const step = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    // Mira a posição exata do card vizinho: no fim da lista a última parada não coincide com um card
    const first = el.children[0] as HTMLElement;
    const max = el.scrollWidth - el.clientWidth;
    const stops = [...el.children].map((c) => Math.min((c as HTMLElement).offsetLeft - first.offsetLeft, max));
    const now = el.scrollLeft;
    const left = dir > 0 ? stops.find((s) => s > now + 8) : stops.filter((s) => s < now - 8).pop();
    if (left === undefined) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left, behavior: reduced ? "instant" : "smooth" });
  };

  if (!carousel) {
    return (
      <>
        <div className="shead c">
          <Heading level={2}>{title}</Heading>
        </div>
        {/* Um só depoimento vira destaque e ocupa a linha toda */}
        <div className="quote-solo">
          {quotes.map((q) => (
            <QuoteCard key={q.id} quote={q} />
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <div className={`shead qc-head${few ? " few" : ""}`}>
        <Heading level={2}>{title}</Heading>
        <div className="qc-nav">
          {/* aria-disabled em vez de disabled: o foco do teclado não se perde ao chegar na ponta */}
          <button type="button" className="qc-btn" aria-label="Depoimentos anteriores" aria-disabled={edge.start} onClick={() => !edge.start && step(-1)}>
            <Icon name="arrow-left" />
          </button>
          <button type="button" className="qc-btn" aria-label="Próximos depoimentos" aria-disabled={edge.end} onClick={() => !edge.end && step(1)}>
            <Icon name="arrow-right" />
          </button>
        </div>
      </div>
      <ul
        ref={trackRef}
        className={few ? `qc few g${quotes.length}` : "qc"}
        tabIndex={scrolls ? 0 : undefined}
        aria-label={scrolls ? `${title}: ${quotes.length} depoimentos, role para o lado` : title}
        onScroll={sync}
      >
        {quotes.map((q) => (
          <li key={q.id}>
            <QuoteCard quote={q} />
          </li>
        ))}
      </ul>
    </>
  );
}

export function StatItem({ stat }: { stat: CmsStat }) {
  return (
    <div className="stat">
      <dt className="sr">{stat.label}</dt>
      <dd>
        <OdometerValue text={stat.value} />
        <span>{stat.label}</span>
      </dd>
    </div>
  );
}
