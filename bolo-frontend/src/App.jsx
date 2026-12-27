// A small upload page. The backend only receives the file for now.
import { useState } from "react";
import { MAX_UPLOAD_BYTES, uploadDocument } from "./api.js";

const ACCEPTED_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/tiff",
];

export default function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  // Check the file before showing it in the upload box.
  function chooseFile(file) {
    setMessage("");

    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (file.size >= MAX_UPLOAD_BYTES) {
      setSelectedFile(null);
      setMessageType("error");
      setMessage("That file is too large. Please choose a file under 10 MB.");
      return;
    }

    if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
      setSelectedFile(null);
      setMessageType("error");
      setMessage("Please choose a PDF, JPG, PNG, WEBP, or TIFF file.");
      return;
    }

    setSelectedFile(file);
  }

  // Send the selected file to the backend with Axios.
  async function handleUpload(event) {
    event.preventDefault();

    if (!selectedFile) {
      setMessageType("error");
      setMessage("Choose a document before uploading.");
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setMessage("");

    try {
      const result = await uploadDocument(selectedFile, (percent) => {
        setUploadProgress(percent);
      });

      setMessageType("success");
      setMessage(result.message || "Your document reached the backend.");
    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    } finally {
      setIsUploading(false);
    }
  }

  // Let the user drop a document into the upload area.
  function handleDrop(event) {
    event.preventDefault();
    chooseFile(event.dataTransfer.files?.[0]);
  }

  return (
    <main className="app-shell">
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Bolo home">
          <span className="brand-icon">b</span>
          <span>bolo</span>
        </a>
      </header>

      <section className="upload-area" id="home">
        <div className="upload-card">
          <div className="eyebrow">A SIMPLE PLACE FOR YOUR DOCUMENTS</div>
          <h1>Upload a document</h1>
          <p className="intro-text">
            Choose a PDF or image to send it to the Bolo backend.
          </p>

          <form onSubmit={handleUpload}>
            <label
              className={`drop-zone ${selectedFile ? "has-file" : ""}`}
              htmlFor="document-file"
              onDragOver={(event) => event.preventDefault()}
              onDrop={handleDrop}
            >
              <input
                id="document-file"
                type="file"
                accept="application/pdf,image/jpeg,image/png,image/webp,image/tiff"
                onChange={(event) => chooseFile(event.target.files?.[0])}
                disabled={isUploading}
              />

              <span className="upload-icon" aria-hidden="true">
                ↑
              </span>
              <strong className="file-name">
                {selectedFile
                  ? selectedFile.name
                  : "Choose a file or drop it here"}
              </strong>
              <span className="file-help">PDF or image · under 10 MB</span>
            </label>

            <button
              className="upload-button"
              type="submit"
              disabled={!selectedFile || isUploading}
            >
              {isUploading ? `Uploading ${uploadProgress}%` : "Upload document"}
              {!isUploading && <span aria-hidden="true">↗</span>}
            </button>
          </form>

          {isUploading && (
            <div
              className="progress-track"
              role="progressbar"
              aria-label="Upload progress"
              aria-valuenow={uploadProgress}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <div
                className="progress-fill"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}

          {message && (
            <p className={`status-message ${messageType}`} role="status">
              {message}
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
