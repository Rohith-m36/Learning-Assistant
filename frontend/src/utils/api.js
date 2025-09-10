import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL,
  timeout: 120000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    console.error("Request error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`Response from ${response.config.url}:`, response.status);
    return response;
  },
  (error) => {
    console.error("Response error:", error);

    // Handle common error cases
    if (error.response?.status === 404) {
      console.error("API endpoint not found");
    } else if (error.response?.status === 500) {
      console.error("Server error");
    } else if (error.code === "ECONNABORTED") {
      console.error("Request timeout");
    }

    return Promise.reject(error);
  }
);

// API helper functions
export const uploadFiles = async (files, sessionId) => {
  const formData = new FormData();
  files.forEach(file => {
    formData.append("files", file);
  });
  formData.append("session_id", sessionId);

  return api.post("/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const sendChatMessage = async (sessionId, message, language = "English") => {
  return api.post("/chat", {
    session_id: sessionId,
    input: message,
    language,
  });
};

// Get session information
export const getSessionInfo = async (sessionId) => {
  return api.get(`/session/${sessionId}`);
};

// Get chat history for a session
export const getChatHistory = async (sessionId) => {
  return api.get(`/session/${sessionId}/history`);
};

// Delete a session
export const deleteSession = async (sessionId) => {
  return api.delete(`/session/${sessionId}`);
};

// Health check
export const healthCheck = async () => {
  return api.get("/health");
};

export default api;
