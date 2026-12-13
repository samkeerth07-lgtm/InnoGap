import { useState } from "react";
import {
  Lightbulb,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";
import { signUp } from "../firebase/auth.mjs";
import axios from "axios";


export default function Signup({ onNavigate, onSignupSuccess }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const user = await signUp(email.trim(), password);
      setSuccess("Account created successfully!");
      await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/register`, {
        firebaseUid: user.uid,
        email: user.email,
        name: name.trim(),
        });
      onSignupSuccess?.(user);
      onNavigate?.("login");
    } catch (err) {
      const messages = {
        "auth/email-already-in-use":
          "An account with this email already exists.",
        "auth/invalid-email":
          "Please enter a valid email address.",
        "auth/weak-password":
          "Choose a stronger password.",
        "auth/network-request-failed":
          "Network error. Check your internet connection.",
      };

      setError(
        messages[err.code] || "Unable to create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#eef0ff] px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-white bg-white p-7 shadow-sm sm:p-10">
        <button
          type="button"
          onClick={() => onNavigate?.("dashboard")}
          className="mb-8 flex items-center gap-3"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#202326]">
            <Lightbulb className="h-6 w-6 text-[#e5ff00]" />
          </span>
          <span className="text-xl font-bold tracking-tight text-[#202326]">
            InnoGap
          </span>
        </button>

        <div className="mb-7">
          <h1 className="text-3xl font-bold tracking-tight text-[#202326]">
            Create your account.
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#667085]">
            Get started and turn your ideas into insight.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-semibold text-[#202326]">
              Full name
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-xl border border-[#dfe3eb] px-4 py-3 text-sm outline-none focus:border-[#202326] focus:ring-2 focus:ring-[#e5ff00]/40"
            />
          </div>

          <div>
            <label htmlFor="signup-email" className="mb-2 block text-sm font-semibold text-[#202326]">
              Email address
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-[#dfe3eb] px-4 py-3 text-sm outline-none focus:border-[#202326] focus:ring-2 focus:ring-[#e5ff00]/40"
            />
          </div>

          <div>
            <label htmlFor="signup-password" className="mb-2 block text-sm font-semibold text-[#202326]">
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-[#dfe3eb] px-4 py-3 pr-12 text-sm outline-none focus:border-[#202326] focus:ring-2 focus:ring-[#e5ff00]/40"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#667085]"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="confirm-password" className="mb-2 block text-sm font-semibold text-[#202326]">
              Confirm password
            </label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full rounded-xl border border-[#dfe3eb] px-4 py-3 text-sm outline-none focus:border-[#202326] focus:ring-2 focus:ring-[#e5ff00]/40"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          {success && (
            <p role="status" className="flex items-center gap-2 text-sm text-green-700">
              <CheckCircle2 size={17} />
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#e5ff00] px-4 py-3.5 text-sm font-bold text-[#202326] transition hover:bg-[#d8f000] disabled:opacity-60"
          >
            {loading ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                Create account
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-[#667085]">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => onNavigate?.("login")}
            className="font-bold text-[#202326] hover:underline"
          >
            Login
          </button>
        </p>
      </section>
    </main>
  );
}
