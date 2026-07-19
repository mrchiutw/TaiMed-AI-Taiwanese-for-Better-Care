import { eq } from "drizzle-orm";
import { getChatGPTUser } from "../../chatgpt-auth";
import { getDb } from "../../../db";
import { learningProgress } from "../../../db/schema";
import { createDefaultProgressState, normalizeProgressState } from "../../lib/progress";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "Sign in is required." }, { status: 401 });
  const [record] = await getDb().select({ stateJson: learningProgress.stateJson }).from(learningProgress)
    .where(eq(learningProgress.ownerEmail, user.email)).limit(1);
  if (!record) return Response.json({ state: createDefaultProgressState() });
  try {
    return Response.json({ state: normalizeProgressState(JSON.parse(record.stateJson)) });
  } catch {
    return Response.json({ state: createDefaultProgressState() });
  }
}

export async function PUT(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "Sign in is required." }, { status: 401 });
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid progress data." }, { status: 400 });
  }
  const state = normalizeProgressState(payload);
  const updatedAt = new Date().toISOString();
  await getDb().insert(learningProgress).values({ ownerEmail: user.email, stateJson: JSON.stringify(state), updatedAt })
    .onConflictDoUpdate({ target: learningProgress.ownerEmail, set: { stateJson: JSON.stringify(state), updatedAt } });
  return Response.json({ state });
}

export async function DELETE() {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "Sign in is required." }, { status: 401 });
  await getDb().delete(learningProgress).where(eq(learningProgress.ownerEmail, user.email));
  return Response.json({ state: createDefaultProgressState() });
}
