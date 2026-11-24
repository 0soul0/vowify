export type GalleryProps = {
  galleryConfig: GalleryConfig;
};

export type Photo = {
  id: string;
  src: string;
  alt: string;
  leftPct?: number;
  topPct?: number;
  widthPct?: number;
  tiltDeg?: number;
};

export type GalleryConfig = {
  photos: Photo[];
};
