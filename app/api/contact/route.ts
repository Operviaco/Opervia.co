import { getContactConfig } from "../../../lib/contact/config";
import { handleContact } from "../../../lib/contact/handler";

export const runtime = "nodejs";
export const maxDuration = 35;

export async function POST(request: Request) {
  return handleContact(request, getContactConfig());
}
