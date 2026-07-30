import { getRequestConfig } from "next-intl/server";
import { defaultLocale, locales, type Locale } from "./routing";
import ar from "../messages/ar.json";
import en from "../messages/en.json";
import fa from "../messages/fa.json";
import ru from "../messages/ru.json";
import tr from "../messages/tr.json";
import zh from "../messages/zh.json";

const messagesByLocale = { fa, en, ar, ru, zh, tr } as const;

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !locales.includes(locale as Locale)) {
    locale = defaultLocale;
  }

  return {
    locale,
    messages: messagesByLocale[locale as Locale],
  };
});
