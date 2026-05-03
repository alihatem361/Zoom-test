import cors from "cors";
import {
  createInstantZoomMeeting,
  generateZoomAccessToken,
} from "../lib/zoom.js";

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

    const topic = typeof req.body?.topic === "string" ? req.body.topic : null;

    const accessToken = await generateZoomAccessToken();
    const meeting = await createInstantZoomMeeting(accessToken, {
      topic: topic ?? undefined,
    });

    // Return only safe fields for a client app.
    return res.status(200).json({
      id: meeting?.id,
      topic: meeting?.topic,
      join_url: meeting?.join_url,
      password: meeting?.password,
    });
  } catch (error) {
    const status = typeof error?.status === "number" ? error.status : 500;

    console.error("/api/create-meeting failed -->", {
      status,
      message: error?.message,
    });

    return res
      .status(status >= 400 && status < 600 ? status : 500)
      .json({ error: error?.message ?? "Internal Server Error" });
  }
}
