const ZOOM_OAUTH_TOKEN_URL = "https://zoom.us/oauth/token";
const ZOOM_CREATE_MEETING_URL = "https://api.zoom.us/v2/users/me/meetings";

const requireEnv = (key) => {
  const value = process.env[key];
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
};

const getBasicAuthHeader = () => {
  const zoomClientId = requireEnv("ZOOM_CLIENT_ID");
  const zoomClientSecret = requireEnv("ZOOM_CLIENT_SECRET");

  const token = Buffer.from(`${zoomClientId}:${zoomClientSecret}`).toString(
    "base64",
  );

  return `Basic ${token}`;
};

export const generateZoomAccessToken = async () => {
  const zoomAccountId = requireEnv("ZOOM_ACCOUNT_ID");

  const body = new URLSearchParams({
    grant_type: "account_credentials",
    account_id: zoomAccountId,
  });

  const response = await fetch(ZOOM_OAUTH_TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: getBasicAuthHeader(),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  const json = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof json?.error_description === "string"
        ? json.error_description
        : typeof json?.error === "string"
          ? json.error
          : "Failed to generate Zoom access token";

    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  if (typeof json?.access_token !== "string") {
    throw new Error("Zoom did not return an access_token");
  }

  return json.access_token;
};

export const createInstantZoomMeeting = async (accessToken, options = {}) => {
  if (typeof accessToken !== "string" || accessToken.length === 0) {
    throw new Error("Missing Zoom access token");
  }

  const topic =
    typeof options?.topic === "string" && options.topic.trim().length > 0
      ? options.topic.trim()
      : "Instant Zoom Meeting";

  const startTime = new Date(Date.now() + 60_000).toISOString();

  // Scheduled meeting with Join Before Host so attendees can join immediately.
  const payload = {
    topic,
    type: 2, // 2 = Scheduled Meeting
    start_time: startTime,
    duration: 60,
    settings: {
      host_video: true,
      participant_video: true,
      join_before_host: true,
      jbh_time: 0,
      waiting_room: false,
    },
  };

  const response = await fetch(ZOOM_CREATE_MEETING_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const json = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof json?.message === "string"
        ? json.message
        : "Failed to create Zoom meeting";

    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return json;
};
