"use client";

import React from "react";

export type TextStyles = {
  text: string;
  fontSize: number;
  fontFamily: string;
  fontStyle: string;
  color: string;
  rotate: number;
  offsetX: number;
  offsetY: number;
};

type StyledParagraphProps = {
  styles?: Partial<TextStyles> | null;
  className?: string;
  children?: React.ReactNode;
};

const DEFAULT_STYLES: TextStyles = {
  text: "",
  fontSize: 16,
  fontFamily: "",
  fontStyle: "normal",
  color: "#1f1710",
  rotate: 0,
  offsetX: 0,
  offsetY: 0,
};

export function StyledParagraph({
  styles,
  className = "",
  children,
}: StyledParagraphProps) {
  const {
    text,
    fontSize,
    fontFamily,
    fontStyle,
    color,
    rotate,
    offsetX,
    offsetY,
  } = {
    ...DEFAULT_STYLES,
    ...styles,
  };

  const style: React.CSSProperties = {
    fontSize: fontSize ? `${fontSize}px` : undefined,
    fontFamily: fontFamily || "caoshuFont",
    // fontStyle: (fontStyle as React.CSSProperties["fontStyle"]) || undefined,
    color: color || DEFAULT_STYLES.color,
    transform: `translate3d(${offsetX}px, ${offsetY}px, 0) rotate(${rotate}deg)`,
    transformOrigin: "left center",
  };

  return (
    <p style={style} className={className}>
      {children ?? text}
    </p>
  );
}