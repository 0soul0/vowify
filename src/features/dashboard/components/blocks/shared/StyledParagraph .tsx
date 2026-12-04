"use client";

import { titleFont } from "@/app/invite/[type]/page";
import React, { Fragment, ReactNode } from "react";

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

function renderLineBreaks(value: ReactNode): ReactNode {
  if (typeof value !== "string") return value;

  const normalized = value.replace(/<br\s*\/?>/gi, "\n").replace(/\\n/g, "\n");

  const lines = normalized.split("\n");

  return lines.map((line, index) => (
    <Fragment key={index}>
      {line}
      {index < lines.length - 1 && <br />}
    </Fragment>
  ));
}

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
    // fontFamily: fontFamily || "caoshuFont",
    // fontStyle: (fontStyle as React.CSSProperties["fontStyle"]) || undefined,
    fontFamily: titleFont.style.fontFamily,
    color: color || DEFAULT_STYLES.color,
    transform: `translate3d(${offsetX}px, ${offsetY}px, 0) rotate(${rotate}deg)`,
    transformOrigin: "left center",
  };

  return (
    <p
      style={{
        minWidth: 0,
        overflowWrap: "break-word",
        wordBreak: "break-word",
        ...style,
      }}
      className={className}
    >
      {renderLineBreaks(children ?? text)}
    </p>
  );
}
