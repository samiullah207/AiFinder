import { NextResponse } from "next/server";

function extractApiKey(request: Request): string | null {
  const headerKey = request.headers.get("x-api-key");
  if (headerKey) {
    return headerKey.trim();
  }

  const authorization = request.headers.get("authorization");
  if (authorization?.startsWith("Bearer ")) {
    return authorization.slice("Bearer ".length).trim();
  }

  return null;
}

export function requireN8nApiKey(request: Request): NextResponse | null {
  const configuredKey = process.env.N8N_API_KEY;

  if (!configuredKey) {
    return NextResponse.json(
      {
        success: false,
        error: "Server misconfiguration: N8N_API_KEY is not set.",
      },
      { status: 500 },
    );
  }

  const providedKey = extractApiKey(request);

  if (!providedKey || providedKey !== configuredKey) {
    return NextResponse.json(
      {
        success: false,
        error: "Unauthorized. Provide a valid x-api-key or Bearer token.",
      },
      { status: 401 },
    );
  }

  return null;
}
