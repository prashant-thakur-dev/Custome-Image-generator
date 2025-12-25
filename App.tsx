
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";
import { analyzeTextContent, generateImageFromPrompt } from './services/geminiService';
import { GenerationResult, GenerationConfig, VisualStyle, StructuralPattern, ComplexityLevel, UserPersona, PromptParameters } from './types';
import Header from './components/Header';
import ImageGallery from './components/ImageGallery';
import { 
  Loader2, 
  Settings, 
  Fingerprint, 
  BrainCircuit, 
  Dna, 
  Sparkles, 
  Mic,
  MicOff,
  AlertCircle,
  Workflow,
  MousePointer2,
  Command,
  Languages,
  Layers,
  Box,
  Wind,
  Sun,
  Edit3,
  Cpu
} from 'lucide-react';

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

const App: React.FC = () => {
  const [config, setConfig] = useState<GenerationConfig>({
    persona: 'general',
    style: 'minimalist',
    content: '',
    pattern: 'hierarchical',
    complexity: 'detailed',
    mode: 'architect',
    promptParams: {
      atmosphere: 'Ethereal',
      composition: 'Isometric',
      material: 'Frosted Glass',
      lighting: 'Volumetric'
    }
  });
  
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [results, setResults] = useState<GenerationResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sessionRef = useRef<any>(null);

  // Architecture Options
  const architectureOptions = {
    atmosphere: ['Ethereal', 'Dark Cyber', 'Hyper-Clean', 'Brutalist', 'Solarpunk', 'Biomorphic'],
    composition: ['Isometric', 'Birds-Eye', 'Exploded View', 'Macro Detail', 'Asymmetrical', 'Cross-Section'],
    material: ['Frosted Glass', 'Liquid Chrome', 'Carbon Fiber', 'Polished Stone', 'Neon Plasma', 'Iridescent'],
    lighting: ['Volumetric', 'Rim Light', 'Raytraced', 'Ambient Glow', 'Cinematic Shadow', 'Soft Diffusion']
  };

  useEffect(() => {
    if (config.mode === 'architect' && config.promptParams) {
      const synthesized = `A ${config.promptParams.atmosphere} visualization with a ${config.promptParams.composition} layout, featuring ${config.promptParams.material} surfaces and ${config.promptParams.lighting} lighting.`;
      // We don't overwrite if user is typing, but we can append or keep a base
      // For the architect mode, the "content" becomes the core subject the user wants to visualize
    }
  }, [config.promptParams, config.mode]);

  const patternLabels = useMemo(() => {
    const mapping: Record<UserPersona, Record<StructuralPattern, string>> = {
      'tech-expert': { hierarchical: 'System Stack', tree: 'Logical Branching', process: 'Pipeline Flow', network: 'Infrastructure', circular: 'Service Cycle', grid: 'Component Matrix' },
      'student': { hierarchical: 'Core Concepts', tree: 'Knowledge Map', process: 'Methodology', network: 'Context Nodes', circular: 'Iteration', grid: 'Catalog' },
      'content-creator': { hierarchical: 'Branding Pillars', tree: 'Asset Tree', process: 'Edit Workflow', network: 'Reach Web', circular: 'Engagement Loop', grid: 'Moodboard' },
      'parent': { hierarchical: 'Hierarchy', tree: 'Generations', process: 'Daily Plan', network: 'Connections', circular: 'Calendar', grid: 'Allocation' },
      'homemaker': { hierarchical: 'Inventory', tree: 'Zones', process: 'Protocol', network: 'Ecosystem', circular: 'Routine', grid: 'Checklist' },
      'educator': { hierarchical: 'Curriculum', tree: 'Syllabus', process: 'Learning Arc', network: 'Prerequisites', circular: 'Feedback', grid: 'Assessment' },
      'business-pro': { hierarchical: 'Org Structure', tree: 'Strategic Roadmap', process: 'Value Stream', network: 'Stakeholders', circular: 'Fiscal Year', grid: 'KPI Grid' },
      'general': { hierarchical: 'Categories', tree: 'Organization', process: 'Steps', network: 'Web', circular: 'Cycle', grid: 'Collection' }
    };
    return mapping[config.persona];
  }, [config.persona]);

  const toggleVoiceInput = async () => {
    if (isRecording) {
      stopVoiceInput();
      return;
    }
    startVoiceInput();
  };

  const startVoiceInput = async () => {
    try {
      setError(null);
      setIsRecording(true);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const source = audioContextRef.current.createMediaStreamSource(streamRef.current);
      processorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onmessage: async (m) => {
            if (m.serverContent?.inputTranscription?.text) {
              const transcribedText = m.serverContent.inputTranscription.text;
              setConfig(prev => ({ ...prev, content: prev.content + (prev.content ? ' ' : '') + transcribedText }));
            }
          },
          onerror: (err) => {
            console.error('Transcription error:', err);
            stopVoiceInput();
          },
          onclose: () => setIsRecording(false)
        },
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          systemInstruction: `SYSTEM_PROTOCOL: ENGLISH_SYNTHESIS_ONLY. Translate any input to fluent English only.`
        }
      });
      sessionRef.current = sessionPromise;
      processorRef.current.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const int16 = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
        sessionPromise.then(s => s.sendRealtimeInput({ media: { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' } }));
      };
      source.connect(processorRef.current);
      processorRef.current.connect(audioContextRef.current.destination);
    } catch (err) {
      setError('System: Neural voice engine initialization failed.');
      setIsRecording(false);
    }
  };

  const stopVoiceInput = () => {
    processorRef.current?.disconnect();
    streamRef.current?.getTracks().forEach(t => t.stop());
    audioContextRef.current?.close();
    sessionRef.current?.then((s: any) => s.close());
    setIsRecording(false);
  };

  const handleGenerate = async () => {
    if (!config.content.trim()) return;
    if (isRecording) stopVoiceInput();
    setLoading(true);
    setError(null);
    setResults([]);
    try {
      setStatus('Parsing semantic structure...');
      // In architect mode, we inject the parameters into the content analysis
      const analysisConfig = { ...config };
      if (config.mode === 'architect') {
         analysisConfig.content = `[SUBJECT: ${config.content}] [VISUAL ARCHITECTURE: ${JSON.stringify(config.promptParams)}]`;
      }
      
      const segments = await analyzeTextContent(analysisConfig);
      const generatedResults: GenerationResult[] = [];
      for (let i = 0; i < segments.length; i++) {
        setStatus(`Rendering Neural Layer ${i + 1} of ${segments.length}...`);
        const imageUrl = await generateImageFromPrompt(segments[i].prompt, analysisConfig);
        generatedResults.push({ imageUrl, summary: segments[i].summary, prompt: segments[i].prompt });
        setResults([...generatedResults]);
      }
      setStatus('Synthesis complete.');
    } catch (err: any) {
      setError(err.message || 'Fatal Exception in Visualization Pipeline.');
    } finally {
      setLoading(false);
    }
  };

  const updateParam = (key: keyof PromptParameters, value: string) => {
    setConfig(prev => ({
      ...prev,
      promptParams: prev.promptParams ? { ...prev.promptParams, [key]: value } : { atmosphere: '', composition: '', material: '', lighting: '', [key]: value }
    }));
  };

  const handleRegenerate = async (index: number) => {
    const target = results[index];
    if (!target) return;
    setResults(p => p.map((it, i) => i === index ? { ...it, isRegenerating: true } : it));
    try {
      const newUrl = await generateImageFromPrompt(target.prompt, config);
      setResults(p => p.map((it, i) => i === index ? { ...it, imageUrl: newUrl, isRegenerating: false } : it));
    } catch {
      setResults(p => p.map((it, i) => i === index ? { ...it, isRegenerating: false } : it));
    }
  };

  const personas: { id: UserPersona; label: string }[] = [
    { id: 'tech-expert', label: 'Technical' },
    { id: 'business-pro', label: 'Corporate' },
    { id: 'content-creator', label: 'Creative' },
    { id: 'educator', label: 'Academic' },
    { id: 'homemaker', label: 'Domestic' },
    { id: 'student', label: 'Learner' },
    { id: 'general', label: 'Common' },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-300 font-sans selection:bg-purple-500/30">
      <Header />
      
      <main className="max-w-[1600px] mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Sidebar Config */}
          <div className="lg:col-span-4 space-y-6">
            <div className="glass rounded-[2.5rem] p-8 border border-white/5 space-y-10 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <Cpu className="w-24 h-24" />
              </div>

              {/* Input Mode Selector */}
              <div className="flex bg-zinc-900/50 p-1.5 rounded-2xl border border-white/5">
                <button 
                  onClick={() => setConfig({...config, mode: 'architect'})}
                  className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${config.mode === 'architect' ? 'bg-purple-500 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>Architect</span>
                </button>
                <button 
                  onClick={() => setConfig({...config, mode: 'narrative'})}
                  className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${config.mode === 'narrative' ? 'bg-purple-500 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Narrative</span>
                </button>
              </div>

              {/* Dynamic Architect Mode Interface */}
              {config.mode === 'architect' ? (
                <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-500">
                  <div className="space-y-6">
                    <ArchitectSection 
                      title="Atmosphere" 
                      icon={<Wind className="w-4 h-4" />} 
                      options={architectureOptions.atmosphere} 
                      selected={config.promptParams?.atmosphere || ''}
                      onSelect={(v) => updateParam('atmosphere', v)}
                    />
                    <ArchitectSection 
                      title="Composition" 
                      icon={<Layers className="w-4 h-4" />} 
                      options={architectureOptions.composition} 
                      selected={config.promptParams?.composition || ''}
                      onSelect={(v) => updateParam('composition', v)}
                    />
                    <ArchitectSection 
                      title="Material" 
                      icon={<Dna className="w-4 h-4" />} 
                      options={architectureOptions.material} 
                      selected={config.promptParams?.material || ''}
                      onSelect={(v) => updateParam('material', v)}
                    />
                    <ArchitectSection 
                      title="Lighting" 
                      icon={<Sun className="w-4 h-4" />} 
                      options={architectureOptions.lighting} 
                      selected={config.promptParams?.lighting || ''}
                      onSelect={(v) => updateParam('lighting', v)}
                    />
                  </div>

                  <div className="space-y-4 pt-4 border-t border-white/5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Core Subject</span>
                      <button 
                        onClick={toggleVoiceInput}
                        className={`p-2 rounded-xl transition-all ${isRecording ? 'bg-purple-500 text-white' : 'bg-zinc-900/50 text-zinc-500 border border-white/5'}`}
                      >
                        {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <textarea
                      value={config.content}
                      onChange={(e) => setConfig({ ...config, content: e.target.value })}
                      placeholder="What are we visualizing? (e.g., Quantum Processor, Family Tree, Marketing Funnel)"
                      className="w-full h-24 bg-zinc-950/50 border border-white/5 rounded-2xl p-4 text-xs font-medium focus:ring-1 focus:ring-purple-500/30 outline-none resize-none placeholder:text-zinc-800 transition-all"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                   <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-zinc-400">
                        <Workflow className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em]">Narrative Flow</span>
                      </div>
                      <button 
                        onClick={toggleVoiceInput}
                        className={`p-2 rounded-xl transition-all ${isRecording ? 'bg-purple-500 shadow-lg' : 'bg-zinc-900 text-zinc-400 border border-white/5'}`}
                      >
                        {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                      </button>
                    </div>
                    <textarea
                      value={config.content}
                      onChange={(e) => setConfig({ ...config, content: e.target.value })}
                      placeholder="Input raw content for synthesis..."
                      className="w-full h-64 bg-zinc-950/50 border border-white/5 rounded-2xl p-4 text-xs font-medium focus:ring-1 focus:ring-purple-500/30 outline-none resize-none placeholder:text-zinc-700 transition-all"
                    />
                  </div>
                </div>
              )}

              {/* Global Parameters */}
              <div className="space-y-8 pt-8 border-t border-white/5">
                <div className="space-y-4">
                  <div className="flex items-center space-x-2 text-purple-400">
                    <Fingerprint className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Persona Filter</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {personas.map(p => (
                      <button
                        key={p.id}
                        onClick={() => setConfig({ ...config, persona: p.id })}
                        className={`px-3 py-3 rounded-xl text-[9px] font-bold uppercase transition-all border ${
                          config.persona === p.id 
                            ? 'bg-purple-500/10 border-purple-500 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.1)]' 
                            : 'bg-zinc-900/50 border-white/5 text-zinc-500 hover:border-white/20'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center space-x-2 text-zinc-400">
                    <Dna className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Structural Logic</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {(Object.keys(patternLabels) as StructuralPattern[]).map(p => (
                      <button
                        key={p}
                        onClick={() => setConfig({ ...config, pattern: p })}
                        className={`flex items-center justify-between px-4 py-3 rounded-xl text-[9px] font-bold uppercase tracking-widest transition-all border ${
                          config.pattern === p 
                            ? 'bg-white text-black border-white' 
                            : 'bg-zinc-950 border-white/5 text-zinc-500 hover:border-white/10'
                        }`}
                      >
                        <span>{patternLabels[p]}</span>
                        {config.pattern === p && <MousePointer2 className="w-3 h-3" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={loading || !config.content.trim()}
                className={`w-full py-5 rounded-2xl font-black uppercase tracking-[0.3em] text-[10px] transition-all flex items-center justify-center space-x-3 relative overflow-hidden ${
                  loading || !config.content.trim() 
                    ? 'bg-zinc-900 text-zinc-600 border border-white/5 grayscale' 
                    : 'bg-white text-black hover:scale-[1.01] shadow-2xl active:scale-[0.98]'
                }`}
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>Start Synthesis</span>
              </button>
            </div>
          </div>

          {/* Main Viewport */}
          <div className="lg:col-span-8">
            <div className="bg-[#080808] border border-white/5 rounded-[3rem] min-h-[850px] p-10 relative overflow-hidden flex flex-col">
              
              <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-600/5 blur-[120px] rounded-full pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-cyan-600/5 blur-[100px] rounded-full pointer-events-none"></div>

              <div className="relative z-10 flex-1 flex flex-col">
                {results.length === 0 && !loading && !error && (
                  <div className="flex-1 flex flex-col items-center justify-center text-center max-w-lg mx-auto space-y-12 animate-in fade-in zoom-in-95 duration-1000">
                    <div className="relative">
                      <div className="h-40 w-40 border border-white/5 rounded-[3.5rem] flex items-center justify-center bg-zinc-950/50 shadow-inner">
                        <Command className="w-16 h-16 text-zinc-800" />
                      </div>
                      <div className="absolute -inset-8 bg-purple-500/10 blur-[80px] rounded-full animate-pulse"></div>
                    </div>
                    <div className="space-y-4">
                      <h3 className="text-4xl font-extrabold text-white tracking-tighter">Enter the Aether</h3>
                      <p className="text-zinc-500 text-sm leading-relaxed font-medium">
                        Configure your visual parameters in Architect mode or feed the engine a raw narrative. Aetheris will synthesize a structured blueprint for you.
                      </p>
                    </div>
                  </div>
                )}

                {loading && (
                  <div className="flex-1 flex flex-col items-center justify-center space-y-10">
                    <div className="relative h-32 w-32">
                      <div className="absolute inset-0 border-[3px] border-purple-500/10 rounded-full"></div>
                      <div className="absolute inset-0 border-t-[3px] border-purple-500 rounded-full animate-spin"></div>
                      <div className="absolute inset-6 border-[3px] border-cyan-500/10 rounded-full"></div>
                      <div className="absolute inset-6 border-b-[3px] border-cyan-500 rounded-full animate-spin" style={{ animationDirection: 'reverse' }}></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Sparkles className="w-8 h-8 text-white/20 animate-pulse" />
                      </div>
                    </div>
                    <div className="text-center space-y-3">
                      <p className="text-[12px] font-black uppercase tracking-[0.6em] text-white animate-pulse">{status}</p>
                      <div className="h-1 w-48 bg-zinc-900 mx-auto rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-purple-500 to-cyan-500 animate-[loading_2s_ease-in-out_infinite]"></div>
                      </div>
                    </div>
                  </div>
                )}

                {results.length > 0 && (
                  <div className="space-y-12 animate-in fade-in slide-in-from-bottom-12 duration-1000">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-12">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-3 text-purple-400">
                          <div className="h-2 w-2 rounded-full bg-purple-500 shadow-[0_0_15px_rgba(168,85,247,1)]"></div>
                          <span className="text-[11px] font-black uppercase tracking-[0.4em]">Synthesis v2.5 Output</span>
                        </div>
                        <h2 className="text-6xl font-extrabold text-white tracking-tighter uppercase italic">Render Success</h2>
                      </div>
                    </div>
                    <ImageGallery results={results} onRegenerate={handleRegenerate} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-24 border-t border-white/5 bg-zinc-950/50">
        <div className="max-w-[1600px] mx-auto px-6 flex flex-col items-center justify-center text-center space-y-8">
          <div className="h-12 w-[1px] bg-gradient-to-b from-purple-500 to-transparent"></div>
          <p className="text-[11px] font-black uppercase tracking-[0.5em] text-zinc-600">Aetheris Visual Intelligence • Distributed Network</p>
        </div>
      </footer>

      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes bounce {
          0%, 100% { height: 4px; }
          50% { height: 12px; }
        }
      `}</style>
    </div>
  );
};

interface ArchitectSectionProps {
  title: string;
  icon: React.ReactNode;
  options: string[];
  selected: string;
  onSelect: (val: string) => void;
}

const ArchitectSection: React.FC<ArchitectSectionProps> = ({ title, icon, options, selected, onSelect }) => (
  <div className="space-y-3">
    <div className="flex items-center space-x-2 text-zinc-500">
      {icon}
      <span className="text-[10px] font-black uppercase tracking-[0.2em]">{title}</span>
    </div>
    <div className="flex flex-wrap gap-2">
      {options.map(opt => (
        <button
          key={opt}
          onClick={() => onSelect(opt)}
          className={`px-3 py-1.5 rounded-lg text-[9px] font-bold transition-all border ${
            selected === opt 
              ? 'bg-zinc-100 text-black border-white shadow-[0_5px_15px_rgba(255,255,255,0.1)]' 
              : 'bg-zinc-950 border-white/5 text-zinc-500 hover:border-white/10'
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  </div>
);

export default App;
