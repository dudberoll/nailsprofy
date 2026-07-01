import articles from "./blogArticles.json";

export const POSTS_PER_PAGE = 24;

export type BlogArticle = {
	id: string;
	wp_id: number;
	slug: string;
	url: string;
	date: string;
	category: string;
	title: string;
	text: string;
	readingTime: string;
	body: string[];
	tips: string[];
};

export const blogArticles = (articles as BlogArticle[])
	.filter((article) => article.slug && article.title && article.body.length)
	.toSorted((a, b) => b.date.localeCompare(a.date));

export const totalBlogPages = Math.ceil(blogArticles.length / POSTS_PER_PAGE);

export function blogPagePath(page: number) {
	return page <= 1 ? "/blog" : `/blog/page/${page}`;
}

export function articlePath(article: Pick<BlogArticle, "slug">) {
	return `/blog/${article.slug}`;
}

export function blogPageArticles(page: number) {
	const start = (page - 1) * POSTS_PER_PAGE;
	return blogArticles.slice(start, start + POSTS_PER_PAGE);
}
