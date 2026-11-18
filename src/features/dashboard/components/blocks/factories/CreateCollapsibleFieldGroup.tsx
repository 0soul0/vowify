import React from "react";

export type FieldConfigItem = {
  type: "text" | "number" | "select" | "color" | "image" | "custom";
  label: string;
  options?: { label: string; value: string }[];
};

export type FieldsSchema<T> = {
  [K in keyof T]?: FieldConfigItem;
};

export function createCollapsibleFieldGroup<T extends Record<string, any>>(
  legendLabel: string,
  fieldsSchema: FieldsSchema<T>,
) {
  return {
    type: "custom" as const,
    label: legendLabel,
    render: ({
      value,
      onChange,
    }: {
      value: any;
      onChange: (newValue: any) => void;
    }) => {
      const currentVal = value || {};

      const updateField = (fieldKey: string, val: any) => {
        onChange({
          ...currentVal,
          [fieldKey]: val,
        });
      };

      // 處理從電腦上傳圖片的函式 (轉為 Base64 預覽，或串接你的上傳 API)
      const handleFileUpload = (
        fieldKey: string,
        e: React.ChangeEvent<HTMLInputElement>,
      ) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // 範例：使用 FileReader 讀取成 Base64 供前端即時預覽
        // 如果你專案有圖片上傳 API（例如 Supabase / S3），可以改為在這裡呼叫 upload API 並取得 URL
        const reader = new FileReader();
        reader.onloadend = () => {
          updateField(fieldKey, reader.result as string);
        };
        reader.readAsDataURL(file);
      };

      return (
        <details
          style={{
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            padding: "10px 12px",
            marginBottom: "12px",
            background: "#f8fafc",
          }}
        >
          <summary
            style={{
              cursor: "pointer",
              fontWeight: "bold",
              fontSize: "14px",
              color: "#334155",
              outline: "none",
            }}
          >
            {legendLabel}
          </summary>

          <div
            style={{
              marginTop: "12px",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              borderTop: "1px solid #e2e8f0",
              paddingTop: "10px",
            }}
          >
            {Object.entries(fieldsSchema).map(([key, config]) => {
              if (!config) return null;
              const fieldValue = currentVal[key];

              return (
                <div key={key}>
                  <label
                    style={{
                      fontSize: "14px",
                      color: "#64748b",
                      display: "block",
                      marginBottom: "4px",
                    }}
                  >
                    {config.label}
                  </label>

                  {/* 1. 文字 / 數字 */}
                  {(config.type === "text" || config.type === "number") && (
                    <input
                      type={config.type}
                      value={fieldValue ?? ""}
                      onChange={(e) =>
                        updateField(
                          key,
                          config.type === "number"
                            ? Number(e.target.value)
                            : e.target.value,
                        )
                      }
                      style={{
                        width: "100%",
                        padding: "6px 8px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "4px",
                        fontSize: "14px",
                      }}
                    />
                  )}

                  {/* 2. 下拉選單 */}
                  {config.type === "select" && (
                    <select
                      value={fieldValue || ""}
                      onChange={(e) => updateField(key, e.target.value)}
                      style={{
                        width: "100%",
                        padding: "6px 8px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "4px",
                        fontSize: "14px",
                        background: "#fff",
                      }}
                    >
                      {config.options?.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  )}

                  {/* 3. 顏色選擇器 (可選背景色) */}
                  {config.type === "color" && (
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        alignItems: "center",
                      }}
                    >
                      <input
                        type="color"
                        value={fieldValue || "#ffffff"}
                        onChange={(e) => updateField(key, e.target.value)}
                        style={{
                          width: "36px",
                          height: "32px",
                          cursor: "pointer",
                          border: "1px solid #cbd5e1",
                          borderRadius: "4px",
                          padding: 0,
                          background: "none",
                        }}
                      />
                      <input
                        type="text"
                        value={fieldValue || "#ffffff"}
                        onChange={(e) => updateField(key, e.target.value)}
                        style={{
                          flex: 1,
                          padding: "6px 8px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "4px",
                          fontSize: "14px",
                        }}
                      />
                    </div>
                  )}

                  {/* 4. 圖片上傳（支援從電腦選取檔案 + 預覽） */}
                  {config.type === "image" && (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          alignItems: "center",
                        }}
                      >
                        {/* 隱藏的檔案上傳 input */}
                        <input
                          type="file"
                          accept="image/*"
                          id={`file-upload-${key}`}
                          style={{ display: "none" }}
                          onChange={(e) => handleFileUpload(key, e)}
                        />
                        <label
                          htmlFor={`file-upload-${key}`}
                          style={{
                            padding: "6px 12px",
                            background: "#0ea5e9",
                            color: "#fff",
                            borderRadius: "4px",
                            fontSize: "14px",
                            cursor: "pointer",
                            textAlign: "center",
                            display: "inline-block",
                          }}
                        >
                          選擇電腦圖片
                        </label>
                        <input
                          type="text"
                          placeholder="或貼上圖片網址"
                          value={fieldValue || ""}
                          onChange={(e) => updateField(key, e.target.value)}
                          style={{
                            flex: 1,
                            padding: "5px 8px",
                            border: "1px solid #cbd5e1",
                            borderRadius: "4px",
                            fontSize: "14px",
                          }}
                        />
                      </div>

                      {/* 圖片預覽區塊 */}
                      {fieldValue && (
                        <div
                          style={{
                            position: "relative",
                            width: "100%",
                            height: "90px",
                            borderRadius: "4px",
                            overflow: "hidden",
                            border: "1px solid #e2e8f0",
                            background: "#000",
                          }}
                        >
                          <img
                            src={fieldValue}
                            alt="預覽"
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => updateField(key, "")}
                            style={{
                              position: "absolute",
                              top: "4px",
                              right: "4px",
                              background: "rgba(0,0,0,0.6)",
                              color: "#fff",
                              border: "none",
                              borderRadius: "50%",
                              width: "20px",
                              height: "20px",
                              fontSize: "10px",
                              cursor: "pointer",
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </details>
      );
    },
  };
}
