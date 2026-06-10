import React, { useContext, useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { UserDataContext } from "../context/UserDataContext";
import axios from "axios";

const Home = () => {
  const { userData, selectedImage, logout } = useContext(UserDataContext);
  const navigate = useNavigate();

  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [assistantReply, setAssistantReply] = useState("");
  const [loadingReply, setLoadingReply] = useState(false);
  const [micTestResult, setMicTestResult] = useState("");
  const [micBlockedNotice, setMicBlockedNotice] = useState("");

  const recognitionRef = useRef(null);

  useEffect(() => {
    if (!userData) {
      navigate("/signin");
    }
  }, [userData, navigate]);

  const handleLogout = async () => {
    await logout();
    navigate("/signin");
  };

  const speak = (text) => {
    if (!window.speechSynthesis) return;

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  };

  const sendPromptToGemini = useCallback(async (promptText) => {
    if (!promptText) return;

    setLoadingReply(true);

    try {
      const res = await axios.get("http://localhost:8000", {
        params: { prompt: promptText },
      });

      let reply = "";
      const d = res?.data;

      if (!d) reply = "No response";
      else if (typeof d === "string") reply = d;
      else if (d.candidates && d.candidates[0]?.content?.parts?.[0]?.text) {
        reply = d.candidates[0].content.parts[0].text;
      } else if (d.text) reply = d.text;
      else reply = JSON.stringify(d);

      setAssistantReply(reply);
      speak(reply);
    } catch (error) {
      console.log(error);
      setAssistantReply("Failed to connect with AI");
    }

    setLoadingReply(false);
  }, []);

  

  

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech Recognition not supported in this browser");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = true;

    // command handler defined inside effect to avoid changing deps
    const runJarvisCommand = (text) => {
      const command = text.toLowerCase();

      if (command.includes("open youtube")) {
        speak("Opening YouTube");
        window.open("https://youtube.com", "_blank");
        return;
      }

      if (command.includes("open google")) {
        speak("Opening Google");
        window.open("https://google.com", "_blank");
        return;
      }

      if (command.includes("search")) {
        const query = command.replace("search", "");
        speak("Searching Google");
        window.open(`https://www.google.com/search?q=${query}`, "_blank");
        return;
      }

      if (command.includes("time")) {
        const time = new Date().toLocaleTimeString();
        setAssistantReply(`Current time is ${time}`);
        speak(`Current time is ${time}`);
        return;
      }

      if (command.includes("joke")) {
        const jokes = [
          "Why do programmers hate nature? Too many bugs.",
          "Why did the computer show up at work late? It had a hard drive.",
          "Why do Java developers wear glasses? Because they don't see sharp.",
        ];

        const joke = jokes[Math.floor(Math.random() * jokes.length)];

        setAssistantReply(joke);
        speak(joke);
        return;
      }

      if (command.includes("calculate")) {
        const exp = command.replace("calculate", "").trim();
        const evaluateExpression = (input) => {
          const ops = { '+': 1, '-': 1, '*': 2, '/': 2 };
          const isNumber = (s) => /^[0-9.]+$/.test(s);
          const tokens = [];
          let num = '';
          for (let i = 0; i < input.length; i++) {
            const ch = input[i];
            if ((ch >= '0' && ch <= '9') || ch === '.') { num += ch; continue; }
            if (num) { tokens.push(num); num = ''; }
            if ('+-*/()'.includes(ch)) tokens.push(ch);
          }
          if (num) tokens.push(num);
          const out = []; const stack = [];
          for (const t of tokens) {
            if (isNumber(t)) out.push(t);
            else if (t in ops) {
              while (stack.length && stack[stack.length-1] in ops && ops[t] <= ops[stack[stack.length-1]]) out.push(stack.pop());
              stack.push(t);
            } else if (t === '(') stack.push(t);
            else if (t === ')') { while (stack.length && stack[stack.length-1] !== '(') out.push(stack.pop()); stack.pop(); }
          }
          while (stack.length) out.push(stack.pop());
          const evalStack = [];
          for (const tk of out) {
            if (isNumber(tk)) evalStack.push(parseFloat(tk));
            else { const b = evalStack.pop(); const a = evalStack.pop(); if (tk === '+') evalStack.push(a+b); else if (tk === '-') evalStack.push(a-b); else if (tk === '*') evalStack.push(a*b); else if (tk === '/') evalStack.push(a/b); }
          }
          return evalStack[0];
        };
        try {
          const result = evaluateExpression(exp);
          if (typeof result === 'number' && Number.isFinite(result)) { setAssistantReply(`Answer is ${result}`); speak(`Answer is ${result}`); }
          else speak('Sorry I cannot calculate that');
        } catch { speak('Sorry I cannot calculate that'); }
        return;
      }

      // fallback: send to AI
      sendPromptToGemini(text);
    };

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.onresult = (event) => {
      const text = event.results[event.results.length - 1][0].transcript;

      setTranscript(text);
      try {
        runJarvisCommand(text);
      } catch (err) {
        console.error('runJarvisCommand failed:', err);
      }
    };

    recognition.onerror = (event) => {
      console.log(event.error);
      // Provide clearer user guidance when permission is denied
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setMicBlockedNotice(
          "Speech recognition permission denied. Allow microphone in browser settings (click the lock icon → Site settings → Allow microphone), then reload the page."
        );
      }

      setListening(false);
    };

    recognitionRef.current = recognition;
  }, [sendPromptToGemini]);

  const startListening = async () => {
    const rec = recognitionRef.current;

    if (!rec) return;

    try {
      // If Permissions API is available, check microphone permission first
      try {
        if (navigator.permissions && navigator.permissions.query) {
          const p = await navigator.permissions.query({ name: "microphone" });
          if (p.state === "denied") {
            setMicBlockedNotice(
              "Microphone access is blocked for this site. Please allow microphone in browser/site settings (click the lock icon in the address bar)."
            );
            return;
          }
        }
      } catch (permErr) {
        // ignore permission API errors and continue to prompt via getUserMedia
        console.log("Permissions API check failed:", permErr);
      }

      // Trigger browser permission prompt (or succeed if already allowed)
      await navigator.mediaDevices.getUserMedia({ audio: true });

      setTranscript("");
      setAssistantReply("");

      rec.start();
    } catch (err) {
      console.log(err);
      // Provide explicit guidance for common permission errors
      if (err && (err.name === "NotAllowedError" || err.name === "SecurityError")) {
        setMicBlockedNotice(
          "Microphone permission denied. Click the lock icon in the address bar → Site settings → Allow Microphone, then reload the page."
        );
      } else {
        setMicBlockedNotice("Could not access microphone: " + (err.message || err.name));
      }
    }
  };

  const requestMicPermission = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicBlockedNotice("");
      setMicTestResult("Microphone access granted");
      // small visual feedback
      setTimeout(() => setMicTestResult(""), 2500);
    } catch (err) {
      const name = err?.name || err?.message || String(err);
      setMicBlockedNotice("Microphone permission denied: " + name);
      setMicTestResult(`Error: ${name}`);
    }
  };

  const stopListening = () => {
    const rec = recognitionRef.current;

    if (rec) {
      rec.stop();
    }

    setListening(false);
  };

  const testMicrophone = async () => {
    try {
      setMicTestResult("Checking permissions...");

      if (navigator.permissions && navigator.permissions.query) {
        try {
          const p = await navigator.permissions.query({ name: "microphone" });
          setMicTestResult(`Permission state: ${p.state}`);
        } catch (permErr) {
          // permissions API may throw on some browsers; ignore
          console.log("Permissions API check failed:", permErr);
        }
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicTestResult("Microphone access OK");
      setMicBlockedNotice("");
    } catch (err) {
      console.error("Microphone test failed:", err);
      const name = err?.name || err?.message || String(err);
      setMicTestResult(`Error: ${name}`);

      if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") {
        setMicBlockedNotice(
          "Microphone permission denied. Click the lock icon → Site settings → Allow Microphone, then reload the page."
        );
      } else {
        setMicBlockedNotice("Could not access microphone: " + name);
      }
    }
  };

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center bg-gradient-to-t from-black to-[#030335] px-4">
      <h1 className="text-4xl font-bold text-white mb-4">Welcome Home</h1>

      {micBlockedNotice && (
        <div className="w-full max-w-md mb-4 p-3 rounded bg-red-700 text-white">
          <div className="font-semibold">Microphone issue</div>
          <div className="text-sm mt-1">{micBlockedNotice}</div>
          <div className="text-xs mt-2">To allow: click the lock icon in the address bar → Site settings → Allow Microphone → Reload the page.</div>
          <div className="mt-3 flex gap-3">
            <button onClick={() => setMicBlockedNotice("")} className="px-3 py-1 bg-white text-black rounded">Dismiss</button>
            <button onClick={requestMicPermission} className="px-3 py-1 bg-white/90 text-black rounded">Request permission</button>
          </div>
        </div>
      )}

      {selectedImage ? (
        <img
          src={selectedImage}
          alt="assistant"
          className="w-[200px] h-[300px] rounded-2xl object-cover mb-4 border-2 border-blue-500"
        />
      ) : (
        <div className="w-[200px] h-[300px] bg-gray-700 rounded-2xl flex items-center justify-center text-white">
          No Image
        </div>
      )}

      <p className="text-white text-2xl mb-6">
        Name: {userData?.assistantName || "Your Assistant"}
      </p>

      <div className="flex gap-4 mb-6">
        <button
          onClick={() => navigate("/customize")}
          className="px-6 py-3 bg-blue-500 text-white rounded-full"
        >
          Customize
        </button>

        <button
          onClick={handleLogout}
          className="px-6 py-3 bg-red-500 text-white rounded-full"
        >
          Logout
        </button>
      </div>

      <div className="w-full max-w-md bg-white/5 p-6 rounded-lg border border-white/10 text-white">
        <h2 className="text-2xl mb-3">Voice Assistant</h2>

        {!listening ? (
          <button
            onClick={startListening}
            className="px-4 py-2 bg-green-500 rounded-full"
          >
            Start Listening
          </button>
        ) : (
          <button
            onClick={stopListening}
            className="px-4 py-2 bg-yellow-500 rounded-full"
          >
            Stop
          </button>
        )}

        <div className="mt-4">
          <div className="text-gray-300">Transcript</div>
          <div className="bg-black/30 p-2 rounded mt-1 min-h-[40px]">
            {transcript || "—"}
          </div>
        </div>

        <div className="mt-4">
          <div className="text-gray-300">Assistant Reply</div>
          <div className="bg-black/30 p-2 rounded mt-1 min-h-[40px]">
            {loadingReply ? "Thinking..." : assistantReply || "—"}
          </div>
        </div>

        <div className="mt-4">
          <div className="text-gray-300">Microphone Test</div>
          <div className="mt-2 flex items-center gap-3">
            <button onClick={testMicrophone} className="px-4 py-2 bg-blue-500 rounded text-white">Test Microphone</button>
            <div className="text-sm text-gray-300">{micTestResult || '(not tested)'}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;

