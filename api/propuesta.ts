import { get } from "@vercel/blob";

/** Serves one private proposal, or its PDF with `&pdf=<extras>`. Whoever has the link can read it; nobody can list them. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") ?? "";
  const pdf = searchParams.get("pdf");
  const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
  const missing = () => new Response("No existe", { status: 404, headers });

  if (!/^[a-z0-9-]{16,90}$/.test(id) || (pdf !== null && !/^[a-z-]{1,80}$/.test(pdf))) return missing();
  const file = await get(`propuestas/${id}/${pdf ?? "propuesta"}.${pdf ? "pdf" : "json"}`, { access: "private", useCache: false });
  if (!file?.stream) return missing();

  return new Response(file.stream, {
    headers: {
      ...headers,
      "Content-Type": pdf ? "application/pdf" : "application/json; charset=utf-8",
      ...(pdf && { "Content-Disposition": `attachment; filename="Propuesta-${id.replace(/-[^-]+$/, "")}.pdf"` }),
    },
  });
}
