"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, type ComponentProps } from "react";
import { submitContact } from "../actions";
import { connect } from "../lib/content";
import {
  checkContact,
  EMPTY_CONTACT,
  readContact,
  TRAP_FIELD,
  type ContactField,
  type ContactState,
} from "../lib/contact";

const INITIAL: ContactState = { status: "idle", values: EMPTY_CONTACT, errors: {} };
const { form: copy } = connect;

async function submit(prev: ContactState, data: FormData): Promise<ContactState> {
  const values = readContact(data);
  const errors = checkContact(values);
  if (Object.keys(errors).length) return { status: "invalid", values, errors };
  try {
    return await submitContact(prev, data);
  } catch {
    // 通信が切れたとき。何もしないとページ全体がエラー画面に変わってしまう
    return { status: "failed", values, errors: {} };
  }
}

export default function ContactForm() {
  const [state, action, pending] = useActionState(submit, INITIAL);
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // 結果が出たら、次に見てほしい場所へ移す
  useEffect(() => {
    if (state.status === "invalid") formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    if (state.status === "failed" || state.status === "sent") resultRef.current?.focus();
  }, [state]);

  if (state.status === "sent") {
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="border border-line-strong bg-surface px-6 py-10 text-center outline-none">
        <p className="text-lg font-semibold text-foreground">{copy.sentTitle}</p>
        <p className="mt-3 text-sm leading-7 text-muted">{copy.sentBody}</p>
      </div>
    );
  }

  const field = (name: ContactField) => ({
    name,
    label: copy.fields[name],
    defaultValue: state.values[name],
    error: state.errors[name],
  });

  return (
    <form ref={formRef} action={action} noValidate className="space-y-6 text-left">
      <Field {...field("name")} required autoComplete="name" />
      <Field {...field("email")} required type="email" autoComplete="email" />
      <Field {...field("message")} required multiline />
      <Field {...field("shop")} autoComplete="organization" />
      <Field {...field("site")} inputMode="url" autoCapitalize="none" autoComplete="off" />

      <div hidden>
        <label>
          {copy.trap}
          <input name={TRAP_FIELD} type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {state.status === "failed" && !pending && (
        <div ref={resultRef} tabIndex={-1} role="alert" className="border border-accent bg-surface px-5 py-4 text-sm leading-7 text-foreground outline-none">
          {copy.failed}
          <a href={`mailto:${connect.email}`} className="block break-all underline underline-offset-4">
            {connect.email}
          </a>
        </div>
      )}

      <div className="pt-2 text-center">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-8 text-sm font-medium text-paper-raised transition-colors hover:bg-accent-hover active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? copy.sending : copy.submit}
        </button>
        <p className="mt-4 text-[13px] leading-6 text-muted">
          {copy.privacyBefore}
          <Link href="/privacy" className="underline underline-offset-4 hover:text-foreground">
            プライバシーポリシー
          </Link>
          {copy.privacyAfter}
        </p>
      </div>
    </form>
  );
}

type FieldProps = Omit<ComponentProps<"input">, "name"> & {
  name: ContactField;
  label: string;
  error?: string;
  multiline?: boolean;
};

function Field({ name, label, error, required, multiline, defaultValue, ...input }: FieldProps) {
  const id = `contact-${name}`;
  const shared = {
    id,
    name,
    required,
    defaultValue,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    // 文字が16px未満だと、iPhone で入力時に画面が拡大される
    className: `mt-2 block w-full rounded-none border bg-surface px-4 py-3 text-base text-foreground ${error ? "border-accent" : "border-line-strong"}`,
  };
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
        <span className="ml-2 text-xs font-normal text-muted">{required ? copy.required : copy.optional}</span>
      </label>
      {multiline ? <textarea {...shared} rows={6} data-lenis-prevent /> : <input type="text" {...input} {...shared} />}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm font-medium text-accent">
          {error}
        </p>
      )}
    </div>
  );
}
