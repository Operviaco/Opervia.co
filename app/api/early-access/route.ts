import { previewOrigins, previewRequest, registration, sampleMerchant } from "../../../lib/corporate/early-access";

const json = (result: object, status: number) => Response.json(result, {
  status, headers: { "Cache-Control":"no-store", "X-Robots-Tag":"noindex" },
});

export async function POST(request: Request) {
  const origins = previewOrigins();
  if (!origins.length) return json({error:"unavailable"},404);
  if (!origins.includes(request.headers.get("origin") ?? "")) return json({error:"origin"},403);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return json({error:"type"},415);
  const reader = request.body?.getReader();
  if (!reader) return json({error:"body"},400);
  const decoder = new TextDecoder("utf-8",{fatal:true});
  let text = "";
  let bytes = 0;
  try {
    for (;;) {
      const { done,value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 1024) {
        void reader.cancel().catch(() => {});
        return json({error:"size"},413);
      }
      text += decoder.decode(value,{stream:true});
    }
    const choices = previewRequest.safeParse(JSON.parse(text + decoder.decode()));
    if (!choices.success) return json({error:"fields"},422);
    const { volume,challenges,consent } = choices.data;
    if (!registration.safeParse({...sampleMerchant,volume,challenges,consent}).success) return json({error:"fields"},422);
    return json({status:"validated_preview"},200);
  } catch {
    return json({error:"body"},400);
  } finally {
    reader.releaseLock();
  }
}
