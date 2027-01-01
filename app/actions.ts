"use server";

import { checkContact, readContact, sendContact, TRAP_FIELD, type ContactState } from "./lib/contact";

// 相談の届け先。表示用の CONTACT_EMAIL は転送で届くので、転送が止まっても相談を受け取れるよう直接送る
const CONTACT_INBOX = "kippeifujita81@gmail.com";

export async function submitContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  const values = readContact(form);
  const errors = checkContact(values);
  if (Object.keys(errors).length) return { status: "invalid", values, errors };

  // 引っかかったのが人だったときに相談が消えないよう、成功を装わず失敗として返す
  if (form.get(TRAP_FIELD)) {
    console.warn("[contact] blocked: trap field was filled");
    return { status: "failed", values, errors: {} };
  }

  const result = await sendContact(values, {
    apiKey: process.env.RESEND_API_KEY,
    from: process.env.RESEND_FROM,
    to: CONTACT_INBOX,
  });
  if (!result.ok) {
    console.error(`[contact] failed: ${result.reason}`);
    return { status: "failed", values, errors: {} };
  }
  return { status: "sent", values, errors: {} };
}
