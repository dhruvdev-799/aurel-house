"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { submitEnquiry } from "@/app/actions/enquiry";
import { quote } from "@/content/home";
import {
  readEnquiry,
  STEP_OF,
  summariseEnquiry,
  validateEnquiry,
  type EnquiryErrors,
  type EnquiryField,
  type EnquiryPath,
  type EnquiryState,
  type EnquiryValues,
} from "@/lib/enquiry";
import { emailLink, onEnquiryRequest, whatsappLink } from "@/lib/enquiry-intent";
import { Arrow } from "@/components/ui/button-link";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;
const initialState: EnquiryState = { status: "idle" };
const STEPS = ["Enquiry", "Details", "Your details"] as const;

const inputClass =
  "min-h-12 w-full rounded-xl border-0 bg-char px-4 py-3 text-base text-cream placeholder:text-ash/60 shadow-[inset_0_0_0_1px_var(--aurel-line-dark)] transition-shadow duration-300 focus:shadow-[inset_0_0_0_2px_var(--aurel-persimmon)] focus:outline-none aria-invalid:shadow-[inset_0_0_0_2px_var(--aurel-persimmon)]";
const selectStyle = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8' fill='none'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23F3EEE6' stroke-width='1.3'/%3E%3C/svg%3E\")",
};
const selectClass = cn(
  inputClass,
  "appearance-none bg-[length:12px] bg-[right_1rem_center] bg-no-repeat pr-10",
);

type FieldProps = {
  name: EnquiryField;
  label: string;
  errors: EnquiryErrors;
  optional?: boolean;
  hint?: string;
  className?: string;
  children: (props: {
    id: string;
    name: EnquiryField;
    "aria-invalid"?: true;
    "aria-describedby"?: string;
  }) => React.ReactNode;
};

