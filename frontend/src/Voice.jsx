import React, { useState, useRef, useEffect } from "react";

function Voice() {
  const [listening, setListening] = useState(false);
  const [starting, setStarting] = useState(false); // guard against double-starts
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef(null);

  useEffect(() => {
    return () => {
      const r = recognitionRef.current;
      if (r) {
        try {
          r.onstart = null;
          r.onend = null;
          r.onresult = null;
          r.onerror = null;
          if (typeof r.stop === "function") r.stop();
        } catch (e) {
          /* ignore cleanup errors */
        }
        recognitionRef.current = null;
      }
    };
  }, []);

  const stopListening = () => {
    const r = recognitionRef.current;
    if (r) {
      r.onstart = null;
      r.onend = null;
      r.onresult = null;
      r.onerror = null;
      try {
        if (typeof r.stop === "function") r.stop();
      } catch (e) {
        try {
          if (typeof r.abort === "function") r.abort();
        } catch (e2) {
          /* ignore */
        }
      }
      recognitionRef.current = null;
    }
    setListening(false);
    setStarting(false);
  };

  const startListening = async () => {
    if (starting || listening) return; // already in progress
    setStarting(true);
    const SpeechRecognition = window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // If SpeechRecognition is not supported, try to trigger permission prompt.
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          stream.getTracks().forEach((t) => t.stop());
          console.warn(
            "SpeechRecognition not available. Try Chrome or Edge with Web Speech API."
          );
        } catch (err) {
          console.warn("Microphone permission denied or not available:", err.message);
        }
      } else {
        console.warn("Browser does not support the Web Speech API or getUserMedia.");
      }
      setStarting(false);
      return;
    }

    try {
      // Stop any existing recognition instance first
      if (recognitionRef.current) {
        try {
          recognitionRef.current.onend = null;
          if (typeof recognitionRef.current.stop === "function") recognitionRef.current.stop();
        } catch (e) {
          try {
            if (typeof recognitionRef.current.abort === "function") recognitionRef.current.abort();
          } catch (e2) {
            /* ignore */
          }
        }
        recognitionRef.current = null;
      }

      const recognition = new SpeechRecognition();
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.lang = navigator.language || "en-US";

      recognition.onstart = () => {
        setListening(true);
        setStarting(false);
      };

      recognition.onend = () => {
        // ensure ref cleared when recognition ends
        recognitionRef.current = null;
        setListening(false);
        setStarting(false);
      };

      recognition.onresult = (event) => {
        const text = event.results[0][0].transcript;
        setTranscript((t) => (t ? t + "\n" + text : text));
        console.log("SpeechRecognition transcript:", text);
        // Basic command handling: open URLs or perform simple actions
        try {
          handleCommand && handleCommand(text);
        } catch (e) {
          console.warn("handleCommand failed:", e);
        }
      };

      recognition.onerror = (event) => {
        console.error("SpeechRecognition error:", event.error || event);
        // If an unrecoverable error occurs, stop the instance
        try {
          if (typeof recognition.stop === "function") recognition.stop();
        } catch (e) {
          /* ignore */
        }
      };

      // clear previous transcript when starting a fresh session
      setTranscript("");

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error("startListening failed:", err);
      setStarting(false);
      setListening(false);
    }
  };

  // Simple command parser and action executor
  const handleCommand = (text) => {
    if (!text) return;
    const t = text.toLowerCase();

    // Open YouTube
    if (t.includes("open youtube") || t.includes("open the youtube") || t.includes("go to youtube")) {
      window.open("https://www.youtube.com", "_blank");
      return;
    }

    // Search YouTube for a query: "search youtube for cats"
    const ytSearchMatch = t.match(/search youtube for (.+)/);
    if (ytSearchMatch) {
      const q = ytSearchMatch[1].trim();
      if (q) window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, "_blank");
      return;
    }

    // Open Google
    if (t.includes("open google") || t.includes("go to google") || t.includes("open the google")) {
      window.open("https://www.google.com", "_blank");
      return;
    }

    // Open Gmail
    if (t.includes("open gmail") || t.includes("open mail") || t.includes("open gmail inbox")) {
      window.open("https://mail.google.com", "_blank");
      return;
    }
  };

  const toggle = () => {
    if (starting) return; // ignore clicks while starting
    if (listening) stopListening();
    else startListening();
  };

  return (
    <div className="voice-widget">
      <div className="controls">
        <button
          onClick={toggle}
          className="px-4 py-2 bg-blue-600 text-white rounded"
          aria-pressed={listening}
        >
          {starting ? "Starting…" : listening ? "Stop" : "Start Assistant"}
        </button>
      </div>
      <div className="mt-2">
        <strong>Transcript:</strong>
        <pre className="whitespace-pre-wrap bg-gray-50 p-2 mt-1 rounded">{transcript || "(empty)"}</pre>
      </div>
    </div>
  );
}

export default Voice;