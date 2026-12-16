// src/components/features/football/BowlTrashTalkBoard.tsx
"use client";

// The Trash Talk Board on /football/26-27bowlpickresults/: anyone can post
// a message under a name; the newest shows first in a small scrolling box.
import {
  TRASH_TALK_MAX_MESSAGE,
  TRASH_TALK_MAX_NAME,
  useBowlTrashTalk,
  usePostTrashTalk,
} from "@/hooks/useBowlTrashTalk";
import { useResponsive } from "@/hooks/useResponsive";
import { memo, useEffect, useState, type FormEvent } from "react";

const NAME_STORAGE_KEY = "bowl-trash-talk-name";

const formatTime = (iso: string | null) => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
};

const inputStyle = {
  border: "1px solid var(--border-color)",
  borderRadius: "6px",
  padding: "6px 8px",
  fontSize: "13px",
  backgroundColor: "#ffffff",
  color: "#1f2937",
} as const;

function BowlTrashTalkBoard() {
  const { data: messages, isLoading, error } = useBowlTrashTalk();
  const post = usePostTrashTalk();
  const { isMobile } = useResponsive();
  // iPhone Safari zooms the page into any text box under 16 px on focus.
  const fieldStyle = isMobile ? { ...inputStyle, fontSize: "16px" } : inputStyle;
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  // Remember the name between visits so people only type it once.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(NAME_STORAGE_KEY);
      if (saved) setName(saved);
    } catch {
      // storage unavailable: just ask each time
    }
  }, []);

  const trimmedName = name.trim();
  const trimmedMessage = message.trim();
  const canPost = trimmedName.length > 0 && trimmedMessage.length > 0 && !post.isPending;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canPost) return;
    post.mutate(
      { name: trimmedName, message: trimmedMessage },
      {
        onSuccess: () => {
          setMessage("");
          try {
            window.localStorage.setItem(NAME_STORAGE_KEY, trimmedName);
          } catch {
            // ignore
          }
        },
      },
    );
  };

  return (
    <div
      style={{
        padding: "16px",
        backgroundColor: "#ffffff",
        borderRadius: "8px",
        border: "1px solid var(--border-color)",
        maxWidth: "640px",
      }}
    >
      <h2 style={{ fontSize: "18px", fontWeight: "bold", margin: "0 0 12px 0" }}>Trash Talk Board</h2>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "12px" }}>
        <input
          type="text"
          aria-label="Your name"
          placeholder="Your name"
          value={name}
          maxLength={TRASH_TALK_MAX_NAME}
          onChange={(e) => setName(e.target.value)}
          style={{ ...fieldStyle, maxWidth: "220px" }}
        />
        <textarea
          aria-label="Your message"
          placeholder="Talk some trash..."
          value={message}
          maxLength={TRASH_TALK_MAX_MESSAGE}
          rows={2}
          onChange={(e) => setMessage(e.target.value)}
          style={{ ...fieldStyle, resize: "vertical", fontFamily: "inherit" }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button
            type="submit"
            disabled={!canPost}
            style={{
              padding: "6px 16px",
              fontSize: "13px",
              fontWeight: 600,
              borderRadius: "6px",
              border: "none",
              backgroundColor: canPost ? "#18627b" : "#9ca3af",
              color: "#ffffff",
              cursor: canPost ? "pointer" : "not-allowed",
            }}
          >
            {post.isPending ? "Posting..." : "Post"}
          </button>
          <span style={{ fontSize: "11px", color: "#6b7280" }}>
            {message.length}/{TRASH_TALK_MAX_MESSAGE}
          </span>
          {post.error && <span style={{ fontSize: "12px", color: "#dc2626" }}>{post.error.message}</span>}
        </div>
      </form>

      <div
        style={{
          maxHeight: "260px",
          overflowY: "auto",
          border: "1px solid var(--border-color)",
          borderRadius: "6px",
          backgroundColor: "#f9fafb",
        }}
      >
        {isLoading ? (
          <div style={{ padding: "12px", fontSize: "13px", color: "#6b7280" }}>Loading...</div>
        ) : error && !messages ? (
          <div style={{ padding: "12px", fontSize: "13px", color: "#dc2626" }}>Couldn&apos;t load the messages</div>
        ) : !messages || messages.length === 0 ? (
          <div style={{ padding: "12px", fontSize: "13px", color: "#6b7280" }}>No trash talk yet. Be the first.</div>
        ) : (
          messages.map((m, index) => (
            <div
              key={m.id}
              style={{
                padding: "8px 12px",
                borderTop: index === 0 ? "none" : "1px solid var(--border-color)",
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginBottom: "2px" }}>
                <span style={{ fontSize: "13px", fontWeight: 700, color: "#1f2937" }}>{m.name}</span>
                <span style={{ fontSize: "11px", color: "#6b7280" }}>{formatTime(m.created_at)}</span>
              </div>
              <div
                style={{
                  fontSize: "13px",
                  color: "#1f2937",
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                }}
              >
                {m.message}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default memo(BowlTrashTalkBoard);
