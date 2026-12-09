import React, { useEffect, useRef, useState } from "react";
import { IMG } from "@/data/images";
import {
  Button,
  CheckboxField,
  Heading,
  Icon,
  InteractiveTrigger,
  LinkAction,
  ModalShell,
  SelectField,
  TextField,
  useExitPresence,
} from "@/components/ions/primitives";

export type ModalState =
  | { kind: "demo" }
  | { kind: "video"; topic?: string }
  | { kind: "evento" }
  | null;

const VALIDATION_MESSAGES: Record<string, string> = {
  nome: "Informe seu nome.",
  email: "Informe um e-mail válido, como nome@escola.com.br.",
  zap: "Informe o WhatsApp com DDD.",
  escola: "Informe o nome da escola.",
  cargo: "Selecione seu cargo.",
  cidade: "Informe a cidade e o estado.",
};

function validateField(key: string, rawValue: string): string {
  const v = rawValue.trim();
  if (!v) return VALIDATION_MESSAGES[key] || "Campo obrigatório.";
  if (key === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
    return VALIDATION_MESSAGES.email;
  }
  if (key === "zap" && v.replace(/\D/g, "").length < 10) {
    return VALIDATION_MESSAGES.zap;
  }
  return "";
}

function DemoModalContent({
  onClose,
  onOpenVideo,
}: {
  onClose: () => void;
  onOpenVideo: () => void;
}) {
  const [values, setValues] = useState({
    nome: "",
    email: "",
    zap: "",
    escola: "",
    cargo: "",
    cidade: "",
  });
  const [lgpd, setLgpd] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lgpdErr, setLgpdErr] = useState(false);
  const [shakeKeys, setShakeKeys] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const nomeRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const zapRef = useRef<HTMLInputElement>(null);
  const escolaRef = useRef<HTMLInputElement>(null);
  const cargoRef = useRef<HTMLSelectElement>(null);
  const cidadeRef = useRef<HTMLInputElement>(null);
  const lgpdRef = useRef<HTMLInputElement>(null);

  const handleBlur = (key: keyof typeof values) => {
    if (values[key] || errors[key]) {
      const err = validateField(key, values[key]);
      setErrors((prev) => ({ ...prev, [key]: err }));
    }
  };

  const handleChange = (key: keyof typeof values, val: string) => {
    setValues((prev) => ({ ...prev, [key]: val }));
    if (errors[key] || key === "cargo") {
      setErrors((prev) => ({ ...prev, [key]: validateField(key, val) }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const keys: Array<keyof typeof values> = [
      "nome",
      "email",
      "zap",
      "escola",
      "cargo",
      "cidade",
    ];
    const nextErrors: Record<string, string> = {};
    const nextShakes: Record<string, boolean> = {};
    let firstBadKey: keyof typeof values | "lgpd" | null = null;

    keys.forEach((k) => {
      const err = validateField(k, values[k]);
      if (err) {
        nextErrors[k] = err;
        nextShakes[k] = true;
        if (!firstBadKey) firstBadKey = k;
      }
    });

    const badLgpd = !lgpd;
    if (badLgpd && !firstBadKey) {
      firstBadKey = "lgpd";
    }

    setErrors(nextErrors);
    setLgpdErr(badLgpd);

    if (firstBadKey) {
      setShakeKeys({});
      requestAnimationFrame(() => setShakeKeys(nextShakes));
      const refMap: Record<string, React.RefObject<HTMLElement | null>> = {
        nome: nomeRef,
        email: emailRef,
        zap: zapRef,
        escola: escolaRef,
        cargo: cargoRef,
        cidade: cidadeRef,
        lgpd: lgpdRef,
      };
      refMap[firstBadKey]?.current?.focus();
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setDone(true);
    }, 900);
  };

  if (done) {
    return (
      <>
        <p className="muted">
          Conversa online com um consultor FTD: tour pelos recursos e condições para a sua escola.
        </p>
        <div className="done" tabIndex={-1}>
          <span className="ok">
            <Icon name="check" />
          </span>
          <Heading level={2} scale="modal">
            Pedido recebido
          </Heading>
          <p className="muted">
            Um consultor FTD vai falar com você em até 2 dias úteis. Enquanto isso:
          </p>
          <div className="btns">
            <Button variant="secondary" icon="play" onClick={onOpenVideo}>
              Ver a plataforma em 2 min
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <p className="muted">
        Conversa online com um consultor FTD: tour pelos recursos e condições para a sua escola.
      </p>
      <form className="form-box" onSubmit={handleSubmit} noValidate>
        <div className="fgrid">
          <TextField
            id="dm-nome"
            label="Nome"
            autoComplete="name"
            value={values.nome}
            error={errors.nome}
            shaking={shakeKeys.nome}
            inputRef={nomeRef}
            onChange={(v) => handleChange("nome", v)}
            onBlur={() => handleBlur("nome")}
          />
          <TextField
            id="dm-email"
            label="E-mail"
            type="email"
            autoComplete="email"
            placeholder="nome@escola.com.br"
            value={values.email}
            error={errors.email}
            shaking={shakeKeys.email}
            inputRef={emailRef}
            onChange={(v) => handleChange("email", v)}
            onBlur={() => handleBlur("email")}
          />
          <TextField
            id="dm-zap"
            label="WhatsApp"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="(00) 00000-0000"
            value={values.zap}
            error={errors.zap}
            shaking={shakeKeys.zap}
            inputRef={zapRef}
            onChange={(v) => handleChange("zap", v)}
            onBlur={() => handleBlur("zap")}
          />
          <TextField
            id="dm-escola"
            label="Escola"
            autoComplete="organization"
            value={values.escola}
            error={errors.escola}
            shaking={shakeKeys.escola}
            inputRef={escolaRef}
            onChange={(v) => handleChange("escola", v)}
            onBlur={() => handleBlur("escola")}
          />
          <SelectField
            id="dm-cargo"
            label="Cargo"
            options={[
              "Direção",
              "Coordenação pedagógica",
              "Mantenedor(a)",
              "Professor(a)",
              "Outro",
            ]}
            value={values.cargo}
            error={errors.cargo}
            shaking={shakeKeys.cargo}
            selectRef={cargoRef}
            onChange={(v) => handleChange("cargo", v)}
            onBlur={() => handleBlur("cargo")}
          />
          <TextField
            id="dm-cidade"
            label="Cidade/UF"
            placeholder="Aracaju/SE"
            value={values.cidade}
            error={errors.cidade}
            shaking={shakeKeys.cidade}
            inputRef={cidadeRef}
            onChange={(v) => handleChange("cidade", v)}
            onBlur={() => handleBlur("cidade")}
          />
        </div>

        <CheckboxField
          id="dm-lgpd"
          checked={lgpd}
          hasError={lgpdErr}
          inputRef={lgpdRef}
          onChange={(c) => {
            setLgpd(c);
            setLgpdErr(!c);
          }}
        >
          Aceito receber contato da FTD Educação, conforme a{" "}
          <LinkAction
            href="#seguranca"
            className="check-link"
            onClick={() => {
              onClose();
            }}
          >
            política de privacidade
          </LinkAction>
          . *
        </CheckboxField>

        <div className="form-foot">
          <Button variant="primary" type="submit" busy={submitting}>
            {submitting ? "Enviando…" : "Agendar demonstração"}
          </Button>
          <p className="cap">* obrigatório</p>
        </div>
      </form>
    </>
  );
}

function EventoModalContent({ onClose }: { onClose: () => void }) {
  const [values, setValues] = useState({ nome: "", email: "", escola: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [shakeKeys, setShakeKeys] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const nomeRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const escolaRef = useRef<HTMLInputElement>(null);

  const handleBlur = (key: keyof typeof values) => {
    if (values[key] || errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: validateField(key, values[key]) }));
    }
  };

  const handleChange = (key: keyof typeof values, val: string) => {
    setValues((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: validateField(key, val) }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const keys: Array<keyof typeof values> = ["nome", "email", "escola"];
    const nextErrors: Record<string, string> = {};
    const nextShakes: Record<string, boolean> = {};
    const badKeys: Array<keyof typeof values> = [];

    keys.forEach((k) => {
      const err = validateField(k, values[k]);
      if (err) {
        nextErrors[k] = err;
        nextShakes[k] = true;
        badKeys.push(k);
      }
    });

    setErrors(nextErrors);
    if (badKeys.length > 0) {
      setShakeKeys({});
      requestAnimationFrame(() => setShakeKeys(nextShakes));
      const refMap = { nome: nomeRef, email: emailRef, escola: escolaRef };
      refMap[badKeys[0]]?.current?.focus();
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setDone(true);
    }, 900);
  };

  if (done) {
    return (
      <div className="done-inline">
        <span className="ok">
          <Icon name="check" />
        </span>
        <p>Inscrição recebida. Os detalhes da formação vão para o seu e-mail.</p>
        <Button variant="secondary" onClick={onClose}>
          Fechar
        </Button>
      </div>
    );
  }

  return (
    <>
      <p className="muted">12 de fevereiro · Online · Para professores</p>
      <form className="fgrid-single" onSubmit={handleSubmit} noValidate>
        <TextField
          id="ev-nome"
          label="Nome"
          autoComplete="name"
          value={values.nome}
          error={errors.nome}
          shaking={shakeKeys.nome}
          inputRef={nomeRef}
          onChange={(v) => handleChange("nome", v)}
          onBlur={() => handleBlur("nome")}
        />
        <TextField
          id="ev-email"
          label="E-mail"
          type="email"
          autoComplete="email"
          placeholder="nome@escola.com.br"
          value={values.email}
          error={errors.email}
          shaking={shakeKeys.email}
          inputRef={emailRef}
          onChange={(v) => handleChange("email", v)}
          onBlur={() => handleBlur("email")}
        />
        <TextField
          id="ev-escola"
          label="Escola"
          autoComplete="organization"
          value={values.escola}
          error={errors.escola}
          shaking={shakeKeys.escola}
          inputRef={escolaRef}
          onChange={(v) => handleChange("escola", v)}
          onBlur={() => handleBlur("escola")}
        />
        <Button variant="primary" type="submit" busy={submitting}>
          {submitting ? "Enviando…" : "Confirmar inscrição"}
        </Button>
        <p className="cap">
          * obrigatório. Usamos seus dados só para este contato, conforme a política de
          privacidade.
        </p>
      </form>
    </>
  );
}

export function AppModals({
  modal,
  onClose,
  onOpenModal,
}: {
  modal: ModalState;
  onClose: () => void;
  onOpenModal: (next: ModalState) => void;
}) {
  const [shown, closing] = useExitPresence(modal);
  if (!shown) return null;
  const modal_ = shown;

  const title =
    modal_.kind === "demo"
      ? "Agende uma demonstração"
      : modal_.kind === "evento"
        ? "Primeiros passos na iônica"
        : modal_.topic
          ? `${modal_.topic} em 2 minutos`
          : "A iônica em 2 minutos";

  return (
    <ModalShell open={true} closing={closing} title={title} onClose={onClose}>
      {modal_.kind === "demo" && (
        <DemoModalContent
          onClose={onClose}
          onOpenVideo={() => onOpenModal({ kind: "video" })}
        />
      )}
      {modal_.kind === "evento" && <EventoModalContent onClose={onClose} />}
      {modal_.kind === "video" && (
        <>
          <div className="player">
            <img src={IMG.sala} alt="" />
            <span>
              <Icon name="play" />
            </span>
          </div>
          <p className="small muted">
            No site publicado, o vídeo abre aqui, com legenda, transcrição e controles. Ele só
            carrega depois do clique.
          </p>
        </>
      )}
    </ModalShell>
  );
}

export function SupportFab({
  onToast,
  showBackToTop = false,
}: {
  onToast: (msg: string) => void;
  showBackToTop?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [panelShown, panelClosing] = useExitPresence(open);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const topVisible = showBackToTop && !open;

  const scrollToTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="fab">
      <InteractiveTrigger
        className={`fab-top${topVisible ? " on" : ""}`}
        ariaLabel="Voltar ao topo"
        title="Voltar ao topo"
        tabIndex={topVisible ? 0 : -1}
        onClick={scrollToTop}
      >
        <Icon name="arrow-right" className="ic-up" />
      </InteractiveTrigger>

      {panelShown && (
        <div className={`fab-p${panelClosing ? " closing" : ""}`} id="fab-p">
          <InteractiveTrigger
            className="fab-item interactive"
            onClick={() => {
              onToast("No site publicado, este botão abre a conversa com a FTD no WhatsApp.");
              setOpen(false);
            }}
          >
            <i>
              <Icon name="whatsapp" />
            </i>
            <span>
              <b>WhatsApp</b>
              <small>Clique para enviar e receber mensagens</small>
            </span>
          </InteractiveTrigger>

          <div className="fab-item">
            <i>
              <Icon name="headset" />
            </i>
            <span>
              <b>Ligação</b>
              <small>0800 772 2300</small>
            </span>
          </div>

          <div className="fab-item">
            <i>
              <Icon name="message" />
            </i>
            <span>
              <b>E-mail</b>
              <small>relacionamento@souionica.com.br</small>
            </span>
          </div>

          <InteractiveTrigger
            className="fab-item interactive"
            onClick={() => {
              onToast("No site publicado, este botão abre o chat de atendimento.");
              setOpen(false);
            }}
          >
            <i>
              <Icon name="comments" />
            </i>
            <span>
              <b>Chat</b>
              <small>Clique para enviar e receber mensagens</small>
            </span>
          </InteractiveTrigger>

          <LinkAction
            href="https://centraldeajuda.souionica.com.br/"
            external
            className="fab-item interactive"
            onClick={() => setOpen(false)}
          >
            <i>
              <Icon name="circle-info" />
            </i>
            <span>
              <b>Central de ajuda</b>
              <small>Encontre respostas por assunto e tire dúvidas</small>
            </span>
          </LinkAction>
        </div>
      )}

      <InteractiveTrigger
        buttonRef={btnRef}
        className="fab-b"
        ariaLabel={open ? "Fechar atendimento" : "Fale com a iônica"}
        ariaExpanded={open}
        ariaControls="fab-p"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? (
          <Icon name="xmark" />
        ) : (
          <svg viewBox="0 0 28 23" aria-hidden="true">
            <path
              fill="currentColor"
              d="M9.1.3c5 0 9.1 3.4 9.1 7.7s-4.1 7.7-9.1 7.7c-.8 0-1.6-.1-2.4-.3-1.3.8-3.3 1.7-5.6 1.7-.4 0-.8-.3-1-.7-.2-.4-.1-.9.2-1.2 0 0 1-1.1 1.7-2.4C.8 11.5 0 9.8 0 8 0 3.7 4.1.3 9.1.3zm0 2.1C5.2 2.4 2.1 4.9 2.1 8c0 1.5.8 2.7 1.4 3.4l1 1.1-.7 1.3-.5.9c.8-.2 1.5-.6 2.3-1.1l.7-.4.8.2c.6.2 1.3.2 1.9.2 3.9 0 7-2.5 7-5.6s-3.1-5.6-7-5.6zm10.2 3.5c4.8.2 8.7 3.6 8.7 7.7 0 1.8-.8 3.5-2 4.8.7 1.4 1.7 2.4 1.7 2.5.3.3.4.8.2 1.2-.1.4-.5.6-1 .6-2.4 0-4.3-.8-5.6-1.7-.8.2-1.6.3-2.4.3-3.6 0-6.7-1.8-8.2-4.3.8-.1 1.5-.3 2.2-.5 1.2 1.6 3.5 2.7 6 2.7.6 0 1.2-.1 1.8-.2l.8-.2.7.4c.7.5 1.5.8 2.3 1.1l-.5-.9-.7-1.3 1-1.1c.6-.7 1.4-1.8 1.4-3.3 0-2.9-2.9-5.3-6.6-5.6.2-.7.2-1.4.2-2.1z"
            />
          </svg>
        )}
      </InteractiveTrigger>
    </div>
  );
}

export default AppModals;
