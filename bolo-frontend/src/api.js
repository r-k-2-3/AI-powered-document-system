// The browser can upload documents up to 10 MB.
import axios from "axios";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const api = axios.create({
  baseURL: "http://localhost:5001/api",
});

// Send one document to the backend and report upload progress to the page.
export async function uploadDocument(file, onProgress) {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const response = await api.post("/upload", formData, {
      onUploadProgress(progressEvent) {
        if (!progressEvent.total) return;

        const percent = Math.round(
          (progressEvent.loaded / progressEvent.total) * 100,
        );
        onProgress(percent);
      },
    });

    return response.data;
  } catch (error) {
    const serverMessage = error.response?.data?.error;
    throw new Error(serverMessage || "Upload failed. Please try again.");
  }
}
