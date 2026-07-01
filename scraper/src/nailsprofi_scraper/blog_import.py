from __future__ import annotations

import argparse
import json
import re
from html import unescape
from html.parser import HTMLParser
from pathlib import Path


DEFAULT_INPUT = Path(__file__).resolve().parents[3] / "exports/nailsprofi-wordpress/posts.jsonl"
DEFAULT_OUTPUT = Path(__file__).resolve().parents[3] / "website/src/data/blogArticles.json"
WORDS_PER_MINUTE = 180
SHORTCODE_RE = re.compile(r"\[/?[a-zA-Z0-9_-]+[^\]]*\]")
UPLOAD_URL_RE = re.compile(r"https?://nailsprofi\.ru/wp-content/uploads/[^\s\"'<>\\\]]+")


class TextHTMLParser(HTMLParser):
    block_tags = {"p", "div", "br", "li", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote"}
    skip_tags = {"script", "style", "noscript", "figure"}
    void_skip_tags = {"img"}

    def __init__(self) -> None:
        super().__init__()
        self.paragraphs: list[str] = []
        self.parts: list[str] = []
        self.skip_depth = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag in self.void_skip_tags:
            return
        if tag in self.skip_tags:
            self.skip_depth += 1
            return
        if tag in self.block_tags:
            self.flush()

    def handle_endtag(self, tag: str) -> None:
        if tag in self.skip_tags and self.skip_depth:
            self.skip_depth -= 1
            return
        if tag in self.block_tags:
            self.flush()

    def handle_data(self, data: str) -> None:
        if not self.skip_depth:
            self.parts.append(data)

    def flush(self) -> None:
        text = clean(" ".join(self.parts))
        if text:
            self.paragraphs.append(text)
        self.parts = []


def clean(value: str) -> str:
    value = unescape(value).replace("\xa0", " ")
    return re.sub(r"\s+", " ", value).strip()


def html_to_paragraphs(html: str) -> list[str]:
    parser = TextHTMLParser()
    parser.feed(strip_wordpress_markup(html))
    parser.flush()
    return parser.paragraphs


def strip_wordpress_markup(value: str) -> str:
    value = UPLOAD_URL_RE.sub("", value)
    return SHORTCODE_RE.sub("", value)


def reading_time(paragraphs: list[str]) -> str:
    words = sum(len(paragraph.split()) for paragraph in paragraphs)
    minutes = max(1, round(words / WORDS_PER_MINUTE))
    if minutes == 1:
        return "1 минута"
    if 2 <= minutes <= 4:
        return f"{minutes} минуты"
    return f"{minutes} минут"


def primary_category(post: dict) -> str:
    categories = post.get("categories") or []
    for slug in ("stati", "blog"):
        for category in categories:
            if category.get("slug") == slug:
                return category.get("name") or slug
    return categories[0].get("name") if categories else "Блог"


def convert_post(post: dict) -> dict:
    body = html_to_paragraphs(post.get("content_html") or "")
    text = clean(post.get("excerpt") or "")
    if not text and body:
        text = body[0]
    if len(text) > 180:
        text = text[:177].rsplit(" ", 1)[0] + "..."

    return {
        "id": str(post["wp_id"]),
        "wp_id": post["wp_id"],
        "slug": post.get("slug") or str(post["wp_id"]),
        "url": post.get("url") or "",
        "date": post.get("date") or "",
        "category": primary_category(post),
        "title": clean(post.get("title") or ""),
        "text": text,
        "readingTime": reading_time(body),
        "body": body,
        "tips": [],
    }


def import_blog(input_path: Path, output_path: Path) -> list[dict]:
    articles = []
    with input_path.open(encoding="utf-8") as source:
        for line in source:
            post = json.loads(line)
            article = convert_post(post)
            if article["title"] and article["body"]:
                articles.append(article)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(articles, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return articles


def main() -> None:
    parser = argparse.ArgumentParser(description="Import WordPress posts JSONL into the Astro blog data file")
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()

    articles = import_blog(args.input, args.output)
    print(f"Saved {len(articles)} articles to {args.output}")


if __name__ == "__main__":
    main()
