"use client";

import { getGusetSample } from "@/actions/sample";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";

type DietaryType = "meat" | "veg";
type SessionKey = "ceremony" | "banquet";
type TabKey = "all" | SessionKey;
type SortField = "created_at" | "relationship";
type SortOrder = "asc" | "desc";

interface GuestSample {
  id: number;
  name: string;
  status: number | string;
  guest_count: number;
  created_at: string;
  dietary?: DietaryType | string | null;
  message?: string | null;
  sessions?: SessionKey[] | string[] | string | null;
  relationship?: string | null;
  adult_count?: number | null;
  child_count?: number | null;
  toddler_count?: number | null;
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
    return sessions.map((s) => String(s).trim().toLowerCase()).filter(Boolean);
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
      SESSION_LABEL_MAP[key] ? `${SESSION_LABEL_MAP[key]} (${key})` : key,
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

const formatDietary = (dietary?: string | null) => {
  if (dietary === "meat") return "葷食";
  if (dietary === "veg") return "素食";
  return dietary?.trim() || "-";
};

const formatCreatedAt = (createdAt: string) => {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return createdAt || "-";
  return date.toLocaleString("zh-TW", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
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
        acc.adults += Number(guest.adult_count) || 0;
        acc.children += Number(guest.child_count) || 0;
        acc.toddlers += Number(guest.toddler_count) || 0;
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
      adults: 0,
      children: 0,
      toddlers: 0,
      meat: 0,
      veg: 0,
    },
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
  const [sortField, setSortField] = useState<SortField>("created_at");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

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

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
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
      parseSessions(guest.sessions).includes(activeTab),
    );
  }, [guests, activeTab]);

  // 依指定欄位與順序排序
  const sortedGuests = useMemo(() => {
    const dir = sortOrder === "asc" ? 1 : -1;
    return [...filteredGuests].sort((a, b) => {
      if (sortField === "relationship") {
        const relA = a.relationship?.trim() || "";
        const relB = b.relationship?.trim() || "";
        if (!relA && !relB) {
          return (
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          );
        }
        if (!relA) return 1;
        if (!relB) return -1;
        const cmp = relA.localeCompare(relB, "zh-Hant") * dir;
        if (cmp !== 0) return cmp;
      }

      const timeA = new Date(a.created_at).getTime();
      const timeB = new Date(b.created_at).getTime();
      return (timeA - timeB) * dir;
    });
  }, [filteredGuests, sortField, sortOrder]);

  // 目前分頁的獨立統計
  const stats = useMemo(
    () => calculateGuestStats(filteredGuests),
    [filteredGuests],
  );

  // 依場次分開統計（供總兒童 / 總幼童人數顯示場次明細）
  const sessionBreakdown = useMemo(() => {
    const ceremonyGuests = guests.filter((g) =>
      parseSessions(g.sessions).includes("ceremony"),
    );
    const banquetGuests = guests.filter((g) =>
      parseSessions(g.sessions).includes("banquet"),
    );

    return {
      ceremony: calculateGuestStats(ceremonyGuests),
      banquet: calculateGuestStats(banquetGuests),
    };
  }, [guests]);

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
    if (sortedGuests.length === 0) return;

    const formattedData = sortedGuests.map((guest) => ({
      編號: guest.id,
      姓名: guest.name,
      關係: guest.relationship?.trim() || "-",
      回覆狀態: formatStatus(guest.status),
      總人數: Number(guest.guest_count) || 0,
      大人: Number(guest.adult_count) || 0,
      兒童: Number(guest.child_count) || 0,
      幼童: Number(guest.toddler_count) || 0,
      場次: formatSessions(guest.sessions),
      飲食習慣: formatDietary(guest.dietary),
      留言: guest.message?.trim() || "-",
      建立時間: formatCreatedAt(guest.created_at),
    }));

    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    worksheet["!cols"] = [
      { wch: 8 },
      { wch: 16 },
      { wch: 14 },
      { wch: 12 },
      { wch: 8 },
      { wch: 8 },
      { wch: 8 },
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
      activeTab === "all" ? "Guests" : activeTab,
    );

    const fileName =
      activeTab === "all"
        ? "99_vowify_guset_sample.xlsx"
        : `99_vowify_guset_sample_${activeTab}.xlsx`;

    XLSX.writeFile(workbook, fileName);
  };

  const activeTabLabel =
    TABS.find((t) => t.key === activeTab)?.label ?? "全部總覽";

  const sessionSubtext = (key: "adults" | "children" | "toddlers") =>
    activeTab === "all"
      ? `結婚聚會 ${sessionBreakdown.ceremony[key]} · 晚宴 ${sessionBreakdown.banquet[key]}`
      : activeTab === "ceremony"
        ? "結婚聚會統計"
        : "晚宴統計";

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
      subtext: `大人 ${stats.adults} · 兒童 ${stats.children} · 幼童 ${stats.toddlers}`,
      labelClass: "text-green-700",
      valueClass: "text-green-600",
    },
    {
      label: "總大人人數",
      value: stats.adults,
      subtext: sessionSubtext("adults"),
      labelClass: "text-indigo-700",
      valueClass: "text-indigo-600",
    },
    {
      label: "總兒童人數",
      value: stats.children,
      subtext: sessionSubtext("children"),
      labelClass: "text-purple-700",
      valueClass: "text-purple-600",
    },
    {
      label: "總幼童人數",
      value: stats.toddlers,
      subtext: sessionSubtext("toddlers"),
      labelClass: "text-pink-700",
      valueClass: "text-pink-600",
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
            依場次切換查看回覆狀態、餐點統計與祝福留言（目前檢視：
            {activeTabLabel}）。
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

      {/* 場次分頁切換與排序列 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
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

        <div className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-gray-200 bg-gray-100/80 p-1.5 text-xs">
          <span className="px-2 text-gray-500 font-medium">排序：</span>
          {(
            [
              { field: "created_at", label: "建立時間" },
              { field: "relationship", label: "關係" },
            ] as const
          ).map(({ field, label }) => {
            const active = sortField === field;
            return (
              <button
                key={field}
                type="button"
                onClick={() => toggleSort(field)}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-medium transition cursor-pointer ${
                  active
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <span>{label}</span>
                <span className="text-[11px] text-gray-500">
                  {active ? (sortOrder === "asc" ? "↑" : "↓") : "↕"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 目前分頁統計數據卡片 */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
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
            {card.subtext && (
              <div className="text-[11px] text-gray-500 mt-1 tabular-nums">
                {card.subtext}
              </div>
            )}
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
              <th className="px-4 py-3.5 whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => toggleSort("relationship")}
                  className="inline-flex items-center gap-1 hover:text-gray-900 transition cursor-pointer"
                >
                  <span>關係</span>
                  <span className="text-[11px]">
                    {sortField === "relationship"
                      ? sortOrder === "asc"
                        ? "↑"
                        : "↓"
                      : "↕"}
                  </span>
                </button>
              </th>
              <th className="px-4 py-3.5 whitespace-nowrap">回覆狀態</th>
              <th className="px-4 py-3.5 whitespace-nowrap">總人數</th>
              <th className="px-4 py-3.5 whitespace-nowrap">大人</th>
              <th className="px-4 py-3.5 whitespace-nowrap">兒童</th>
              <th className="px-4 py-3.5 whitespace-nowrap">幼童</th>
              <th className="px-4 py-3.5 whitespace-nowrap">場次</th>
              <th className="px-4 py-3.5 whitespace-nowrap">飲食習慣</th>
              <th className="px-4 py-3.5 whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => toggleSort("created_at")}
                  className="inline-flex items-center gap-1 hover:text-gray-900 transition cursor-pointer"
                >
                  <span>建立時間</span>
                  <span className="text-[11px]">
                    {sortField === "created_at"
                      ? sortOrder === "asc"
                        ? "↑"
                        : "↓"
                      : "↕"}
                  </span>
                </button>
              </th>
              <th className="px-4 py-3.5 min-w-60">留言</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {sortedGuests.length === 0 ? (
              <tr>
                <td
                  colSpan={12}
                  className="px-4 py-10 text-center text-gray-500"
                >
                  此場次目前查無資料。
                </td>
              </tr>
            ) : (
              sortedGuests.map((guest, index) => {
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
                      #{index+1}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-gray-900 whitespace-nowrap align-top">
                      {guest.name}
                    </td>
                    <td className="px-4 py-3.5 text-gray-700 whitespace-nowrap align-top">
                      {guest.relationship?.trim() || "-"}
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
                    <td className="px-4 py-3.5 text-gray-700 tabular-nums whitespace-nowrap align-top">
                      {guest.adult_count ?? 0}
                    </td>
                    <td className="px-4 py-3.5 text-gray-700 tabular-nums whitespace-nowrap align-top">
                      {guest.child_count ?? 0}
                    </td>
                    <td className="px-4 py-3.5 text-gray-700 tabular-nums whitespace-nowrap align-top">
                      {guest.toddler_count ?? 0}
                    </td>
                    <td className="px-4 py-3.5 text-gray-700 whitespace-nowrap align-top">
                      {formatSessions(guest.sessions)}
                    </td>
                    <td className="px-4 py-3.5 text-gray-700 whitespace-nowrap align-top">
                      {formatDietary(guest.dietary)}
                    </td>
                    <td
                      className="px-4 py-3.5 text-gray-500 text-xs tabular-nums whitespace-nowrap align-top"
                      title={guest.created_at}
                    >
                      {formatCreatedAt(guest.created_at)}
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
