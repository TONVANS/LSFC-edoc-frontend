import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

type DuplexRequestInit = RequestInit & { duplex?: "half" };

const NULL_BODY_STATUSES = new Set([204, 205, 304]);

function getBackendBaseUrl(): string | null {
  const configured = process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL;
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3000/api";
  }
  return null;
}

async function proxyRequest(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  let targetUrl = "";
  try {
    const backendBaseUrl = getBackendBaseUrl();
    if (!backendBaseUrl) {
      console.error("[API Proxy Error] Missing BACKEND_API_URL environment variable.");
      return NextResponse.json(
        {
          error: {
            message: "Server configuration error: BACKEND_API_URL is not configured.",
            code: "BACKEND_NOT_CONFIGURED",
          },
        },
        { status: 500 }
      );
    }

    // Next.js 15+ expects `params` and `cookies()` to be awaited
    const resolvedParams = await params;
    const path = resolvedParams.path ? resolvedParams.path.join("/") : "";

    const searchParams = request.nextUrl.searchParams.toString();
    targetUrl = `${backendBaseUrl}/${path}${searchParams ? `?${searchParams}` : ""}`;

    const method = request.method.toUpperCase();
    const hasRequestBody = method !== "GET" && method !== "HEAD" && request.body !== null;

    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    const headers = new Headers();
    // Copy the incoming Content-Type (including multipart boundary) if present
    const contentType = request.headers.get("Content-Type");
    if (contentType) {
      headers.set("Content-Type", contentType);
    } else if (hasRequestBody) {
      headers.set("Content-Type", "application/json");
    }

    const contentLength = request.headers.get("Content-Length");
    if (contentLength && hasRequestBody) {
      headers.set("Content-Length", contentLength);
    }

    const accept = request.headers.get("Accept");
    if (accept) {
      headers.set("Accept", accept);
    }

    // Attach the Authorization header securely on the server
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    } else {
      const authHeader = request.headers.get("Authorization");
      if (authHeader) {
        headers.set("Authorization", authHeader);
      }
    }

    // Retry once only for idempotent requests (GET/HEAD) so mutations/uploads are never duplicated
    // and ReadableStream request bodies are never reused after being consumed.
    const canRetry = method === "GET" || method === "HEAD";
    const maxAttempts = canRetry ? 2 : 1;

    let response: Response | undefined;
    let attempts = 0;

    while (attempts < maxAttempts) {
      attempts++;
      try {
        const fetchOptions: DuplexRequestInit = {
          method,
          headers,
          body: hasRequestBody ? request.body : undefined,
          cache: "no-store",
          signal: AbortSignal.timeout(60000),
        };
        if (hasRequestBody) {
          fetchOptions.duplex = "half";
        }

        response = await fetch(targetUrl, fetchOptions);
        break;
      } catch (fetchErr: unknown) {
        const err = fetchErr as {
          name?: string;
          message?: string;
          cause?: { code?: string };
        };
        const isNetworkDrop =
          err?.name === "TypeError" ||
          err?.cause?.code === "ECONNRESET" ||
          err?.cause?.code === "ETIMEDOUT" ||
          err?.cause?.code === "UND_ERR_SOCKET" ||
          err?.message?.includes("fetch failed");

        if (attempts < maxAttempts && isNetworkDrop) {
          console.warn(
            `[API Proxy] Connection to backend (${targetUrl}) dropped on attempt ${attempts}. Retrying once...`
          );
          await new Promise((resolve) => setTimeout(resolve, 800));
          continue;
        }
        throw fetchErr;
      }
    }

    if (!response) {
      throw new Error("No response received from upstream server.");
    }

    // Copy backend response headers to the client response
    const responseHeaders = new Headers(response.headers);
    // Remove hop-by-hop / encoding headers that conflict with decompressed streamed bodies
    responseHeaders.delete("content-encoding");
    responseHeaders.delete("content-length");
    responseHeaders.delete("transfer-encoding");

    // Stream response body directly to stay well under Cloudflare Workers' 128 MB memory limit
    const sendNullBody = NULL_BODY_STATUSES.has(response.status) || method === "HEAD";
    return new NextResponse(sendNullBody ? null : response.body, {
      status: response.status,
      headers: responseHeaders,
    });
  } catch (error: unknown) {
    const err = error as {
      name?: string;
      message?: string;
      cause?: { message?: string; code?: string };
    };
    const errorDetails = err?.cause?.message || err?.cause?.code || err?.message || String(error);
    console.error(`[API Proxy Error] ${request.method} ${targetUrl} -> ${errorDetails}:`, error);

    const isTimeout = err?.name === "TimeoutError" || err?.name === "AbortError";
    const isConnRefused = err?.cause?.code === "ECONNREFUSED";

    let message = "ບໍ່ສາມາດເຊື່ອມຕໍ່ Backend API ໄດ້ (Proxy Connection Error)";
    let statusCode = 502; // Bad Gateway

    if (isTimeout) {
      message = "Backend API ຕອບສະໜອງຊ້າເກີນກຳນົດ (Gateway Timeout - 60s)";
      statusCode = 504;
    } else if (isConnRefused) {
      message = "ບໍ່ສາມາດເຊື່ອມຕໍ່ Server ປາຍທາງໄດ້ (Connection Refused)";
    }

    return NextResponse.json(
      {
        error: {
          message: `${message}: ${errorDetails}`,
          code: err?.cause?.code || err?.name || "PROXY_ERROR",
          targetUrl: process.env.NODE_ENV === "development" ? targetUrl : undefined,
        },
      },
      { status: statusCode }
    );
  }
}

// Export the supported HTTP methods
export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
