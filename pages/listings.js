import Head from "next/head";
import Layout from "../components/Layout";
import ListingCreator from "../components/ListingCreator";
import { getUserFromRequest } from "../lib/auth";

export default function ListingsPage() {
  return (
    <>
      <Head>
        <title>Create Listing - aLister</title>
        <meta name="description" content="Create Amazon product listings via SP-API" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Layout>
        <ListingCreator />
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
