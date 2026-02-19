import Head from "next/head";
import Layout from "../components/Layout";
import ListingOptimizer from "../components/ListingOptimizer";
import { getUserFromRequest } from "../lib/auth";

export default function OptimizerPage() {
  return (
    <>
      <Head>
        <title>Listing Optimizer - aLister</title>
        <meta name="description" content="AI-powered Amazon listing optimization with keyword analysis" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Layout>
        <ListingOptimizer />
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
