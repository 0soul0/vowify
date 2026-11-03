import { Sparkles } from "lucide-react";
import { useI18n } from "../i18n/I18nContext";

interface LoadingProps {
  text?: string;
}

export default function Loading({ text }: LoadingProps) {
  const { t } = useI18n();

  return (
    <div>
      <div className="w-12 h-12 rounded-2xl bg-surface flex items-center justify-center text-thumbnail shadow-md animate-pulse mb-4">
        <Sparkles className="w-6 h-6 animate-spin duration-1000" />
      </div>
      <p className="font-serif text-sm font-medium c-text tracking-wide">
        {text || t("loading")}
      </p>
    </div>
  );
}
