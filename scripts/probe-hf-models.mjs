const apiKey = process.env.HUGGING_FACE_API_KEY;
const models = [
  "stabilityai/stable-diffusion-xl-base-1.0",
  "black-forest-labs/FLUX.1-schnell",
  "black-forest-labs/FLUX.1-dev",
  "runwayml/stable-diffusion-v1-5",
  "ByteDance/SDXL-Lightning",
];

if (!apiKey) {
  console.log("Missing HUGGING_FACE_API_KEY");
  process.exit(1);
}

for (const model of models) {
  const url = `https://router.huggingface.co/hf-inference/models/${encodeURIComponent(model)}`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      inputs: "Simple colorful square social media poster with cafe branding",
      options: { wait_for_model: true },
    }),
  });

  const contentType = response.headers.get("content-type") ?? "";
  const body = await response.text();
  console.log(`${model}: HTTP ${response.status} | ${contentType}`);
  console.log(body.slice(0, 180));
}
