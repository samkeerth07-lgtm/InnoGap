
import { useState } from "react";
import {
  Lightbulb,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";
import { login } from "../firebase/auth.mjs";

export default function Login({ onLoginSuccess, onNavigate }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(email.trim(), password);
      onLoginSuccess?.(user);
    } catch (err) {
      const messages = {
        "auth/invalid-credential":
          "Incorrect email or password.",
        "auth/invalid-email":
          "Please enter a valid email address.",
        "auth/too-many-requests":
          "Too many attempts. Please try again later.",
        "auth/network-request-failed":
          "Network error. Check your internet connection.",
      };

      setError(
        messages[err.code] ||
          "Unable to log in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#eef0ff] px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-white bg-white p-7 shadow-sm sm:p-10">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate?.("dashboard")}
          className="mb-9 flex items-center gap-3"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#202326]">
            <Lightbulb
              className="h-6 w-6 text-[#e5ff00]"
              strokeWidth={2}
            />
          </span>

          <span className="text-xl font-bold tracking-tight text-[#202326]">
            InnoGap
          </span>
        </button>

        {/* Heading */}
        <div className="mb-7">
          <h1 className="text-3xl font-bold tracking-tight text-[#202326]">
            Welcome back.
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#667085]">
            Sign in to continue turning ideas into insight.
          </p>
        </div>

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-[#202326]"
            >
              Email address
            </label>

            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="w-full rounded-xl border border-[#dfe3eb] px-4 py-3 text-sm text-[#202326] outline-none transition placeholder:text-[#98a2b3] focus:border-[#202326] focus:ring-2 focus:ring-[#e5ff00]/40"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-[#202326]"
            >
              Password
            </label>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                required
                className="w-full rounded-xl border border-[#dfe3eb] px-4 py-3 pr-12 text-sm text-[#202326] outline-none transition placeholder:text-[#98a2b3] focus:border-[#202326] focus:ring-2 focus:ring-[#e5ff00]/40"
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword((visible) => !visible)
                }
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#667085] hover:bg-[#f3f4f6]"
              >
                {showPassword ? (<EyeOff size={18} />) : (<Eye size={18} />)}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate?.("forgot-password")}
              className="text-sm font-medium text-[#596579] transition hover:text-[#202326]"
            >
              Forgot password?
            </button>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#e5ff00] px-4 py-3.5 text-sm font-bold text-[#202326] transition hover:bg-[#d8f000] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Login
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>

        {/* Signup link */}
        <p className="mt-7 text-center text-sm text-[#667085]">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={() => onNavigate?.("signup")}
            className="font-bold text-[#202326] underline-offset-4 hover:underline"
          >
            Sign up
          </button>
        </p>

        <p className="mt-8 text-center text-xs text-[#98a2b3]">
          Your ideas, all in one workspace.
        </p>
      </section>
    </main>
  );
}
