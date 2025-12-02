import { Song } from "../types";

const STORAGE_KEY = 'winter_gala_songs_v1';

export const getSongs = (): Song[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.error("Failed to load songs", e);
    return [];
  }
};

export const saveSong = (song: Song): void => {
  const songs = getSongs();
  const newSongs = [song, ...songs]; // Add to top
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newSongs));
};

export const clearSongs = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};

export const checkDuplicate = (artist: string, title: string, existingSongs: Song[]): boolean => {
  const normalize = (str: string) => str.toLowerCase().replace(/[^a-z0-9]/g, '');
  const target = normalize(artist + title);
  
  return existingSongs.some(s => {
    const current = normalize(s.artist + s.title);
    return current === target;
  });
};

export const exportToCSV = (songs: Song[]): string => {
  const headers = "Artiest,Titel,Aangevraagd Door,Winter Thema,Datum\n";
  const rows = songs.map(s => {
    const date = new Date(s.timestamp).toLocaleDateString('nl-NL');
    // Escape quotes for CSV
    const artist = `"${s.artist.replace(/"/g, '""')}"`;
    const title = `"${s.title.replace(/"/g, '""')}"`;
    const requester = `"${s.requestedBy.replace(/"/g, '""')}"`;
    return `${artist},${title},${requester},${s.isWinterTheme ? 'Ja' : 'Nee'},${date}`;
  }).join("\n");
  return headers + rows;
};

export const formatForClipboard = (songs: Song[]): string => {
  // Tab separated values usually paste perfectly into Google Sheets / Excel
  const rows = songs.map(s => {
    const date = new Date(s.timestamp).toLocaleDateString('nl-NL');
    const winter = s.isWinterTheme ? 'Ja' : 'Nee';
    return `${s.artist}\t${s.title}\t${s.requestedBy}\t${winter}\t${date}`;
  }).join("\n");
  return rows;
};