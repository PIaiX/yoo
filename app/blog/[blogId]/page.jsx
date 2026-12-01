import { notFound } from "next/navigation";
import Blog from "@/screens/Blog";
import TemplateScreen from "@/components/app/TemplateScreen";
import JsonLd from "@/components/seo/JsonLd";
import { getImageURL } from "@/helpers/all";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/jsonld";
import { getBlogById, NOT_FOUND } from "@/lib/server/content";
import { pageMetadata } from "@/lib/server/page-meta";
import { getSiteContext } from "@/lib/server/site";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";

export async function generateMetadata({ params }) {
  const { blogId } = await params;
  const blog = await getBlogById(blogId);

  if (blog === NOT_FOUND) {
    return { title: "Новость не найдена", robots: { index: false } };
  }

  return pageMetadata("blog", {
    path: `/blog/${blogId}`,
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
  const { blogId } = await params;
  const [context, blog, activeTemplate] = await Promise.all([
    getSiteContext(),
    getBlogById(blogId),
    getActiveTemplate(),
  ]);

  if (blog === NOT_FOUND) notFound();

  const jsonLd = await Promise.all([
    breadcrumbJsonLd([
      { name: "Главная", url: "/" },
      { name: "Новости", url: "/blogs" },
      { name: blog?.title ?? "Новость", url: `/blog/${blogId}` },
    ]),
    articleJsonLd({
      blog,
      options: context.options,
      affiliate: context.affiliate,
    }),
  ]);

  const initial = blog ? { blog } : null;

  return (
    <>
      <JsonLd data={jsonLd} />
      {hasTemplateScreen(activeTemplate, "blog") ? (
        <TemplateScreen
          templateId={activeTemplate.id}
          name="blog"
          initial={initial}
        />
      ) : (
        <Blog initial={initial} />
      )}
    </>
  );
}
