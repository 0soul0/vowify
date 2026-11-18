import { TextStyles } from "../../blockTypes";

export type HeroCoverProps = {
  bgImage: string;
  titleStyles: TextStyles;
  subStyles: TextStyles;
  dateStyles: TextStyles;
};

export const RomanticCenterHead = ({
  bgImage,
  titleStyles,
  subStyles,
  dateStyles,
}: HeroCoverProps) => {
const getStyleObject = (s: TextStyles, defaultSize: string) => ({
  fontSize: s?.fontSize || defaultSize,
  fontFamily: s?.fontFamily || "sans-serif", // 💡 套用選取的字型
  fontWeight: s?.fontStyle === "bold" ? "bold" : "normal",
  fontStyle: s?.fontStyle === "italic" ? "italic" : "normal",
  color: s?.color || "#ffffff",
  transform: `translate(${s?.offsetX || 0}px, ${s?.offsetY || 0}px) rotate(${s?.rotate || 0}deg)`,
  display: "inline-block",
  transition: "transform 0.1s ease",
});
  return (
    <div
      className="relative w-full h-[500px] bg-cover bg-center flex items-center justify-center text-white overflow-hidden"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      <div className="absolute inset-0 bg-black/50" />

      <div className="relative z-10 text-center px-4 flex flex-col items-center">
        <p className="text-sm tracking-widest uppercase text-amber-200 mb-2">
          WEDDING INVITATION
        </p>

        {/* 標題 */}
        <h1 className="font-serif mb-4" style={getStyleObject(titleStyles, "36px")}>
          {titleStyles?.text}
        </h1>

        {/* 副標題 */}
        <p className="mb-6" style={getStyleObject(subStyles, "14px")}>
          "{subStyles?.text}"
        </p>

        {/* 日期 */}
        <div style={getStyleObject(dateStyles, "12px")}>
          <span className="mr-1">📅</span> <span>{dateStyles?.text}</span>
        </div>
      </div>
    </div>
  );
};