import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
    HiOutlineMagnifyingGlass,
    HiOutlinePhoto,
    HiOutlineXMark,
} from "react-icons/hi2";
import dbservice from "../appwrite/configDb";
import AuthorAvatar from "./AuthorAvatar";

const MIN_SEARCH_LENGTH = 2;

function SearchBar() {
    const searchRef = useRef(null);
    const inputRef = useRef(null);
    const suggestedUsersRequested = useRef(false);
    const authStatus = useSelector((state) => state.auth.status);
    const currentUserId = useSelector((state) => state.auth.userData?.$id);
    const [query, setQuery] = useState("");
    const [posts, setPosts] = useState([]);
    const [users, setUsers] = useState([]);
    const [suggestedUsers, setSuggestedUsers] = useState([]);
    const [suggestionsLoading, setSuggestionsLoading] = useState(false);
    const [suggestionsError, setSuggestionsError] = useState("");
    const [activeTab, setActiveTab] = useState("posts");
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const handlePointerDown = (event) => {
            if (!searchRef.current?.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener("pointerdown", handlePointerDown);
        return () => document.removeEventListener("pointerdown", handlePointerDown);
    }, []);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    useEffect(() => {
        const term = query.trim();
        if (!authStatus || term.length < MIN_SEARCH_LENGTH) return undefined;

        let cancelled = false;
        const timeoutId = setTimeout(async () => {
            try {
                const [postResults, userResults] = await Promise.all([
                    dbservice.searchPosts(term),
                    dbservice.searchUsers(term),
                ]);

                if (cancelled) return;
                if (postResults === false || userResults === false) {
                    throw new Error("Search request failed.");
                }

                setPosts(postResults);
                setUsers(userResults);
                setSearched(true);
                setError("");
            } catch {
                if (!cancelled) {
                    setPosts([]);
                    setUsers([]);
                    setSearched(true);
                    setError("Search couldn’t be completed. Check the Appwrite search indexes.");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }, 250);

        return () => {
            cancelled = true;
            clearTimeout(timeoutId);
        };
    }, [authStatus, query]);

    const handleQueryChange = (event) => {
        const nextQuery = event.target.value;
        setQuery(nextQuery);
        setIsOpen(Boolean(nextQuery.trim()));
        setPosts([]);
        setUsers([]);
        setSearched(false);
        setError("");
        setLoading(nextQuery.trim().length >= MIN_SEARCH_LENGTH);
    };

    const clearSearch = () => {
        setQuery("");
        setPosts([]);
        setUsers([]);
        setSearched(false);
        setLoading(false);
        setError("");
        setIsOpen(false);
    };

    const loadSuggestedUsers = () => {
        if (suggestedUsersRequested.current) return;

        suggestedUsersRequested.current = true;
        setSuggestionsLoading(true);
        dbservice.getSuggestedUsers().then((result) => {
            if (result === false) {
                suggestedUsersRequested.current = false;
                setSuggestionsError("People couldn’t be loaded. Please try again.");
            } else {
                setSuggestedUsers(result);
                setSuggestionsError("");
            }
        }).finally(() => setSuggestionsLoading(false));
    };

    const closeSearch = () => setIsOpen(false);
    const selectedResults = activeTab === "posts" ? posts : users;
    const otherUsers = suggestedUsers.filter((user) => user.userId !== currentUserId);

    return (
        <div ref={searchRef} className="relative w-full">
            <label htmlFor="global-search" className="sr-only">
                Search posts and users
            </label>
            <div className="relative">
                <input
                    ref={inputRef}
                    id="global-search"
                    type="search"
                    role="combobox"
                    aria-expanded={isOpen}
                    aria-controls="global-search-results"
                    aria-autocomplete="list"
                    autoComplete="off"
                    disabled={!authStatus}
                    value={query}
                    onChange={handleQueryChange}
                    onFocus={() => {
                        setIsOpen(true);
                        if (!query.trim()) loadSuggestedUsers();
                    }}
                    onKeyDown={(event) => {
                        if (event.key === "Escape") setIsOpen(false);
                    }}
                    placeholder="Search posts or users"
                    className="h-12 w-full rounded-2xl border border-line/80 bg-mist/95 pl-4 pr-28 text-sm text-ink shadow-lg outline-none backdrop-blur-md transition placeholder:text-ink-soft focus:border-leaf focus:ring-4 focus:ring-leaf/10 disabled:cursor-not-allowed disabled:opacity-60"
                />
                {query && (
                    <button
                        type="button"
                        aria-label="Clear search"
                        onClick={clearSearch}
                        className="absolute right-[5.5rem] top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-ink-soft transition hover:bg-mist hover:text-ink"
                    >
                        <HiOutlineXMark className="h-5 w-5" />
                    </button>
                )}
                <button
                    type="button"
                    disabled={!authStatus}
                    aria-label="Search"
                    onClick={() => {
                        setIsOpen(true);
                        if (!query.trim()) loadSuggestedUsers();
                    }}
                    className="absolute right-1.5 top-1/2 inline-flex h-9 -translate-y-1/2 items-center gap-1.5 rounded-xl bg-canopy px-3 text-xs font-semibold text-on-accent transition-colors hover:bg-canopy-dark hover:text-ink dark:hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <HiOutlineMagnifyingGlass className="h-4 w-4" />
                    <span>Search</span>
                </button>
            </div>

            {authStatus && isOpen && (
                <div
                    id="global-search-results"
                    className="absolute right-0 mt-2 w-full overflow-hidden rounded-2xl border border-line bg-surface/95 shadow-xl backdrop-blur-md"
                >
                    {query.trim() ? (
                        <>
                            <div className="grid grid-cols-2 border-b border-line" role="tablist" aria-label="Search result types">
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === "posts"}
                                    onClick={() => setActiveTab("posts")}
                                    className={`h-12 text-sm font-medium transition-colors ${
                                        activeTab === "posts"
                                            ? "border-b-2 border-leaf text-canopy"
                                            : "text-ink-soft hover:text-ink"
                                    }`}
                                >
                                    Posts <span className="ml-1">{posts.length}</span>
                                </button>
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === "users"}
                                    onClick={() => setActiveTab("users")}
                                    className={`h-12 text-sm font-medium transition-colors ${
                                        activeTab === "users"
                                            ? "border-b-2 border-leaf text-canopy"
                                            : "text-ink-soft hover:text-ink"
                                    }`}
                                >
                                    Users <span className="ml-1">{users.length}</span>
                                </button>
                            </div>

                            <div role="tabpanel" className="max-h-80 overflow-y-auto p-2">
                                {query.trim().length < MIN_SEARCH_LENGTH ? (
                                    <p className="px-3 py-5 text-center text-sm text-ink-soft">
                                        Enter at least {MIN_SEARCH_LENGTH} characters to search.
                                    </p>
                                ) : loading ? (
                                    <p className="px-3 py-5 text-center text-sm text-ink-soft" role="status">
                                        Searching...
                                    </p>
                                ) : error ? (
                                    <p className="px-3 py-5 text-center text-sm text-danger" role="alert">
                                        {error}
                                    </p>
                                ) : selectedResults.length > 0 ? (
                                    activeTab === "posts" ? (
                                        posts.map((post) => (
                                            <Link
                                                key={post.$id}
                                                to={`/post/${post.$id}`}
                                                onClick={closeSearch}
                                                className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-mist"
                                            >
                                                <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-mist text-ink-soft">
                                                    {post.featuredImage ? (
                                                        <img
                                                            src={dbservice.getFileThumbnail(post.featuredImage)}
                                                            alt=""
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <HiOutlinePhoto className="h-6 w-6" />
                                                    )}
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-sm font-medium text-ink">
                                                        {post.title}
                                                    </span>
                                                    <span className="block truncate text-xs text-ink-soft">
                                                        {post.authorName || "Unknown Author"}
                                                    </span>
                                                </span>
                                            </Link>
                                        ))
                                    ) : (
                                        users.map((user) => (
                                            <Link
                                                key={user.userId}
                                                to={`/profile/${encodeURIComponent(user.userId)}`}
                                                onClick={closeSearch}
                                                className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-mist"
                                            >
                                                <AuthorAvatar userId={user.userId} className="h-11 w-11" />
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-sm font-medium text-ink">
                                                        {user.user_name || "Unknown User"}
                                                    </span>
                                                    <span className="block line-clamp-2 text-xs text-ink-soft">
                                                        {user.bio || "No bio available."}
                                                    </span>
                                                </span>
                                            </Link>
                                        ))
                                    )
                                ) : searched ? (
                                    <p className="px-3 py-5 text-center text-sm text-ink-soft">
                                        No {activeTab} found.
                                    </p>
                                ) : null}
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="border-b border-line px-4 py-3">
                                <h2 className="text-sm font-semibold text-ink">People to explore</h2>
                                <p className="mt-1 text-xs text-ink-soft">
                                    Visit a writer’s profile and browse their posts.
                                </p>
                            </div>
                            <div className="max-h-80 overflow-y-auto p-2">
                                {suggestionsLoading ? (
                                    <p className="px-3 py-5 text-center text-sm text-ink-soft" role="status">
                                        Loading people...
                                    </p>
                                ) : suggestionsError ? (
                                    <p className="px-3 py-5 text-center text-sm text-danger" role="alert">
                                        {suggestionsError}
                                    </p>
                                ) : otherUsers.length > 0 ? (
                                    otherUsers.map((user) => (
                                        <Link
                                            key={user.userId}
                                            to={`/profile/${encodeURIComponent(user.userId)}`}
                                            onClick={closeSearch}
                                            className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-mist"
                                        >
                                            <AuthorAvatar userId={user.userId} className="h-11 w-11" />
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-sm font-medium text-ink">
                                                    {user.user_name}
                                                </span>
                                                <span className="block line-clamp-2 text-xs text-ink-soft">
                                                    {user.bio || "No bio available."}
                                                </span>
                                            </span>
                                        </Link>
                                    ))
                                ) : (
                                    <p className="px-3 py-5 text-center text-sm text-ink-soft">
                                        No other profiles to explore yet.
                                    </p>
                                )}
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

export default SearchBar;
