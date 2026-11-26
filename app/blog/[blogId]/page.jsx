import { notFound } from "next/navigation";
import Blog from "@/screens/Blog";
import JsonLd from "@/components/seo/JsonLd";
import { getImageURL } from "@/helpers/all";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/jsonld";
import { getBlogById, NOT_FOUND } from "@/lib/server/content";
import { pageMetadata } from "@/lib/server/page-meta";
import { getSiteContext } from "@/lib/server/site";

export async function generateMetadata({ params }) {
  const blog = await getBlogById(params.blogId);

  if (blog === NOT_FOUND) {
    return { title: "Новость не найдена", robots: { index: false } };
  }

  return pageMetadata("blog", {
    path: `/blog/${params.blogId}`,
    entity: blog
      ? {
          title: blog.title,
          content: blog.content,
          image: blog.media
            ? getImageURL({ path: blog.media, size: "full", type: "blog" })
            : null,
        }
      : null,
  });
}

export default async function BlogPage({ params }) {
  const [context, blog] = await Promise.all([
    getSiteContext(),
    getBlogById(params.blogId),
  ]);

  if (blog === NOT_FOUND) notFound();

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Главная", url: "/" },
            { name: "Новости", url: "/blogs" },
            { name: blog?.title ?? "Новость", url: `/blog/${params.blogId}` },
          ]),
          articleJsonLd({
            blog,
            options: context.options,
            affiliate: context.affiliate,
          }),
        ]}
      />
      <Blog initial={blog ? { blog } : null} />
    </>
  );
}
