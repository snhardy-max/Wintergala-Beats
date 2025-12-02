import React, { useState, useEffect } from 'react';
import { Github, Save, CheckCircle } from 'lucide-react';
import { GitHubSettings } from '../types';
import { getSettings, saveSettings } from '../services/githubService';

export const Settings: React.FC = () => {
  const [formData, setFormData] = useState<GitHubSettings>({
    token: '',
    owner: '',
    repo: '',
    path: 'winter_gala.csv',
    branch: 'main'
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const existing = getSettings();
    if (existing) setFormData(existing);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setSaved(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettings(formData);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-xl backdrop-blur-sm">
      <h2 className="text-xl font-semibold mb-6 text-white flex items-center gap-2">
        <Github className="text-slate-200 w-6 h-6" />
        GitHub Koppeling
      </h2>
      
      <p className="text-sm text-slate-400 mb-6">
        Configureer hier je repository om de CSV direct te uploaden. Je hebt een GitHub Personal Access Token (PAT) nodig met 'repo' rechten.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">GitHub Username (Owner)</label>
          <input
            name="owner"
            type="text"
            required
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            placeholder="bijv. jandejong"
            value={formData.owner}
            onChange={handleChange}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Repository Naam</label>
          <input
            name="repo"
            type="text"
            required
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            placeholder="bijv. winter-gala-app"
            value={formData.repo}
            onChange={handleChange}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Bestandsnaam (Path)</label>
          <input
            name="path"
            type="text"
            required
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            placeholder="bijv. songs.csv"
            value={formData.path}
            onChange={handleChange}
          />
        </div>

         <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Personal Access Token</label>
          <input
            name="token"
            type="password"
            required
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none font-mono"
            placeholder="ghp_..."
            value={formData.token}
            onChange={handleChange}
          />
          <p className="text-xs text-slate-500 mt-1">Wordt alleen lokaal in je browser opgeslagen.</p>
        </div>

        <button
          type="submit"
          className="w-full mt-4 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2"
        >
          {saved ? <CheckCircle className="text-green-400 w-5 h-5"/> : <Save className="w-5 h-5" />}
          {saved ? "Opgeslagen!" : "Instellingen Opslaan"}
        </button>
      </form>
    </div>
  );
};