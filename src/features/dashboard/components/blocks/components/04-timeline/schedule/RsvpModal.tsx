'use client';

import React, { useState } from 'react';

interface RsvpModalProps {
  open: boolean;
  weddingSlug: string;
  venueLabel: string;
  onClose: () => void;
  onSuccess?: (guestName: string) => void;
}

export function RsvpModal({
  open,
  weddingSlug,
  venueLabel,
  onClose,
  onSuccess,
}: RsvpModalProps) {
  const [name, setName] = useState('');
  const [attending, setAttending] = useState<'yes' | 'no'>('yes');
  const [guestsCount, setGuestsCount] = useState(1);
  const [dietary, setDietary] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setResultMsg(null);
    try {
      const res = await fetch(`/api/wedding/${weddingSlug}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, attending, guestsCount, dietary }),
      });
      const data = await res.json();
      if (res.ok) {
        setResultMsg(data.message);
        onSuccess?.(name);
      } else {
        setResultMsg(data.error || '送出失敗，請稍後再試');
      }
    } catch {
      setResultMsg('網路連線異常，請稍後再試');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-[2px]">
      <div className="parchment-surface relative w-full max-w-md rounded-md border-2 border-[#7d6447] p-6 text-[#261d15]">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 rounded px-2.5 py-1 font-mono text-sm text-[#5c4833] hover:bg-[#cbb38e]/40"
        >
          ✕
        </button>

        <p className="font-mono text-xs tracking-[0.2em] text-[#6b5844]">WEDDING RSVP</p>
        <h3 className="mt-1 text-2xl font-bold">出席回覆函</h3>
        <p className="mt-1 text-sm text-[#594633]">{venueLabel}</p>

        {resultMsg ? (
          <div className="mt-6 rounded border border-[#a63429]/50 bg-[#f5e8d3] p-4 text-center">
            <p className="font-bold text-[#a63429]">{resultMsg}</p>
            <button
              type="button"
              onClick={onClose}
              className="vintage-btn mt-4 rounded px-6 py-2 text-sm font-bold tracking-wider"
            >
              返回喜帖
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-sm font-bold">賓客大名 *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="請輸入您的姓名"
                className="mt-1 w-full rounded border border-[#8a7052] bg-[#f7ecda] px-3 py-2.5 text-base focus:border-[#a63429] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-bold">是否出席</label>
              <div className="mt-1 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setAttending('yes')}
                  className={`rounded border py-2.5 text-sm font-bold transition ${
                    attending === 'yes'
                      ? 'border-[#a63429] bg-[#a63429] text-[#f7ecda]'
                      : 'border-[#8a7052] bg-[#f7ecda]/70 text-[#261d15]'
                  }`}
                >
                  準時赴宴
                </button>
                <button
                  type="button"
                  onClick={() => setAttending('no')}
                  className={`rounded border py-2.5 text-sm font-bold transition ${
                    attending === 'no'
                      ? 'border-[#5c4833] bg-[#5c4833] text-[#f7ecda]'
                      : 'border-[#8a7052] bg-[#f7ecda]/70 text-[#261d15]'
                  }`}
                >
                  不克前往
                </button>
              </div>
            </div>

            {attending === 'yes' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold">出席人數</label>
                  <select
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(Number(e.target.value))}
                    className="mt-1 w-full rounded border border-[#8a7052] bg-[#f7ecda] px-3 py-2.5 text-base"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} 位
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold">飲食習慣</label>
                  <input
                    type="text"
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value)}
                    placeholder="葷食 / 素食 / 過敏"
                    className="mt-1 w-full rounded border border-[#8a7052] bg-[#f7ecda] px-3 py-2.5 text-base"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="vintage-btn mt-2 w-full rounded py-3 text-base font-bold tracking-widest text-[#261d15]"
            >
              {submitting ? '蓋印傳送中...' : '確認送出回覆'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}