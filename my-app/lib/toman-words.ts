const ONES = ["", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه"];
const TEENS = [
  "ده",
  "یازده",
  "دوازده",
  "سیزده",
  "چهارده",
  "پانزده",
  "شانزده",
  "هفده",
  "هجده",
  "نوزده",
];
const TENS = ["", "", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود"];
const HUNDREDS = [
  "",
  "یکصد",
  "دویست",
  "سیصد",
  "چهارصد",
  "پانصد",
  "ششصد",
  "هفتصد",
  "هشتصد",
  "نهصد",
];
const SCALES = ["", "هزار", "میلیون", "میلیارد", "تریلیون"];

function wordsUnderThousand(n: number): string {
  if (n === 0) return "";
  if (n < 10) return ONES[n];
  if (n < 20) return TEENS[n - 10];
  if (n < 100) {
    const ten = Math.floor(n / 10);
    const one = n % 10;
    return one ? `${TENS[ten]} و ${ONES[one]}` : TENS[ten];
  }
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  const head = HUNDREDS[hundred];
  const tail = wordsUnderThousand(rest);
  return tail ? `${head} و ${tail}` : head;
}

/** مبلغ تومان (رقم) → «یک میلیون و پانصد هزار تومان» */
export function tomanAmountInWords(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (!digits || /^0+$/.test(digits)) return null;
  if (digits.length > 15) return null;

  let n = BigInt(digits);
  if (n === 0n) return null;

  const parts: string[] = [];
  let scale = 0;

  while (n > 0n) {
    const chunk = Number(n % 1000n);
    if (chunk > 0) {
      let chunkWords = wordsUnderThousand(chunk);
      if (scale > 0) {
        chunkWords = `${chunkWords} ${SCALES[scale]}`;
      }
      parts.unshift(chunkWords);
    }
    n /= 1000n;
    scale += 1;
  }

  return `${parts.join(" و ")} تومان`;
}
