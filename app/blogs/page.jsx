import Blogs from "@/screens/Blogs";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { getBlogs } from "@/lib/server/content";
import { pageMetadata } from "@/lib/server/page-meta";

export async function generateMetadata() {
  return pageMetadata("blogs", { path: "/blogs" });
}

export default async function BlogsPage() {
  const blogs = await getBlogs({ size: 5 });

  return (
    <>
      <JsonLd
        data={await breadcrumbJsonLd([
          { name: "Главная", url: "/" },
          { name: "Новости", url: "/blogs" },
        ])}
      />
      <Blogs initial={blogs ? { blogs } : null} />
    </>
  );
}
