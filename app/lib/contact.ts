// ご相談フォームの入力チェックと、Resend でのメール送信。
// 画面とサーバーの両方で使う。テストは scripts/contact.test.mjs。

export type ContactValues = {
  name: string;
  email: string;
  shop: string;
  message: string;
  site: string;
};
export type ContactField = keyof ContactValues;
export type ContactErrors = Partial<Record<ContactField, string>>;
export type ContactState = {
  status: "idle" | "invalid" | "failed" | "sent";
  values: ContactValues;
  errors: ContactErrors;
};

export const EMPTY_CONTACT: ContactValues = { name: "", email: "", shop: "", message: "", site: "" };

/** 人には見えない入力欄の名前。ここに何か入っていれば、自動送信とみなす */
export const TRAP_FIELD = "kw_confirm";

const MAX_LENGTH: Record<ContactField, number> = { name: 100, email: 254, shop: 100, message: 5000, site: 500 };
const REQUIRED: ContactErrors = {
  name: "お名前を入力してください。",
  email: "メールアドレスを入力してください。",
  message: "いま困っていることを入力してください。",
};

export function readContact(form: FormData): ContactValues {
  const read = (key: ContactField) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  return { name: read("name"), email: read("email"), shop: read("shop"), message: read("message"), site: read("site") };
}

export function checkContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  for (const key of Object.keys(MAX_LENGTH) as ContactField[]) {
    if (!values[key]) {
      if (REQUIRED[key]) errors[key] = REQUIRED[key];
    } else if (values[key].length > MAX_LENGTH[key]) {
      errors[key] = `${MAX_LENGTH[key]}文字以内で入力してください。`;
    }
  }
  if (values.email && !errors.email && !/^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(values.email)) {
    errors.email = "メールアドレスの形を確かめてください（例：name@example.com）。";
  }
  return errors;
}

type MailConfig = { apiKey?: string; to: string; from?: string };

export function buildEmail(values: ContactValues, { to, from }: MailConfig) {
  return {
    from: from || "kipwork <onboarding@resend.dev>",
    to: [to],
    reply_to: values.email,
    subject: `ご相談：${values.name.replace(/\s+/g, " ")}様（kipwork）`,
    text: [
      `お名前：${values.name}`,
      `メールアドレス：${values.email}`,
      `お店・会社名：${values.shop || "記入なし"}`,
      `ホームページ：${values.site || "記入なし"}`,
      "",
      "いま困っていること：",
      values.message,
      "",
      "──",
      "このメールに返信すると、ご相談された方に届きます。",
    ].join("\n"),
  };
}

export type SendResult = { ok: true } | { ok: false; reason: string };

/** reason はサーバーの記録に残すので、個人情報を含めない */
export async function sendContact(
  values: ContactValues,
  config: MailConfig,
  request: typeof fetch = fetch,
): Promise<SendResult> {
  if (!config.apiKey) return { ok: false, reason: "RESEND_API_KEY is not set" };
  try {
    const res = await request("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
        "User-Agent": "contact-form/1.0",
      },
      body: JSON.stringify(buildEmail(values, config)),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return { ok: true };
    const body = await res.json().catch(() => null);
    return { ok: false, reason: `Resend ${res.status} ${body?.name ?? "unknown"}` };
  } catch (error) {
    return { ok: false, reason: `Resend unreachable: ${error instanceof Error ? error.name : "unknown"}` };
  }
}
