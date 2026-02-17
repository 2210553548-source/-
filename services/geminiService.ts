
import { GoogleGenAI, Type } from "@google/genai";
import { AIFeedback } from "../types";

export const analyzeExercise = async (transcript: string, userSummary: string): Promise<AIFeedback> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    作为一名【逻辑思维与表达大师】，请对比「原文逐字稿」和「用户提炼」，进行深度复盘。
    
    【核心原则】：
    - 追求“言之有物”与“极致精简”。
    - 如果用户的提炼已经非常精准、逻辑清晰且无冗余，请给出高分（90+），并直接指出其达到了“大师级水平”，无需强行给出优化版本。
    
    【输入内容】：
    - 原文：${transcript}
    - 用户提炼：${userSummary}
    
    【任务】：
    1. 逻辑诊断：分析提炼是否抓住了原文的核心冲突或关键点。
    2. 亮点：肯定用户做得好的地方（逻辑层级、动词使用、结构化等）。
    3. 建议：如果确实存在冗余、逻辑跳跃或错位，请指出。如果已近乎完美，请在此项填写“逻辑已极度精纯，无需额外修改”。
    4. 参考版：提供一个更进一步的“金句化”版本。如果用户版本已是最佳，则保持原样。
    5. 打分：0-100（90+ 代表具备出版/专业演讲水准）。
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: { type: Type.STRING, description: "核心逻辑点评" },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "做得好的关键点" },
            improvements: { type: Type.ARRAY, items: { type: Type.STRING }, description: "改进空间或肯定语" },
            refinedSummary: { type: Type.STRING, description: "极致版本" },
            score: { type: Type.NUMBER, description: "逻辑分" }
          },
          required: ["analysis", "strengths", "improvements", "refinedSummary", "score"]
        }
      }
    });

    return JSON.parse(response.text) as AIFeedback;
  } catch (error) {
    console.error("AI Analysis failed:", error);
    throw new Error("拾语由于网络原因暂时断开了，请稍后再试。");
  }
};
