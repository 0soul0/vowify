"use client";

import { getGusetSample } from "@/actions/sample";
import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";

type DietaryType = "meat" | "veg";

interface GuestSample {
  id: number;
  name: string;
  status: number | string;
  guest_count: number;
  dietary: DietaryType | string;
  created_at: string;
}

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

export default function GuestsPage() {
  const [guests, setGuests] = useState<GuestSample[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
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
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchGuests();
  }, []);

  const stats = useMemo(() => {
    
    return guests.reduce(
      (acc, guest) => {
        const count = Number(guest.guest_count) || 0;
        const statusLabel = formatStatus(guest.status);

        acc.total += count;

        if (statusLabel === "接受") {
          acc.accepted += count;
        } else if (statusLabel === "拒絕") {
          if (count === 0) {
            acc.declined ++;
          }
        }

        if (guest.dietary === "meat") {
          acc.meat += count;
        } else if (guest.dietary === "veg") {
          acc.veg += count;
        }
        acc.responded = guests.length

        return acc;
      },
      {
        total: 0,
        responded: 0,
        accepted: 0,
        declined: 0,
        meat: 0,
        veg: 0,
      },
    );
  }, [guests]);

  const handleExportExcel = () => {
    if (guests.length === 0) return;

    const formattedData = guests.map((guest) => ({
      編號: guest.id,
      姓名: guest.name,
      回覆狀態: formatStatus(guest.status),
      人數: Number(guest.guest_count) || 0,
      飲食習慣: formatDietary(guest.dietary),
      建立時間: new Date(guest.created_at).toLocaleString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Guests");

    XLSX.writeFile(workbook, "99_vowify_guset_sample.xlsx");
  };

  if (loading) return <div className="p-8">載入賓客名單中...</div>;
  if (error) return <div className="p-8 text-red-600">錯誤：{error}</div>;

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">賓客名單</h1>

        <button
          onClick={handleExportExcel}
          disabled={guests.length === 0}
          className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium px-4 py-2 rounded shadow transition"
        >
          匯出 Excel (.xlsx)
        </button>
      </div>

      {/* 統計數據卡片 */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <div className="border rounded-lg p-4 bg-white shadow-sm">
          <div className="text-xs text-blue-700">總回復人數</div>
          <div className="text-2xl font-bold text-blue-600 mt-1">
            {stats.responded}
          </div>
        </div>
        <div className="border rounded-lg p-4 bg-white shadow-sm">
          <div className="text-xs text-green-700">接受人數</div>
          <div className="text-2xl font-bold text-green-600 mt-1">
            {stats.accepted}
          </div>
        </div>
        <div className="border rounded-lg p-4 bg-white shadow-sm">
          <div className="text-xs text-red-700">拒絕人數</div>
          <div className="text-2xl font-bold text-red-600 mt-1">
            {stats.declined}
          </div>
        </div>
        <div className="border rounded-lg p-4 bg-white shadow-sm">
          <div className="text-xs text-amber-700">吃葷人數</div>
          <div className="text-2xl font-bold text-amber-600 mt-1">
            {stats.meat}
          </div>
        </div>
        <div className="border rounded-lg p-4 bg-white shadow-sm">
          <div className="text-xs text-emerald-700">吃素人數</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">
            {stats.veg}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto border rounded-lg shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
          <thead className="bg-gray-50 font-semibold text-gray-700">
            <tr>
              <th className="px-4 py-3">編號</th>
              <th className="px-4 py-3">姓名</th>
              <th className="px-4 py-3">回覆狀態</th>
              <th className="px-4 py-3">人數</th>
              <th className="px-4 py-3">飲食習慣</th>
              <th className="px-4 py-3">建立時間</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {guests.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                  查無資料。
                </td>
              </tr>
            ) : (
              guests.map((guest) => {
                const statusLabel = formatStatus(guest.status);
                const isAccepted = statusLabel === "接受";
                const isDeclined = statusLabel === "拒絕";

                return (
                  <tr key={guest.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">{guest.id}</td>
                    <td className="px-4 py-3 font-medium">{guest.name}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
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
                    <td className="px-4 py-3">{guest.guest_count}</td>
                    <td className="px-4 py-3">
                      {formatDietary(guest.dietary)}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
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