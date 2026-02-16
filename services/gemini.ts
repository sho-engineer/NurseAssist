
import { GoogleGenAI, Type } from "@google/genai";
import { CarePlan } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

const schema = {
  type: Type.OBJECT,
  properties: {
    diseaseName: { type: Type.STRING },
    treatmentPlan: { type: Type.STRING },
    observationItems: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          item: { type: Type.STRING, description: "観察項目名" },
          rationale: { type: Type.STRING, description: "その項目を観察する根拠・理由" }
        },
        required: ["item", "rationale"]
      }
    },
    nursingPoints: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "本日の看護ケアの重要ポイント"
    },
    communicationAdvice: { type: Type.STRING, description: "患者や家族への声掛けのポイント" },
    deteriorationSigns: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "症状が悪化（増悪）している時に見られる具体的なサイン"
    },
    drugInteractions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          drugName: { type: Type.STRING, description: "薬剤名または薬剤クラス" },
          warning: { type: Type.STRING, description: "併用禁忌または注意が必要な理由" },
          level: { type: Type.STRING, enum: ["danger", "caution"], description: "危険度レベル（danger: 禁忌, caution: 注意）" }
        },
        required: ["drugName", "warning", "level"]
      },
      description: "疾患や現在の治療、入力された薬剤に基づく併用禁忌・注意が必要な薬剤"
    },
    pathophysiology: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING, description: "解剖生理学的なテーマ" },
          description: { type: Type.STRING, description: "体の構造や機能に基づいた、なぜその症状や注意が必要なのかという詳細な解説" }
        },
        required: ["topic", "description"]
      },
      description: "解剖生理学に基づいた深い学びのためのメカニズム解説"
    },
    relatedChartMermaid: {
      type: Type.STRING,
      description: "疾患の関連図をMermaid.jsのgraph TD形式で記述した文字列。"
    }
  },
  required: ["diseaseName", "treatmentPlan", "observationItems", "nursingPoints", "communicationAdvice", "deteriorationSigns", "drugInteractions", "pathophysiology", "relatedChartMermaid"]
};

export async function generateCarePlan(diseaseName: string, treatmentPlan: string, currentMedications: string, medicalHistory: string): Promise<CarePlan> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `あなたは高度な臨床看護知識、解剖生理学、および薬剤師の知見を持つ看護教員・エキスパートです。
以下の情報を元に、信頼できる文献に基づいた標準的な看護ケアプラン、薬剤安全情報、解剖生理解説、および疾患の「関連図（コンセプトマップ）」を作成してください。
既往歴（過去の疾患や手術歴）が現在の病態や看護上のリスクにどのように影響するかも考慮してください。

【対象疾患名】: ${diseaseName}
【現在の治療方針/状況】: ${treatmentPlan}
【現在の使用薬剤】: ${currentMedications || "特になし"}
【既往歴】: ${medicalHistory || "特になし"}

提供する内容は以下の通りです：
1. 重点観察項目とその根拠（既往歴によるリスク増大も含む）
2. 本日の具体的な看護のポイント
3. コミュニケーションのアドバイス
4. 症状悪化（レッドフラグ）の兆候
5. 併用禁忌・注意が必要な薬剤（既往歴による薬剤使用の注意も含む）
6. 解剖生理に基づくメカニズム解説（なぜ既往歴が今回の病態に影響するのか等も含める）
7. Mermaid.js (graph TD) を用いた疾患の関連図

回答は日本の看護教育・実務および医薬品添付文書の基準に即したものにしてください。`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.1,
        systemInstruction: "あなたは臨床現場で働く看護師をサポートする専門的なエキスパートです。看護師が『根拠』を持って動けるよう、解剖生理学的なメカニズムの説明と、視覚的な関連図の提供に力を入れてください。"
      }
    });

    const text = response.text;
    if (!text) throw new Error("APIから空のレスポンスが返されました。");
    
    const result = JSON.parse(text) as CarePlan;
    result.currentMedications = currentMedications;
    result.medicalHistory = medicalHistory;
    return result;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("看護計画の生成中にエラーが発生しました。");
  }
}
