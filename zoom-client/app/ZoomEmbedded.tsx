"use client";

import { useEffect, useRef, useState } from "react";

type SignatureResponse = {
  signature?: string;
  error?: string;
};

type Props = {
  meetingNumber: string;
  password?: string;
  userName: string;
  role?: 0 | 1;
};

export default function ZoomEmbedded({
  meetingNumber,
  password,
  userName,
  role = 0,
}: Props) {
  const meetingRootRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<"idle" | "joining" | "joined" | "error">(
    "idle",
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const join = async () => {
      setStatus("joining");
      setError(null);

      const sdkKey = process.env.NEXT_PUBLIC_ZOOM_SDK_KEY;
      if (!sdkKey) {
        throw new Error("NEXT_PUBLIC_ZOOM_SDK_KEY is not set");
      }

      const createMeetingUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!createMeetingUrl) {
        throw new Error("NEXT_PUBLIC_API_URL is not set");
      }

      const signatureUrl =
        process.env.NEXT_PUBLIC_SIGNATURE_API_URL ||
        `${new URL(createMeetingUrl).origin}/api/generate-signature`;

      const root = meetingRootRef.current;
      if (!root) {
        throw new Error("Meeting container not available");
      }

      const signatureResponse = await fetch(signatureUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          meetingNumber,
          role,
        }),
      });

      const signatureJson = (await signatureResponse
        .json()
        .catch(() => ({}))) as SignatureResponse;

      if (!signatureResponse.ok) {
        throw new Error(signatureJson?.error || "Failed to generate signature");
      }

      if (
        typeof signatureJson.signature !== "string" ||
        signatureJson.signature.length === 0
      ) {
        throw new Error("Signature API did not return a signature");
      }

      const { default: ZoomMtgEmbedded } =
        await import("@zoom/meetingsdk/embedded");

      const client = ZoomMtgEmbedded.createClient();

      await client.init({
        zoomAppRoot: root,
        language: "en-US",
      });

      await client.join({
        sdkKey,
        signature: signatureJson.signature,
        meetingNumber,
        userName,
        password: password ?? "",
      });

      if (!cancelled) setStatus("joined");
    };

    join().catch((e) => {
      if (cancelled) return;
      setStatus("error");

      const message =
        e instanceof Error
          ? e.message
          : typeof e === "string"
            ? e
            : (() => {
                try {
                  return JSON.stringify(e);
                } catch {
                  return "Unknown Zoom error";
                }
              })();

      setError(message);
    });

    return () => {
      cancelled = true;
    };
  }, [meetingNumber, password, role, userName]);

  return (
    <div className="mt-6">
      {status === "joining" && (
        <div className="mb-3 rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
          Joining meeting...
        </div>
      )}

      {status === "error" && error && (
        <div className="mb-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div
        ref={meetingRootRef}
        className="h-[70vh] w-full overflow-hidden rounded-xl border border-gray-200 bg-white"
      />

      {status === "joined" && (
        <p className="mt-3 text-xs text-gray-500">
          Meeting is embedded in the container above.
        </p>
      )}
    </div>
  );
}
