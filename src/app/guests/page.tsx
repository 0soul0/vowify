"use client";

import { getGusetSample } from "@/actions/sample";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";

type DietaryType = "meat" | "veg";
type SessionKey = "ceremony" | "banquet";
type TabKey = "all" | SessionKey;

interface GuestSample {
  id: number;
  name: string;
  status: number | string;
  guest_count: number;
  dietary: DietaryType | string;
  sessions?: SessionKey[] | string[] | string | null;
  message?: string | null;
  created_at: string;
}

const SESSION_LABEL_MAP: Record<string, string> = {
  ceremony: "結婚聚會",
  banquet: "晚宴",
};

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "全部總覽" },
  { key: "ceremony", label: "結婚聚會 (ceremony)" },
  { key: "banquet", label: "晚宴 (banquet)" },
];

const parseSessions = (sessions: GuestSample["sessions"]): string[] => {
  if (!sessions) return [];

  if (Array.isArray(sessions)) {
    return sessions
      .map((s) => String(s).trim().toLowerCase())
      .filter(Boolean);
  }

  if (typeof sessions === "string") {
    const trimmed = sessions.trim();
    if (!trimmed) return [];

    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed
            .map((s) => String(s).trim().toLowerCase())
            .filter(Boolean);
        }
      } catch {
        // 若非合法 JSON 則退回以逗號分隔解析
      }
    }

    return trimmed
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
  }

  return [];
};

const formatSessions = (sessions: GuestSample["sessions"]): string => {
  const parsed = parseSessions(sessions);
  if (parsed.length === 0) return "-";

  return parsed
    .map((key) =>
      SESSION_LABEL_MAP[key] ? `${SESSION_LABEL_MAP[key]} (${key})` : key
    )
    .join("、");
};

const formatStatus = (status: number | string) => {
  if (Number(status) === 1 || status === "1" || status === "accepted") {
    return "接受";
  }
  if (Number(status) === 0 || status === "0" || status === "declined") {
    return "拒絕";
  }
  return String(status);
};

const formatDietary = (dietary: string) => {
  if (dietary === "meat") return "葷食";
  if (dietary === "veg") return "素食";
  return dietary || "-";
};

const calculateGuestStats = (list: GuestSample[]) => {
  return list.reduce(
    (acc, guest) => {
      const count = Number(guest.guest_count) || 0;
      const statusLabel = formatStatus(guest.status);

      acc.total += count;
      acc.responded = list.length;

      if (statusLabel === "接受") {
        acc.accepted += count;
      } else if (statusLabel === "拒絕") {
        if (count === 0) {
          acc.declined++;
        }
      }

      if (guest.dietary === "meat") {
        acc.meat += count;
      } else if (guest.dietary === "veg") {
        acc.veg += count;
      }

      return acc;
    },
    {
      total: 0,
      responded: 0,
      accepted: 0,
      declined: 0,
      meat: 0,
      veg: 0,
    }
  );
};

function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm space-y-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
          404 Not Found
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          找不到此頁面
        </h1>
        <p className="text-sm text-gray-500 leading-relaxed">
          你所尋找的賓客名單或頁面可能已被移除，或網址輸入有誤。
        </p>
      </div>
    </div>
  );
}

