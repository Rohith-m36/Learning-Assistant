import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, FileText, Briefcase, Sparkles } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { uploadFiles } from "../utils/api";
import ErrorMessage from "../components/ErrorMessage";
import FilePreview from "../components/FilePreview";

export default function UploadPage() {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    const pdfFiles = droppedFiles.filter(file => file.type === "application/pdf");

    if (pdfFiles.length !== droppedFiles.length) {
      setError("Please upload only PDF files");
      return;
    }

    setFiles(prev => [...prev, ...pdfFiles]);
    setError("");
  };

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const pdfFiles = selectedFiles.filter(file => file.type === "application/pdf");

    if (pdfFiles.length !== selectedFiles.length) {
      setError("Please upload only PDF files");
      return;
    }

    setFiles(prev => [...prev, ...pdfFiles]);
    setError("");
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (files.length === 0) {
      setError("Please upload at least one PDF file");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const sessionId = uuidv4();
      const response = await uploadFiles(files, sessionId);

      if (response.data.ok) {
        // Store job description in sessionStorage for the chat page
        if (jobDescription.trim()) {
          sessionStorage.setItem(`job_description_${sessionId}`, jobDescription);
        }

        navigate(`/chat/${sessionId}`);
      } else {
        setError("Failed to upload files. Please try again.");
      }
    } catch (err) {
      console.error("Upload error:", err);
      setError(err.response?.data?.message || "Failed to upload files. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mb-4">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            AI-Powered Document Chat
          </h1>
          <p className="text-lg text-gray-600">
            Upload your documents and start an intelligent conversation
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white shadow-xl rounded-3xl p-8 border border-gray-100 animate-fade-in-up">
          <ErrorMessage
            message={error}
            onClose={() => setError("")}
            className="mb-6"
          />

          {/* File Upload Section */}
          <div className="mb-8">
            <label className="flex items-center gap-2 text-lg font-semibold text-gray-800 mb-4">
              <FileText className="w-5 h-5" />
              Upload Documents (PDF)
            </label>

            <div
              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
                dragActive
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-300 hover:border-gray-400"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                multiple
                accept=".pdf"
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />

              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-700 mb-2">
                Drop PDF files here or click to browse
              </p>
              <p className="text-sm text-gray-500">
                Support for multiple PDF files
              </p>
            </div>

            {/* File List */}
            {files.length > 0 && (
              <div className="mt-4 space-y-2">
                {files.map((file, index) => (
                  <FilePreview
                    key={index}
                    file={file}
                    index={index}
                    onRemove={removeFile}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Job Description Section */}
          <div className="mb-8">
            <label className="flex items-center gap-2 text-lg font-semibold text-gray-800 mb-4">
              <Briefcase className="w-5 h-5" />
              Context Information (Optional)
            </label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows="6"
              placeholder="Add any context about what you'd like to discuss with your documents (e.g., job description, specific questions, analysis focus)..."
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || files.length === 0}
            className={`w-full py-4 rounded-xl font-semibold text-lg transition-all duration-200 flex items-center justify-center gap-3 ${
              loading || files.length === 0
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transform hover:scale-[1.02] shadow-lg hover:shadow-xl"
            }`}
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Processing Documents...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Start AI Chat
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
