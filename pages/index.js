import Head from "next/head";
import Link from "next/link";
import Layout from "../components/Layout";

export default function Home() {
  return (
    <>
      <Head>
        <title>aLister - AI-Powered Amazon Listing Tools</title>
        <meta
          name="description"
          content="Build, manage and grow your Amazon store with AI-powered listing tools."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Layout>
        <section className="grid gap-10 lg:grid-cols-2 items-center py-8 lg:py-16">
          <div className="space-y-6">
            <p className="inline-flex items-center rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
              AI-Powered Amazon Growth
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-gray-900">
              Build, manage &amp; grow{" "}
              <span className="text-orange-500">your Amazon store</span>
            </h1>
            <p className="text-sm sm:text-base text-gray-600 max-w-xl">
              aLister helps you research, create, and optimize high-performing Amazon
              listings—so you can focus on strategy while we handle the busywork.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600"
              >
                Start Free Trial
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center px-6 py-2.5 rounded-full border border-gray-300 text-sm font-semibold text-gray-800 hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50"
              >
                Log in
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 text-xs text-gray-600 pt-4">
              <div className="rounded-xl border border-gray-100 bg-white p-3">
                <p className="font-semibold text-gray-900 mb-1">Listing Optimizer</p>
                <p>Rewrite titles, bullets and descriptions with AI while keeping keywords.</p>
              </div>
              <div className="rounded-xl border border-gray-100 bg-white p-3">
                <p className="font-semibold text-gray-900 mb-1">Create Listings</p>
                <p>Generate compliant, attribute-complete listings for new products.</p>
              </div>
              <div className="rounded-xl border border-gray-100 bg-white p-3">
                <p className="font-semibold text-gray-900 mb-1">Catalog Viewer</p>
                <p>Inspect existing catalog data before you push risky changes.</p>
              </div>
            </div>
          </div>
          <div className="hidden lg:block">
            <div className="rounded-3xl border border-orange-100 bg-gradient-to-br from-orange-50 via-white to-orange-100 p-6 shadow-sm">
              <p className="text-xs font-semibold text-orange-500 mb-2">What you get</p>
              <ul className="space-y-2 text-sm text-gray-700 list-disc list-inside">
                <li>Health scoring for every listing</li>
                <li>Keyword research and gap analysis</li>
                <li>AI content generator tuned for Amazon</li>
                <li>Direct SP-API integration for safe updates</li>
              </ul>
            </div>
          </div>
        </section>
      </Layout>
    </>
  );
}
