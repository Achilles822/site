import { CoverFrame } from "@/components/cover-frame"
import { MarkdownBody } from "@/lib/markdown"
import { formatPostDate, type CoverState, type Post } from "@/lib/posts"
import { extractToc } from "@/lib/toc"

export function ArticleView({ post, cover }: { post: Post; cover: CoverState }) {
  const toc = extractToc(post.body)
  const hasToc = toc.length >= 2

  return (
    <article className={`page article-page ${hasToc ? "article-page--with-toc" : "article-page--single"}`}>
      <div className="article-main">
        <header className="article-header">
          <h1 className="article-title serif">{post.title}</h1>
          <p className="article-date">{formatPostDate(post.date)}</p>
        </header>
        {cover === "empty" ? null : (
          <div className="article-cover">
            <CoverFrame state={cover} src={post.cover} />
          </div>
        )}
        <div className="article-body">
          <MarkdownBody source={post.body} />
        </div>
      </div>

      {hasToc ? (
        <aside className="article-toc" aria-label="文章目录">
          <div className="article-toc-inner">
            <p className="article-toc-title">目录</p>
            <nav className="article-toc-nav">
              <ul>
                {toc.map((item) => (
                  <li
                    key={item.id}
                    className={item.level === 3 ? "article-toc-item article-toc-item--sub" : "article-toc-item"}
                  >
                    <a href={`#${item.id}`}>{item.text}</a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>
      ) : null}
    </article>
  )
}
