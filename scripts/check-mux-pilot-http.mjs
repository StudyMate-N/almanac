// Run against an optimized build compiled with the local synthetic Supabase URL.
import assert from "node:assert/strict";
import { generateKeyPairSync, verify } from "node:crypto";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as pause } from "node:timers/promises";

const supabase = "http://127.0.0.1:3149";
assert.equal(process.env.NEXT_PUBLIC_SUPABASE_URL, supabase, "Build and run with the isolated fixture URL");
const origin = "http://127.0.0.1:3151";
const path = "/api/internal/mux-pilot";
const clip = { id: "motion", title: "Synthetic motion test", playbackId: "fixture-playback-id" };
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const owner = "a".repeat(64);
const reviewer = "b".repeat(64);
const keys = {
  MUX_SIGNING_KEY: "fixture-key",
  MUX_PRIVATE_KEY: Buffer.from(privateKey.export({ format: "pem", type: "pkcs8" })).toString("base64"),
};
let calls = 0;
const rpc = createServer(async (request, response) => {
  let body = "";
  for await (const chunk of request) body += chunk;
  assert.equal(request.url, "/rest/v1/rpc/admin_me");
  const token = JSON.parse(body).p_token;
  calls++;
  const role = token === owner ? "owner" : token === reviewer ? "reviewer" : null;
  response.writeHead(role ? 200 : 403, { "Content-Type": "application/json" });
  response.end(JSON.stringify(role ? { role } : { message: "not_authorized" }));
});
rpc.listen(3149, "127.0.0.1");
await once(rpc, "listening");

async function post(id, token, requestOrigin) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (requestOrigin) headers.Origin = requestOrigin;
  return fetch(`${origin}${path}?clip=${id}`, { method: "POST", headers, signal: AbortSignal.timeout(10000) });
}

async function withApp(context, flag, check) {
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3151"], {
    env: { ...process.env, ...keys, CONTEXT: context, ALMANAC_MUX_PILOT: flag, ALMANAC_MUX_PILOT_ASSETS: JSON.stringify([clip]) },
    stdio: ["ignore", "ignore", "ignore"],
  });
  const exited = once(child, "exit");
  try {
    let ready = false;
    for (let i = 0; i < 80 && child.exitCode === null; i++) {
      try { await fetch(`${origin}/courses`, { signal: AbortSignal.timeout(1000) }); ready = true; break; }
      catch { await pause(250); }
    }
    assert.ok(ready, "Test server failed to start");
    await check();
  } finally {
    if (child.exitCode === null) child.kill("SIGTERM");
    await exited;
  }
}

try {
  for (const [context, flag] of [["production", "1"], ["deploy-preview", "0"], ["", "1"]]) {
    await withApp(context, flag, async () => {
      assert.equal((await post(clip.id, owner)).status, 404);
      assert.equal((await fetch(`${origin}/coach/mux-pilot`)).status, 404);
    });
  }
  assert.equal(calls, 0);
  await withApp("deploy-preview", "1", async () => {
    assert.equal((await post(clip.id)).status, 403);
    assert.equal((await post(clip.id, owner, "https://example.com")).status, 403);
    assert.equal(calls, 0);
    assert.equal((await post(clip.id, reviewer)).status, 403);
    assert.equal((await post(clip.id, "c".repeat(64))).status, 403);
    assert.equal((await post(clip.playbackId, owner)).status, 404);
    const html = await (await fetch(`${origin}/coach/mux-pilot`)).text();
    assert.ok(html.includes(clip.title));
    assert.ok(!html.includes(clip.playbackId) && !html.includes(keys.MUX_PRIVATE_KEY));
    const result = await post(clip.id, owner);
    assert.equal(result.status, 200);
    assert.match(result.headers.get("Cache-Control"), /no-store/);
    const data = await result.json();
    assert.equal(data.playbackId, clip.playbackId);
    const after = Math.floor(Date.now() / 1000);
    assert.ok(data.expiresAt > after + 880 && data.expiresAt <= after + 900);
    for (const [kind, audience] of Object.entries({ playback: "v", thumbnail: "t", storyboard: "s" })) {
      const [head, claims, signature] = data.tokens[kind].split(".");
      assert.equal(JSON.parse(Buffer.from(head, "base64url")).alg, "RS256");
      assert.deepEqual(JSON.parse(Buffer.from(claims, "base64url")), {
        sub: clip.playbackId, aud: audience, exp: data.expiresAt, kid: keys.MUX_SIGNING_KEY,
      });
      assert.ok(verify("RSA-SHA256", Buffer.from(`${head}.${claims}`), publicKey, Buffer.from(signature, "base64url")));
    }
  });
  console.log("Mux pilot HTTP passed: production denial, owner authorization, allowlisted playback and verifiable short-lived tokens.");
} finally {
  rpc.closeAllConnections();
  await new Promise(resolve => rpc.close(resolve));
}
