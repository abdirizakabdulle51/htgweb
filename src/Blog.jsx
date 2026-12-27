import { useState } from "react";
import cloudServerSecurity from "./blog-posts/CloudServerSecurity";
import "./blog.css";

// Add only approved articles here. Each entry supplies a slug, title, summary,
// category, ISO publishedAt, author, and a React component as Content.
// An optional image supplies src and alt for the featured card and article.
const publishedPosts = [cloudServerSecurity];
const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });
const pageSize = 6;

export function findBlogPost(slug) {
  return publishedPosts.find((post) => post.slug === slug);
}

function PostDate({ publishedAt }) {
  return <time dateTime={publishedAt}>{dateFormat.format(new Date(publishedAt))}</time>;
}

function PostCard({ post, featured = false }) {
  return (
    <article className={featured ? "blog-card blog-featured" : "blog-card"}>
      <div>
        <p className="blog-category">{featured && "Featured · "}{post.category}</p>
        <h2><a href={`/blog/${post.slug}`}>{post.title}</a></h2>
        <p>{post.summary}</p>
        <PostDate publishedAt={post.publishedAt} />
      </div>
      {post.image && <img src={post.image.src} alt={post.image.alt} />}
    </article>
  );
}

export function BlogIndex() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const posts = [...publishedPosts].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  const categories = [...new Set(posts.map((post) => post.category))].sort();
  const search = query.trim().toLowerCase();
  const featured = category || search ? undefined : posts[0];
  const matches = posts.filter((post) =>
    post !== featured &&
    (!category || post.category === category) &&
    [post.title, post.summary, post.category].some((value) => value.toLowerCase().includes(search))
  );

  return (
    <main className="blog-layout">
      <header className="blog-intro">
        <h1>HTG Clouds Blog</h1>
        <p>Practical insights on cloud security, infrastructure, and disaster recovery for businesses and technology teams across East Africa.</p>
      </header>
      {posts.length === 0 ? <div className="blog-empty"><h2>No posts yet</h2></div> : (
        <>
          {featured && <PostCard post={featured} featured />}
          <section className="blog-latest" aria-labelledby="blog-latest-heading">
            <div className="blog-tools">
              <h2 id="blog-latest-heading">Latest posts</h2>
              <input type="search" aria-label="Search posts" placeholder="Search posts" value={query} onChange={(event) => {
                setQuery(event.target.value);
                setLimit(pageSize);
              }} />
            </div>
            <div className="blog-topics" role="group" aria-label="Filter by topic">
              {["", ...categories].map((topic) => (
                <button key={topic} type="button" aria-pressed={category === topic} onClick={() => {
                  setCategory(topic);
                  setLimit(pageSize);
                }}>{topic || "All posts"}</button>
              ))}
            </div>
            {matches.length > 0 ? (
              <div className="blog-grid">
                {matches.slice(0, limit).map((post) => <PostCard key={post.slug} post={post} />)}
              </div>
            ) : (search || category) && <p role="status">No matching posts.</p>}
            {matches.length > limit && <button className="blog-more" type="button" onClick={() => setLimit(limit + pageSize)}>Load more posts</button>}
          </section>
        </>
      )}
    </main>
  );
}

export function BlogArticle({ post }) {
  if (!post) {
    return (
      <main className="blog-layout blog-intro">
        <h1>Post not found</h1>
        <p><a className="blog-back" href="/blog">Back to the blog</a></p>
      </main>
    );
  }

  const { Content } = post;
  return (
    <main className="blog-layout">
      <article className="blog-article">
        <header className="blog-intro">
          <a className="blog-back" href="/blog">All posts</a>
          <p className="blog-category">{post.category}</p>
          <h1>{post.title}</h1>
          <p>{post.summary}</p>
          <div className="blog-byline">{post.author} · <PostDate publishedAt={post.publishedAt} /></div>
        </header>
        {post.image && <img className="blog-cover" src={post.image.src} alt={post.image.alt} />}
        <div className="blog-body"><Content /></div>
      </article>
    </main>
  );
}
