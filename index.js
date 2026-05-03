// Node 18+ (incl. Node 22) provides a global `fetch`.

// Legacy standalone script (not used by the Vercel projects).
// Uses env vars so secrets are never committed.
const requireEnv = (key) => {
  const value = process.env[key];
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
};

const getBasicAuthToken = () => {
  const zoomClientId = requireEnv("ZOOM_CLIENT_ID");
  const zoomClientSecret = requireEnv("ZOOM_CLIENT_SECRET");
  return Buffer.from(`${zoomClientId}:${zoomClientSecret}`).toString("base64");
};

const getAuthHeaders = () => {
  return {
    Authorization: `Basic ${getBasicAuthToken()}`,
  };
};

const generateZoomAccessToken = async () => {
  try {
    const zoomAccountId = requireEnv("ZOOM_ACCOUNT_ID");
    const tokenParams = new URLSearchParams({
      grant_type: "account_credentials",
      account_id: zoomAccountId,
    });

    const response = await fetch("https://zoom.us/oauth/token", {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: tokenParams,
    });

    const jsonResponse = await response.json();

    if (!response.ok) {
      console.error("Zoom token request failed -->", {
        status: response.status,
        statusText: response.statusText,
        error: jsonResponse?.error,
        error_description: jsonResponse?.error_description,
      });
      return undefined;
    }

    return jsonResponse?.access_token;
  } catch (error) {
    console.log("generateZoomAccessToken Error --> ", error);
    throw error;
  }
};

const generateZoomMeeting = async () => {
  try {
    const zoomAccessToken = await generateZoomAccessToken();

    if (!zoomAccessToken) {
      console.error(
        "No Zoom access token returned. Check account_id/client_id/client_secret.",
      );
      return;
    }

    const response = await fetch(`https://api.zoom.us/v2/users/me/meetings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${zoomAccessToken}`,
      },
      body: JSON.stringify({
        topic: "Instant Zoom Meeting",
        type: 1, // Instant Meeting
        settings: {
          host_video: true,
          participant_video: true,
        },
      }),
    });

    const jsonResponse = await response.json();

    if (!response.ok) {
      console.error("Zoom meeting request failed -->", {
        status: response.status,
        statusText: response.statusText,
        message: jsonResponse?.message,
        code: jsonResponse?.code,
      });
      return;
    }

    // Avoid logging sensitive fields like `start_url`.
    console.log("Zoom meeting created -->", {
      id: jsonResponse?.id,
      topic: jsonResponse?.topic,
      start_time: jsonResponse?.start_time,
      join_url: jsonResponse?.join_url,
    });
  } catch (error) {
    console.log("generateZoomMeeting Error --> ", error);
    throw error;
  }
};

generateZoomMeeting().catch((error) => {
  console.error("Unhandled error -->", error);
  process.exitCode = 1;
});
