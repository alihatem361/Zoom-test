import cors from "cors";
import crypto from "crypto";

const corsMiddleware = cors({
  origin: "*",
  methods: ["POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
});

const runMiddleware = (req, res, fn) => {
  return new Promise((resolve, reject) => {
    fn(req, res, (result) => {
      if (result instanceof Error) return reject(result);
      return resolve(result);
    });
  });
};

const requireEnv = (key) => {
  const value = process.env[key];
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
};

const base64UrlEncode = (value) => {
  return Buffer.from(value).toString("base64url");
};

const createMeetingSdkJwt = ({ meetingNumber, role }) => {
  const sdkKey = requireEnv("ZOOM_SDK_KEY");
  const sdkSecret = requireEnv("ZOOM_SDK_SECRET");

  const iat = Math.floor(Date.now() / 1000) - 30;
  const exp = iat + 60 * 60 * 2;

  const header = {
    alg: "HS256",
    typ: "JWT",
  };

  // Zoom docs call this token a “Meeting SDK JWT”.
  // For web Component View, `appKey`, `mn`, and `role` are required.
  // Including `sdkKey` as well improves compatibility with older examples.
  const payload = {
    appKey: sdkKey,
    sdkKey,
    mn: String(meetingNumber),
    role,
    iat,
    exp,
    tokenExp: exp,
  };

  const unsignedToken = `${base64UrlEncode(JSON.stringify(header))}.${base64UrlEncode(
    JSON.stringify(payload),
  )}`;

  const signature = crypto
    .createHmac("sha256", sdkSecret)
    .update(unsignedToken)
    .digest("base64url");

  return `${unsignedToken}.${signature}`;
};

export default async function handler(req, res) {
  try {
    await runMiddleware(req, res, corsMiddleware);

    if (req.method === "OPTIONS") {
      return res.status(204).end();
    }

    if (req.method !== "POST") {
      res.setHeader("Allow", "POST, OPTIONS");
      return res.status(405).json({ error: "Method Not Allowed" });
    }

    const meetingNumber = req.body?.meetingNumber;
    const roleRaw = req.body?.role;

    if (
      (typeof meetingNumber !== "string" &&
        typeof meetingNumber !== "number") ||
      String(meetingNumber).trim().length === 0
    ) {
      return res
        .status(400)
        .json({ error: "meetingNumber is required (string or number)" });
    }

    const role = Number.parseInt(String(roleRaw), 10);
    if (role !== 0 && role !== 1) {
      return res.status(400).json({ error: "role must be 0 or 1" });
    }

    const signature = createMeetingSdkJwt({ meetingNumber, role });

    return res.status(200).json({ signature });
  } catch (error) {
    const status = typeof error?.status === "number" ? error.status : 500;

    console.error("/api/generate-signature failed -->", {
      status,
      message: error?.message,
    });

    return res
      .status(status >= 400 && status < 600 ? status : 500)
      .json({ error: error?.message ?? "Internal Server Error" });
  }
}
