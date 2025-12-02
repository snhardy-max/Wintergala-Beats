import React, { useState } from 'react';
import { analyzeSongRequest } from '../services/geminiService';
import { checkDuplicate, saveSong } from '../services/songService';
import { Song, SongRequest } from '../types';
import { Loader2, Search, CheckCircle, XCircle, Sparkles } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface SongFormProps {
  existingSongs: Song[];
  onSongAdded: (song: Song) => void;
}

export const SongForm: React.FC<SongFormProps> = ({ existingSongs, onSongAdded }) => {
  const [input, setInput] = useState<SongRequest>({ rawInput: '', requesterName: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.rawInput.trim() || !input.requesterName.trim()) return;

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // 1. AI Analysis
      const analysis = await analyzeSongRequest(input.rawInput);

      if (!analysis.isRealSong) {
        setError(`Hmm, we konden "${input.rawInput}" niet vinden als een bestaand nummer. Probeer het opnieuw met "Artiest - Titel".`);
        setIsLoading(false);
        return;
      }

      // 2. Duplicate Check
      const isDuplicate = checkDuplicate(analysis.artist, analysis.title, existingSongs);

      if (isDuplicate) {
        setError(`Helaas! "${analysis.artist} - ${analysis.title}" staat al op de lijst.`);
        setIsLoading(false);
        return;
      }

      // 3. Create & Save Song
      const newSong: Song = {
        id: uuidv4(),
        artist: analysis.artist,
        title: analysis.title,
        requestedBy: input.requesterName,
        timestamp: Date.now(),
        isWinterTheme: analysis.isWinterTheme
      };

      saveSong(newSong);
      onSongAdded(newSong);
      
      setSuccess(`Top! "${newSong.artist} - ${newSong.title}" is toegevoegd.`);
      setInput({ ...input, rawInput: '' }); // Keep name, clear song

    } catch (err) {
      setError("Er ging iets mis met het controleren van het nummer. Probeer het nog eens.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-xl backdrop-blur-sm">
      <h2 className="text-xl font-semibold mb-4 text-white flex items-center gap-2">
        <Sparkles className="text-yellow-400 w-5 h-5" />
        Nieuw Nummer Aanvragen
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Jouw Naam</label>
          <input
            type="text"
            required
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-all"
            placeholder="Bijv. Mevr. Janssen"
            value={input.requesterName}
            onChange={(e) => setInput({ ...input, requesterName: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Welk nummer wil je horen?</label>
          <div className="relative">
            <input
              type="text"
              required
              className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-4 pr-10 py-3 text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-all"
              placeholder="Bijv. Queen Bohemian Rhapsody"
              value={input.rawInput}
              onChange={(e) => setInput({ ...input, rawInput: e.target.value })}
            />
            <div className="absolute right-3 top-3 text-slate-500">
               <Search className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Typ artiest en titel, of plak een link. De AI zoekt het juiste nummer erbij.
          </p>
        </div>

        <button
          type="submit"
          disabled={isLoading || !input.rawInput || !input.requesterName}
          className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin w-5 h-5" />
              Even checken...
            </>
          ) : (
            "Toevoegen aan Lijst"
          )}
        </button>
      </form>

      {error && (
        <div className="mt-4 p-4 bg-red-900/30 border border-red-800 rounded-lg flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
          <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <p className="text-red-200 text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="mt-4 p-4 bg-green-900/30 border border-green-800 rounded-lg flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
          <CheckCircle className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
          <p className="text-green-200 text-sm">{success}</p>
        </div>
      )}
    </div>
  );
};