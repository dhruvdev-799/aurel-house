"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { submitEnquiry } from "@/app/actions/enquiry";
import { brand } from "@/config/brand";
import { quote } from "@/content/home";
import {
  FIELDS_BY_KIND,
  fieldError,
  readEnquiry,
  validateEnquiry,
  type EnquiryErrors,
  type EnquiryFields,
  type EnquiryKind,
  type EnquiryState,
  type FieldName,
} from "@/lib/enquiry";
import { onEnquiryRequest } from "@/lib/enquiry-intent";
import { Arrow } from "@/components/ui/button-link";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;
const initialState: EnquiryState = { status: "idle" };

/** The three stages. Every stage stays mounted (hidden when not shown), so nothing typed is lost. */
const STAGES = [
  { id: "occasion", label: "The occasion" },
  { id: "details", label: "The details" },
  { id: "contact", label: "Your details" },
] as const;
const CONTACT: (keyof EnquiryFields)[] = ["name", "email", "phone"];

const isCake = (kind: EnquiryKind) =>
  kind === "order" || kind === "bespoke" || kind === "christmas";

/** Labels that read naturally for the kind of enquiry. */
function labelFor(name: FieldName, kind: EnquiryKind) {
  switch (name) {
    case "category":
      return kind === "christmas"
        ? "What would you like for Christmas?"
        : "What would you like?";
    case "eventType":
      return "Type of event";
    case "date":
      return isCake(kind) && kind !== "christmas" ? "Desired date" : "Event date";
    case "location":
      return "Event location";
    case "guests":
      return "Approximate guest count";
    case "portions":
      return "Approximate size or portions";
    case "cuisine":
      return "Food or catering requirements";
    case "customisation":
      return "Cake or creation requirements";
    case "dietary":
      return "Dietary requirements and allergens";
    default:
      return name;
  }
}

const PLACEHOLDER: Partial<Record<FieldName, string>> = {
  location: "Town or venue",
  guests: "e.g. 60",
  portions: "e.g. a cake for 40, or three dozen pastries",
  cuisine: "The dishes, cuisine or style of service you have in mind",
  customisation: "Flavours, design, colours, a theme or a reference",
};

/** Which stage a field lives on (for taking the visitor to an error). */
const stageOf = (name: keyof EnquiryFields) =>
  CONTACT.includes(name) ? 2 : name === "kind" ? 0 : 1;

function ErrorText({ id, children }: { id: string; children?: string }) {
  return (
    <AnimatePresence initial={false}>
      {children ? (
        <motion.p
          key="error"
          id={id}
          className="mt-2 flex items-start gap-2 text-sm font-medium text-persimmon-deep"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          <svg
            viewBox="0 0 16 16"
            className="mt-0.5 size-3.5 shrink-0"
            aria-hidden="true"
          >
            <circle
              cx="8"
              cy="8"
              r="7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path d="M8 4.5v4.5M8 11v.5" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          {children}
        </motion.p>
      ) : null}
    </AnimatePresence>
  );
}

function Field({
  id,
  label,
  error,
  optional,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("stage-item", className)}>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
        </label>
        {optional ? <span className="text-xs text-ink-soft">Optional</span> : null}
      </div>
      <div className={cn("field", error && "is-invalid")}>{children}</div>
      <ErrorText id={`${id}-error`}>{error}</ErrorText>
    </div>
  );
}

