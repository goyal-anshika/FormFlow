// Supabase Edge Function: reads a form link / pasted text / screenshot and returns structured details.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const OK_HOSTS = ["forms.gle", "docs.google.com", "forms.google.com"];
const CATS = ["Internship", "Hackathon", "Workshop", "College event", "Placement", "Scholarship", "Other"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, req.headers.get("apikey") ?? Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return json({ error: "Please log in first." }, 401);

  const { url, text, image, mediaType } = await req.json();
  let content = (text ?? "").toString().slice(0, 15000);
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) return json({ error: "Server is missing GEMINI_API_KEY. Run: supabase secrets set GEMINI_API_KEY=..." }, 500);

  if (url && !content) {
    let u: URL;
    try { u = new URL(url); } catch { return json({ error: "That is not a valid link." }, 400); }
    if (u.protocol !== "https:" || !OK_HOSTS.includes(u.hostname)) return json({ error: "Only Google Form links are supported." }, 400);
    let r: Response;
    try { r = await fetch(u.toString(), { redirect: "follow", headers: { "User-Agent": "Mozilla/5.0 FormFlow" } }); }
    catch { return json({ error: "Could not open that link." }, 502); }
    const html = await r.text();
    if (new URL(r.url).hostname === "accounts.google.com" || !html.includes("FB_PUBLIC_LOAD_DATA_"))
      return json({ needs_login: true });
    const data = (html.match(/FB_PUBLIC_LOAD_DATA_\s*=\s*([\s\S]*?);<\/script>/)?.[1] ?? "").slice(0, 9000);
    content = `FORM DATA: ${data}\n\nPAGE TEXT: ` + html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 5000);
  }
  if (!content && !image) return json({ error: "Nothing to read." }, 400);

  const prompt = `Today is ${new Date().toISOString().slice(0, 10)}. Extract details from this student opportunity / Google Form. Reply with ONLY JSON:
{"title":"","organization":"","category":"one of ${CATS.join("|")}","deadline":"YYYY-MM-DD or empty","eventDate":"YYYY-MM-DD or empty (event, interview or workshop date)","eligibility":"short text","documents":["required documents"]}
Use "" or [] when not stated. Never guess a date.${content ? "\n\n" + content : ""}`;

  const parts: unknown[] = [{ text: prompt }];
  if (image) parts.push({ inline_data: { mime_type: mediaType || "image/png", data: image } });

  // Gemini often answers 429 (rate limit) or 503 (overloaded). Try the main model, then the lighter one,
  // each with a time limit, so a busy model can't leave the student waiting forever.
  const MODELS = ["gemini-flash-latest", "gemini-flash-lite-latest"];
  const callAI = (model: string) => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "content-type": "application/json" },
    body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: "application/json" } }),
    signal: AbortSignal.timeout(20000),
  }).catch(() => new Response("timeout", { status: 504 }));
  let ai = new Response("", { status: 503 });
  for (const model of MODELS) {
    for (let i = 0; i < 2; i++) {
      ai = await callAI(model);
      if (ai.ok || (ai.status !== 429 && ai.status < 500)) break;
      console.error("Gemini", model, ai.status);
      await new Promise((r) => setTimeout(r, 1000));
    }
    if (ai.ok || (ai.status !== 429 && ai.status < 500)) break;
  }
  if (ai.status === 429) return json({ error: "The AI is busy (too many requests). Wait a minute and try again, or paste fewer forms at once." }, 429);
  if (!ai.ok) { console.error("Gemini", ai.status, await ai.text()); return json({ error: `AI service failed (${ai.status}). Try again in a minute.` }, 502); }
  const out = (await ai.json()).candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  try { return json({ result: JSON.parse(out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1)) }); }
  catch { return json({ error: "Could not read the details. Try pasting the text." }, 502); }
});