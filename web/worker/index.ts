import { journal } from "./continuity.mjs";
import { appearance } from "./appearance";
import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

const worker = {
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    if (new URL(request.url).pathname === "/denk-sync") return appearance(request,env.DB!);
    if (new URL(request.url).pathname === "/denk-kriz") {
      const send=(status:number,data:unknown={})=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
      if(request.method!=="POST" || request.headers.get("content-type")!=="application/json")return send(405);
      if(request.headers.get("sec-fetch-site")==="cross-site" || (request.headers.has("origin")&&request.headers.get("origin")!==new URL(request.url).origin))return send(403);
      if(Number(request.headers.get("content-length"))>16384)return send(413);
      const raw=await request.text();
      if(raw.length>16384)return send(413);
      let body;
      try {body=JSON.parse(raw)} catch {return send(400)}
      const {status,data}=await journal(env.DB!,body);
      return send(status,data);
    }
    let binding = ctx.props?.CONNECTORS;
    // Local preview emulates the same request-scoped capability. This branch and
    // the auxiliary service binding are absent from production builds.
    if (import.meta.env.DEV && !binding && env.CONNECTORS) {
      const preview = env.CONNECTORS;
      const expiresAt = Date.now() + 60_000;
      binding = {
        async getContext() {
          if (Date.now() >= expiresAt) return { status: "request_context_expired" };
          return preview.getContext?.() ?? { status: "binding_unavailable" };
        },
        async invoke(connectorId, actionName, args) {
          if (Date.now() >= expiresAt) {
            return { status: "request_context_expired", message: "This request has expired. Please try again." };
          }
          return preview.invoke(connectorId, actionName, args);
        },
      };
    }
    return runWithConnectorBinding(binding, () => handler.fetch(request, env, ctx));
  },
};

export default worker;
