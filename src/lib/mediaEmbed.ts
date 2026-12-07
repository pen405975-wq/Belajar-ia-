export interface ResolvedMediaEmbed {
  kind: 'youtube' | 'drive' | 'direct_video' | 'external' | 'none';
  embedUrl: string | null;
  openUrl: string | null;
  label: string;
}

export function extractYoutubeId(rawUrl: string): string | null {
  const url = rawUrl.trim();
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtube\.com\/watch\?.*&v=)([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = url.match(re);
    if (m?.[1]) return m[1];
  }
  return null;
}

export function extractGoogleDrivePreviewUrl(rawUrl: string): string | null {
  const url = rawUrl.trim();
  if (!url) return null;

  const docMatch = url.match(/docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/);
  if (docMatch?.[1]) return `https://docs.google.com/document/d/${docMatch[1]}/preview`;

  const slideMatch = url.match(/docs\.google\.com\/presentation\/d\/([a-zA-Z0-9_-]+)/);
  if (slideMatch?.[1]) return `https://docs.google.com/presentation/d/${slideMatch[1]}/preview`;

  const sheetMatch = url.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (sheetMatch?.[1]) return `https://docs.google.com/spreadsheets/d/${sheetMatch[1]}/preview`;

  const fileMatch =
    url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    url.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
  if (fileMatch?.[1]) return `https://drive.google.com/file/d/${fileMatch[1]}/preview`;

  return null;
}

export function resolveMediaEmbed(rawUrl?: string): ResolvedMediaEmbed {
  const clean = (rawUrl || '').trim();
  if (!clean) {
    return { kind: 'none', embedUrl: null, openUrl: null, label: 'Belum ada tautan' };
  }

  const ytId = extractYoutubeId(clean);
  if (ytId) {
    return {
      kind: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytId}`,
      openUrl: `https://www.youtube.com/watch?v=${ytId}`,
      label: 'Pemutar Video YouTube',
    };
  }

  const drivePreview = extractGoogleDrivePreviewUrl(clean);
  if (drivePreview) {
    return {
      kind: 'drive',
      embedUrl: drivePreview,
      openUrl: clean,
      label: 'Pratinjau Google Drive / Docs',
    };
  }

  if (/\.(mp4|m4v|webm)(\?.*)?$/i.test(clean)) {
    return {
      kind: 'direct_video',
      embedUrl: clean,
      openUrl: clean,
      label: 'Pemutar Video Langsung (MP4/M4V)',
    };
  }

  return {
    kind: 'external',
    embedUrl: null,
    openUrl: clean,
    label: 'Tautan Materi Eksternal',
  };
}
