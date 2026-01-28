
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { AnalysisResult } from "../types";

export const analyzeAcademicPaper = async (pdfBase64: string): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `
    Analiza exhaustivamente este documento académico en formato PDF siguiendo estas directrices avanzadas:
    1. Identifica el tema principal, palabras clave y el objetivo de la investigación.
    2. Extrae todas las referencias bibliográficas del final del documento.
    3. Analiza minuciosamente las citas en el texto (in-text citations):
       - Genera una lista de TODAS las citas ubicadas en el cuerpo del texto (ej. "(García, 2021)").
       - Contrasta cada cita ubicada contra la lista de referencias final.
    4. Detecta inconsistencias:
       - Citas mencionadas en el cuerpo que NO tienen entrada en la bibliografía (detalla cuál falta).
       - Referencias en la bibliografía que NO aparecen citadas en el texto.
    5. Análisis Profundo de Enlaces y URLs:
       - Evalúa si el dominio y la estructura del URL (si existe) son pertinentes al tema principal.
       - Determina un puntaje de alineación temática (0-100) para cada fuente basándote en su título y URL.
       - Proporciona una justificación detallada de por qué la fuente es relevante o irrelevante para este tema específico.
    6. Verificación APA 7ma Edición:
       - Valida el formato exacto.
    7. Devuelve la respuesta estrictamente en formato JSON según el esquema proporcionado.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: "application/pdf",
                data: pdfBase64
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING },
            summary: { type: Type.STRING },
            overallScore: { type: Type.NUMBER },
            apaComplianceLevel: { type: Type.STRING },
            inTextCitationsDetected: { type: Type.ARRAY, items: { type: Type.STRING } },
            generalRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            consistencyIssues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  item: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["type", "item", "description"]
              }
            },
            references: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  rawText: { type: Type.STRING },
                  isApa7Compliant: { type: Type.BOOLEAN },
                  apaIssues: { type: Type.ARRAY, items: { type: Type.STRING } },
                  isRelevant: { type: Type.BOOLEAN },
                  relevanceJustification: { type: Type.STRING },
                  urlAnalysis: { type: Type.STRING },
                  topicAlignmentScore: { type: Type.NUMBER },
                  detailedTopicJustification: { type: Type.STRING },
                  suggestedCorrection: { type: Type.STRING }
                },
                required: ["rawText", "isApa7Compliant", "isRelevant", "topicAlignmentScore", "detailedTopicJustification"]
              }
            }
          },
          required: ["topic", "overallScore", "references", "consistencyIssues", "inTextCitationsDetected"]
        }
      }
    });

    const resultText = response.text || "{}";
    return JSON.parse(resultText) as AnalysisResult;
  } catch (error) {
    console.error("Error analyzing paper:", error);
    throw new Error("No se pudo analizar el documento. Verifica la conexión o el formato del archivo.");
  }
};
