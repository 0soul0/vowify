import React from "react";

/**
 * 建立與 createCollapsibleFieldGroup 風格一致的 Puck 圖片選擇／網址輸入欄位（支援字串值）
 */
export function createImageField(
  legendLabel: string,
  fieldLabel = "背景圖片",
) {
  return {
    type: "custom" as const,
    label: legendLabel,
    render: ({
      value,
      onChange,
      name,
    }: {
      value?: string;
      onChange: (val: string) => void;
      name: string;
    }) => {
      const currentValue = value || "";
      const inputId = `file-upload-${name}`;

      const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
          onChange(reader.result as string);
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
            <div>
              <label
                style={{
                  fontSize: "14px",
                  color: "#64748b",
                  display: "block",
                  marginBottom: "4px",
                }}
              >
                {fieldLabel}
              </label>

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
                  <input
                    type="file"
                    accept="image/*"
                    id={inputId}
                    style={{ display: "none" }}
                    onChange={handleFileUpload}
                  />
                  <label
                    htmlFor={inputId}
                    style={{
                      padding: "6px 12px",
                      background: "#0ea5e9",
                      color: "#fff",
                      borderRadius: "4px",
                      fontSize: "14px",
                      cursor: "pointer",
                      textAlign: "center",
                      display: "inline-block",
                      whiteSpace: "nowrap",
                    }}
                  >
                    選擇電腦圖片
                  </label>
                  <input
                    type="text"
                    placeholder="或貼上圖片網址"
                    value={currentValue}
                    onChange={(e) => onChange(e.target.value)}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      padding: "5px 8px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "4px",
                      fontSize: "14px",
                      background: "#fff",
                    }}
                  />
                </div>

                {currentValue && (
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
                      src={currentValue}
                      alt="預覽"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => onChange("")}
                      style={{
                        position: "absolute",
                        top: "4px",
                        right: "4px",
                        background: "rgba(0, 0, 0, 0.65)",
                        color: "#fff",
                        border: "none",
                        borderRadius: "4px",
                        padding: "2px 6px",
                        fontSize: "12px",
                        cursor: "pointer",
                      }}
                    >
                      清除
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </details>
      );
    },
  };
}
