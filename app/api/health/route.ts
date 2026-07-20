import { prisma } from "@/lib/prisma";
import { supabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function GET() {
  const statusReport = {
    status: "healthy",
    database: "unknown",
    supabase: "unknown",
    timestamp: new Date().toISOString(),
  };

  let hasError = false;

  try {
    await prisma.user.count();
    statusReport.database = "healthy";
  } catch (error) {
    statusReport.database = `unhealthy: ${String(error)}`;
    statusReport.status = "unhealthy";
    hasError = true;
  }

  try {
    const { error: supabaseError } = await supabase.auth.getSession();
    if (supabaseError) {
      statusReport.supabase = `unhealthy: ${supabaseError.message}`;
      statusReport.status = "unhealthy";
      hasError = true;
    } else {
      statusReport.supabase = "healthy";
    }
  } catch (error) {
    statusReport.supabase = `unhealthy: ${String(error)}`;
    statusReport.status = "unhealthy";
    hasError = true;
  }

  return NextResponse.json(statusReport, { status: hasError ? 500 : 200 });
}
