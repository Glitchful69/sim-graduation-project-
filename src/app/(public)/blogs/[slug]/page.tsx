import { BlogArticleView } from "@/modules/blogs/BlogArticleView";

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <BlogArticleView slug={slug} />;
}
