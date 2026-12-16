"use client";

import React, { useState } from "react";
import { Puck, Render, type Data } from "@puckeditor/core";
import "@puckeditor/core/puck.css";
import { initialSampleData, weddingPuckConfig } from "./wedding-puck-config";
import { IntroOverlay } from "./IntroOverlay";
import {
  WeddingBlocks,
  RootProps,
  THEME_PRESETS,
  FONT_PRESETS,
} from "./wedding-types";

export default function WeddingEditorDemo() {
  const [data, setData] =
    useState<Data<WeddingBlocks, RootProps>>(initialSampleData);
  const [mode, setMode] = useState<"edit" | "guest_preview">("edit");

  const rootProps = (data.root?.props ??
    weddingPuckConfig.root!.defaultProps!) as RootProps;
  const tokens =
    THEME_PRESETS[rootProps.themeId]?.tokens ?? THEME_PRESETS.latte.tokens;
  const fontFamily =
    FONT_PRESETS[rootProps.fontId]?.fontFamily ??
    FONT_PRESETS.serif_tc.fontFamily;

  return (
    <div className="min-h-screen">
      <div className="flex items-center justify-between px-4 py-2 bg-neutral-900 text-white text-xs">
        <span>喜帖模組編輯器</span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode("edit")}
            className={`px-3 py-1 rounded ${mode === "edit" ? "bg-white text-black" : "bg-neutral-800"}`}
          >
            編輯模式
          </button>
          <button
            type="button"
            onClick={() => setMode("guest_preview")}
            className={`px-3 py-1 rounded ${mode === "guest_preview" ? "bg-white text-black" : "bg-neutral-800"}`}
          >
            賓客實境預覽
          </button>
        </div>
      </div>

      {mode === "edit" ? (
        <Puck
          config={weddingPuckConfig}
          data={data}
          onPublish={(publishedData) => {
            setData(publishedData);
            console.log(
              "儲存的 JSON：",
              JSON.stringify(publishedData, null, 2),
            );
          }}
        />
      ) : (
        <div
          style={{
            backgroundColor: tokens.surface,
            color: tokens.text,
            fontFamily,
            minHeight: "100vh",
          }}
        >
          <IntroOverlay
            enabled={rootProps.introEnabled}
            variant={rootProps.introVariant}
            triggerMode={rootProps.introTriggerMode}
            monogram={rootProps.introMonogram}
            monogramOffset={rootProps.introMonogramOffset}
            subtitle={rootProps.introSubtitle}
            subtitleOffset={rootProps.introSubtitleOffset}
            autoDelaySec={rootProps.introAutoDelaySec}
            tokens={tokens}
          />
          <div className="mx-auto max-w-md py-6">
            <Render config={weddingPuckConfig} data={data} />
          </div>
        </div>
      )}
    </div>
  );
}
