// ご相談フォームの入力チェックとメール送信（app/lib/contact.ts）のテスト。実際のメールは送らない。
//   npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildEmail, checkContact, readContact, sendContact } from "../app/lib/contact.ts";

const valid = {
  name: "山田花子",
  email: "hanako@example.com",
  shop: "やまだ食堂",
  message: "予約の電話が多くて困っています。\n何から始めればいいですか？",
  site: "example.com",
};
const config = { apiKey: "re_test", to: "owner@example.com" };

const form = (values) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
};
const respond = (status, body = {}) => async () => new Response(JSON.stringify(body), { status });

test("前後の空白を取り除いて読み取る。無い項目は空になる", () => {
  assert.deepEqual(readContact(form({ name: "  山田花子　", email: " a@example.com ", message: "相談" })), {
    name: "山田花子", email: "a@example.com", shop: "", message: "相談", site: "",
  });
});

test("ファイルが送られてきても文字として扱わない", () => {
  assert.equal(readContact(form({ name: new Blob(["x"]) })).name, "");
});

test("正しい入力にはエラーを出さない。任意の項目は空でもよい", () => {
  assert.deepEqual(checkContact(valid), {});
  assert.deepEqual(checkContact({ ...valid, shop: "", site: "" }), {});
});

test("必須の3項目が空なら、それぞれエラーを出す", () => {
  const errors = checkContact({ name: "", email: "", shop: "", message: "", site: "" });
  assert.deepEqual(Object.keys(errors).sort(), ["email", "message", "name"]);
});

test("メールアドレスの形を確かめる", () => {
  for (const email of ["hanako", "hanako@", "@example.com", "a b@example.com", "a@example", "a@example.com,b@example.com", "a@example.com\nb"]) {
    assert.ok(checkContact({ ...valid, email }).email, `${email} は通してはいけない`);
  }
  for (const email of ["a.b+c@example.co.jp", "a..b.@docomo.ne.jp"]) {
    assert.equal(checkContact({ ...valid, email }).email, undefined, `${email} は通すべき`);
  }
});

test("長すぎる入力にはエラーを出す", () => {
  assert.ok(checkContact({ ...valid, message: "あ".repeat(5001) }).message);
  assert.equal(checkContact({ ...valid, message: "あ".repeat(5000) }).message, undefined);
  assert.ok(checkContact({ ...valid, shop: "あ".repeat(101) }).shop);
});

test("メールの返信先は送った人で、本文に全項目が入る", () => {
  const mail = buildEmail(valid, config);
  assert.deepEqual(mail.to, ["owner@example.com"]);
  assert.equal(mail.reply_to, "hanako@example.com");
  for (const value of Object.values(valid)) assert.ok(mail.text.includes(value), `${value} が本文にない`);
});

test("任意の項目が空なら「記入なし」と書く", () => {
  assert.equal(buildEmail({ ...valid, shop: "", site: "" }, config).text.match(/記入なし/g).length, 2);
});

test("名前に改行があっても件名は1行になる", () => {
  assert.doesNotMatch(buildEmail({ ...valid, name: "山田\r\nBcc: x" }, config).subject, /[\r\n]/);
});

test("送信元は設定があればそれを使い、なければ試用の送信元を使う", () => {
  assert.match(buildEmail(valid, config).from, /onboarding@resend\.dev/);
  assert.equal(buildEmail(valid, { ...config, from: "kipwork <form@example.com>" }).from, "kipwork <form@example.com>");
});

test("Resend に正しい形で頼む", async () => {
  let called;
  const ok = await sendContact(valid, config, async (url, init) => {
    called = { url, init };
    return new Response("{}", { status: 200 });
  });
  assert.deepEqual(ok, { ok: true });
  assert.equal(called.url, "https://api.resend.com/emails");
  assert.equal(called.init.method, "POST");
  assert.equal(called.init.headers.Authorization, "Bearer re_test");
  assert.equal(JSON.parse(called.init.body).reply_to, "hanako@example.com");
});

test("キーがなければ、送らずに失敗を返す", async () => {
  const result = await sendContact(valid, { ...config, apiKey: undefined }, () => assert.fail("送ってはいけない"));
  assert.deepEqual(result, { ok: false, reason: "RESEND_API_KEY is not set" });
});

test("断られたとき・つながらないときは失敗を返し、理由に個人情報を含めない", async () => {
  const refused = await sendContact(valid, config, respond(403, { name: "validation_error", message: "owner@example.com" }));
  assert.deepEqual(refused, { ok: false, reason: "Resend 403 validation_error" });
  const broken = await sendContact(valid, config, async () => new Response("<html>", { status: 502 }));
  assert.deepEqual(broken, { ok: false, reason: "Resend 502 unknown" });
  const offline = await sendContact(valid, config, async () => { throw new TypeError("fetch failed"); });
  assert.deepEqual(offline, { ok: false, reason: "Resend unreachable: TypeError" });
});
