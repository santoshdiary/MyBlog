import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Logo from "./Logo";
import AuthorAvatar from "./AuthorAvatar";

import {
    HiOutlineHome,
    HiOutlineMagnifyingGlass,
    HiOutlineInformationCircle,
    HiOutlineArrowRightOnRectangle,
    HiOutlineUserPlus,
    HiOutlineDocumentText,
    HiOutlineBookmark,
    HiOutlinePencilSquare,
    HiOutlineMoon,
    HiOutlineSun,
} from "react-icons/hi2";

function Header({ darkMode, onToggleTheme, searchOpen, onToggleSearch, onCloseSearch }) {
    const authStatus = useSelector((state) => state.auth.status);
    const userData = useSelector((state) => state.auth.userData);
    const navigate = useNavigate();
    const location = useLocation();

    const isProfileActive = location.pathname.startsWith("/profile");

    const navItems = [
        {
            name: "Home",
            slug: "/",
            icon: HiOutlineHome,
            active: true,
        },
        {
            name: "Search",
            icon: HiOutlineMagnifyingGlass,
            action: "search",
            active: true,
        },
        {
            name: "Create Post",
            slug: "/add-post",
            icon: HiOutlinePencilSquare,
            active: authStatus,
        },
        {
            name: "My Posts",
            slug: "/my-posts",
            icon: HiOutlineDocumentText,
            active: authStatus,
        },
        {
            name: "Saved Posts",
            slug: "/saved-posts",
            icon: HiOutlineBookmark,
            active: authStatus,
        },
        {
            name: "About",
            slug: "/about",
            icon: HiOutlineInformationCircle,
            active: true,
        },
        {
            name: "Login",
            slug: "/login",
            icon: HiOutlineArrowRightOnRectangle,
            active: !authStatus,
        },
        {
            name: "Signup",
            slug: "/signup",
            icon: HiOutlineUserPlus,
            active: !authStatus,
        },
    ];

    const handleNavigate = (slug) => {
        onCloseSearch();
        navigate(slug);
    };

    return (
        <>
            <div className="fixed inset-x-0 top-0 z-50 flex h-11 items-center justify-between border-b border-line bg-bg-alt/95 px-3 backdrop-blur-md lg:hidden">
                <button
                    type="button"
                    onClick={() => handleNavigate("/")}
                    aria-label="Go to home"
                    className="flex items-center"
                >
                    <Logo width={32} />
                </button>
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={onToggleTheme}
                        aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`}
                        className="grid h-9 w-9 place-items-center rounded-full text-ink-soft transition-colors hover:bg-mist hover:text-canopy"
                    >
                        {darkMode ? (
                            <HiOutlineSun className="h-5 w-5" />
                        ) : (
                            <HiOutlineMoon className="h-5 w-5" />
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={() => handleNavigate("/about")}
                        aria-label="About"
                        aria-current={location.pathname.startsWith("/about") ? "page" : undefined}
                        className={`grid h-9 w-9 place-items-center rounded-full transition-colors ${
                            location.pathname.startsWith("/about")
                                ? "text-canopy"
                                : "text-ink-soft hover:bg-mist hover:text-canopy"
                        }`}
                    >
                        <HiOutlineInformationCircle className="h-5 w-5" />
                    </button>
                    {authStatus && (
                        <button
                            type="button"
                            onClick={() => handleNavigate("/profile")}
                            aria-label="Profile"
                            aria-current={isProfileActive ? "page" : undefined}
                            className={`grid h-9 w-9 place-items-center rounded-full transition-colors ${
                                isProfileActive
                                    ? "text-canopy"
                                    : "text-ink-soft hover:bg-mist hover:text-canopy"
                            }`}
                        >
                            <AuthorAvatar
                                key={`${userData?.$id}:${location.pathname}`}
                                userId={userData?.$id}
                                className={`h-7 w-7 ${isProfileActive ? "ring-2 ring-leaf" : ""}`}
                            />
                        </button>
                    )}
                </div>
            </div>
            <header className={`${authStatus ? "" : "hidden lg:block "}group/sidebar fixed inset-x-0 bottom-0 z-50 border-t border-line bg-bg-alt/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:inset-x-auto lg:left-0 lg:top-0 lg:bottom-auto lg:h-screen lg:w-20 lg:border-t-0 lg:border-r lg:transition-[width] lg:duration-300 lg:ease-in-out lg:hover:w-64`}>
            <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 lg:mx-0 lg:h-full lg:max-w-none lg:flex-col lg:items-stretch lg:justify-start lg:px-2 lg:py-8">
                <ul className="hidden items-center gap-7 lg:flex lg:flex-1 lg:flex-col lg:items-stretch lg:gap-2">

                    {navItems.map((item) => {

                        if (!item.active) return null;

                        const isSearch = item.action === "search";
                        const isActive = isSearch
                            ? searchOpen
                            : item.slug === "/"
                              ? location.pathname === "/"
                              : location.pathname.startsWith(item.slug);
                        const isCreatePost = item.slug === "/add-post";

                        return (
                            <li key={item.name}>
                                <button
                                    type="button"
                                    disabled={isSearch && !authStatus}
                                    title={isSearch && !authStatus ? "Sign in to search" : undefined}
                                    onClick={() => isSearch ? onToggleSearch() : handleNavigate(item.slug)}
                                    aria-pressed={isSearch ? searchOpen : undefined}
                                    className={`flex h-11 w-full items-center justify-center gap-3 rounded-xl px-2 text-left text-sm font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 lg:group-hover/sidebar:justify-start ${
                                        isCreatePost
                                            ? "text-canopy hover:bg-mist"
                                            : isActive
                                              ? "bg-accent-soft text-canopy"
                                              : "text-ink-soft hover:bg-mist hover:text-canopy"
                                    }`}
                                >
                                    <span className={`grid shrink-0 place-items-center ${
                                        isCreatePost
                                            ? "h-9 w-9 rounded-lg bg-sprout text-ink"
                                            : "h-11 w-11 rounded-xl"
                                    }`}>
                                        <item.icon className="h-7 w-7" />
                                    </span>
                                    <span className="overflow-hidden whitespace-nowrap lg:max-w-0 lg:opacity-0 lg:transition-[max-width,opacity] lg:duration-200 lg:group-hover/sidebar:max-w-40 lg:group-hover/sidebar:opacity-100">
                                        {item.name}
                                    </span>
                                </button>
                            </li>
                        );
                    })}

                    <li className="lg:mt-auto">
                        <button
                            type="button"
                            onClick={onToggleTheme}
                            aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`}
                            className="flex h-11 w-full items-center justify-center gap-3 rounded-xl px-2 text-ink-soft transition-colors hover:bg-mist hover:text-canopy lg:group-hover/sidebar:justify-start"
                        >
                            <span className="grid h-11 w-11 shrink-0 place-items-center">
                                {darkMode ? (
                                    <HiOutlineSun className="h-7 w-7" />
                                ) : (
                                    <HiOutlineMoon className="h-7 w-7" />
                                )}
                            </span>
                            <span className="whitespace-nowrap lg:max-w-0 lg:overflow-hidden lg:opacity-0 lg:transition-[max-width,opacity] lg:duration-200 lg:group-hover/sidebar:max-w-40 lg:group-hover/sidebar:opacity-100">
                                {darkMode ? "Light mode" : "Dark mode"}
                            </span>
                        </button>
                    </li>

                    {authStatus && (
                        <li>
                            <button
                                onClick={() => handleNavigate("/profile")}
                                aria-current={isProfileActive ? "page" : undefined}
                                className={`flex h-11 w-full items-center justify-center gap-3 rounded-xl px-2 text-left text-sm font-medium transition-colors duration-200 lg:group-hover/sidebar:justify-start ${
                                    isProfileActive
                                        ? "bg-accent-soft text-canopy"
                                        : "text-ink-soft hover:bg-mist hover:text-canopy"
                                }`}
                            >
                                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl">
                                    <AuthorAvatar
                                        key={`${userData?.$id}:${location.pathname}`}
                                        userId={userData?.$id}
                                        className="h-8 w-8"
                                    />
                                </span>
                                <span className="overflow-hidden whitespace-nowrap lg:max-w-0 lg:opacity-0 lg:transition-[max-width,opacity] lg:duration-200 lg:group-hover/sidebar:max-w-40 lg:group-hover/sidebar:opacity-100">
                                    Profile
                                </span>
                            </button>
                        </li>
                    )}

                </ul>

                <ul className="flex w-full items-center overflow-x-auto py-1.5 lg:hidden">

                    {navItems.map((item) => {

                        if (!item.active || item.slug === "/about") return null;

                        const isSearch = item.action === "search";
                        const isActive = isSearch
                            ? searchOpen
                            : item.slug === "/"
                              ? location.pathname === "/"
                              : location.pathname.startsWith(item.slug);
                        const isCreatePost = item.slug === "/add-post";

                        return (
                            <li key={item.name} className="shrink-0">
                                <button
                                    type="button"
                                    onClick={() => isSearch ? onToggleSearch() : handleNavigate(item.slug)}
                                    aria-current={!isSearch && isActive ? "page" : undefined}
                                    aria-pressed={isSearch ? searchOpen : undefined}
                                    className={`flex min-w-[4.25rem] flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-[10px] font-medium transition-colors ${
                                        isCreatePost
                                            ? "text-canopy"
                                            : isActive
                                              ? "bg-accent-soft text-canopy"
                                              : "text-ink-soft"
                                    }`}
                                >
                                    <item.icon className={`h-5 w-5 ${isCreatePost ? "rounded-md bg-sprout p-0.5 text-ink" : ""}`} />
                                    <span className="whitespace-nowrap">{item.name}</span>
                                </button>
                            </li>
                        );
                    })}

                </ul>
            </nav>
            </header>
        </>
    );
}

export default Header;