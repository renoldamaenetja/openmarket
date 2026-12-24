"use client";

import { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { getErrorMessage, type NotificationRow } from "@/lib/types";

export default function NotificationsPanel({ initial }: { initial: NotificationRow[] }) {
  const [items, setItems] = useState<NotificationRow[]>(initial);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const unreadCount = items.filter((item) => !item.read_at).length;

  async function markRead(id: string) {
    setBusyId(id);
    setError("");
    try {
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!response.ok) {
        throw new Error("Could not mark notification as read.");
      }
      const now = new Date().toISOString();
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, read_at: now } : item)));
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function markAllRead() {
    setBusyId("all");
    setError("");
    try {
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
      if (!response.ok) {
        throw new Error("Could not update notifications.");
      }
      const now = new Date().toISOString();
      setItems((prev) => prev.map((item) => (item.read_at ? item : { ...item, read_at: now })));
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="soft-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-black text-xl inline-flex items-center gap-2">
          <Bell size={19} className="text-leaf" />
          Notifications
          {unreadCount > 0 && (
            <span className="badge bg-emerald-50 text-emerald-800 border-emerald-200">
              {unreadCount} unread
            </span>
          )}
        </h2>
        {unreadCount > 0 && (
          <button
            type="button"
            disabled={busyId === "all"}
            onClick={markAllRead}
            className="text-xs font-bold text-leaf underline inline-flex items-center gap-1 disabled:opacity-50"
          >
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700 mt-3">
          {error}
        </p>
      )}

      {items.length > 0 ? (
        <ul className="divide-y divide-stone-200 mt-4">
          {items.map((item) => (
            <li
              key={item.id}
              className={`py-3.5 flex flex-wrap items-start justify-between gap-3 ${
                item.read_at ? "opacity-75" : ""
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="font-bold text-sm text-ink">{item.title}</p>
                {item.body && <p className="text-sm text-stone-600 mt-0.5 leading-5">{item.body}</p>}
                <p className="text-xs text-stone-400 mt-1">
                  {new Date(item.created_at).toLocaleString("en-ZA")}
                </p>
              </div>
              {!item.read_at && (
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => markRead(item.id)}
                  className="text-xs font-bold text-leaf underline shrink-0 disabled:opacity-50"
                >
                  {busyId === item.id ? "Saving…" : "Mark read"}
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-stone-500 mt-4">You have no notifications yet.</p>
      )}
    </section>
  );
}
