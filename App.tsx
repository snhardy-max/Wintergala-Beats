import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { SongForm } from './components/SongForm';
import { SongList } from './components/SongList';
import { Song, AppTab } from './types';
import { getSongs } from './services/songService';
import { PlusCircle, ListMusic } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.REQUEST);
  const [songs, setSongs] = useState<Song[]>([]);

  // Initial load
  useEffect(() => {
    const loadedSongs = getSongs();
    setSongs(loadedSongs);
  }, []);

  const handleSongAdded = (newSong: Song) => {
    setSongs(prev => [newSong, ...prev]);
    // Optional: Switch to list view automatically after a delay? 
    // No, better to let them request another one immediately or see success message.
  };

  return (
    <div className="min-h-screen pb-20">
      <Header />

      <main className="container mx-auto px-4 py-8">
        
        {/* Mobile-friendly Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-slate-800/80 p-1 rounded-full border border-slate-700 flex gap-1 shadow-lg backdrop-blur-md sticky top-4 z-50">
            <button
              onClick={() => setActiveTab(AppTab.REQUEST)}
              className={`
                px-6 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2
                ${activeTab === AppTab.REQUEST 
                  ? 'bg-cyan-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-700'}
              `}
            >
              <PlusCircle className="w-4 h-4" />
              Aanvragen
            </button>
            <button
              onClick={() => setActiveTab(AppTab.LIST)}
              className={`
                px-6 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2
                ${activeTab === AppTab.LIST 
                  ? 'bg-cyan-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-700'}
              `}
            >
              <ListMusic className="w-4 h-4" />
              Lijst ({songs.length})
            </button>
          </div>
        </div>

        <div className="transition-opacity duration-300">
          {activeTab === AppTab.REQUEST ? (
            <div className="animate-in fade-in zoom-in-95 duration-300">
              <SongForm existingSongs={songs} onSongAdded={handleSongAdded} />
              
              {/* Teaser of recent songs */}
              {songs.length > 0 && (
                <div className="mt-12 opacity-60">
                  <h3 className="text-center text-slate-500 text-sm uppercase tracking-widest mb-4">
                    Laatst toegevoegd
                  </h3>
                  <div className="max-w-md mx-auto space-y-2">
                    {songs.slice(0, 3).map(s => (
                      <div key={s.id} className="text-center text-slate-400 text-sm truncate">
                        {s.artist} - {s.title}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="animate-in fade-in zoom-in-95 duration-300">
               <SongList songs={songs} />
            </div>
          )}
        </div>

      </main>

      {/* Footer / Explanation for Google Sheets */}
      <footer className="text-center text-slate-600 text-xs py-8 px-4">
        <p>
          Data wordt lokaal opgeslagen voor deze demo. 
          Gebruik de "Export" knop in de lijst om nummers naar Google Sheets te kopiëren.
        </p>
      </footer>
    </div>
  );
};

export default App;