function Field({ name, label, errors, optional, hint, className, children }: FieldProps) {
  const id = `enquiry-${name}`;
  const error = errors[name];
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={cn("flex flex-col", className)}>
      <label htmlFor={id} className="mb-1.5 text-sm text-cream">
        {label}
        <span className="ml-1.5 text-ash">{optional ? "(optional)" : "*"}</span>
      </label>
      {children({
        id,
        name,
        ...(error ? { "aria-invalid": true as const } : {}),
        ...(describedBy ? { "aria-describedby": describedBy } : {}),
      })}
      {hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-ash">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-persimmon">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function DirectChannels({ values }: { values?: EnquiryValues }) {
  const summary = values ? summariseEnquiry(values) : "";
  const wa = whatsappLink(
    summary ? `Hello Aurel House, my enquiry:\n${summary}` : undefined,
  );
  const mail = emailLink("Enquiry from the website", summary);
  if (!wa && !mail) return null;
  return (
    <div className="flex flex-wrap gap-3">
      {mail ? (
        <a href={mail} className="btn btn-ghost">
          <span>Email instead</span>
        </a>
      ) : null}
      {wa ? (
        <a href={wa} className="btn btn-ghost" target="_blank" rel="noopener noreferrer">
          <span>WhatsApp instead</span>
        </a>
      ) : null}
    </div>
  );
}

/**
 * Three-step enquiry form with progressive disclosure:
 *   1. order or event   2. the details for that path   3. contact + consent
 * Each step validates before moving on (shared rules with the server).
 * All steps stay mounted (hidden) so every value submits with the form.
 * Product sheets and pathways pre-fill it via `requestEnquiry()`.
 */
export function EnquiryForm() {
  const [state, formAction, pending] = useActionState(submitEnquiry, initialState);
  const reduceMotion = useReducedMotion();
  const formRef = useRef<HTMLFormElement>(null);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [path, setPath] = useState<EnquiryPath>("order");
  const [category, setCategory] = useState("");
  const [product, setProduct] = useState("");
  const [eventType, setEventType] = useState("");
  const [fulfilment, setFulfilment] = useState("");
  const [clientErrors, setClientErrors] = useState<EnquiryErrors>({});
  // Spam time-trap: stamped after mount (never during prerender) and added
  // to the payload at submit time, so React's post-action form reset cannot
  // clear it.
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  // Submitted via onSubmit + startTransition rather than the form `action`
  // prop: React resets action forms after each submission, which would wipe
  // the customer's answers (and desync the controlled selects) whenever the
  // server returns a validation error.
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    data.set("startedAt", String(startedAt.current));
    startTransition(() => formAction(data));
  };

  const returned = state.status === "idle" ? undefined : state.values;
  const errors: EnquiryErrors = {
    ...(state.status === "invalid" ? state.errors : {}),
    ...clientErrors,
  };

  // Pre-fill from product sheets and pathways.
  useEffect(
    () =>
      onEnquiryRequest((intent) => {
        setPath(intent.path);
        if (intent.path === "order") {
          setCategory(intent.category ?? "");
          setProduct(intent.product ?? "");
        } else {
          setEventType(intent.eventType ?? "");
        }
        setClientErrors({});
        setStep(1);
      }),
    [],
  );

  // After a server response with errors, jump to the earliest step that has
  // one (derived during render when a new response arrives).
  const [handledState, setHandledState] = useState(state);
  if (handledState !== state) {
    setHandledState(state);
    setClientErrors({});
    if (state.status === "invalid") {
      const first = Math.min(
        ...Object.keys(state.errors).map((f) => STEP_OF[f as EnquiryField]),
      );
      if (Number.isFinite(first)) setStep(first as 0 | 1 | 2);
    }
  }

  useEffect(() => {
    stepHeading.current?.focus({ preventScroll: true });
  }, [step]);

  const goNext = () => {
    if (!formRef.current) return;
    const values = readEnquiry(new FormData(formRef.current));
    const stepErrors = validateEnquiry(values, step);
    setClientErrors(stepErrors);
    if (Object.keys(stepErrors).length === 0)
      setStep((s) => Math.min(2, s + 1) as 0 | 1 | 2);
  };

  const categoryItems =
    quote.orderCategories.find((c) => c.name === category)?.items ?? [];

  if (state.status === "sent") {
    return (
      <div role="status" className="flex min-h-[26rem] flex-col justify-center">
        <p className="font-display text-[clamp(2.5rem,2rem+2vw,4rem)] leading-none font-bold uppercase [font-stretch:75%]">
          Thank <span className="accent text-persimmon">you</span>
        </p>
        <p className="mt-4 max-w-md text-base leading-relaxed text-ash">
          Your enquiry has been received. Aurel House will reply to {state.values.email}.
        </p>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      noValidate
      className="flex flex-col gap-6"
      onKeyDown={(event) => {
        // Enter moves to the next step instead of submitting early.
        if (
          event.key === "Enter" &&
          step < 2 &&
          (event.target as HTMLElement).tagName !== "TEXTAREA"
        ) {
          event.preventDefault();
          goNext();
        }
      }}
    >
      {/* Progress */}
      <ol className="flex gap-2" aria-label="Enquiry steps">
        {STEPS.map((label, i) => (
          <li key={label} className="flex-1">
            <span
              className={cn(
                "block h-1 rounded-full transition-colors duration-500",
                i <= step ? "bg-persimmon" : "bg-char",
              )}
            />
            <span
              className={cn("mt-2 block text-xs", i === step ? "text-cream" : "text-ash")}
            >
              {i + 1}. {label}
              {i === step ? <span className="sr-only"> (current step)</span> : null}
            </span>
          </li>
        ))}
      </ol>

      <h3
        ref={stepHeading}
        tabIndex={-1}
        className="text-[clamp(1.75rem,1.4rem+1vw,2.25rem)] leading-none outline-none"
      >
        {step === 0
          ? "What would you like to enquire about?"
          : step === 1
            ? path === "order"
              ? "About your order"
              : "About your event"
            : "How can we reach you?"}
      </h3>

      {/* Step 1 — path */}
      <fieldset hidden={step !== 0} className="grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">Enquiry type</legend>
        {[
          {
            id: "order" as const,
            title: "A product or individual order",
            text: "Cakes, patisserie, bakery or food for you to collect or have delivered.",
          },
          {
            id: "event" as const,
            title: "An event or catering quotation",
            text: "Parties, weddings, corporate events, festivals and bespoke catering.",
          },
        ].map((option) => (
          <label
            key={option.id}
            className={cn(
              "relative flex cursor-pointer flex-col gap-2 rounded-2xl p-5 transition-colors duration-300",
              path === option.id
                ? "bg-persimmon text-stage"
                : "bg-char text-cream hover:shadow-[inset_0_0_0_1px_var(--aurel-persimmon)]",
            )}
          >
            <input
              type="radio"
              name="path"
              value={option.id}
              checked={path === option.id}
              onChange={() => setPath(option.id)}
              className="peer sr-only"
            />
            <span className="text-base font-semibold peer-focus-visible:underline">
              {option.title}
            </span>
            <span
              className={cn("text-sm", path === option.id ? "text-stage/80" : "text-ash")}
            >
              {option.text}
            </span>
          </label>
        ))}
      </fieldset>

      {/* Step 2 — details */}
      <div hidden={step !== 1} className="grid gap-5 sm:grid-cols-2">
        {path === "order" ? (
          <>
            <Field name="orderCategory" label="Collection" errors={errors}>
              {(p) => (
                <select
                  {...p}
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setProduct("");
                  }}
                  className={selectClass}
                  style={selectStyle}
                >
                  <option value="">Choose a collection</option>
                  {quote.orderCategories.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field name="product" label="Creation of interest" errors={errors} optional>
              {(p) => (
                <select
                  {...p}
                  value={product}
                  onChange={(e) => setProduct(e.target.value)}
                  className={selectClass}
                  style={selectStyle}
                >
                  <option value="">Not sure yet</option>
                  {categoryItems.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field
              name="quantity"
              label="Quantity or portions"
              errors={errors}
              optional
              hint="e.g. a cake for 30, or 24 pastries"
            >
              {(p) => (
                <input {...p} defaultValue={returned?.quantity} className={inputClass} />
              )}
            </Field>
            <Field name="date" label="Date needed" errors={errors}>
              {(p) => (
                <input
                  {...p}
                  type="date"
                  defaultValue={returned?.date}
                  className={cn(inputClass, "[color-scheme:dark]")}
                />
              )}
            </Field>
            <fieldset className="sm:col-span-2">
              <legend className="mb-1.5 text-sm text-cream">
                Collection or delivery <span className="text-ash">*</span>
              </legend>
              <div
                className="flex flex-wrap gap-2"
                aria-describedby={
                  errors.fulfilment ? "enquiry-fulfilment-error" : undefined
                }
              >
                {["Collection", "Delivery", "Not sure yet"].map((option) => (
                  <label
                    key={option}
                    className={cn(
                      "flex min-h-11 cursor-pointer items-center rounded-full px-4 text-sm font-semibold transition-colors",
                      fulfilment === option
                        ? "bg-cream text-stage"
                        : "bg-char text-cream",
                    )}
                  >
                    <input
                      type="radio"
                      name="fulfilment"
                      value={option}
                      checked={fulfilment === option}
                      onChange={() => setFulfilment(option)}
                      className="peer sr-only"
                    />
                    <span className="peer-focus-visible:underline">{option}</span>
                  </label>
                ))}
              </div>
              {errors.fulfilment ? (
                <p
                  id="enquiry-fulfilment-error"
                  className="mt-1.5 text-sm text-persimmon"
                >
                  {errors.fulfilment}
                </p>
              ) : null}
            </fieldset>
            <AnimatePresence initial={false}>
              {fulfilment === "Delivery" ? (
                <motion.div
                  key="location"
                  className="sm:col-span-2"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.3, ease }}
                >
                  <Field
                    name="location"
                    label="Delivery area"
                    errors={errors}
                    hint="Town or postcode area is enough for now"
                  >
                    {(p) => (
                      <input
                        {...p}
                        defaultValue={returned?.location}
                        autoComplete="address-level2"
                        className={inputClass}
                      />
                    )}
                  </Field>
                </motion.div>
              ) : null}
            </AnimatePresence>
            <Field
              name="allergens"
              label="Allergies or allergen questions"
              errors={errors}
              optional
              className="sm:col-span-2"
            >
              {(p) => (
                <input {...p} defaultValue={returned?.allergens} className={inputClass} />
              )}
            </Field>
          </>
        ) : (
          <>
            <Field name="eventType" label="Event type" errors={errors}>
              {(p) => (
                <select
                  {...p}
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className={selectClass}
                  style={selectStyle}
                >
                  <option value="">Choose an event type</option>
                  {quote.eventTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field name="date" label="Event date" errors={errors}>
              {(p) => (
                <input
                  {...p}
                  type="date"
                  defaultValue={returned?.date}
                  className={cn(inputClass, "[color-scheme:dark]")}
                />
              )}
            </Field>
            <Field
              name="location"
              label="Event location"
              errors={errors}
              hint="Venue, town or postcode area"
            >
              {(p) => (
                <input {...p} defaultValue={returned?.location} className={inputClass} />
              )}
            </Field>
            <Field name="guests" label="Estimated guests" errors={errors}>
              {(p) => (
                <input
                  {...p}
                  inputMode="numeric"
                  defaultValue={returned?.guests}
                  className={inputClass}
                />
              )}
            </Field>
            <Field
              name="arrangement"
              label="Preferred arrangement"
              errors={errors}
              optional
            >
              {(p) => (
                <select
                  {...p}
                  defaultValue={returned?.arrangement ?? ""}
                  className={selectClass}
                  style={selectStyle}
                >
                  <option value="">Not sure yet</option>
                  {quote.arrangements.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field name="budget" label="Approximate budget" errors={errors} optional>
              {(p) => (
                <input {...p} defaultValue={returned?.budget} className={inputClass} />
              )}
            </Field>
            <Field
              name="cuisine"
              label="Food or cuisine requirements"
              errors={errors}
              optional
              className="sm:col-span-2"
            >
              {(p) => (
                <input
                  {...p}
                  defaultValue={returned?.cuisine}
                  placeholder="e.g. canapés, a sharing menu, a cake and dessert table"
                  className={inputClass}
                />
              )}
            </Field>
          </>
        )}
      </div>

      {/* Step 3 — contact */}
      <div hidden={step !== 2} className="grid gap-5 sm:grid-cols-2">
        <Field name="name" label="Full name" errors={errors}>
          {(p) => (
            <input
              {...p}
              autoComplete="name"
              defaultValue={returned?.name}
              className={inputClass}
            />
          )}
        </Field>
        <Field name="email" label="Email address" errors={errors}>
          {(p) => (
            <input
              {...p}
              type="email"
              autoComplete="email"
              defaultValue={returned?.email}
              className={inputClass}
            />
          )}
        </Field>
        <Field name="phone" label="Telephone" errors={errors} optional>
          {(p) => (
            <input
              {...p}
              type="tel"
              autoComplete="tel"
              defaultValue={returned?.phone}
              className={inputClass}
            />
          )}
        </Field>
        <Field name="dietary" label="Dietary requirements" errors={errors} optional>
          {(p) => (
            <input
              {...p}
              defaultValue={returned?.dietary}
              placeholder="e.g. vegetarian, gluten-free"
              className={inputClass}
            />
          )}
        </Field>
        <Field
          name="details"
          label="Anything else we should know"
          errors={errors}
          optional
          className="sm:col-span-2"
        >
          {(p) => (
            <textarea
              {...p}
              rows={3}
              defaultValue={returned?.details}
              className={cn(inputClass, "resize-y")}
            />
          )}
        </Field>
        <div className="sm:col-span-2">
          <label className="flex cursor-pointer items-start gap-3 text-sm text-cream">
            <input
              type="checkbox"
              name="consent"
              value="yes"
              defaultChecked={returned?.consent === "yes"}
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={errors.consent ? "enquiry-consent-error" : undefined}
              className="mt-0.5 size-5 shrink-0 accent-[var(--aurel-persimmon)]"
            />
            <span>
              I agree that Aurel House may use these details to reply to my enquiry. They
              are not used for marketing or shared with anyone else.
            </span>
          </label>
          {errors.consent ? (
            <p id="enquiry-consent-error" className="mt-1.5 text-sm text-persimmon">
              {errors.consent}
            </p>
          ) : null}
        </div>
      </div>

      {/* Spam protection */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {state.status === "unconfigured" || state.status === "failed" ? (
        <div role="alert" className="rounded-xl bg-char p-4 text-sm leading-relaxed">
          <p className="text-persimmon">
            {state.status === "unconfigured"
              ? "Online enquiries are not connected yet, so nothing has been sent."
              : "Your enquiry could not be sent just now. Nothing was delivered; please try again."}
          </p>
          <div className="mt-3">
            <DirectChannels values={state.values} />
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line-dark pt-6">
        {step > 0 ? (
          <button
            type="button"
            className="link-draw text-sm font-semibold"
            onClick={() => {
              setClientErrors({});
              setStep((s) => Math.max(0, s - 1) as 0 | 1 | 2);
            }}
          >
            <Arrow className="rotate-180" />
            Back
          </button>
        ) : (
          <span />
        )}
        {step < 2 ? (
          <button type="button" className="btn btn-signature" onClick={goNext}>
            <span>Continue</span>
            <Arrow />
          </button>
        ) : (
          <button
            type="submit"
            disabled={pending}
            className="btn btn-signature disabled:opacity-60"
          >
            <span>{pending ? "Sending" : "Send enquiry"}</span>
            <Arrow />
          </button>
        )}
      </div>
    </form>
  );
}
