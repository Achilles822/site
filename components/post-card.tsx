import Link from "next/link"
import { CoverFrame } from "@/components/cover-frame"
import { formatPostDate, type CoverState, type Post } from "@/lib/posts"

export function PostCard({ post, cover }: { post: Post; cover: CoverState }) {
  return (
    <Link className="card" href={`/posts/${post.slug}/`}>
      <CoverFrame state={cover} src={post.cover} />
      <p className="card-meta">
        {post.pinned ? "※ " : ""}
        {formatPostDate(post.date)}
      </p>
      <h2 className="card-title serif">{post.title}</h2>
      {post.description ? <p className="card-description">{post.description}</p> : null}
    </Link>
  )
}
