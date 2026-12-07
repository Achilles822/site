import { toNextJsHandler } from "better-auth/next-js"
import { getAuth, isAuthConfigured } from "@/lib/auth"

function normalizeAuthRequest(req: Request): Request {
  const url = new URL(req.url)
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
    url.pathname = url.pathname.slice(0, -1)
    return new Request(url.toString(), req)
  }
  return req
}

async function handle(req: Request, method: "GET" | "POST") {
  if (!isAuthConfigured()) {
    return Response.json(
      { error: "认证服务尚未配置，请先设置 DATABASE_URL 与 BETTER_AUTH_SECRET。" },
      { status: 503 },
    )
  }
  const normalizedReq = normalizeAuthRequest(req)
  const handler = toNextJsHandler(getAuth())
  return method === "GET" ? handler.GET(normalizedReq) : handler.POST(normalizedReq)
}

export async function GET(req: Request) {
  return handle(req, "GET")
}

export async function POST(req: Request) {
  return handle(req, "POST")
}
