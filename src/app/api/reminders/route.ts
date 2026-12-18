import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function unavailable() {
  return NextResponse.json(
    { success: false, error: "Reminder scheduling is unavailable." },
    { status: 410 },
  );
}

export async function GET() {
  return unavailable();
}

export async function POST() {
  return unavailable();
}
