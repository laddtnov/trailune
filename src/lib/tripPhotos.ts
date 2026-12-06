import { listJournalEntries, listTips } from '#lib/storage/storage.js';
import { getPhoto } from '#lib/storage/photos.js';
import type { TipCategory } from '#lib/types.js';

export interface GalleryPhoto {
  photoId: string;
  thumbnailBlob: Blob;
  blob: Blob;
  caption: string;
}

export interface HeroPhoto {
  photoId: string;
  thumbnailBlob: Blob;
}

const TIP_CATEGORY_LABELS: Record<TipCategory, string> = {
  currency: 'Currency',
  avoid: 'Avoid',
  transit: 'Getting Around',
  sightseeing: 'Sightseeing'
};

function formatEntryDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export async function collectTripPhotos(tripId: string): Promise<GalleryPhoto[]> {
  // Build the request list first, in display order: journal entries newest
  // first (each entry's photoIds in their stored order), then tips. The
  // lookups are independent, so they run together rather than one IndexedDB
  // round trip at a time; resolving in parallel while keeping this list's
  // order is what preserves the gallery's ordering.
  const entries = listJournalEntries(tripId).sort((a, b) => b.date.localeCompare(a.date));
  const requests = [
    ...entries.flatMap((entry) =>
      entry.photoIds.map((photoId) => ({
        photoId,
        caption: `Journal · ${formatEntryDate(entry.date)}`
      }))
    ),
    ...listTips(tripId)
      .filter((tip) => tip.photoId)
      .map((tip) => ({
        photoId: tip.photoId as string,
        caption: `Tip · ${TIP_CATEGORY_LABELS[tip.category]}`
      }))
  ];

  const resolved = await Promise.all(
    requests.map(async ({ photoId, caption }) => {
      const photo = await getPhoto(photoId);
      if (!photo) return null;
      return {
        photoId,
        thumbnailBlob: photo.thumbnailBlob,
        blob: photo.blob,
        caption
      };
    })
  );

  // Photos that no longer exist are dropped, same as the previous `continue`.
  return resolved.filter((photo): photo is GalleryPhoto => photo !== null);
}

export async function getTripHeroPhoto(tripId: string): Promise<HeroPhoto | undefined> {
  const entries = listJournalEntries(tripId).sort((a, b) => a.date.localeCompare(b.date));
  for (const entry of entries) {
    if (entry.photoIds.length === 0) continue;
    const photo = await getPhoto(entry.photoIds[0]);
    if (photo) return { photoId: entry.photoIds[0], thumbnailBlob: photo.thumbnailBlob };
  }
  return undefined;
}
