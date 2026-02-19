import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

export default function NavHeader() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((u) => {
        if (!cancelled && u?.email) setUserEmail(u.email);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-orange-100 bg-white/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="relative h-8 w-32">
                <Image
                  src="/alister-logo.png"
                  alt="aLister"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            </Link>
            {userEmail && (
              <nav className="hidden md:flex items-center gap-1 ml-4">
                <Link
                  href="/optimizer"
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                    router.pathname === "/optimizer"
                      ? "bg-orange-100 text-orange-700"
                      : "text-gray-700 hover:text-orange-600 hover:bg-orange-50"
                  }`}
                >
                  Listing Optimizer
                </Link>
                <Link
                  href="/listings"
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                    router.pathname === "/listings"
                      ? "bg-orange-100 text-orange-700"
                      : "text-gray-700 hover:text-orange-600 hover:bg-orange-50"
                  }`}
                >
                  Create Listing
                </Link>
              </nav>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs sm:text-sm">
            {userEmail ? (
              <>
                <span className="hidden sm:inline text-gray-500">{userEmail}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3 py-1.5 rounded-full border border-gray-200 text-gray-700 hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50 text-xs sm:text-sm"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3 py-1.5 rounded-full border border-gray-200 text-gray-700 hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50 text-xs sm:text-sm"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="px-3 py-1.5 rounded-full bg-orange-500 text-white hover:bg-orange-600 text-xs sm:text-sm"
                >
                  Start Free Trial
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
