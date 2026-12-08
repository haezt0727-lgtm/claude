import Anthropic from "@anthropic-ai/sdk";
import express from "express";
import { z } from "zod";

// 자격 증명은 환경에서 읽음 (ANTHROPIC_API_KEY 또는 `ant auth login` 프로필)
const client = new Anthropic();
const app = express();
app.use(express.json({ limit: "10mb" }));

const MODEL = "claude-opus-5-5";

// 응답 스키마 (structured outputs 용 JSON Schema + 런타임 검증용 zod)
const FoodItem = z.object({
  name: z.string(),
  portion: z.string(),
  calories: z.number(),
  carbs_g: z.number(),
  protein_g: z.number(),
  fat_g: z.number(),
});
const Analysis = z.object({
  is_food: z.boolean(),
  items: z.array(FoodItem),
  total_calories: z.number(),
  note: z.string(),
});
export type AnalysisResult = z.infer<typeof Analysis>;

const num = { type: "number" } as const;
const str = { type: "string" } as const;
const ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    is_food: { type: "boolean" },
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: str,
          portion: str,
          calories: num,
          carbs_g: num,
          protein_g: num,
          fat_g: num,
        },
        required: ["name", "portion", "calories", "carbs_g", "protein_g", "fat_g"],
        additionalProperties: false,
      },
    },
    total_calories: num,
    note: str,
  },
  required: ["is_food", "items", "total_calories", "note"],
  additionalProperties: false,
};

const SYSTEM = `너는 영양사다. 음식 사진을 보고 각 음식의 이름(한국어), 추정 분량, 칼로리(kcal), 탄수화물/단백질/지방(g)을 추정한다.
- 한식은 일반적인 1인분 기준으로 추정하되, 그릇 크기·양이 보이면 반영한다.
- 음식이 아니면 is_food=false, items=[]로 답한다.
- note에는 추정의 불확실성이나 팁을 한 문장으로 짧게 쓴다.`;

const AnalyzeBody = z.object({
  image: z.string().min(1), // base64 (data URI 접두어 없이)
  mediaType: z.enum(["image/jpeg", "image/png", "image/webp"]).default("image/jpeg"),
  hint: z.string().max(200).optional(), // 사용자가 적은 메모 (예: "밥 반공기")
});

app.post("/analyze", async (req, res) => {
  const body = AnalyzeBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "잘못된 요청", detail: body.error.issues });
    return;
  }
  const { image, mediaType, hint } = body.data;

  try {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: {
        effort: "low",
        format: { type: "json_schema", schema: ANALYSIS_SCHEMA },
      },
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: mediaType, data: image } },
            { type: "text", text: hint ? `사용자 메모: ${hint}` : "이 식사를 분석해줘." },
          ],
        },
      ],
    });

    if (response.stop_reason === "refusal") {
      res.status(422).json({ error: "이 사진은 분석할 수 없어요." });
      return;
    }
    if (response.stop_reason === "max_tokens") {
      res.status(502).json({ error: "응답이 잘렸어요. 다시 시도해주세요." });
      return;
    }

    const text = response.content.find((b) => b.type === "text");
    if (!text || text.type !== "text") {
      res.status(502).json({ error: "분석 결과가 비어 있어요." });
      return;
    }
    const parsed = Analysis.safeParse(JSON.parse(text.text));
    if (!parsed.success) {
      res.status(502).json({ error: "분석 결과 형식 오류" });
      return;
    }
    res.json(parsed.data);
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      res.status(429).json({ error: "요청이 많아요. 잠시 후 다시 시도해주세요." });
    } else if (error instanceof Anthropic.AuthenticationError) {
      console.error("API 인증 실패: ANTHROPIC_API_KEY 확인");
      res.status(500).json({ error: "서버 설정 오류" });
    } else if (error instanceof Anthropic.APIError) {
      console.error(`Claude API error ${error.status}:`, error.message);
      res.status(502).json({ error: "분석 서버 오류" });
    } else {
      console.error(error);
      res.status(500).json({ error: "알 수 없는 오류" });
    }
  }
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

const port = Number(process.env.PORT ?? 8787);
app.listen(port, "0.0.0.0", () => {
  console.log(`diet-server listening on :${port}`);
});