/** A single-choice group drawn as chips (real radio inputs). */
function Choice({
  name,
  legend,
  options,
  value,
  onChange,
  error,
}: {
  name: "category" | "eventType";
  legend: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const list = value && !options.includes(value) ? [value, ...options] : options;
  return (
    <fieldset
      className="stage-item sm:col-span-2"
      aria-describedby={error ? `enquiry-${name}-error` : undefined}
    >
      <legend className="mb-2.5 text-sm font-semibold text-ink">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {list.map((option) => (
          <label key={option} className="chip">
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              data-invalid={error ? "" : undefined}
              className="sr-only"
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
      <ErrorText id={`enquiry-${name}-error`}>{error}</ErrorText>
    </fieldset>
  );
}

const Tick = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 12 12" className={className} aria-hidden="true">
    <path
      d="M2.5 6.5l2.2 2.2 4.8-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
    />
  </svg>
);

/**
 * Quotation form, in three short stages: the occasion, the details, your
 * details. The details stage shows only what that kind of enquiry needs
 * (FIELDS_BY_KIND). Product sheets, occasions and the Christmas feature
 * pre-fill it via `requestEnquiry()`.
 *
 * Every stage stays mounted — hidden ones are simply not shown — so moving
 * back and forth never loses anything typed, and one real form submits it all.
 *
 * Validation: as you go (checked when you leave a field, re-checked while you
 * correct it), per stage on Continue, in full before sending, and finally on
 * the server — all with the same rules (`fieldError`). A server rejection
 * takes you to the stage of the first problem. Values are kept after errors.
 *
 * It never reports success unless the server confirms the enquiry was
 * delivered, and it cannot be sent twice while a request is in flight.
 */
export function EnquiryForm() {
  const [state, formAction, pending] = useActionState(submitEnquiry, initialState);
  const reduceMotion = useReducedMotion();
  const formRef = useRef<HTMLFormElement>(null);
  // Synchronous lock: `pending` only updates on the next render, so rapid
  // clicks could otherwise queue several submissions before it turns true.
  const inFlight = useRef(false);
  const [kind, setKind] = useState<EnquiryKind>("order");
  const [category, setCategory] = useState("");
  const [eventType, setEventType] = useState("");
  const [needs, setNeeds] = useState<string[]>([]);
  const [note, setNote] = useState("");
  // The stage chosen by the visitor, valid for the server state it was chosen on.
  const [view, setView] = useState<{ stage: number; state: EnquiryState }>({
    stage: 0,
    state: initialState,
  });
  // Client-side errors, valid only for the server state they were made on.
  const [live, setLive] = useState<{ state: EnquiryState; errors: EnquiryErrors }>({
    state: initialState,
    errors: {},
  });

  useEffect(
    () =>
      onEnquiryRequest((intent) => {
        setKind(intent.kind);
        setCategory(intent.category ?? "");
        setEventType(intent.eventType ?? "");
        setNote(intent.note ? `About: ${intent.note}. ` : "");
        setView((v) => ({ ...v, stage: 1 }));
      }),
    [],
  );

  const values: Partial<EnquiryFields> =
    state.status === "invalid" || state.status === "failed" ? state.values : {};
  const serverErrors = state.status === "invalid" ? state.errors : {};
  const liveErrors = live.state === state ? live.errors : {};
  const errorFor = (name: keyof EnquiryFields) =>
    name in liveErrors ? liveErrors[name] || undefined : serverErrors[name];

  // After a fresh server rejection, show the stage of its first problem.
  const firstServerError = Object.keys(serverErrors)[0] as
    keyof EnquiryFields | undefined;
  const stage =
    view.state !== state && firstServerError ? stageOf(firstServerError) : view.stage;
  const goTo = (to: number) => setView({ stage: to, state });

  // Release the submit lock once the server has answered.
  useEffect(() => {
    if (!pending) inFlight.current = false;
  }, [pending, state]);

  // Take the visitor to the first problem after a server-side rejection.
  useEffect(() => {
    if (state.status !== "invalid") return;
    formRef.current
      ?.querySelector<HTMLElement>("[aria-invalid='true'], [data-invalid]")
      ?.focus();
  }, [state]);

  const fields = FIELDS_BY_KIND[kind];
  const categoryOptions =
    kind === "christmas"
      ? quote.categories.christmas
      : kind === "bespoke"
        ? quote.categories.bespoke
        : quote.categories.order;
  const kindLabel = quote.kinds.find((k) => k.id === kind)?.label ?? "";

  const a11y = (name: keyof EnquiryFields) =>
    errorFor(name)
      ? { "aria-invalid": true as const, "aria-describedby": `enquiry-${name}-error` }
      : {};

  /** Check one field: on leaving it (if filled in), or while correcting it. */
  const check = (event: SyntheticEvent, leaving: boolean) => {
    const el = event.target as HTMLInputElement;
    const name = el.name as keyof EnquiryFields;
    if (!el.form || !name || name === "kind" || el.type === "checkbox") return;
    if (name === ("company" as keyof EnquiryFields)) return;
    const showing = Boolean(errorFor(name));
    if (!showing && el.type !== "radio" && (!leaving || !el.value.trim())) return;
    const message = fieldError(name, readEnquiry(new FormData(el.form))) ?? "";
    setLive((c) => ({
      state,
      errors: { ...(c.state === state ? c.errors : {}), [name]: message },
    }));
  };

  const focusFirst = (name: string) =>
    window.requestAnimationFrame(() =>
      formRef.current?.querySelector<HTMLElement>(`[name="${name}"]`)?.focus(),
    );

  /** Continue: check this stage only, then move on. */
  const advance = () => {
    const form = formRef.current;
    if (!form) return;
    if (stage === 1) {
      const all = readEnquiry(new FormData(form));
      const errors: EnquiryErrors = {};
      [...fields, "message" as const].forEach((name) => {
        const message = fieldError(name, all);
        if (message) errors[name] = message;
      });
      const first = Object.keys(errors)[0];
      if (first) {
        setLive((c) => ({
          state,
          errors: { ...(c.state === state ? c.errors : {}), ...errors },
        }));
        focusFirst(first);
        return;
      }
    }
    const to = Math.min(stage + 1, STAGES.length - 1);
    goTo(to);
    window.requestAnimationFrame(() =>
      form.querySelector<HTMLElement>(`[data-stage="${to}"] [data-stage-title]`)?.focus(),
    );
  };

  /**
   * Full check before sending; the server checks again. Submitted through a
   * transition rather than the form `action` prop, so React never resets the
   * form afterwards: every choice and every word stays exactly as entered.
   */
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending || inFlight.current) return; // never twice in flight
    if (stage < STAGES.length - 1) {
      // Enter in a field moves on rather than sending half an enquiry.
      advance();
      return;
    }
    const data = new FormData(event.currentTarget);
    const errors = validateEnquiry(readEnquiry(data));
    const first = Object.keys(errors)[0] as keyof EnquiryFields | undefined;
    if (first) {
      setLive({ state, errors });
      goTo(stageOf(first));
      focusFirst(first);
      return;
    }
    inFlight.current = true;
    startTransition(() => formAction(data));
  };

  const hasErrors = (
    Object.keys({ ...serverErrors, ...liveErrors }) as (keyof EnquiryFields)[]
  ).some((name) => errorFor(name));

  if (state.status === "sent") {
    return (
      <motion.div
        role="status"
        className="flex min-h-[30rem] flex-col justify-center p-8 sm:p-14"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.5, ease }}
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-persimmon text-stage">
          <Tick className="size-6" />
        </span>
        <p className="mt-8 font-display text-[clamp(2.5rem,2rem+2vw,4rem)] leading-none font-bold uppercase [font-stretch:75%]">
          Thank <span className="accent text-persimmon-deep">you</span>
        </p>
        <p className="mt-4 max-w-md text-base leading-relaxed text-ink-soft">
          Your enquiry has been sent. Aurel House will be in touch using the details you
          gave.
        </p>
      </motion.div>
    );
  }

  const textInput = (name: FieldName) => (
    <Field
      key={name}
      id={`enquiry-${name}`}
      label={labelFor(name, kind)}
      optional
      error={errorFor(name)}
    >
      <input
        id={`enquiry-${name}`}
        name={name}
        inputMode={name === "guests" ? "numeric" : undefined}
        defaultValue={values[name]}
        placeholder={PLACEHOLDER[name]}
        className="field-input"
        {...a11y(name)}
      />
    </Field>
  );

  const textArea = (name: FieldName) => (
    <Field
      key={name}
      id={`enquiry-${name}`}
      label={labelFor(name, kind)}
      optional
      error={errorFor(name)}
      className="sm:col-span-2"
    >
      <textarea
        id={`enquiry-${name}`}
        name={name}
        rows={3}
        defaultValue={values[name]}
        placeholder={PLACEHOLDER[name]}
        className="field-input resize-y"
        {...a11y(name)}
      />
    </Field>
  );

  const renderField = (name: FieldName) => {
    switch (name) {
      case "category":
        return (
          <Choice
            key={name}
            name="category"
            legend={labelFor(name, kind)}
            options={categoryOptions}
            value={category}
            onChange={setCategory}
            error={errorFor("category")}
          />
        );
      case "eventType":
        return (
          <Choice
            key={name}
            name="eventType"
            legend={labelFor(name, kind)}
            options={quote.eventTypes}
            value={eventType}
            onChange={setEventType}
            error={errorFor("eventType")}
          />
        );
      case "date":
        return (
          <Field
            key={name}
            id="enquiry-date"
            label={labelFor(name, kind)}
            optional
            error={errorFor("date")}
          >
            <input
              id="enquiry-date"
              name="date"
              type="date"
              defaultValue={values.date}
              className="field-input [color-scheme:light]"
              {...a11y("date")}
            />
          </Field>
        );
      case "portions":
      case "location":
      case "guests":
        return textInput(name);
      case "cuisine":
      case "customisation":
        return textArea(name);
      case "dietary":
        return (
          <div key={name} className="stage-item sm:col-span-2">
            <fieldset>
              <legend className="mb-1 text-sm font-semibold text-ink">
                {labelFor("dietary", kind)}
                <span className="ml-2 text-xs font-normal text-ink-soft">Optional</span>
              </legend>
              <p className="mb-3 text-xs leading-relaxed text-ink-soft">
                Tick anything we should plan around. Every requirement is discussed and
                confirmed with you.
              </p>
              <div className="flex flex-wrap gap-2">
                {quote.dietary.map((need) => (
                  <label key={need} className="chip chip-check">
                    <input
                      type="checkbox"
                      name="dietaryNeeds"
                      value={need}
                      checked={needs.includes(need)}
                      onChange={(event) =>
                        setNeeds((list) =>
                          event.target.checked
                            ? [...list, need]
                            : list.filter((item) => item !== need),
                        )
                      }
                      className="sr-only"
                    />
                    <Tick className="chip-tick" />
                    <span>{need}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label htmlFor="enquiry-dietary" className="sr-only">
              Allergen details
            </label>
            <div className={cn("field mt-3", errorFor("dietary") && "is-invalid")}>
              <textarea
                id="enquiry-dietary"
                name="dietary"
                rows={2}
                defaultValue={values.dietary}
                placeholder="Allergen details, if any"
                className="field-input resize-y"
                {...a11y("dietary")}
              />
            </div>
            <ErrorText id="enquiry-dietary-error">{errorFor("dietary")}</ErrorText>
          </div>
        );
      default:
        return null;
    }
  };

  const stageTitle = (i: number, text: string, hint: string) => (
    <div className="stage-item mb-4 sm:col-span-2">
      <h3
        data-stage-title=""
        tabIndex={-1}
        className="font-display text-[clamp(1.9rem,1.5rem+1.4vw,2.75rem)] leading-[0.95] font-bold uppercase [font-stretch:75%] focus:outline-none"
      >
        <span className="sr-only">
          Step {i + 1} of {STAGES.length}:{" "}
        </span>
        {text}
      </h3>
      <p className="mt-2 text-sm text-ink-soft">{hint}</p>
    </div>
  );

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      onBlur={(event) => check(event, true)}
      onInput={(event) => check(event, false)}
      noValidate
      aria-busy={pending}
      aria-label="Request a quotation"
      className="grid lg:grid-cols-[17.5rem_1fr]"
    >
      {/* ---------- Rail: where you are, and what happens next ---------- */}
      <aside className="relative overflow-hidden rounded-t-[1.75rem] bg-ink p-6 text-cream sm:p-8 lg:rounded-l-[1.75rem] lg:rounded-tr-none lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-28 size-80 rounded-full bg-[radial-gradient(circle,rgb(228_87_46/0.32),transparent_65%)]"
        />
        <p className="relative text-xs font-semibold tracking-[0.14em] text-ash uppercase">
          Your enquiry
        </p>
        <ol className="relative mt-5 flex gap-2 lg:mt-8 lg:flex-col lg:gap-1">
          {STAGES.map((item, i) => {
            const done = i < stage;
            const active = i === stage;
            return (
              <li key={item.id} className="flex-1 lg:flex-none">
                <button
                  type="button"
                  onClick={() => i < stage && goTo(i)}
                  disabled={i > stage}
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "flex min-h-6 w-full flex-col justify-center gap-2 py-2.5 text-left text-sm transition-colors duration-300 lg:flex-row lg:items-center lg:justify-start lg:gap-4",
                    active
                      ? "text-cream"
                      : done
                        ? "text-cream/80 hover:text-cream"
                        : "text-ash/70",
                  )}
                >
                  <span className="relative hidden size-7 shrink-0 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_rgb(243_238_230/0.25)] lg:flex">
                    {active ? (
                      <motion.span
                        layoutId="enquiry-stage"
                        className="absolute inset-0 rounded-full bg-persimmon"
                        transition={
                          reduceMotion ? { duration: 0 } : { duration: 0.45, ease }
                        }
                      />
                    ) : null}
                    {done ? (
                      <Tick className="relative size-3" />
                    ) : (
                      <span
                        className={cn(
                          "relative size-1.5 rounded-full",
                          active ? "bg-stage" : "bg-current",
                        )}
                      />
                    )}
                  </span>
                  {/* Phones and tablets: a segmented bar */}
                  <span className="block h-1 overflow-hidden rounded-full bg-cream/15 lg:hidden">
                    <span
                      className={cn(
                        "block h-full origin-left bg-persimmon transition-transform duration-500 ease-aurel",
                        done || active ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                  </span>
                  <span className={cn("font-semibold", !active && "max-lg:sr-only")}>
                    {item.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="relative mt-10 hidden lg:block">
          <p className="text-xs font-semibold tracking-[0.14em] text-ash uppercase">
            Your selection
          </p>
          <p className="mt-3 text-lg leading-snug font-semibold">{kindLabel}</p>
          {category || eventType ? (
            <p className="mt-2 text-sm text-ash">{category || eventType}</p>
          ) : null}
        </div>

        <div className="relative mt-10 hidden border-t border-line-dark pt-6 lg:block">
          <p className="text-xs font-semibold tracking-[0.14em] text-ash uppercase">
            What happens next
          </p>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-cream/80">
            {quote.steps.map((step) => (
              <li key={step} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-persimmon"
                />
                {step}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* ---------- Stages ---------- */}
      <div className="flex min-h-[34rem] flex-col p-6 sm:p-10 lg:p-12">
        {/* The occasion */}
        <fieldset data-stage="0" hidden={stage !== 0} className="stage">
          <legend className="sr-only">What is your enquiry about?</legend>
          {stageTitle(
            0,
            "What is it for?",
            "Choose the closest; you can tell us more next.",
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {quote.kinds.map((option) => {
              const selected = option.id === kind;
              return (
                <label
                  key={option.id}
                  className={cn(
                    "kind-tile stage-item",
                    option.id === "general" && "sm:col-span-2",
                    selected && "is-selected",
                  )}
                >
                  <input
                    type="radio"
                    name="kind"
                    value={option.id}
                    checked={selected}
                    onChange={() => {
                      setKind(option.id);
                      setCategory("");
                      setEventType("");
                    }}
                    className="sr-only"
                  />
                  <span className="min-w-0">
                    <span className="block font-semibold">
                      {option.id === "christmas" ? (
                        <span aria-hidden="true" className="mr-1 text-persimmon">
                          ✦
                        </span>
                      ) : null}
                      {option.label}
                    </span>
                    <span className="kind-hint mt-0.5 block text-sm">{option.hint}</span>
                  </span>
                  <span aria-hidden="true" className="kind-mark">
                    <Tick className="size-3" />
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* The details */}
        <div
          data-stage="1"
          hidden={stage !== 1}
          className="stage grid gap-5 sm:grid-cols-2"
        >
          {stageTitle(
            1,
            kind === "general" ? "How can we help?" : "Tell us about it",
            kind === "general"
              ? "A few lines is plenty."
              : "Only what you know so far. Anything optional can wait.",
          )}
          {fields.map(renderField)}
          <Field
            id="enquiry-message"
            label={kind === "general" ? "Your message" : "Additional details"}
            optional={kind !== "general"}
            error={errorFor("message")}
            className="sm:col-span-2"
          >
            <textarea
              id="enquiry-message"
              key={note}
              name="message"
              rows={kind === "general" ? 6 : 3}
              defaultValue={values.message ?? note}
              placeholder={
                kind === "general"
                  ? "What would you like to ask?"
                  : "Anything else we should know"
              }
              className="field-input resize-y"
              {...a11y("message")}
            />
          </Field>
        </div>

        {/* Your details */}
        <div
          data-stage="2"
          hidden={stage !== 2}
          className="stage grid gap-5 sm:grid-cols-2"
        >
          {stageTitle(
            2,
            "Where can we reach you?",
            "We only use these details to reply.",
          )}
          <Field id="enquiry-name" label="Full name" error={errorFor("name")}>
            <input
              id="enquiry-name"
              name="name"
              autoComplete="name"
              defaultValue={values.name}
              placeholder="Your name"
              className="field-input"
              {...a11y("name")}
            />
          </Field>
          <Field id="enquiry-email" label="Email" error={errorFor("email")}>
            <input
              id="enquiry-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              defaultValue={values.email}
              placeholder="you@example.com"
              className="field-input"
              {...a11y("email")}
            />
          </Field>
          <Field
            id="enquiry-phone"
            label="Phone"
            optional
            error={errorFor("phone")}
            className="sm:col-span-2"
          >
            <input
              id="enquiry-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              defaultValue={values.phone}
              placeholder="If you would like a call back"
              className="field-input"
              {...a11y("phone")}
            />
          </Field>
          <div className="stage-item flex items-start gap-4 rounded-2xl bg-linen/80 p-5 text-sm leading-relaxed text-ink-soft sm:col-span-2">
            <span
              aria-hidden="true"
              className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-ink text-cream"
            >
              <Tick className="size-3" />
            </span>
            <p>
              <span className="font-semibold text-ink">{kindLabel}</span>
              {[category || eventType, needs.join(", ")].filter(Boolean).length
                ? ` · ${[category || eventType, needs.join(", ")].filter(Boolean).join(" · ")}`
                : ""}
              <span className="mt-0.5 block">
                Everything from the previous steps is kept. Use Back to change it.
              </span>
            </p>
          </div>
        </div>

        {/* Honeypot */}
        <div
          aria-hidden="true"
          className="absolute -left-[9999px] h-px w-px overflow-hidden"
        >
          <label>
            Company
            <input name="company" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <div aria-live="polite">
          {state.status === "failed" && !pending ? (
            <div
              role="alert"
              className="mt-6 flex gap-4 rounded-2xl bg-ink p-5 text-sm leading-relaxed text-cream"
            >
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-persimmon text-xs font-bold text-stage"
              >
                !
              </span>
              <div>
                <p className="font-semibold">{state.message}</p>
                {brand.contact.email ? (
                  <p className="mt-1 text-ash">
                    You can also write to{" "}
                    <a
                      href={`mailto:${brand.contact.email}`}
                      className="link-draw text-cream"
                    >
                      {brand.contact.email}
                    </a>
                    .
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
          {hasErrors && !pending ? (
            <p role="alert" className="mt-6 text-sm font-semibold text-persimmon-deep">
              Please check the highlighted fields.
            </p>
          ) : null}
        </div>

        {/* Actions */}
        <div className="mt-auto flex flex-col-reverse gap-4 border-t border-line-light pt-6 sm:flex-row sm:items-center sm:justify-between [&:not(:first-child)]:mt-8">
          {stage > 0 ? (
            <button
              type="button"
              onClick={() => goTo(stage - 1)}
              className="link-draw self-start text-sm font-semibold text-ink"
            >
              <Arrow className="rotate-180" /> Back
            </button>
          ) : (
            <p className="text-xs leading-relaxed text-ink-soft">Three short steps.</p>
          )}
          {stage < STAGES.length - 1 ? (
            <button
              type="button"
              onClick={advance}
              className="btn btn-ink min-h-14 px-8 text-base"
            >
              <span>Continue</span>
              <Arrow />
            </button>
          ) : (
            <button
              type="submit"
              disabled={pending}
              className="btn btn-signature min-h-14 px-8 text-base disabled:cursor-progress"
            >
              {pending ? (
                <span
                  aria-hidden="true"
                  className="size-4 animate-spin rounded-full border-2 border-stage/30 border-t-stage"
                />
              ) : null}
              <span>{pending ? "Sending your enquiry" : "Send enquiry"}</span>
              {pending ? null : <Arrow />}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
