
export interface VisualSegment {
  prompt: string;
  summary: string;
}

export interface GenerationResult {
  imageUrl: string;
  summary: string;
  prompt: string;
  isRegenerating?: boolean;
}

export interface AnalysisResponse {
  segments: VisualSegment[];
}

export type UserPersona = 'tech-expert' | 'student' | 'content-creator' | 'parent' | 'homemaker' | 'educator' | 'business-pro' | 'general';
export type VisualStyle = 'technical' | 'minimalist' | 'vibrant' | 'blueprint' | 'cinematic' | '3d-render' | 'hand-drawn';
export type StructuralPattern = 'hierarchical' | 'tree' | 'process' | 'network' | 'circular' | 'grid';
export type ComplexityLevel = 'overview' | 'detailed' | 'granular';

export interface PromptParameters {
  atmosphere: string;
  composition: string;
  material: string;
  lighting: string;
}

export interface GenerationConfig {
  persona: UserPersona;
  style: VisualStyle;
  content: string;
  pattern: StructuralPattern;
  complexity: ComplexityLevel;
  promptParams?: PromptParameters;
  mode: 'narrative' | 'architect';
}
