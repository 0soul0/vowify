import React from "react";

export type DateTimeFieldOptions = {
  /** "datetime-local" (預設) 或純日期 "date" */
  mode?: "datetime-local" | "date";
  /** 儲存時附加的時區後綴（僅在 datetime-local 生效，預設 "+08:00"） */
  timezoneOffset?: string;
  min?: string;
  max?: string;
};

/**
 * 建立與 createCollapsibleFieldGroup 風格一致的 Puck 日期／日期時間選擇器
 */
export function createDateTimeField(
  legendLabel: string,
  fieldLabel = "日期與時間",
  options: DateTimeFieldOptions = {},
) {
  const {
    mode = "datetime-local",
    timezoneOffset = "+08:00",
    min,
    max,
  } = options;
  const sliceLen = mode === "date" ? 10 : 16;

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
      const inputValue = typeof value === "string" ? value.slice(0, sliceLen) : "";

      const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const next = e.target.value;
        if (!next) {
          onChange("");
          return;
        }
        onChange(mode === "date" ? next : `${next}:00${timezoneOffset}`);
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
              <input
                type={mode}
                name={name}
                value={inputValue}
                min={min}
                max={max}
                onChange={handleChange}
                style={{
                  width: "100%",
                  padding: "6px 8px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "4px",
                  fontSize: "14px",
                  background: "#fff",
                }}
              />
            </div>
          </div>
        </details>
      );
    },
  };
}
