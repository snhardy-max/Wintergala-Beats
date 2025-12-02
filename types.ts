export interface Song {
  id: string;
  artist: string;
  title: string;
  requestedBy: string;
  timestamp: number;
  isWinterTheme: boolean; // AI determined
}

export interface SongRequest {
  rawInput: string;
  requesterName: string;
}

export interface GeminiSongAnalysis {
  artist: string;
  title: string;
  isWinterTheme: boolean;
  isRealSong: boolean;
}

export interface GitHubSettings {
  token: string;
  owner: string;
  repo: string;
  path: string;
  branch?: string;
}

export enum AppTab {
  REQUEST = 'REQUEST',
  LIST = 'LIST',
  SETTINGS = 'SETTINGS'
}