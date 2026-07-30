import { redirect } from "@/i18n/routing";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ email?: string; phone?: string }>;
};

export default async function RegisterRedirectPage({
  params,
  searchParams,
}: Props) {
  const { locale } = await params;
  const { email, phone } = await searchParams;
  const emailTrim = email?.trim();
  const phoneTrim = phone?.trim();
  if (emailTrim) {
    redirect({
      href: `/auth?email=${encodeURIComponent(emailTrim)}`,
      locale,
    });
  }
  if (phoneTrim) {
    redirect({
      href: `/auth?phone=${encodeURIComponent(phoneTrim)}`,
      locale,
    });
  }
  redirect({ href: "/auth", locale });
}
