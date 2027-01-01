import type { Metadata } from "next";
import Link from "next/link";
import { brand, CONTACT_EMAIL, SITE_URL } from "../lib/content";

const UPDATED = "2027年1月1日";

export const metadata: Metadata = {
  title: `プライバシーポリシー — ${brand.name}`,
  description:
    "kipwork（個人事業）における個人情報の利用目的・取得方法・第三者提供・開示等請求の窓口に関する方針。",
  alternates: { canonical: `${SITE_URL}/privacy` },
  robots: { index: true, follow: true },
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="font-mincho text-lg font-semibold tracking-tight text-[color:var(--foreground)]">
        {title}
      </h2>
      <div className="mt-4 space-y-4 text-sm leading-7 text-[color:var(--muted)]">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-24 sm:py-32">
      <Link
        href="/"
        className="text-xs uppercase tracking-[0.3em] text-[color:var(--muted)] transition-colors hover:text-[color:var(--foreground)]"
      >
        ← {brand.name}
      </Link>

      <h1 className="font-mincho mt-8 text-[clamp(2rem,6vw,3rem)] font-bold leading-[1.05] tracking-tighter text-[color:var(--foreground)]">
        プライバシーポリシー
      </h1>
      <p className="mt-4 text-sm text-[color:var(--muted)]">最終改定日：{UPDATED}</p>

      <p className="mt-8 text-sm leading-7 text-[color:var(--muted)]">
        kipwork（以下「当方」）は、個人情報の保護に関する法律（個人情報保護法）その他の関係法令を遵守し、
        当方が取得する個人情報を以下の方針に基づき取り扱います。
      </p>

      <Section title="1. 事業者">
        <p>
          名称：kipwork（個人事業）
          <br />
          連絡先：
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="text-[color:var(--foreground)] underline decoration-line underline-offset-4 transition-colors hover:decoration-[color:var(--accent)]"
          >
            {CONTACT_EMAIL}
          </a>
        </p>
      </Section>

      <Section title="2. 取得する個人情報">
        <p>当方は、次の方法で個人情報を取得します。</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            当サイトのフォームまたはメールでのお問い合わせ時にご提供いただく情報（氏名、メールアドレス、お店・会社名、お問い合わせ内容、ホームページのアドレス等）。
          </li>
          <li>
            営業上の連絡を目的として、公開されている事業者の連絡先情報（事業者名、部署、公開の連絡先等）を、
            ウェブサイト・名刺交換・ご紹介等の適正な手段により取得した情報。
          </li>
        </ul>
        <p>
          フォームに入力された内容は、メール配信サービス「Resend」（運営：Plus Five Five, Inc.、米国）を通じて、
          当方のメールアドレスに送信されます。
        </p>
      </Section>

      <Section title="3. 利用目的">
        <p>取得した個人情報は、次の目的の範囲内で利用します。</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>お問い合わせ・ご依頼への対応、ご連絡、見積りや提案の提示のため。</li>
          <li>当方のサービス（ホームページ制作、業務の自動化、店舗向けの道具等）に関する営業上のご連絡・ご案内のため。</li>
          <li>契約の締結・履行、請求その他の取引遂行のため。</li>
        </ul>
        <p>
          上記の目的の範囲を超えて利用する場合は、あらかじめご本人の同意を得るか、改めて利用目的を公表します。
        </p>
      </Section>

      <Section title="4. 第三者提供">
        <p>
          当方は、法令に基づく場合を除き、ご本人の同意なく個人情報を第三者に提供しません。
          業務の一部を外部に委託する場合は、委託先に対し必要かつ適切な監督を行います。
        </p>
      </Section>

      <Section title="5. 安全管理措置">
        <p>
          当方は、取得した個人情報の漏えい・滅失・毀損の防止その他の安全管理のために、
          アクセス制限を含む必要かつ適切な措置を講じます。
        </p>
      </Section>

      <Section title="6. 開示・訂正・利用停止・削除のご請求">
        <p>
          ご本人からの個人情報の開示、訂正、利用停止、消去等のご請求については、
          上記連絡先までご連絡ください。ご本人であることを確認のうえ、法令に従い速やかに対応します。
          営業上のご連絡の停止をご希望の場合も、同窓口にて承ります。
        </p>
      </Section>

      <Section title="7. 本ポリシーの改定">
        <p>
          当方は、法令の変更や事業内容の変更に応じ、本ポリシーを改定することがあります。
          改定後の内容は本ページに掲載した時点から効力を生じます。
        </p>
      </Section>

      <div className="mt-16 border-t border-line pt-8">
        <Link
          href="/"
          className="text-sm text-[color:var(--muted)] transition-colors hover:text-[color:var(--foreground)]"
        >
          ← トップへ戻る
        </Link>
      </div>
    </main>
  );
}
