
import React from 'react';
import { ShieldCheck, Command, Search, User } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#050505]/60 backdrop-blur-3xl">
      <div className="max-w-[1600px] mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center space-x-8">
          <div className="flex items-center space-x-3 group cursor-pointer">
            <div className="relative">
              <div className="absolute inset-0 bg-purple-500 blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <div className="relative h-10 w-10 flex items-center justify-center bg-zinc-900 border border-white/10 rounded-xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-purple-600/20 to-cyan-500/20"></div>
                <Command className="w-5 h-5 text-purple-400" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-[-0.03em] text-white flex items-center">
                AETHERIS<span className="text-purple-500 ml-1">AI</span>
              </h1>
              <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-[0.2em] block leading-none mt-1">Synthesis v2.5</span>
            </div>
          </div>

          <div className="hidden md:flex items-center bg-zinc-900/50 border border-white/5 px-4 py-2 rounded-full space-x-3 text-zinc-500 hover:border-white/10 transition-colors cursor-pointer">
            <Search className="w-4 h-4" />
            <span className="text-xs font-medium">Search knowledge base...</span>
            <span className="text-[10px] bg-zinc-800 px-1.5 py-0.5 rounded border border-white/5 text-zinc-400">⌘K</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-8">
          <nav className="hidden lg:flex items-center space-x-8 text-[11px] font-bold uppercase tracking-[0.1em] text-zinc-400">
            <a href="#" className="hover:text-purple-400 transition-colors">Frameworks</a>
            <a href="#" className="hover:text-purple-400 transition-colors">Visual Library</a>
            <a href="#" className="hover:text-purple-400 transition-colors">Enterprise</a>
          </nav>

          <div className="h-4 w-[1px] bg-white/10 hidden sm:block"></div>

          <div className="flex items-center space-x-4">
            <button className="hidden sm:flex items-center space-x-2 px-4 py-2 hover:bg-white/5 rounded-xl transition-all">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-widest">Priority Node</span>
            </button>
            <div className="h-9 w-9 bg-zinc-900 border border-white/10 rounded-full flex items-center justify-center cursor-pointer hover:border-purple-500/50 transition-colors overflow-hidden">
              <User className="w-4 h-4 text-zinc-500" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
