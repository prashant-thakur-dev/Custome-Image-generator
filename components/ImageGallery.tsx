
import React, { useState } from 'react';
import { Download, Maximize2, Terminal, Share2, RefreshCw, Loader2, Check, Box } from 'lucide-react';
import { GenerationResult } from '../types';

interface ImageGalleryProps {
  results: GenerationResult[];
  onRegenerate?: (index: number) => void;
}

const ImageGallery: React.FC<ImageGalleryProps> = ({ results, onRegenerate }) => {
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const handleDownload = (result: GenerationResult, index: number) => {
    const link = document.createElement('a');
    link.href = result.imageUrl;
    link.download = `Aetheris_Blueprint_${index + 1}.png`;
    link.click();
  };

  const handleShare = async (result: GenerationResult, index: number) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Aetheris Visualization: ${result.summary}`,
          url: result.imageUrl,
        });
      } catch {}
    } else {
      await navigator.clipboard.writeText(result.imageUrl);
      setCopiedId(index);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  return (
    <div className={`grid gap-12 ${results.length === 1 ? 'grid-cols-1' : 'grid-cols-1 xl:grid-cols-2'}`}>
      {results.map((result, index) => (
        <div 
          key={index} 
          className="group relative flex flex-col space-y-6 animate-in slide-in-from-bottom-12 duration-1000 fill-mode-both"
          style={{ animationDelay: `${index * 200}ms` }}
        >
          {/* Card Frame */}
          <div className="relative aspect-[16/10] rounded-[3rem] overflow-hidden bg-black border border-white/5 ring-1 ring-white/10 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)] group-hover:border-purple-500/30 transition-all duration-700">
            
            {/* Visual Media */}
            <div className={`relative h-full w-full p-4 transition-all duration-1000 ease-out ${result.isRegenerating ? 'opacity-20 blur-2xl scale-90' : 'group-hover:scale-[1.02]'}`}>
              <img 
                src={result.imageUrl} 
                alt={result.summary} 
                className="w-full h-full object-contain rounded-[2rem]"
                loading="lazy"
              />
            </div>

            {/* Loading Mask */}
            {result.isRegenerating && (
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="h-16 w-16 border-b-2 border-purple-500 rounded-full animate-spin"></div>
                <span className="mt-4 text-[10px] font-black uppercase tracking-[0.5em] text-purple-400">Re-Synthesis</span>
              </div>
            )}
            
            {/* Action HUD */}
            <div className="absolute top-8 right-8 flex flex-col space-y-3 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-500 ease-spring">
              <HUDButton 
                icon={<RefreshCw className={`w-4 h-4 ${result.isRegenerating ? 'animate-spin' : ''}`} />} 
                onClick={() => onRegenerate?.(index)}
                disabled={result.isRegenerating}
                variant="blur"
              />
              <HUDButton 
                icon={<Download className="w-4 h-4" />} 
                onClick={() => handleDownload(result, index)}
                disabled={result.isRegenerating}
                variant="blur"
              />
              <HUDButton 
                icon={copiedId === index ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />} 
                onClick={() => handleShare(result, index)}
                disabled={result.isRegenerating}
                variant="blur"
              />
              <div className="h-8"></div>
              <HUDButton 
                icon={<Maximize2 className="w-4 h-4" />} 
                onClick={() => window.open(result.imageUrl, '_blank')}
                disabled={result.isRegenerating}
                variant="white"
              />
            </div>

            {/* Index Badge */}
            <div className="absolute top-8 left-8">
              <div className="flex items-center space-x-3 bg-white/5 backdrop-blur-xl border border-white/10 px-4 py-2 rounded-2xl">
                <Box className="w-3 h-3 text-purple-400" />
                <span className="text-[11px] font-black text-white tracking-widest uppercase">Layer 0{index + 1}</span>
              </div>
            </div>

            {/* Aesthetic Grid Mask */}
            <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
          </div>
          
          {/* Information Section */}
          <div className="px-8 space-y-3">
            <div className="flex items-center space-x-4">
              <div className="h-[1px] flex-1 bg-gradient-to-r from-purple-500/40 to-transparent"></div>
              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-[0.3em]">Nodal Identifier: {Math.random().toString(16).slice(2, 8)}</span>
            </div>
            <div className="flex items-start justify-between group/desc">
              <div className="space-y-1">
                <h4 className="text-2xl font-black text-white tracking-tighter uppercase italic leading-none flex items-center group-hover/desc:text-purple-400 transition-colors">
                  <Terminal className="w-5 h-5 mr-3 text-zinc-600" />
                  {result.summary}
                </h4>
                <p className="text-zinc-500 text-[10px] font-medium uppercase tracking-[0.1em] max-w-md">
                  Structural integrity verified. Neural render pass successful at {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.
                </p>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const HUDButton: React.FC<{ icon: React.ReactNode, onClick: () => void, disabled?: boolean, variant: 'blur' | 'white' }> = ({ icon, onClick, disabled, variant }) => (
  <button 
    onClick={onClick}
    disabled={disabled}
    className={`h-12 w-12 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-2xl ${
      disabled 
        ? 'opacity-20 grayscale' 
        : variant === 'blur' 
          ? 'bg-zinc-900/40 backdrop-blur-2xl border border-white/10 text-white hover:bg-purple-600 hover:border-purple-400 hover:scale-110 active:scale-95'
          : 'bg-white text-black hover:bg-zinc-200 hover:scale-110 active:scale-95'
    }`}
  >
    {icon}
  </button>
);

export default ImageGallery;
