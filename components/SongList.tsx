import React, { useState } from 'react';
import { Song } from '../types';
import { Music2, User, Snowflake, Download, Mail, Copy, Check, Github, Upload, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { exportToCSV, formatForClipboard } from '../services/songService';
import { getSettings, uploadToGitHub } from '../services/githubService';

interface SongListProps {
  songs: Song[];
}

export const SongList: React.FC<SongListProps> = ({ songs }) => {
  const [copied, setCopied] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{success: boolean; msg: string} | null>(null);

  const handleExport = () => {
    const csvContent = exportToCSV(songs);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'WinterGala_Songs.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyForSheets = () => {
    const text = formatForClipboard(songs);
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleEmail = () => {
    const subject = encodeURIComponent("Winter Gala Verzoeknummers Update");
    
    // Create a readable body for the email
    const listBody = songs.map(s => 
      `- ${s.artist} - ${s.title} (Aangevraagd door: ${s.requestedBy})`
    ).join("\n");
    
    const intro = encodeURIComponent("Hier is de lijst met verzoeknummers tot nu toe:\n\n");
    const body = intro + encodeURIComponent(listBody);
    
    // Open default mail client
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const handleGitHubUpload = async () => {
    const settings = getSettings();
    if (!settings || !settings.token) {
      setUploadStatus({ success: false, msg: "Stel eerst je GitHub gegevens in bij Instellingen." });
      return;
    }

    setUploading(true);
    setUploadStatus(null);

    try {
      const csvContent = exportToCSV(songs);
      await uploadToGitHub(csvContent, settings);
      setUploadStatus({ success: true, msg: "Succesvol geüpload naar GitHub!" });
    } catch (error: any) {
      setUploadStatus({ success: false, msg: "Fout bij uploaden: " + error.message });
    } finally {
      setUploading(false);
      // Clear success message after a few seconds
      setTimeout(() => {
        if (uploadStatus?.success) setUploadStatus(null);
      }, 5000);
    }
  };

  if (songs.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500">
        <Music2 className="w-16 h-16 mx-auto mb-4 opacity-20" />
        <p>Nog geen nummers aangevraagd.</p>
        <p className="text-sm">Wees de eerste!</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto mt-6">
      
      {/* Action Bar */}
      <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 mb-6 backdrop-blur-sm">
        <h3 className="text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">Lijst Beheer</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
             <button 
              onClick={handleGitHubUpload}
              disabled={uploading}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-900 hover:bg-black text-white border border-slate-600 rounded-lg transition-all text-sm font-medium"
              title="Upload CSV naar GitHub Repository"
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Github className="w-4 h-4" />}
              {uploading ? "Bezig..." : "Upload naar GitHub"}
            </button>

            <button 
              onClick={handleCopyForSheets}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-600/30 rounded-lg transition-all text-sm font-medium"
              title="Kopieer om direct in Google Sheets te plakken"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? "Gekopieerd!" : "Kopieer voor Sheets"}
            </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button 
            onClick={handleEmail}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-600/30 rounded-lg transition-all text-sm font-medium"
            title="Open mail programma met deze lijst"
          >
            <Mail className="w-4 h-4" />
            Mail naar mij
          </button>

          <button 
            onClick={handleExport}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-700/50 hover:bg-slate-700 text-slate-300 border border-slate-600 rounded-lg transition-all text-sm font-medium"
            title="Download CSV bestand"
          >
            <Download className="w-4 h-4" />
            Download CSV
          </button>
        </div>

        {uploadStatus && (
           <div className={`mt-3 p-2 rounded text-xs flex items-center gap-2 ${uploadStatus.success ? 'bg-green-900/30 text-green-300' : 'bg-red-900/30 text-red-300'}`}>
             {uploadStatus.success ? <CheckCircle className="w-3 h-3"/> : <AlertCircle className="w-3 h-3"/>}
             {uploadStatus.msg}
           </div>
        )}
      </div>

      <div className="flex justify-between items-center mb-4 px-2">
        <h2 className="text-xl font-semibold text-white">
          Aangevraagde Nummers <span className="text-slate-500 text-sm ml-2">({songs.length})</span>
        </h2>
      </div>

      <div className="space-y-3">
        {songs.map((song) => (
          <div 
            key={song.id}
            className={`
              relative p-4 rounded-xl border transition-all hover:bg-slate-800/80
              ${song.isWinterTheme 
                ? 'bg-slate-800/40 border-cyan-900/50 shadow-[0_0_15px_-5px_rgba(34,211,238,0.1)]' 
                : 'bg-slate-900 border-slate-800'}
            `}
          >
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-100 truncate text-lg">
                    {song.title}
                  </h3>
                  {song.isWinterTheme && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-cyan-950 text-cyan-300 border border-cyan-900/50">
                      <Snowflake className="w-3 h-3 mr-1" />
                      Winter
                    </span>
                  )}
                </div>
                <p className="text-slate-400 font-medium truncate">{song.artist}</p>
              </div>
              
              <div className="text-right shrink-0">
                 <div className="flex items-center justify-end gap-1 text-xs text-slate-500 mb-1">
                   <User className="w-3 h-3" />
                   <span className="max-w-[100px] truncate">{song.requestedBy}</span>
                 </div>
                 <span className="text-xs text-slate-600">
                    {new Date(song.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                 </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};