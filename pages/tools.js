import Head from "next/head";
import Link from "next/link";
import Layout from "../components/Layout";
import { getUserFromRequest } from "../lib/auth";

const TOOLS = [
  {
    id: "optimizer",
    title: "Listing Optimizer",
    description: "AI-powered optimization for existing listings. Analyze keywords, calculate health scores, and regenerate content while preserving existing keywords.",
    href: "/optimizer",
    icon: "✨",
    features: ["Keyword research & analysis", "Listing health scoring", "AI content generation", "Direct Amazon updates"],
  },
  {
    id: "create",
    title: "Create Listing",
    description: "Build new Amazon product listings from scratch. Supports offers, new products, updates, and bulk uploads via SP-API.",
    href: "/listings",
    icon: "📝",
    features: ["Create offers on existing ASINs", "Build new product listings", "Update existing listings", "Bulk upload support"],
  },
];

export default function ToolsPage() {
  return (
    <>
      <Head>
        <title>Tools - aLister</title>
        <meta name="description" content="Access all aLister Amazon listing tools" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Layout>
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Tools</h1>
            <p className="text-gray-600">Choose a tool to get started with your Amazon listings.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {TOOLS.map((tool) => (
              <Link
                key={tool.id}
                href={tool.href}
                className="group block bg-white border border-gray-200 rounded-2xl p-6 hover:border-orange-300 hover:shadow-md transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className="text-4xl">{tool.icon}</div>
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors">
                      {tool.title}
                    </h2>
                    <p className="text-sm text-gray-600 mb-4">{tool.description}</p>
                    <ul className="space-y-1.5">
                      {tool.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
                          <span className="text-orange-500 mt-0.5">✓</span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 text-sm font-medium text-orange-600 group-hover:text-orange-700">
                      Open tool →
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </Layout>
    </>
  );
}

export async function getServerSideProps({ req }) {
  const user = await getUserFromRequest(req);
  if (!user) {
    return {
      redirect: {
        destination: "/login",
        permanent: false,
      },
    };
  }
  return { props: {} };
}
