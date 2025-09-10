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
  Trash2,
  Menu,
  X,
  Plus,
  MessageSquare,
  Settings,
  ChevronDown,
  Paperclip,
  ArrowUp
} from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { uploadFiles, sendChatMessage, getChatHistory } from "../utils/api";

export default function SimpleApp() {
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
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [typingText, setTypingText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  // Available languages (matching Streamlit version)
  const languages = ["English", "Telugu", "Hindi", "French", "Spanish"];

  // Auto-resize textarea
  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '24px'; // Reset to minimum height
      const scrollHeight = textareaRef.current.scrollHeight;
      const maxHeight = 200; // Maximum height in pixels
      textareaRef.current.style.height = Math.min(scrollHeight, maxHeight) + 'px';
    }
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

      // Upload files to backend
      const response = await uploadFiles(files, newSessionId);

      if (response.data.ok) {
        setSessionId(newSessionId);
        setVectorsReady(true);
        setFiles([]);
        navigate(`/session/${newSessionId}`);

        // Add success message to chat
        setChatHistory([{
          role: "system",
          content: response.data.message
        }]);
        setSidebarOpen(false); // Close sidebar on mobile after upload
      }
    } catch (err) {
      console.error("Upload error:", err);
      setError(err.response?.data?.detail || "Failed to upload files. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // Typing animation effect
  const typeMessage = (message, callback) => {
    setIsTyping(true);
    setTypingText("");
    let index = 0;

    const typeInterval = setInterval(() => {
      if (index < message.length) {
        setTypingText(prev => prev + message[index]);
        index++;
      } else {
        clearInterval(typeInterval);
        setIsTyping(false);
        setTypingText("");
        callback();
      }
    }, 20);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!currentMessage.trim() || loading || !vectorsReady) return;

    const userMessage = currentMessage.trim();
    setCurrentMessage("");
    setLoading(true);
    setError("");

    // Reset textarea height immediately
    if (textareaRef.current) {
      textareaRef.current.style.height = '24px';
    }

    // Add user message to chat
    const newChatHistory = [...chatHistory, { role: "user", content: userMessage }];
    setChatHistory(newChatHistory);

    try {
      // Send message to backend
      const response = await sendChatMessage(sessionId, userMessage, language);

      if (response.data.ok) {
        const aiResponse = response.data.answer;

        // Add AI response with typing animation
        typeMessage(aiResponse, () => {
          setChatHistory(prev => [...prev, { role: "assistant", content: aiResponse }]);
        });
      }
    } catch (err) {
      console.error("Chat error:", err);
      setError(err.response?.data?.detail || "Failed to send message. Please try again.");
      setIsTyping(false);
      setTypingText("");
    } finally {
      setLoading(false);
    }
  };

  const clearSession = () => {
    setChatHistory([]);
    setSessionId(null);
    setVectorsReady(false);
    setFiles([]);
    setTypingText("");
    setIsTyping(false);
    navigate("/");
  };

  // Load chat history when session changes
  useEffect(() => {
    if (sessionId && sessionId !== urlSessionId) {
      getChatHistory(sessionId)
        .then(response => {
          if (response.data.history) {
            setChatHistory(response.data.history);
            setVectorsReady(true);
          }
        })
        .catch(err => {
          console.error("Failed to load chat history:", err);
        });
    }
  }, [sessionId, urlSessionId]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatHistory, typingText]);

  useEffect(() => {
    adjustTextareaHeight();
  }, [currentMessage]);

  return (
    <div className="h-screen bg-gray-50 dark:bg-gray-900 flex overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-50 w-80 bg-white dark:bg-gray-800
        transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 transition-transform duration-300 ease-in-out
        flex flex-col border-r border-gray-200 dark:border-gray-700
      `}>
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h2 className="font-semibold text-gray-900 dark:text-white">Learning Assistant</h2>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="p-4">
          <button
            onClick={clearSession}
            className="w-full flex items-center gap-3 px-4 py-3 text-left rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <Plus className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">New Chat</span>
          </button>
        </div>

        {/* Upload Section */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Upload Documents
            </h3>

            {/* File Upload Area */}
            <div className="relative border-2 border-dashed rounded-lg p-4 text-center transition-all duration-200 mb-3 border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf"
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />

              <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
              <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                Upload PDF documents
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Multiple files supported
              </p>
            </div>

            {/* File List */}
            {files.length > 0 && (
              <div className="space-y-2 mb-3">
                {files.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 bg-red-100 dark:bg-red-900 rounded-md flex items-center justify-center flex-shrink-0">
                        <FileText className="w-4 h-4 text-red-600 dark:text-red-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-gray-900 dark:text-gray-100 truncate">
                          {file.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900 rounded transition-colors flex-shrink-0"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Upload Button */}
            <button
              onClick={handleUpload}
              disabled={uploading || files.length === 0}
              className={`w-full py-2 rounded-lg font-medium text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
                uploading || files.length === 0
                  ? "bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
              }`}
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload & Process
                </>
              )}
            </button>

            {vectorsReady && (
              <div className="mt-2 p-2 bg-green-50 dark:bg-green-900 border border-green-200 dark:border-green-700 rounded-lg">
                <p className="text-xs text-green-700 dark:text-green-300 flex items-center gap-2">
                  <CheckCircle className="w-3 h-3" />
                  Ready to chat!
                </p>
              </div>
            )}
          </div>

          {/* Language Selection */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2">
              <Globe className="w-4 h-4" />
              Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              {languages.map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Session Info */}
        {sessionId && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Session: {sessionId.slice(0, 8)}...
            </div>
          </div>
        )}
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <Menu className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-semibold text-gray-900 dark:text-white">Personal Learning Assistant</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">Powered by Groq + Llama3</p>
              </div>
            </div>
          </div>

          {sessionId && (
            <button
              onClick={clearSession}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              New
            </button>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mx-4 mt-4 bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg p-3 flex items-start gap-3">
            <div className="w-4 h-4 text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5">⚠️</div>
            <div className="flex-1">
              <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
            </div>
            <button
              onClick={() => setError("")}
              className="text-red-400 hover:text-red-600 dark:hover:text-red-300 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Chat Messages - Scrollable area */}
        <div className="flex-1 overflow-y-auto px-4 py-4 chat-scroll min-h-0">
          <div className="max-w-3xl mx-auto">
            {chatHistory.length === 0 && !vectorsReady && (
              <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <MessageSquare className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    Welcome to Personal Learning Assistant
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 max-w-md">
                    Upload your PDF documents to start having intelligent conversations with your content.
                  </p>
                </div>
              </div>
            )}

            {chatHistory.length === 0 && vectorsReady && (
              <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    Ready to Chat!
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 max-w-md">
                    Your documents have been processed. Ask me anything about your uploaded content!
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-6 pb-4">

              {chatHistory.map((message, index) => (
                <div key={index} className="group mb-6">
                  {message.role === "system" && (
                    <div className="flex justify-center">
                      <div className="bg-green-50 dark:bg-green-900 border border-green-200 dark:border-green-700 px-4 py-2 rounded-lg max-w-md">
                        <p className="text-sm text-green-700 dark:text-green-300 text-center">{message.content}</p>
                      </div>
                    </div>
                  )}

                  {message.role === "user" && (
                    <div className="flex justify-end">
                      <div className="flex items-start gap-3 max-w-2xl">
                        <div className="bg-blue-600 text-white px-4 py-3 rounded-2xl rounded-br-md shadow-sm">
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">
                            {message.content}
                          </p>
                        </div>
                        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    </div>
                  )}

                  {message.role === "assistant" && (
                    <div className="flex justify-start">
                      <div className="flex items-start gap-3 max-w-2xl">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                          <Bot className="w-4 h-4 text-white" />
                        </div>
                        <div className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 px-4 py-3 rounded-2xl rounded-bl-md shadow-sm">
                          <p className="text-sm leading-relaxed whitespace-pre-wrap text-gray-900 dark:text-gray-100">
                            {message.content}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {/* Typing Animation */}
              {isTyping && typingText && (
                <div className="group mb-6">
                  <div className="flex justify-start">
                    <div className="flex items-start gap-3 max-w-2xl">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <Bot className="w-4 h-4 text-white" />
                      </div>
                      <div className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 px-4 py-3 rounded-2xl rounded-bl-md shadow-sm">
                        <p className="text-sm leading-relaxed whitespace-pre-wrap text-gray-900 dark:text-gray-100">
                          {typingText}
                          <span className="animate-pulse">|</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Loading indicator */}
              {loading && !isTyping && (
                <div className="group mb-6">
                  <div className="flex justify-start">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <Bot className="w-4 h-4 text-white" />
                      </div>
                      <div className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 px-4 py-3 rounded-2xl rounded-bl-md shadow-sm">
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                          <span className="text-sm text-gray-600 dark:text-gray-300">Thinking...</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>
        </div>

        {/* Fixed Chat Input - Always visible at bottom */}
        <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4 flex-shrink-0 chat-input">
          <div className="max-w-3xl mx-auto">
            {!vectorsReady ? (
              <div className="text-center py-4">
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-2">
                  Upload PDF documents to start chatting
                </p>
                <div className="flex items-center justify-center gap-2 text-gray-400">
                  <Upload className="w-4 h-4" />
                  <span className="text-xs">Ready to process your documents</span>
                </div>
              </div>
            ) : (
              <>
                <form onSubmit={handleSendMessage} className="relative">
                  <div className="flex items-end gap-2 bg-gray-50 dark:bg-gray-700 rounded-2xl border border-gray-200 dark:border-gray-600 focus-within:border-blue-500 dark:focus-within:border-blue-400 transition-colors">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="p-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                      title="Attach files"
                    >
                      <Paperclip className="w-5 h-5" />
                    </button>

                    <textarea
                      ref={textareaRef}
                      value={currentMessage}
                      onChange={(e) => {
                        setCurrentMessage(e.target.value);
                        adjustTextareaHeight();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage(e);
                        }
                      }}
                      placeholder="Message Personal Learning Assistant..."
                      className="flex-1 bg-transparent border-none outline-none auto-resize-textarea py-3 px-0 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
                      disabled={loading}
                      rows={1}
                    />

                    <button
                      type="submit"
                      disabled={!currentMessage.trim() || loading}
                      className={`p-2 m-2 rounded-lg transition-all duration-200 flex-shrink-0 ${
                        !currentMessage.trim() || loading
                          ? "bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                          : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                      }`}
                      title={loading ? "Sending..." : "Send message"}
                    >
                      {loading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <ArrowUp className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </form>

                <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
                  Personal Learning Assistant can make mistakes. Consider checking important information.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
