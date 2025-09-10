import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Sparkles, MessageCircle, Home } from "lucide-react";

export default function Navbar() {
  const location = useLocation();

  const isActive = (path) => {
    if (path === "/" && location.pathname === "/") return true;
    if (path === "/chat" && location.pathname.startsWith("/chat")) return true;
    return false;
  };

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg border-b border-blue-500/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-3 text-xl font-bold hover:text-blue-100 transition-colors"
          >
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            AI Document Chat
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-1">
            <Link
              to="/"
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                isActive("/")
                  ? "bg-white/20 text-white shadow-lg"
                  : "text-blue-100 hover:text-white hover:bg-white/10"
              }`}
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Home</span>
            </Link>

            {location.pathname.startsWith("/chat") && (
              <Link
                to={location.pathname}
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium bg-white/20 text-white shadow-lg"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Chat</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
