"use client";

import { useState } from "react";
import friends from "../data/friends";
import LocketFeed from "../components/LocketFeed";

function NetflixAvatar({ friend, size = "lg", showLockOverlay = false }) {
  const dims =
    size === "sm"
      ? "w-11 h-11 rounded-[4px]"
      : size === "md"
      ? "w-24 h-24 sm:w-28 sm:h-28 rounded-[4px]"
      : "w-[116px] h-[116px] sm:w-[144px] sm:h-[144px] rounded-[4px]";

  return (
    <div
      className={`relative overflow-hidden ${dims} shrink-0`}
      style={{ backgroundColor: friend.tileBg || "#E50914" }}
    >
      <svg
        viewBox="0 0 100 100"
        className={`w-full h-full pointer-events-none ${
          showLockOverlay ? "brightness-50" : ""
        }`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`g-${friend.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.22)" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" fill={friend.tileBg || "#E50914"} />
        <rect width="100" height="100" fill={`url(#g-${friend.id})`} />
        <circle cx="31" cy="36" r="6" fill="#ffffff" />
        <circle cx="69" cy="36" r="6" fill="#ffffff" />
        <path
          d="M 27 57 Q 54 78 76 54"
          fill="none"
          stroke="#ffffff"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
      </svg>

      {showLockOverlay && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/35">
          <svg
            viewBox="0 0 24 24"
            className="w-8 h-8 text-white drop-shadow"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
        </div>
      )}
    </div>
  );
}

function LockIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export default function Home() {
  const [screen, setScreen] = useState("profiles"); // "profiles" | "password" | "appreciation" | "locket"
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [unlockedContent, setUnlockedContent] = useState(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [manageMode, setManageMode] = useState(false);

  const openProfile = (friend) => {
    setSelectedFriend(friend);
    setUnlockedContent(null);
    setPassword("");
    setError("");
    setLoading(false);
    setShowHint(false);
    setShowPass(false);
    setScreen("password");
  };

  const handleUnlock = async (e) => {
    e.preventDefault();
    if (!selectedFriend || loading) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedFriend.id,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Incorrect password. Please try again.");
        setShakeKey((k) => k + 1);
        return;
      }

      setUnlockedContent(data.content);
      setScreen("appreciation");
    } catch {
      setError("Something went wrong. Please try again.");
      setShakeKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    setScreen("profiles");
    setSelectedFriend(null);
    setUnlockedContent(null);
    setPassword("");
    setError("");
    setLoading(false);
  };

  // SCREEN 1: AUTHENTIC NETFLIX "WHO'S WATCHING?"
  if (screen === "profiles") {
    return (
      <main className="min-h-screen bg-[#141414] text-white flex flex-col relative">
        <header className="w-full px-6 sm:px-14 py-5 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between">
          <span className="text-[#E50914] font-black tracking-[0.06em] text-xl sm:text-2xl uppercase select-none">
            SAWADEEKAP
          </span>
        </header>

        <section className="relative z-20 flex-1 flex flex-col items-center justify-center px-6 pb-24 animate-fade-in-up">
          <h1 className="text-[32px] sm:text-[48px] md:text-[54px] font-normal tracking-tight text-white mb-8 sm:mb-10 text-center">
            {manageMode ? "Manage Profiles:" : "Who\u2019s watching?"}
          </h1>

          <div className="flex flex-wrap justify-center gap-5 sm:gap-7 max-w-[1160px]">
            {friends.map((friend) => (
              <button
                key={friend.id}
                type="button"
                onClick={() => openProfile(friend)}
                className="group flex flex-col items-center focus:outline-none cursor-pointer"
              >
                <div className="rounded-[4px] border-[3px] border-transparent group-hover:border-white group-focus-visible:border-white transition-colors duration-150 overflow-hidden">
                  <NetflixAvatar
                    friend={friend}
                    size="lg"
                    showLockOverlay={manageMode}
                  />
                </div>
                <span className="mt-3 text-[15px] sm:text-[17px] text-[#808080] group-hover:text-white transition-colors duration-150">
                  {friend.name}
                </span>
                <span className="mt-1.5 text-[#808080]/70 group-hover:text-white/80 transition-colors">
                  <LockIcon className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>

          <div className="mt-14 sm:mt-16 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setManageMode((m) => !m)}
              className="px-7 py-2 border border-[#808080] text-[#808080] hover:border-white hover:text-white text-[13px] sm:text-[15px] tracking-[0.15em] uppercase transition-colors cursor-pointer"
            >
              {manageMode ? "Done" : "Manage Profiles"}
            </button>

            <button
              type="button"
              onClick={() => setScreen("locket")}
              className="px-7 py-2 border border-[#E50914] text-[#E50914] hover:bg-[#E50914] hover:text-white text-[13px] sm:text-[15px] tracking-[0.15em] uppercase transition-colors cursor-pointer"
            >
              Group Locket
            </button>
          </div>
        </section>
      </main>
    );
  }

  // SCREEN 2: NETFLIX PROFILE LOCK / PASSWORD ENTRY
  if (screen === "password" && selectedFriend) {
    return (
      <main className="min-h-screen bg-[#141414] text-white flex flex-col relative">
        <header className="w-full px-6 sm:px-14 py-5 flex items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            className="text-[#E50914] font-black tracking-[0.06em] text-xl sm:text-2xl uppercase cursor-pointer"
          >
            SAWADEEKAP
          </button>
          <button
            type="button"
            onClick={goBack}
            aria-label="Close"
            className="w-10 h-10 flex items-center justify-center text-[#b3b3b3] hover:text-white text-2xl transition-colors cursor-pointer"
          >
            ✕
          </button>
        </header>

        <section className="flex-1 flex flex-col items-center justify-center px-6 pb-20 animate-scale-in">
          <div className="w-full max-w-md flex flex-col items-center text-center">
            <p className="text-[#b3b3b3] text-sm sm:text-base mb-5">
              Profile Lock is currently on.
            </p>

            <div className="mb-4 rounded-[4px] border-2 border-white/25 overflow-hidden">
              <NetflixAvatar friend={selectedFriend} size="md" showLockOverlay />
            </div>

            <h1 className="text-2xl sm:text-3xl font-medium text-white mb-7">
              Enter your password for {selectedFriend.name}
            </h1>

            <form
              key={shakeKey}
              onSubmit={handleUnlock}
              className={`w-full space-y-4 ${error ? "animate-shake-lock" : ""}`}
            >
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="Password"
                  autoFocus
                  disabled={loading}
                  className="w-full h-13 bg-[#333333] border border-transparent focus:border-white focus:bg-[#454545] rounded-[4px] px-4 pr-16 text-white placeholder-[#8c8c8c] outline-none text-base transition-colors disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#b3b3b3] hover:text-white px-2 py-1 cursor-pointer"
                >
                  {showPass ? "HIDE" : "SHOW"}
                </button>
              </div>

              {error && (
                <p className="text-left text-sm text-[#e87c03]">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-[#E50914] hover:bg-[#c11119] disabled:opacity-70 text-white font-semibold rounded-[4px] text-base transition-colors cursor-pointer"
              >
                {loading ? "Checking..." : "Unlock"}
              </button>
            </form>

            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="mt-6 text-sm text-[#b3b3b3] hover:text-white hover:underline cursor-pointer"
            >
              {showHint ? "Hide hint" : "Forgot password?"}
            </button>

            {showHint && (
              <p className="mt-3 text-sm text-[#e5e5e5] bg-white/10 rounded-[4px] px-4 py-2.5 animate-fade-in-up">
                {selectedFriend.hint}
              </p>
            )}

            <button
              type="button"
              onClick={goBack}
              className="mt-10 text-xs tracking-[0.16em] uppercase text-[#808080] hover:text-white transition-colors cursor-pointer"
            >
              ← Back to profiles
            </button>
          </div>
        </section>
      </main>
    );
  }

  // SCREEN 3A: GIRLS' WARM CREAM APPRECIATION LETTER
  if (
    screen === "appreciation" &&
    selectedFriend?.type === "girl" &&
    unlockedContent
  ) {
    return (
      <main className="min-h-screen paper-texture text-[#2B2623] flex flex-col">
        <header className="w-full px-6 sm:px-14 py-6 flex items-center justify-between border-b border-[#E4DACB]/70">
          <button
            type="button"
            onClick={goBack}
            className="text-xs tracking-[0.22em] uppercase text-[#7C7267] hover:text-[#2B2623] transition-colors cursor-pointer"
          >
            ← Profiles
          </button>
          <span className="text-xs tracking-[0.22em] uppercase text-[#7C7267]">
            {unlockedContent.date}
          </span>
        </header>

        <article className="flex-1 flex items-center justify-center px-6 py-14 sm:py-24">
          <div className="w-full max-w-2xl bg-[#FAF7F2]/85 border border-[#E6DDD0] rounded-sm px-7 py-12 sm:px-16 sm:py-16 shadow-[0_24px_70px_rgba(43,38,35,0.08)] animate-fade-in-up">
            <p className="text-[11px] tracking-[0.28em] uppercase text-[#9A8E80] mb-7">
              SAWADEEKAP
            </p>

            <h1 className="font-serif-letter italic text-4xl sm:text-6xl font-medium text-[#1F1B18] mb-10">
              {unlockedContent.greeting}
            </h1>

            <div className="font-serif-letter text-xl sm:text-[23px] leading-[1.85] text-[#3B3530] space-y-6">
              {unlockedContent.letter.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-14 pt-8 border-t border-[#E4DACB] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="font-serif-letter italic text-lg text-[#756B60]">
                  {unlockedContent.closing}
                </p>
                <p className="font-serif-letter text-3xl sm:text-4xl text-[#1F1B18] mt-1">
                  {unlockedContent.signature}
                </p>
              </div>
              <button
                type="button"
                onClick={goBack}
                className="self-start sm:self-auto text-xs tracking-[0.2em] uppercase text-[#8A7F73] hover:text-[#1F1B18] transition-colors cursor-pointer"
              >
                Close letter
              </button>
            </div>
          </div>
        </article>
      </main>
    );
  }

  // SCREEN 3B: GUYS' PAGE
  if (screen === "appreciation" && selectedFriend?.type === "guy") {
    return (
      <main className="min-h-screen bg-[#141414] text-white flex flex-col">
        <header className="w-full px-6 sm:px-14 py-5 flex items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            className="text-xs tracking-[0.2em] uppercase text-[#b3b3b3] hover:text-white transition-colors cursor-pointer"
          >
            ← Back to profiles
          </button>
        </header>

        <section className="flex-1 flex flex-col items-center justify-center px-6 pb-20 text-center animate-fade-in-up">
          <div
            className="text-[160px] sm:text-[220px] leading-none select-none mb-8"
            role="img"
            aria-label="middle finger"
          >
            🖕
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
            Happy New Yearn Labyu Pre
          </h1>

          <button
            type="button"
            onClick={goBack}
            className="mt-12 px-7 py-2.5 border border-[#808080] text-[#808080] hover:border-white hover:text-white text-xs sm:text-sm tracking-[0.15em] uppercase transition-colors cursor-pointer"
          >
            Switch Profile
          </button>
        </section>
      </main>
    );
  }

  // SCREEN 4: GROUP LOCKET FEED
  if (screen === "locket") {
    return <LocketFeed onBack={goBack} />;
  }

  return null;
}