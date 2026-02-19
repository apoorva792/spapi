import { useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Layout from "../components/Layout";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to sign up");
      }
      router.push("/optimizer");
    } catch (err) {
      setError(err.message || "Failed to sign up");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Head>
        <title>Sign up - aLister</title>
      </Head>
      <Layout>
        <div className="flex justify-center">
          <main className="w-full max-w-md">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 px-6 py-8 sm:px-8">
              <h2 className="text-2xl font-semibold mb-2 text-gray-900">Create your account</h2>
              <p className="text-sm text-gray-500 mb-6">Sign up to start optimizing your Amazon listings.</p>
              {error && (
                <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-white border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-white border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    minLength={8}
                    required
                  />
                  <p className="mt-1 text-[11px] text-gray-500">Minimum 8 characters.</p>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 px-4 py-2 rounded-md bg-orange-500 hover:bg-orange-600 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {loading ? "Creating account..." : "Sign up"}
                </button>
              </form>
              <p className="mt-4 text-xs text-gray-500 text-center">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => router.push("/login")}
                  className="text-orange-600 hover:text-orange-700 font-medium"
                >
                  Log in
                </button>
              </p>
            </div>
          </main>
        </div>
      </Layout>
    </>
  );
}

