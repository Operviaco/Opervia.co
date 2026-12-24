import type { ZodType } from "zod";
import { getContactConfig, type LiveConfig } from "./config.ts";
import { contactEmails } from "./email.ts";
import { deliveryKey, limitContact, sendContactEmail, verifyChallenge } from "./providers.ts";
import { contactRequestSchema } from "./schema.ts";

const bodyLimit = 16 * 1024;

function json(status: number, body: object, extras: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex", ...extras } });
}

const message = (status: number, text: string) => json(status, { message: text });

async function decodeBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return { error: 400 } as const;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let text = "";
  try {
    for (;;) {
      const packet = await reader.read();
      if (packet.done) break;
      bytes += packet.value.byteLength;
      if (bytes > bodyLimit) {
        void reader.cancel().catch(() => {});
        return { error: 413 } as const;
      }
      text += decoder.decode(packet.value, { stream: true });
    }
    return { value: JSON.parse(text + decoder.decode()) as unknown } as const;
  } catch {
    return { error: 400 } as const;
  } finally {
    reader.releaseLock();
  }
}

type Dependencies = {
  fetcher?: typeof fetch;
  log?: (stage: "protection_unavailable" | "notification_unconfirmed" | "acknowledgement_unconfirmed") => void;
};

type Submission = { token: string; companyFax: string };

export function handleContact(request: Request, config: ReturnType<typeof getContactConfig>, dependencies: Dependencies = {}) {
  return handleInquiry(request, config, contactRequestSchema, contactEmails, dependencies);
}

export async function handleInquiry<T extends Submission>(
  request: Request,
  config: ReturnType<typeof getContactConfig>,
  schema: ZodType<T>,
  makeEmails: (data: Omit<T, keyof Submission>, from: string, to: string) => ReturnType<typeof contactEmails>,
  dependencies: Dependencies = {},
  scope = "contact",
) {
  const log = dependencies.log ?? ((stage) => console.warn(`contact:${stage}`));
  if (config.mode === "off") return message(503, "Online inquiries are unavailable. Please use the direct email option.");
  if (!config.origins.includes(request.headers.get("origin") ?? "")) return message(403, "Open the contact page to submit an inquiry.");
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return message(415, "This request must use JSON.");
  }
  const declared = request.headers.get("content-length");
  if (declared && Number(declared) > bodyLimit) return message(413, "Your inquiry is too large.");
  const incoming = await decodeBody(request);
  if (incoming.error) return message(incoming.error, incoming.error === 413 ? "Your inquiry is too large." : "The request could not be read.");
  const parsed = schema.safeParse(incoming.value);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (key && !["companyFax", "token"].includes(key)) fields[key] ??= issue.message;
    }
    return json(422, { message: "Check the highlighted fields and try again.", fields });
  }
  const { token, companyFax, ...inquiry } = parsed.data;
  if (companyFax) return message(400, "We could not accept the inquiry. Please use the direct email option.");
  if (config.mode === "preview") return json(200, { status: "preview" });

  try {
    const limit = await limitContact(request, config, dependencies.fetcher);
    if (!limit.allowed) return json(429, { message: "Too many attempts. Wait a few minutes or use the direct email option." },
      { "Retry-After": String(limit.retryAfter) });
    if (!await verifyChallenge(token, config, dependencies.fetcher)) {
      return message(403, "Complete the security check again before submitting.");
    }
  } catch {
    log("protection_unavailable");
    return message(503, "We could not run the security check. Please try again later or use the direct email option.");
  }

  const accepted = async (kind: "notice" | "ack", email: Parameters<typeof sendContactEmail>[0], live: LiveConfig) => {
    try {
      return await sendContactEmail(email, deliveryKey(inquiry, live.secret, kind, scope), live, dependencies.fetcher);
    } catch {
      return false;
    }
  };

  const emails = makeEmails(inquiry, config.from, config.to);
  if (!await accepted("notice", emails.notification, config)) {
    log("notification_unconfirmed");
    return message(503, "We could not confirm receipt. You can retry this inquiry or use the direct email option.");
  }
  const acknowledgement = await accepted("ack", emails.acknowledgement, config);
  if (!acknowledgement) log("acknowledgement_unconfirmed");
  return json(200, { status: "accepted", acknowledgement: acknowledgement ? "accepted" : "unconfirmed" });
}
