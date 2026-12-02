import { TextStyles } from "../../block.type";

export type MapProps = {
  mapConfig: MapConfig;
};

export type MapConfig = {
  queryStyles: TextStyles;
  captionStyles: TextStyles;
  noteStyles?: TextStyles;
  zoom?: number;
};
