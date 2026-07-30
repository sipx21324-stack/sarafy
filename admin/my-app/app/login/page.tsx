import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <div className="exchange-grid-bg flex min-h-full flex-1 flex-col items-center justify-center px-4 py-12">
      <div className="mb-8 w-full max-w-sm text-center sm:text-start">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          Sarafy Exchange
        </p>
        <h1 className="mt-2 text-xl font-semibold text-foreground">پنل مدیریت</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          اتصال به هسته بانکی (bank-api)
        </p>
      </div>
      <div className="w-full max-w-sm">
        <LoginForm />
      </div>
    </div>
  );
}
