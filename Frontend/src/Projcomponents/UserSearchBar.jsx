import React, { useState, useEffect } from "react";
import { Search, X, UserCheck } from "lucide-react";
import { Input } from "./components/ui/input";
import { Button } from "./components/ui/button";

const DEFAULT_USERS = [
  {
    id: "u-1",
    username: "AaravSen",
    email: "aarav.sen@example.com",
    peerId: "peer-1042-luma",
    plan: "premium",
    online: true,
  },
  {
    id: "u-2",
    username: "MeeraRoy",
    email: "meera.roy@example.com",
    peerId: "peer-2089-luma",
    plan: "free",
    online: true,
  },
  {
    id: "u-3",
    username: "RohanDas",
    email: "rohan.das@example.com",
    peerId: "peer-3317-luma",
    plan: "team",
    online: false,
  },
  {
    id: "u-4",
    username: "AnanyaBose",
    email: "ananya.bose@example.com",
    peerId: "peer-4910-luma",
    plan: "premium",
    online: true,
  },
];

function UserSearchBar({
  currentUserEmail = "",
  usersList = DEFAULT_USERS,
  selectedRecipient = null,
  onSelectRecipient,
  onClearRecipient,
  placeholder = "Search users by username, email, or Peer ID...",
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    if (!trimmed) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    let cancelled = false;
    setIsSearching(true);

    const timer = setTimeout(async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
        const res = await fetch(
          `${apiUrl}/api/users/search?q=${encodeURIComponent(trimmed)}`,
          { credentials: "include" }
        );

        if (res.ok) {
          const data = await res.json().catch(() => ({}));
          if (!cancelled && Array.isArray(data.users)) {
            setSearchResults(
              data.users.filter((u) => u.email !== currentUserEmail)
            );
            setIsSearching(false);
            return;
          }
        }
      } catch {
        // Fall back to local list when backend endpoint is unavailable
      }

      if (!cancelled) {
        const filtered = (usersList || []).filter(
          (u) =>
            u.email !== currentUserEmail &&
            (u.username?.toLowerCase().includes(trimmed) ||
              u.email?.toLowerCase().includes(trimmed) ||
              u.peerId?.toLowerCase().includes(trimmed))
        );
        setSearchResults(filtered);
        setIsSearching(false);
      }
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, usersList, currentUserEmail]);

  const handleChoose = (candidate) => {
    setSearchQuery("");
    setSearchResults([]);
    if (onSelectRecipient) {
      onSelectRecipient(candidate);
    }
  };

  return (
    <div className="relative z-30 rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7c7267]" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={placeholder}
            aria-label="Search users"
            className="h-11 rounded-xl border-[#dfd7c8] bg-[#faf6ef] pl-10 pr-9 text-sm text-[#3d342b] placeholder:text-[#8a7f72] focus-visible:ring-[#63497a]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear user search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#7c7267] hover:bg-[#efe8dc] hover:text-[#4f3a66]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {selectedRecipient && (
          <div className="flex items-center justify-between sm:justify-start gap-2 rounded-xl border border-white/25 bg-[#faf6ef] px-3.5 py-2 text-xs font-medium text-[#4f3a66] shadow-2xs">
            <UserCheck className="h-4 w-4 text-[#6d8271] shrink-0" />
            <span className="truncate">
              Peer: <strong>{selectedRecipient.username}</strong>
            </span>
            {onClearRecipient && (
              <button
                type="button"
                onClick={onClearRecipient}
                aria-label="Deselect peer"
                className="ml-1 rounded p-0.5 text-[#7c7267] hover:bg-[#efe8dc] hover:text-[#4f3a66]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {searchQuery.trim() !== "" && (
        <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-40 overflow-hidden rounded-2xl border border-white/40 bg-[#faf6ef] text-[#4f3a66] shadow-2xl">
          {isSearching ? (
            <div className="px-4 py-3.5 text-sm text-[#6e6459]">
              Searching users...
            </div>
          ) : searchResults.length === 0 ? (
            <div className="px-4 py-3.5 text-sm text-[#6e6459]">
              No matching users found for &ldquo;{searchQuery.trim()}&rdquo;.
            </div>
          ) : (
            <ul className="max-h-64 divide-y divide-[#ebe4d8] overflow-y-auto">
              {searchResults.map((candidate) => (
                <li
                  key={candidate.id || candidate._id || candidate.email}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-[#f3ede2]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#3d342b] truncate">
                        {candidate.username}
                      </span>
                      {candidate.online && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#e1e8e0] px-2 py-0.5 text-[11px] font-medium text-[#4f6654]">
                          Online
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-[#6e6459]">
                      {candidate.email} ·{" "}
                      <span className="font-mono">{candidate.peerId}</span>
                    </p>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleChoose(candidate)}
                    className="shrink-0 rounded-lg bg-[#63497a] hover:bg-[#503966] text-white text-xs"
                  >
                    Select Peer
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default UserSearchBar