
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResponse, VisualSegment, GenerationConfig } from "../types";

export const analyzeTextContent = async (config: GenerationConfig): Promise<VisualSegment[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const systemContext = config.mode === 'architect' 
    ? `The user has specified architectural parameters: ${JSON.stringify(config.promptParams)}. Integrate these visual constraints deeply into your output prompts.`
    : `Focus on raw narrative synthesis into a ${config.pattern} structure.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `You are an expert visual strategist. 
    ${systemContext}
    Deconstruct the following content into a ${config.pattern} visualization structure designed for a ${config.persona}.
    
    Configuration:
    - Persona: ${config.persona}
    - Visual Style: ${config.style}
    - Layout Pattern: ${config.pattern}
    - Segment Depth: ${config.complexity}
    
    Instructions:
    1. Plan 1-4 distinct visual segments depending on content complexity.
    2. Each segment must have a concise summary and a high-fidelity image prompt.
    3. If architectural parameters (atmosphere, composition, material, lighting) are provided, ensure every prompt follows them strictly.
    
    Content to visualize:
    ${config.content}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          segments: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                prompt: {
                  type: Type.STRING,
                  description: "Specific visual prompt for this structural layer.",
                },
                summary: {
                  type: Type.STRING,
                  description: "Title for this part of the visualization.",
                },
              },
              required: ["prompt", "summary"],
            },
          },
        },
        required: ["segments"],
      },
    },
  });

  const jsonStr = response.text.trim();
  const parsed: AnalysisResponse = JSON.parse(jsonStr);
  return parsed.segments;
};

export const generateImageFromPrompt = async (prompt: string, config: GenerationConfig): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const styleModifiers: Record<string, string> = {
    technical: "technical schematic, engineering diagram, precise lines, blueprints, minimal labels",
    minimalist: "clean minimalist composition, plenty of negative space, elegant vector art, soft UI",
    vibrant: "highly saturated colors, modern graphic art, bold high-contrast visuals",
    blueprint: "architectural blueprint, cyanotype style, white lines on deep blue grid",
    cinematic: "dramatic cinematic concept art, storytelling perspective, detailed textures",
    '3d-render': "3D isometric render, soft octane lighting, high quality CGI",
    'hand-drawn': "artistic ink sketch, conceptual charcoal drawing, creative journal style"
  };

  const archMod = config.mode === 'architect' && config.promptParams 
    ? `ATMOSPHERE: ${config.promptParams.atmosphere}. COMPOSITION: ${config.promptParams.composition}. MATERIAL: ${config.promptParams.material}. LIGHTING: ${config.promptParams.lighting}.`
    : "";

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: `A professional visualization showing: ${prompt}. 
          LAYOUT: ${config.pattern} organization. 
          STYLE: ${styleModifiers[config.style]}. 
          ${archMod}
          Strictly adhere to the provided layout and persona: ${config.persona}.`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9",
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      const base64EncodeString = part.inlineData.data;
      return `data:image/png;base64,${base64EncodeString}`;
    }
  }

  throw new Error("Visualization generation failed.");
};
