import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function POST() {
  revalidatePath("/", "layout");
  revalidatePath("/contact");
  return NextResponse.json({ success: true, revalidated: true });
}
