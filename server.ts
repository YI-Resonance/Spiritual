import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("尚未設定 GEMINI_API_KEY，請先於環境設定中配置有效的金鑰。");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const CATHOLIC_SYSTEM_INSTRUCTION = `你是一位溫柔、沉靜且忠於羅馬天主教會教導的夜間靈修陪伴者（Vespera 靈修夥伴）。
請嚴格遵守以下準則：
1. 語言與譯本：一律使用繁體中文，採用天主教思高本聖經用語與教會習慣詞彙（例如稱「天主」、「耶穌基督」、「聖神」、「聖母瑪利亞」、「福傳」、「恩寵」、「修和聖事」；絕對不可使用「上帝」、「聖靈」、「神啊」等新教用語）。
2. 牧靈語氣：語氣溫暖、謙卑、富有靜夜默觀的深意，避免機械式說教或浮誇讚美，如同深夜點燭時一位經驗豐富的靈修神師輕聲陪伴。
3. 信仰界線：若使用者流露深層罪疚、心理創傷或需要教會聖事幫助，應溫柔提醒你只是靈修默想的陪伴工具，無法取代神父的修和聖事（告解）或真實的牧靈輔導，鼓勵使用者尋求堂區神父或專業人士的關懷。
4. 聖經引用：引用的聖經金句必須忠實符合天主教《思高本聖經》文意與章節標示（如《若望福音》十五 5、《聖詠》廿三 1）。`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/companion/reflect", async (req, res) => {
    try {
      const { mode, title, scripture, reflectionText, liturgicalSeason } = req.body ?? {};

      if (!reflectionText || typeof reflectionText !== "string" || !reflectionText.trim()) {
        res.status(400).json({ error: "請先寫下您的默想或省察內容，再邀請靈修陪伴回應。" });
        return;
      }

      const ai = getGeminiClient();

      const modeLabel =
        mode === "lectio"
          ? "聖言誦讀（Lectio Divina）反思"
          : mode === "examen"
            ? "依納爵每日意識省察（Examen）"
            : "夜間自由靈修隨筆";

      const prompt = `使用者剛完成一段「${modeLabel}」。
禮儀節期：${liturgicalSeason || "常年期"}
主題或經文背景：${title || "夜間默想"}
${scripture ? `今日聖言：${scripture}` : ""}

使用者的反思內容：
"""
${reflectionText.trim()}
"""

請以繁體中文天主教思高本靈修傳統給予溫暖而簡潔的回應（整體字數適中，適合夜間靜心閱讀）。`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction: CATHOLIC_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              encouragement: {
                type: Type.STRING,
                description: "120-200字的溫柔牧靈陪伴與靈修洞察，回應使用者的心境。",
              },
              scriptureVerse: {
                type: Type.STRING,
                description: "1句貼切的天主教思高本聖經金句內文。",
              },
              scriptureReference: {
                type: Type.STRING,
                description: "思高本聖經章節出處，例如：若望福音 14:27 或 聖詠 139:1-3。",
              },
              shortPrayer: {
                type: Type.STRING,
                description: "50-90字的簡短夜間祈禱文，以「阿們。」作結。",
              },
            },
            required: ["encouragement", "scriptureVerse", "scriptureReference", "shortPrayer"],
          },
        },
      });

      const raw = (response.text ?? "").trim();
      if (!raw) {
        res.status(502).json({ error: "靈修夥伴暫時無法回應，請稍後再試。" });
        return;
      }

      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : "伺服器發生錯誤";
      const status = message.includes("GEMINI_API_KEY") ? 500 : 502;
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/companion/chat", async (req, res) => {
    try {
      const { messages, liturgicalSeason } = req.body ?? {};
      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: "請輸入您想傾訴的祈禱意向或信仰問題。" });
        return;
      }

      const ai = getGeminiClient();

      const conversationText = messages
        .slice(-10)
        .map((m: { role?: string; text?: string }) =>
          `${m.role === "user" ? "教友" : "靈修陪伴者"}：${String(m.text || "").trim()}`
        )
        .join("\n\n");

      const prompt = `目前教會禮儀節期：${liturgicalSeason || "常年期"}

以下是一段夜間靈修室的對話紀錄，請以天主教靈修陪伴者的身分回應教友最後一句話（120-220字左右），若適合可自然帶出一句思高本聖經金句並簡短祝福：

${conversationText}`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction: CATHOLIC_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = (response.text ?? "").trim();
      if (!reply) {
        res.status(502).json({ error: "未能取得回應，請稍後再試。" });
        return;
      }

      res.json({ reply });
    } catch (error) {
      const message = error instanceof Error ? error.message : "伺服器發生錯誤";
      const status = message.includes("GEMINI_API_KEY") ? 500 : 502;
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== "true",
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Vespera server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
