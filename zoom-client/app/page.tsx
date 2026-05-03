"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const ZoomEmbedded = dynamic(() => import("./ZoomEmbedded"), { ssr: false });

type CreateMeetingResponse = {
  join_url?: string;
  id?: number;
  topic?: string;
  password?: string;
  error?: string;
};

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [joinUrl, setJoinUrl] = useState<string | null>(null);
  const [meetingNumber, setMeetingNumber] = useState<string | null>(null);
  const [meetingPassword, setMeetingPassword] = useState<string | undefined>(
    undefined,
  );

  const createMeeting = async () => {
    setLoading(true);
    setError(null);
    setJoinUrl(null);
    setMeetingNumber(null);
    setMeetingPassword(undefined);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!apiUrl) {
        throw new Error("NEXT_PUBLIC_API_URL is not set");
      }

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      const data = (await response
        .json()
        .catch(() => ({}))) as CreateMeetingResponse;

      if (!response.ok) {
        throw new Error(data?.error || "Failed to create meeting");
      }

      if (typeof data?.join_url !== "string" || data.join_url.length === 0) {
        throw new Error("API did not return join_url");
      }

      if (typeof data?.id !== "number") {
        throw new Error("API did not return meeting id");
      }

      const password =
        typeof data?.password === "string" ? data.password : undefined;

      setJoinUrl(data.join_url);
      setMeetingNumber(String(data.id));
      setMeetingPassword(password);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-semibold">Create a Zoom Meeting</h1>
          <p className="mt-1 text-sm text-gray-600">
            Generates an instant meeting using your external API.
          </p>

          {error && (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {joinUrl && (
            <div className="mt-4 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800">
              <div className="font-medium">Meeting created</div>
              <a
                className="mt-1 block break-all underline underline-offset-2"
                href={joinUrl}
                target="_blank"
                rel="noreferrer"
              >
                {joinUrl}
              </a>
            </div>
          )}

          {!meetingNumber ? (
            <button
              type="button"
              onClick={createMeeting}
              disabled={loading}
              className="mt-6 inline-flex w-full items-center justify-center rounded-md bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Generating..." : "Create Zoom Meeting"}
            </button>
          ) : (
            <ZoomEmbedded
              meetingNumber={meetingNumber}
              password={meetingPassword}
              userName="Web User"
              role={0}
            />
          )}

          <p className="mt-4 text-xs text-gray-500">
            Set <span className="font-mono">NEXT_PUBLIC_API_URL</span> in
            <span className="font-mono"> .env.local</span>.
          </p>
        </div>
      </div>
    </main>
  );
}
