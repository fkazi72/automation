import { createClient } from "@supabase/supabase-js";
import { google } from "googleapis";

const results = [];

const add = (name, ok, detail) => {
  results.push(`${name}: ${ok ? "OK" : `FAIL - ${detail}`}`);
};

const testSupabase = async () => {
  try {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");

    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { error } = await supabase.from("tenants").select("id", { head: true, count: "exact" });
    if (error) throw new Error(error.message);
    add("SUPABASE", true);
  } catch (error) {
    add("SUPABASE", false, error instanceof Error ? error.message : String(error));
  }
};

const testGoogleServiceAccount = async () => {
  try {
    const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const privateKey = (process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY ?? "").replace(/\\n/g, "\n");
    if (!email || !privateKey) {
      throw new Error("missing GOOGLE_SERVICE_ACCOUNT_EMAIL or GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY");
    }

    const jwt = new google.auth.JWT({
      email,
      key: privateKey,
      scopes: [
        "https://www.googleapis.com/auth/drive.file",
        "https://www.googleapis.com/auth/spreadsheets",
      ],
    });

    await jwt.authorize();
    add("GOOGLE_SERVICE_ACCOUNT_AUTH", true);
  } catch (error) {
    add("GOOGLE_SERVICE_ACCOUNT_AUTH", false, error instanceof Error ? error.message : String(error));
  }
};

const testMistral = async () => {
  try {
    const apiKey = process.env.MISTRAL_API_KEY;
    const model = process.env.MISTRAL_MODEL || "mistral-small-latest";
    if (!apiKey) throw new Error("missing MISTRAL_API_KEY");

    const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0,
        messages: [{ role: "user", content: "Return exactly: ok" }],
      }),
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    add("MISTRAL_TEXT", true);
  } catch (error) {
    add("MISTRAL_TEXT", false, error instanceof Error ? error.message : String(error));
  }
};

const testHuggingFace = async () => {
  try {
    const apiKey = process.env.HUGGING_FACE_API_KEY;
    const model = process.env.HUGGING_FACE_IMAGE_MODEL || "black-forest-labs/FLUX.1-schnell";
    if (!apiKey) throw new Error("missing HUGGING_FACE_API_KEY");

    const response = await fetch(
      `https://router.huggingface.co/hf-inference/models/${encodeURIComponent(model)}`,
      {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        inputs: "Simple colorful square social media image with clean typography and modern composition",
        options: { wait_for_model: true },
      }),
    },
    );

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.startsWith("image/")) {
      const text = await response.text();
      throw new Error(`non-image response (${contentType}): ${text.slice(0, 160)}`);
    }

    add("HUGGING_FACE_IMAGE", true);
  } catch (error) {
    add("HUGGING_FACE_IMAGE", false, error instanceof Error ? error.message : String(error));
  }
};

await testSupabase();
await testGoogleServiceAccount();
await testMistral();
await testHuggingFace();

console.log(results.join("\n"));
