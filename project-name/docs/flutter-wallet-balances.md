# مستندات API موجودی کیف پول — برای اپ Flutter (Sarafy)

این سند endpointهای **موجودی تومان و تتر** در `sarafy/project-name` را برای نمایش در اپ موبایل توضیح می‌دهد.

> **پیش‌نیاز:** کاربر باید با `product: "sarafy"` لاگین کرده باشد. روت‌های auth از همین API (پروکسی به bank) در دسترس‌اند — مرجع: `bank/my-nest-app/docs/flutter-auth-login.md` (Base URL را از جدول زیر بخوانید).

---

## پایه

| مورد | مقدار |
|------|--------|
| Base URL (پروداکشن) | `https://brokerapi.atmp.xyz/api/v1` |
| Base URL (لوکال / dev) | `http://127.0.0.1:5015/api/v1` |
| Bind سرور | فقط `127.0.0.1:5015` — دسترسی عمومی از Cloudflare + nginx |
| Content-Type | `application/json` |
| احراز هویت | `Authorization: Bearer <accessToken>` |

> **Flutter (Release):** `https://brokerapi.atmp.xyz/api/v1`  
> **Flutter (Dev):** `http://127.0.0.1:5015/api/v1` — Android Emulator: `http://10.0.2.2:5015/api/v1`

---

## نقشه Endpointها (فاز اول — موجودی)

| Method | Path | توضیح |
|--------|------|--------|
| `GET` | `/wallet/balances` | موجودی **تومان** + **تتر (USDT)** |
| `GET` | `/health` | سلامت API صرافی (بدون JWT) |

> روت‌های دیگر (login، swap، شارژ تومان و …) از طریق **پروکسی** به bank-api در دسترس‌اند:  
> `{BASE_URL}/auth/...` ، `{BASE_URL}/exchange/...`

---

## 1. موجودی تومان و تتر

```
GET /wallet/balances
Authorization: Bearer <accessToken>
```

endpoint سبک برای **هدر صرافی** و **صفحه کیف پول** — فقط دو دارایی فعلی: تومان و USDT.

### Response `200 OK`

```json
{
  "toman": {
    "currency": "IRT",
    "balance": "1500000",
    "balanceRial": "15000000",
    "label": "تومان"
  },
  "usdt": {
    "asset": "USDT",
    "network": "TRON",
    "balance": "125.50",
    "label": "تتر",
    "status": "active"
  },
  "updatedAt": "2026-07-07T19:30:00.000Z"
}
```

### فیلدها

| فیلد | نوع | توضیح |
|------|-----|--------|
| `toman.balance` | string | موجودی **تومان** (عدد صحیح به‌صورت رشته) |
| `toman.balanceRial` | string | همان موجودی به **ریال** (balance × ۱۰) |
| `usdt.balance` | string | موجودی **USDT** (اعشاری مجاز، مثلاً `"125.50"`) |
| `usdt.network` | string | شبکه: `TRON` (TRC20) |
| `usdt.status` | string | `active` — فعلاً همیشه فعال |
| `updatedAt` | string | زمان ساخت پاسخ (ISO 8601) |

### نمایش در UI

| دارایی | پیشنهاد نمایش |
|--------|----------------|
| تومان | `{balance}` + «تومان» — `dir: rtl` |
| تتر | `{balance} USDT` — `dir: ltr` |

---

## 2. Health (بدون JWT)

```
GET /health
```

```json
{
  "ok": true,
  "service": "sarafy-exchange-api",
  "version": "1"
}
```

---

## خطاهای رایج

| Status | معنی | اقدام Flutter |
|--------|------|----------------|
| `401` | توکن نامعتبر/منقضی | logout → صفحه login |
| `403` | دسترسی Sarafy فعال نیست | login با `product: "sarafy"` |
| `502` | bank-api خاموش است | پیام «سرویس موقتاً در دسترس نیست» |

فرمت خطا:

```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

---

## فلو پیشنهادی در اپ

```mermaid
sequenceDiagram
  participant App as Flutter
  participant API as project-name :5015
  participant Bank as bank-api :5000

  App->>API: POST /auth/login { product: sarafy, ... }
  API->>Bank: forward
  Bank-->>App: { accessToken }

  App->>API: GET /wallet/balances
  Note over API: JWT validate + aggregate
  API->>Bank: GET /exchange/wallet
  Bank-->>API: full wallet
  API-->>App: { toman, usdt }
```

---

## نمونه Dart

```dart
class SarafyWalletApi {
  SarafyWalletApi({required this.baseUrl, required this.token});

  final String baseUrl; // https://brokerapi.atmp.xyz/api/v1
  final String token;

  Future<WalletBalances> fetchBalances() async {
    final res = await http.get(
      Uri.parse('$baseUrl/wallet/balances'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
    );
    final body = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode >= 400) {
      throw Exception(body['message']?.toString() ?? 'خطا در دریافت موجودی');
    }
    return WalletBalances.fromJson(body);
  }
}

class WalletBalances {
  WalletBalances({
    required this.tomanBalance,
    required this.usdtBalance,
  });

  final String tomanBalance;
  final String usdtBalance;

  factory WalletBalances.fromJson(Map<String, dynamic> json) {
    final toman = json['toman'] as Map<String, dynamic>;
    final usdt = json['usdt'] as Map<String, dynamic>;
    return WalletBalances(
      tomanBalance: toman['balance'] as String? ?? '0',
      usdtBalance: usdt['balance'] as String? ?? '0',
    );
  }
}
```

---

## تست سریع (curl)

```bash
# health (پروداکشن)
curl -s https://brokerapi.atmp.xyz/api/v1/health

# health (لوکال)
curl -s http://127.0.0.1:5015/api/v1/health

# login
TOKEN=$(curl -s -X POST https://brokerapi.atmp.xyz/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"product":"sarafy","identifier":"09123456789","password":"your-pass"}' \
  | jq -r '.accessToken')

# موجودی
curl -s https://brokerapi.atmp.xyz/api/v1/wallet/balances \
  -H "Authorization: Bearer $TOKEN" | jq
```

---

## endpoint جایگزین (پروکسی کامل)

اگر به جز تومان/USDT به deposit address، markets و … نیاز دارید:

```
GET /exchange/wallet
Authorization: Bearer <token>
```

مستندات کامل: `bank/my-nest-app/docs/flutter-exchange.md`

---

*آخرین به‌روزرسانی: `GET /wallet/balances` در `sarafy/project-name`*