function GuestsContent() {
  const searchParams = useSearchParams();
  const pwd = searchParams.get("pwd") ?? "";

  const [guests, setGuests] = useState<GuestSample[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});
  const [activeTab, setActiveTab] = useState<TabKey>("all");

  useEffect(() => {
    if (pwd !== "0307") {
      setLoading(false);
      return;
    }

    const fetchGuests = async () => {
      try {
        const res = await getGusetSample();

        if (res.ok) {
          setGuests(res.data || []);
        } else {
          const errMsg =
            typeof res.error === "string"
              ? res.error
              : (res.error as { message?: string } | undefined)?.message;
          setError(errMsg || "Failed to load guests");
        }
      } catch (err: any) {
        setError(err?.message || "Failed to load guests");
      } finally {
        setLoading(false);
      }
    };

    fetchGuests();
  }, [pwd]);

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // 各分頁筆數徽章
  const tabCounts = useMemo(() => {
    let ceremonyCount = 0;
    let banquetCount = 0;

    for (const guest of guests) {
      const sessionList = parseSessions(guest.sessions);
      if (sessionList.includes("ceremony")) ceremonyCount++;
      if (sessionList.includes("banquet")) banquetCount++;
    }

    return {
      all: guests.length,
      ceremony: ceremonyCount,
      banquet: banquetCount,
    };
  }, [guests]);

  // 依目前分頁篩選賓客
  const filteredGuests = useMemo(() => {
    if (activeTab === "all") return guests;
    return guests.filter((guest) =>
      parseSessions(guest.sessions).includes(activeTab)
    );
  }, [guests, activeTab]);

  // 目前分頁的獨立統計
  const stats = useMemo(
    () => calculateGuestStats(filteredGuests),
    [filteredGuests]
  );

  if (pwd !== "0307") {
    return <NotFound />;
  }

  if (loading) {
    return (
      <div className="p-8 max-w-6xl mx-auto text-gray-500">
        載入賓客名單中...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 max-w-6xl mx-auto">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          錯誤：{error}
        </div>
      </div>
    );
  }

  const handleExportExcel = () => {
    if (filteredGuests.length === 0) return;

    const formattedData = filteredGuests.map((guest) => ({
      編號: guest.id,
      姓名: guest.name,
      回覆狀態: formatStatus(guest.status),
      人數: Number(guest.guest_count) || 0,
      場次: formatSessions(guest.sessions),
      飲食習慣: formatDietary(guest.dietary),
      留言: guest.message?.trim() || "-",
      建立時間: new Date(guest.created_at).toLocaleString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    worksheet["!cols"] = [
      { wch: 8 },
      { wch: 16 },
      { wch: 12 },
      { wch: 8 },
      { wch: 22 },
      { wch: 12 },
      { wch: 45 },
      { wch: 22 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      activeTab === "all" ? "Guests" : activeTab
    );

    const fileName =
      activeTab === "all"
        ? "99_vowify_guset_sample.xlsx"
        : `99_vowify_guset_sample_${activeTab}.xlsx`;

    XLSX.writeFile(workbook, fileName);
  };

  const activeTabLabel =
    TABS.find((t) => t.key === activeTab)?.label ?? "全部總覽";

  const statCards = [
    {
      label: "回覆筆數",
      value: stats.responded,
      labelClass: "text-blue-700",
      valueClass: "text-blue-600",
    },
    {
      label: "參加人數",
      value: stats.accepted,
      labelClass: "text-green-700",
      valueClass: "text-green-600",
    },
    {
      label: "不參加人數",
      value: stats.declined,
      labelClass: "text-red-700",
      valueClass: "text-red-600",
    },
    {
      label: "吃葷人數",
      value: stats.meat,
      labelClass: "text-amber-700",
      valueClass: "text-amber-600",
    },
    {
      label: "吃素人數",
      value: stats.veg,
      labelClass: "text-emerald-700",
      valueClass: "text-emerald-600",
    },
  ];

  return (
    <div className="p-6 sm:p-8 max-w-6xl mx-auto space-y-6">
      {/* 頁首標題與匯出按鈕 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            賓客名單
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            依場次切換查看回覆狀態、餐點統計與祝福留言（目前檢視：{activeTabLabel}）。
          </p>
        </div>

        <button
          onClick={handleExportExcel}
          disabled={filteredGuests.length === 0}
          className="self-start sm:self-auto bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-sm transition cursor-pointer"
        >
          匯出目前分頁 (.xlsx)
        </button>
      </div>

      {/* 場次分頁切換列 */}
      <div className="inline-flex flex-wrap gap-2 rounded-xl border border-gray-200 bg-gray-100/80 p-1.5">
        {TABS.map((tab) => {
          const isSelected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition cursor-pointer ${
                isSelected
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                  isSelected
                    ? "bg-blue-50 text-blue-700"
                    : "bg-gray-200/80 text-gray-700"
                }`}
              >
                {tabCounts[tab.key]}
              </span>
            </button>
          );
        })}
      </div>

      {/* 目前分頁統計數據卡片（5 欄等分） */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
          >
            <div className={`text-xs font-medium ${card.labelClass}`}>
              {card.label}
            </div>
            <div
              className={`text-2xl font-bold mt-1.5 tabular-nums ${card.valueClass}`}
            >
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* 賓客資料表格 */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
          <thead className="bg-gray-50/90 text-xs font-semibold uppercase tracking-wider text-gray-600">
            <tr>
              <th className="px-4 py-3.5 whitespace-nowrap">編號</th>
              <th className="px-4 py-3.5 whitespace-nowrap">姓名</th>
              <th className="px-4 py-3.5 whitespace-nowrap">回覆狀態</th>
              <th className="px-4 py-3.5 whitespace-nowrap">人數</th>
              <th className="px-4 py-3.5 whitespace-nowrap">場次</th>
              <th className="px-4 py-3.5 whitespace-nowrap">飲食習慣</th>
              <th className="px-4 py-3.5 min-w-[240px]">留言</th>
              <th className="px-4 py-3.5 whitespace-nowrap">建立時間</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {filteredGuests.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-10 text-center text-gray-500"
                >
                  此場次目前查無資料。
                </td>
              </tr>
            ) : (
              filteredGuests.map((guest) => {
                const statusLabel = formatStatus(guest.status);
                const isAccepted = statusLabel === "接受";
                const isDeclined = statusLabel === "拒絕";
                const cleanMessage = guest.message?.trim() || "";
                const isLongMessage = cleanMessage.length > 45;
                const isExpanded = !!expandedIds[guest.id];

                return (
                  <tr
                    key={guest.id}
                    className="hover:bg-gray-50/80 transition-colors"
                  >
                    <td className="px-4 py-3.5 text-gray-500 tabular-nums whitespace-nowrap align-top">
                      #{guest.id}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-gray-900 whitespace-nowrap align-top">
                      {guest.name}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap align-top">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full ${
                          isAccepted
                            ? "bg-green-100 text-green-800"
                            : isDeclined
                              ? "bg-red-100 text-red-800"
                              : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {statusLabel}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-gray-700 tabular-nums whitespace-nowrap align-top">
                      {guest.guest_count}
                    </td>
                    <td className="px-4 py-3.5 text-gray-700 whitespace-nowrap align-top">
                      {formatSessions(guest.sessions)}
                    </td>
                    <td className="px-4 py-3.5 text-gray-700 whitespace-nowrap align-top">
                      {formatDietary(guest.dietary)}
                    </td>
                    <td
                      className="px-4 py-3.5 text-gray-700 max-w-md align-top"
                      title={cleanMessage || undefined}
                    >
                      {cleanMessage ? (
                        <div>
                          <p
                            className={`break-words whitespace-pre-line leading-relaxed ${
                              !isExpanded && isLongMessage ? "line-clamp-2" : ""
                            }`}
                          >
                            {cleanMessage}
                          </p>
                          {isLongMessage && (
                            <button
                              type="button"
                              onClick={() => toggleExpand(guest.id)}
                              className="mt-1 text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline"
                            >
                              {isExpanded ? "收合留言" : "展開全文"}
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-gray-500 text-xs tabular-nums whitespace-nowrap align-top">
                      {new Date(guest.created_at).toLocaleString()}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function GuestsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 max-w-6xl mx-auto text-gray-500">
          載入賓客名單中...
        </div>
      }
    >
      <GuestsContent />
    </Suspense>
  );
}