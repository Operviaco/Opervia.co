import { handleSourcing } from "../../../lib/trade/inquiry";

export const runtime = "nodejs";
export const maxDuration = 35;

export async function POST(request: Request) {
  return handleSourcing(request);
}
