import axios from "axios";
import React from "react";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { serverUrl } from "../App";
import { useState } from "react";
import {
  ArrowLeft,
  Code,
  Code2,
  MessageCircle,
  MessageSquare,
  Monitor,
  Rocket,
  Send,
  X,
} from "lucide-react";
import { useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import ThemeToggleButton from "../components/ThemeToggleButton";
import Editor from "@monaco-editor/react";
import { useTheme } from "../context/ThemeContext";

// Function to format HTML code with proper indentation and line breaks
const formatHtmlCode = (code) => {
  if (!code) return "";

  let formatted = code;
  let indentLevel = 0;
  const indentStr = "  "; // 2 spaces per indent

  // Add line breaks before opening tags
  formatted = formatted.replace(/</g, "\n<");

  // Split and process lines
  let lines = formatted.split("\n").filter((line) => line.trim());

  let result = [];

  lines.forEach((line) => {
    const trimmedLine = line.trim();

    // Decrease indent for closing tags
    if (trimmedLine.startsWith("</")) {
      indentLevel = Math.max(0, indentLevel - 1);
    }

    // Self-closing tags and single-line comments
    if (trimmedLine.endsWith("/>") || trimmedLine.startsWith("<!")) {
      result.push(indentStr.repeat(indentLevel) + trimmedLine);
    } else {
      // Opening tags
      if (trimmedLine.startsWith("<") && !trimmedLine.startsWith("</")) {
        result.push(indentStr.repeat(indentLevel) + trimmedLine);
        if (!trimmedLine.match(/\/\s*>$/)) {
          // Not self-closing
          indentLevel++;
        }
      }
      // Closing tags
      else if (trimmedLine.startsWith("</")) {
        result.push(indentStr.repeat(indentLevel) + trimmedLine);
      }
      // Text content
      else {
        result.push(indentStr.repeat(indentLevel) + trimmedLine);
      }
    }
  });

  return result.join("\n");
};

function WebsiteEditor() {
  const { theme } = useTheme();
  const { id } = useParams();
  const [website, setWebsite] = useState(null);
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState("");
  const iframeRef = useRef(null);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [thinkingIndex, setThinkingIndex] = useState(0);
  const [showCode, setShowCode] = useState(false);
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [showChat, setShowChat] = useState(false);

  const bgColor = theme === "dark" ? "#000000" : "#ffffff";
  const textColor = theme === "dark" ? "#ffffff" : "#1f2937";
  const sidebarBg =
    theme === "dark" ? "rgba(0, 0, 0, 0.8)" : "rgba(249, 250, 251, 1)";
  const borderColor =
    theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)";

  const thinkingSteps = [
    "Understanding your request…",
    "Planning layout changes…",
    "Improving responsiveness…",
    "Applying animations…",
    "Finalizing update…",
  ];
  const handleUpdate = async () => {
    if (!prompt) return;
    setUpdateLoading(true);
    const text = prompt;
    setPrompt("");
    setMessages((m) => [...m, { role: "user", content: prompt }]);
    try {
      const result = await axios.post(
        `${serverUrl}/api/website/update/${id}`,
        { prompt: text },
        { withCredentials: true },
      );
      console.log(result);
      setUpdateLoading(false);
      setMessages((m) => [
        ...m,
        { role: "ai", content: result.data.data.aiMessage },
      ]);
      setCode(formatHtmlCode(result.data.data.code));
    } catch (error) {
      setUpdateLoading(false);
      console.log(error);
    }
  };

  const handleDeploy = async () => {
    try {
      const result = await axios.get(
        `${serverUrl}/api/website/deploy/${website._id}`,
        { withCredentials: true },
      );
      window.open(`${result.data.data.url}`, "_blank");
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (!updateLoading) return;
    const i = setInterval(() => {
      setThinkingIndex((i) => (i + 1) % thinkingSteps.length);
    }, 1200);

    return () => clearInterval(i);
  }, [updateLoading]);

  useEffect(() => {
    // Don't run if id is not available
    if (!id || id === "undefined") {
      console.warn("⚠️  No valid website ID provided");
      setError("No website ID provided - please generate a website first");
      return;
    }

    const handleGetWebsite = async () => {
      try {
        console.log(`🔍 Fetching website with ID: ${id}`);
        const result = await axios.get(
          `${serverUrl}/api/website/get-by-id/${id}`,
          { withCredentials: true },
        );
        console.log("✅ Website loaded successfully");
        setWebsite(result.data.data);
        setCode(result.data.data.latestCode);
        setMessages(result.data.data.conversation);
        setError(""); // Clear any previous errors
      } catch (error) {
        console.error("❌ Error loading website:", error);
        const errorMsg =
          error.response?.data?.message ||
          error.message ||
          "Failed to load website";
        setError(errorMsg);
      }
    };

    handleGetWebsite();
  }, [id]);

  useEffect(() => {
    if (!iframeRef.current || !code) return;
    const blob = new Blob([code], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    iframeRef.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [code]);

  if (error) {
    return (
      <div
        className="h-screen flex items-center justify-center transition-colors duration-300"
        style={{
          backgroundColor: bgColor,
          color: "#ef4444",
        }}
      >
        {error}
      </div>
    );
  }
  if (!website) {
    return (
      <div
        className="h-screen flex items-center justify-center transition-colors duration-300"
        style={{
          backgroundColor: bgColor,
          color: textColor,
        }}
      >
        Loading...
      </div>
    );
  }

  return (
    <div
      className="h-screen w-screen flex overflow-hidden transition-colors duration-300"
      style={{
        backgroundColor: bgColor,
        color: textColor,
      }}
    >
      <aside
        className="hidden lg:flex w-95 flex-col border-r transition-colors duration-300"
        style={{
          backgroundColor: sidebarBg,
          borderRightColor: borderColor,
        }}
      >
        <Header />
        <>
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] ${
                  m.role === "user" ? "ml-auto" : "mr-auto"
                }`}
              >
                <div
                  className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-gray-900 dark:bg-white text-white dark:text-black"
                      : "bg-gray-100 dark:bg-white/5 border border-gray-300 dark:border-white/10 text-gray-900 dark:text-zinc-200"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {updateLoading && (
              <div className="max-w-[85%] mr-auto">
                <div className="px-4 py-2.5 rounded-2xl text-xs bg-gray-100 dark:bg-white/5 border border-gray-300 dark:border-white/10 text-gray-600 dark:text-zinc-400 italic">
                  {thinkingSteps[thinkingIndex]}
                </div>
              </div>
            )}
          </div>
          <div className="p-3 border-t border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-black">
            <div className="flex gap-2">
              <input
                placeholder="Describe Changes..."
                className="flex-1 resize-none rounded-2xl px-4 py-3 bg-white dark:bg-white/5 border border-gray-300 dark:border-white/10 text-gray-900 dark:text-white text-sm outline-none placeholder-gray-500 dark:placeholder-zinc-400"
                onChange={(e) => setPrompt(e.target.value)}
                value={prompt}
              />
              <button
                className="px-4 py-3 rounded-2xl bg-gray-900 dark:bg-white text-white dark:text-black"
                disabled={updateLoading}
                onClick={handleUpdate}
              >
                <Send size={14} />
              </button>
            </div>
          </div>
        </>
      </aside>

      <div className="flex-1 flex flex-col">
        <div className="h-14 px-4 flex justify-between items-center border-b border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-black/80">
          <span className="text-xs text-gray-600 dark:text-zinc-400">
            Live Preview
          </span>
          <div className="flex gap-2">
            {website.deployed ? (
              ""
            ) : (
              <button
                className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-linear-to-r from-indigo-500 to-purple-500 text-sm font-semibold hover:scale-105 transition"
                onClick={handleDeploy}
              >
                <Rocket size={14} /> Deploy
              </button>
            )}

            <button className="p-2 lg:hidden" onClick={() => setShowChat(true)}>
              <MessageSquare size={18} />
            </button>

            <button className="p-2" onClick={() => setShowCode(true)}>
              <Code2 size={18} />
            </button>
            <button className="p-2" onClick={() => setShowFullPreview(true)}>
              <Monitor size={18} />
            </button>
          </div>
        </div>

        <iframe
          ref={iframeRef}
          sandbox="allow-scripts allow-same-origin allow-forms"
          className="flex-1 w-full bg-white"
        />
      </div>

      <AnimatePresence>
        {showChat && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-[9999] bg-black flex flex-col"
          >
            <Header onclose={() => setShowChat(false)} />
            <>
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`max-w-[85%] ${
                      m.role === "user" ? "ml-auto" : "mr-auto"
                    }`}
                  >
                    <div
                      className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        m.role === "user"
                          ? "bg-white text-black"
                          : "bg-white/5 border border-white/10 text-zinc-200"
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                ))}

                {updateLoading && (
                  <div className="max-w-[85%] mr-auto">
                    <div className="px-4 py-2.5 rounded-2xl text-xs bg-white/5 border border-white/10 text-zinc-400 italic">
                      {thinkingSteps[thinkingIndex]}
                    </div>
                  </div>
                )}
              </div>
              <div className="p-3 border-t border-white/10">
                <div className="flex gap-2">
                  <input
                    placeholder="Describe Changes..."
                    className="flex-1 resize-none rounded-2xl px-4 py-3 bg-white/5 border border-white/10 text-sm outline-none"
                    onChange={(e) => setPrompt(e.target.value)}
                    value={prompt}
                  />
                  <button
                    className="px-4 py-3 rounded-2xl bg-white text-black"
                    disabled={updateLoading}
                    onClick={handleUpdate}
                  >
                    <Send size={14} />
                  </button>
                </div>
              </div>
            </>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCode && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            className="fixed inset-y-0 right-0 w-full lg:w-[45%] z-[9999] bg-[#1e1e1e] flex flex-col"
          >
            <div className="h-12 px-4 flex justify-between items-center border-b border-white/10 bg-[#1e1e1e]">
              <span className="text-sm font-medium">index.html</span>
              <button onClick={() => setShowCode(false)}>
                <X size={18} />
              </button>
            </div>
            <Editor
              theme="vs-dark"
              value={code}
              language="html"
              onChange={(v) => setCode(v)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showFullPreview && (
          <motion.div className="fixed inset-0 z-[9999] bg-black">
            <iframe
              className="w-full h-full bg-white"
              srcDoc={code}
              sandbox="allow-scripts allow-same-origin allow-forms"
            />
            <button
              onClick={() => setShowFullPreview(false)}
              className="absolute top-4 right-4 p-2 bg-black/70 rounded-lg"
            >
              <X />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  function Header({ onclose }) {
    return (
      <div className="h-14 px-4 flex items-center justify-between border-b border-gray-200 dark:border-white/10 bg-white dark:bg-black">
        <span className="font-semibold truncate text-gray-900 dark:text-white">
          {website.title}
        </span>
        <div className="flex items-center gap-2">
          <ThemeToggleButton />
          {onclose && (
            <button onClick={onclose}>
              <X size={18} className="text-gray-900 dark:text-white" />
            </button>
          )}
        </div>
      </div>
    );
  }
}

export default WebsiteEditor;
