import { useEffect, useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { Check, ArrowUpRight } from "lucide-react";
import { schema, today, type Lead, type Mode } from "../domain/leads";
import { leadRepository } from "../domain/leadRepository";
import { categories } from "../domain/config";
export default function LeadForm({
  mode,
  property,
}: {
  mode: Mode;
  property?: string;
}) {
  const [done, set] = useState(false),
    [failure, setFailure] = useState("");
  const active = useRef<AbortController | null>(null);
  const formId = useId();
  const successTitle = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (done) successTitle.current?.focus();
  }, [done]);
  useEffect(() => () => active.current?.abort(), []);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<Lead>({
    resolver: zodResolver(schema(mode)),
    defaultValues: {
      message: property ? "Tenho interesse em " + property + "." : "",
    },
  });
  const err = (k: keyof Lead) =>
    errors[k] ? (
      <small id={`${formId}-${k}`} role="alert">
        {errors[k]?.message}
      </small>
    ) : null;
  const field = (k: keyof Lead) => ({
    ...register(k),
    "aria-invalid": !!errors[k],
    "aria-describedby": errors[k] ? `${formId}-${k}` : undefined,
  });
  if (done)
    return (
      <div className="success" role="status">
        <Check />
        <h3 ref={successTitle} tabIndex={-1}>
          Simulação concluída
        </h3>
        <p>
          Seus dados não foram enviados nem armazenados.{" "}
          {mode === "Anunciar imóvel"
            ? "Nenhum anúncio foi publicado."
            : mode === "Agendar visita"
              ? "Nenhuma visita foi confirmada."
              : ""}
        </p>
        <button
          className="secondary"
          onClick={() => {
            reset();
            set(false);
          }}
        >
          Preencher novamente
        </button>
      </div>
    );
  return (
    <form
      noValidate
      className="lead"
      aria-busy={isSubmitting}
      onSubmit={handleSubmit(async (values) => {
        if (active.current) return;
        const ctrl = new AbortController();
        active.current = ctrl;
        setFailure("");
        try {
          await leadRepository.submit(mode, values, ctrl.signal);
          if (!ctrl.signal.aborted) set(true);
        } catch {
          if (!ctrl.signal.aborted)
            setFailure(
              "Não foi possível concluir a simulação. Revise os dados e tente novamente.",
            );
        } finally {
          active.current = null;
        }
      })}
    >
      <p className="notice">Formulário demonstrativo. O envio é simulado.</p>
      {mode === "Anunciar imóvel" && (
        <h3 className="form-section-title">Seus dados de contato</h3>
      )}
      <label>
        Nome completo
        <input autoComplete="name" {...field("name")} />
        {err("name")}
      </label>
      <div className="fields">
        <label>
          E-mail
          <input type="email" autoComplete="email" {...field("email")} />
          {err("email")}
        </label>
        <label>
          Telefone com DDD
          <input
            type="tel"
            autoComplete="tel"
            placeholder="(11) 99999-9999"
            {...field("phone")}
          />
          {err("phone")}
        </label>
      </div>
      {mode === "Agendar visita" && (
        <div className="fields">
          <label>
            Data desejada
            <input type="date" min={today()} {...field("date")} />
            {err("date")}
          </label>
          <label>
            Horário desejado
            <select {...field("time")}>
              <option value="">Selecione</option>
              {["09:00", "11:00", "14:00", "16:00"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            {err("time")}
          </label>
        </div>
      )}
      {mode === "Anunciar imóvel" && (
        <>
          <h3 className="form-section-title">Dados do imóvel</h3>
          <div className="fields">
            <label>
              Cidade do imóvel
              <input {...field("city")} />
              {err("city")}
            </label>
            <label>
              Tipo de imóvel
              <select {...field("category")}>
                <option value="">Selecione</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              {err("category")}
            </label>
          </div>
        </>
      )}
      <label>
        Mensagem
        <textarea rows={4} maxLength={1500} {...field("message")} />
        {err("message")}
      </label>
      <label className="consent">
        <input type="checkbox" {...field("consent")} />
        <span>
          Li a{" "}
          <Link to="/privacidade" target="_blank" rel="noopener">
            política de privacidade
          </Link>
          .
        </span>
      </label>
      {err("consent")}
      {failure && <p role="alert">{failure}</p>}
      <button className="primary" disabled={isSubmitting}>
        {isSubmitting ? "Simulando…" : "Simular envio"}
        <ArrowUpRight size={16} />
      </button>
    </form>
  );
}
