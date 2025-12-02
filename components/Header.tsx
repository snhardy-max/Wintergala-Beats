import React from 'react';
import { Snowflake, Music } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="p-6 text-center relative overflow-hidden bg-gradient-to-b from-slate-900 to-slate-800 border-b border-slate-700">
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        {/* Decorative ambient background */}
        <div className="absolute top-[-50%] left-[-10%] w-[50%] h-[150%] bg-blue-500 blur-[100px] rounded-full mix-blend-screen"></div>
        <div className="absolute top-[-50%] right-[-10%] w-[50%] h-[150%] bg-cyan-500 blur-[100px] rounded-full mix-blend-screen"></div>
      </div>
      
      <div className="relative z-10 flex flex-col items-center">
        <div className="flex items-center justify-center space-x-3 mb-2">
          <Snowflake className="text-cyan-300 w-8 h-8 animate-pulse" />
          <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-200 via-white to-cyan-200">
            Winter Gala Beats
          </h1>
          <Music className="text-pink-300 w-8 h-8" />
        </div>
        <p className="text-slate-400 text-sm md:text-base max-w-md">
          Dien je favoriete nummers in voor het feest. Wij checken of ze al op de lijst staan!
        </p>
      </div>
    </header>
  );
};