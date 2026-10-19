import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

// Prefer a non-public environment variable for the real backend URL,
// but fallback to NEXT_PUBLIC_API_URL if it's the only one available.
const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

async function proxyRequest(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  let targetUrl = "";
  try {
    // Next.js 15+ expects `params` and `cookies()` to be awaited
    const resolvedParams = await params;
    const path = resolvedParams.path ? resolvedParams.path.join("/") : "";
    
    const backendBaseUrl = process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";
    const cleanBackendUrl = backendBaseUrl.endsWith('/') ? backendBaseUrl.slice(0, -1) : backendBaseUrl;
    const searchParams = request.nextUrl.searchParams.toString();
    targetUrl = `${cleanBackendUrl}/${path}${searchParams ? `?${searchParams}` : ""}`;

    const method = request.method;
    // Only read body for methods that support it
    const body = method !== "GET" && method !== "HEAD" ? await request.arrayBuffer() : undefined;

    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    const headers = new Headers();
    // Copy the incoming Content-Type if present
    const contentType = request.headers.get("Content-Type");
    if (contentType) {
      headers.set("Content-Type", contentType);
    } else if (body) {
      headers.set("Content-Type", "application/json"); // Fallback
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

    // Forward the request to the real backend with retry for transient network drops (e.g. Cloudflare tunnel glitches)
    let response: Response | undefined;
    let attempts = 0;
    const maxAttempts = 2;

    while (attempts < maxAttempts) {
      attempts++;
      try {
        response = await fetch(targetUrl, {
          method,
          headers,
          body,
          cache: "no-store",
          signal: AbortSignal.timeout(60000),
        });
        break;
      } catch (fetchErr: any) {
        const isNetworkDrop =
          fetchErr?.name === "TypeError" ||
          fetchErr?.cause?.code === "ECONNRESET" ||
          fetchErr?.cause?.code === "ETIMEDOUT" ||
          fetchErr?.cause?.code === "UND_ERR_SOCKET" ||
          fetchErr?.message?.includes("fetch failed");

        if (attempts < maxAttempts && isNetworkDrop) {
          console.warn(`[API Proxy] Connection to backend (${targetUrl}) dropped on attempt ${attempts}. Retrying once...`);
          await new Promise((resolve) => setTimeout(resolve, 800));
          continue;
        }
        throw fetchErr;
      }
    }

    if (!response) {
      throw new Error("No response received from upstream server.");
    }

    // Use arrayBuffer to safely forward any content type (JSON, images, PDFs, etc.)
    const responseData = await response.arrayBuffer();

    // Copy backend response headers to the client response
    const responseHeaders = new Headers(response.headers);
    // Remove headers that might cause issues when proxying
    responseHeaders.delete("content-encoding");
    responseHeaders.delete("content-length");

    return new NextResponse(responseData, {
      status: response.status,
      headers: responseHeaders,
    });
  } catch (error: any) {
    const errorDetails = error?.cause?.message || error?.cause?.code || error?.message || String(error);
    console.error(`[API Proxy Error] ${request.method} ${targetUrl} -> ${errorDetails}:`, error);

    const isTimeout = error?.name === "TimeoutError" || error?.name === "AbortError";
    const isConnRefused = error?.cause?.code === "ECONNREFUSED";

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
          code: error?.cause?.code || error?.name || "PROXY_ERROR",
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
