export type MapProps = {
  mapConfig: MapConfig;
};

export type MapConfig = {
  query: string;
  caption: string;
  subCaption: string;
  zoom?: number;
}