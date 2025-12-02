import { GitHubSettings } from "../types";

export const saveSettings = (settings: GitHubSettings) => {
  localStorage.setItem('winter_gala_gh_settings', JSON.stringify(settings));
};

export const getSettings = (): GitHubSettings | null => {
  const s = localStorage.getItem('winter_gala_gh_settings');
  return s ? JSON.parse(s) : null;
};

// Helper to convert string to Base64 avoiding UTF-8 issues
const toBase64 = (str: string) => {
  const bytes = new TextEncoder().encode(str);
  const binString = Array.from(bytes, (byte) => String.fromCodePoint(byte)).join("");
  return btoa(binString);
};

export const uploadToGitHub = async (content: string, settings: GitHubSettings) => {
  const { token, owner, repo, path, branch = 'main' } = settings;
  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;

  // 1. Get current file SHA (if it exists) to allow updating
  let sha: string | undefined;
  try {
    const getRes = await fetch(`${url}?ref=${branch}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github.v3+json",
      },
    });
    if (getRes.ok) {
      const data = await getRes.json();
      sha = data.sha;
    }
  } catch (e) {
    console.warn("Could not fetch existing file info, assuming new file.");
  }

  // 2. Upload (PUT)
  const body = {
    message: `Update song list - ${new Date().toLocaleTimeString()}`,
    content: toBase64(content),
    branch: branch,
    ...(sha ? { sha } : {}), // Include SHA if updating
  };

  const putRes = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github.v3+json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!putRes.ok) {
    const errorData = await putRes.json();
    throw new Error(errorData.message || "Upload failed");
  }

  return await putRes.json();
};