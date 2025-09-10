import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  Upload, 
  FileText, 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  Globe,
  Loader2,
  CheckCircle,
  AlertCircle,
  Trash2
} from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { uploadFiles, sendChatMessage } from "../utils/api";
import ErrorMessage from "../components/ErrorMessage";
import FilePreview from "../components/FilePreview";

export default function MainApp() {
  const { sessionId: urlSessionId } = useParams();
  const navigate = useNavigate();
  
  // State management
  const [sessionId, setSessionId] = useState(urlSessionId || null);
  const [files, setFiles] = useState([]);
  const [language, setLanguage] = useState("English");
  const [chatHistory, setChatHistory] = useState([]);
  const [currentMessage, setCurrentMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [vectorsReady, setVectorsReady] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [typingMessage, setTypingMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // Available languages (matching Streamlit version)
  const languages = ["English", "Telugu", "Hindi", "French", "Spanish"];

  useEffect(() => {
    if (urlSessionId) {
      setSessionId(urlSessionId);
      checkSessionExists(urlSessionId);
    }
  }, [urlSessionId]);

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, typingMessage]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const checkSessionExists = async (id) => {
    try {
      const response = await fetch(`http://localhost:8000/session/${id}`);
      if (response.ok) {
        setVectorsReady(true);
        loadChatHistory(id);
      }
    } catch (err) {
      console.error("Session check failed:", err);
    }
  };

  const loadChatHistory = async (id) => {
    try {
      const response = await fetch(`http://localhost:8000/session/${id}/history`);
      if (response.ok) {
        const data = await response.json();
        setChatHistory(data.history || []);
      }
    } catch (err) {
      console.error("Failed to load chat history:", err);
    }
  };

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

  const handleUpload = async () => {
    if (files.length === 0) {
      setError("Please select at least one PDF file");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const newSessionId = sessionId || uuidv4();
      const response = await uploadFiles(files, newSessionId);

      if (response.data.ok) {
        setSessionId(newSessionId);
        setVectorsReady(true);
        setFiles([]);
        navigate(`/session/${newSessionId}`);
        
        // Add success message to chat
        setChatHistory([{
          role: "system",
          content: `✅ ${response.data.files_processed} PDFs processed and embeddings created! You can now ask questions about your documents.`
        }]);
      }
    } catch (err) {
      console.error("Upload error:", err);
      setError(err.response?.data?.detail || "Failed to upload files. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const typeMessage = async (message) => {
    setIsTyping(true);
    setTypingMessage("");
    
    for (let i = 0; i <= message.length; i++) {
      setTypingMessage(message.slice(0, i));
      await new Promise(resolve => setTimeout(resolve, 20)); // Typing speed
    }
    
    setIsTyping(false);
    
    // Add the complete message to chat history
    setChatHistory(prev => [...prev.slice(0, -1), {
      role: "assistant",
      content: message
    }]);
    setTypingMessage("");
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!currentMessage.trim() || loading || !vectorsReady) return;

    const userMessage = currentMessage.trim();
    setCurrentMessage("");
    setLoading(true);
    setError("");

    // Add user message to chat
    const newChatHistory = [...chatHistory, { role: "user", content: userMessage }];
    setChatHistory(newChatHistory);

    try {
      const response = await sendChatMessage(sessionId, userMessage, language);

      if (response.data.ok) {
        // Add placeholder for typing animation
        setChatHistory(prev => [...prev, { role: "assistant", content: "" }]);
        
        // Start typing animation
        await typeMessage(response.data.answer);
      } else {
        setError(response.data.answer || "Failed to get response");
      }
    } catch (err) {
      console.error("Chat error:", err);
      setError(err.response?.data?.detail || "Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const clearSession = () => {
    setChatHistory([]);
    setSessionId(null);
    setVectorsReady(false);
    setFiles([]);
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">💬 Personal Learning Assistant</h1>
              <p className="text-sm text-gray-600">Upload PDFs and chat naturally. Powered by Groq + Llama3 + FAISS RAG.</p>
            </div>
          </div>
          
          {sessionId && (
            <button
              onClick={clearSession}
              className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              New Session
            </button>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex h-[calc(100vh-80px)]">
        {/* Sidebar */}
        <div className="w-80 bg-white shadow-lg border-r border-gray-200 flex flex-col">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              📂 Upload PDFs
            </h2>
            
            {/* File Upload Area */}
            <div
              className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 mb-4 ${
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
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf"
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              
              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-700 mb-1">
                Upload your PDF documents
              </p>
              <p className="text-xs text-gray-500">
                Support for multiple PDF files
              </p>
            </div>

            {/* File List */}
            {files.length > 0 && (
              <div className="space-y-2 mb-4">
                {files.map((file, index) => (
                  <FilePreview
                    key={index}
                    file={file}
                    index={index}
                    onRemove={removeFile}
                  />
                ))}
              </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Error Message */}
          <ErrorMessage
            message={error}
            onClose={() => setError("")}
            className="m-4"
          />

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 chat-scroll">
            {chatHistory.length === 0 && !vectorsReady && (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <Sparkles className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">
                    Welcome to Personal Learning Assistant
                  </h3>
                  <p className="text-gray-500">
                    Upload your PDF documents to start chatting with them!
                  </p>
                </div>
              </div>
            )}

            {chatHistory.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.role === "user"
                    ? "justify-end animate-slide-in-right"
                    : message.role === "system"
                    ? "justify-center"
                    : "justify-start animate-slide-in-left"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                )}

                {message.role === "system" && (
                  <div className="bg-green-50 border border-green-200 px-4 py-2 rounded-xl max-w-md">
                    <p className="text-sm text-green-700">{message.content}</p>
                  </div>
                )}

                {message.role !== "system" && (
                  <div
                    className={`max-w-3xl px-4 py-3 rounded-2xl ${
                      message.role === "user"
                        ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                        : "bg-white border border-gray-200 text-gray-900 shadow-sm"
                    }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {message.content}
                    </p>
                  </div>
                )}

                {message.role === "user" && (
                  <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            ))}

            {/* Typing Animation */}
            {isTyping && typingMessage && (
              <div className="flex gap-3 justify-start animate-slide-in-left">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="max-w-3xl px-4 py-3 rounded-2xl bg-white border border-gray-200 text-gray-900 shadow-sm">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {typingMessage}
                    <span className="animate-pulse">|</span>
                  </p>
                </div>
              </div>
            )}

            {/* Loading indicator */}
            {loading && !isTyping && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white border border-gray-200 px-4 py-3 rounded-2xl">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    <span className="text-sm text-gray-600">🤔 Thinking...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          {vectorsReady && (
            <div className="bg-white border-t border-gray-200 px-6 py-4">
              <form onSubmit={handleSendMessage} className="flex gap-3">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={currentMessage}
                    onChange={(e) => setCurrentMessage(e.target.value)}
                    placeholder="Ask a question from your uploaded PDFs..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none pr-12"
                    disabled={loading}
                  />
                  <FileText className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
                <button
                  type="submit"
                  disabled={!currentMessage.trim() || loading}
                  className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 ${
                    !currentMessage.trim() || loading
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 shadow-lg hover:shadow-xl"
                  }`}
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  Send
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
            )}

            {/* Upload Button */}
            <button
              onClick={handleUpload}
              disabled={uploading || files.length === 0}
              className={`w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
                uploading || files.length === 0
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transform hover:scale-[1.02] shadow-lg hover:shadow-xl"
              }`}
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Create Embeddings
                </>
              )}
            </button>

            {vectorsReady && (
              <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-700 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  ✅ Embeddings created and stored!
                </p>
              </div>
            )}
          </div>

          {/* Language Selection */}
          <div className="p-6">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-800 mb-3">
              <Globe className="w-4 h-4" />
              🌐 Response Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            >
              {languages.map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-2">
              ✅ Upload once, embeddings will be created and reused.
            </p>
          </div>
        </div>
