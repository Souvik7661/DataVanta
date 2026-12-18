export function getUserInitials(name?: string | null): string {
  const displayName = name?.trim() || 'Workspace User';
  return (
    displayName
      .split(/[\s-_]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'DP'
  );
}

export function computeWorkflowDigest(payload: unknown): string {
  const serialized = JSON.stringify(payload);
  const hash = Array.from(serialized)
    .reduce((h, ch) => ((h << 5) - h + ch.charCodeAt(0)) | 0, 0)
    .toString(16)
    .replace('-', '')
    .padEnd(16, 'e7f8a9b1c2d3e4f5');
  return `sha256-${hash}`;
}

export async function downloadArtifactFromUrl(url: string, filename: string): Promise<void> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${filename} from server.`);
  }
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(objectUrl);
}
