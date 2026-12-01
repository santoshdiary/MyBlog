import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import {
    HiOutlineHome,
    HiOutlineMagnifyingGlass,
    HiOutlineInformationCircle,
    HiOutlineArrowRightOnRectangle,
    HiOutlineUserPlus,
    HiOutlineDocumentText,
    HiOutlineBookmark,
    HiOutlineUserCircle,
    HiOutlinePencilSquare,
    HiOutlineBars3,
    HiOutlineXMark,
    HiOutlineMoon,
    HiOutlineSun,
} from "react-icons/hi2";

function Header({ darkMode, onToggleTheme, searchOpen, onToggleSearch, onCloseSearch }) {
    const authStatus = useSelector((state) => state.auth.status);
    const navigate = useNavigate();
    const location = useLocation();

    const [menuOpen, setMenuOpen] = useState(false);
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
            desktopOnly: true,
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
        setMenuOpen(false);
    };

    return (
        <header className="group/sidebar fixed left-0 top-0 z-50 w-full border-b border-line bg-bg-alt/95 backdrop-blur-md lg:h-screen lg:w-20 lg:border-b-0 lg:border-r lg:transition-[width] lg:duration-300 lg:ease-in-out lg:hover:w-64">
            <nav className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 lg:mx-0 lg:h-full lg:max-w-none lg:flex-col lg:items-stretch lg:justify-start lg:px-2 lg:py-8">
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
                                    <HiOutlineUserCircle className="h-7 w-7" />
                                </span>
                                <span className="overflow-hidden whitespace-nowrap lg:max-w-0 lg:opacity-0 lg:transition-[max-width,opacity] lg:duration-200 lg:group-hover/sidebar:max-w-40 lg:group-hover/sidebar:opacity-100">
                                    Profile
                                </span>
                            </button>
                        </li>
                    )}

                </ul>

                <button
                    type="button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                    aria-expanded={menuOpen}
                    aria-controls="mobile-navigation"
                    className="ml-auto rounded-lg p-1.5 text-ink transition hover:bg-mist lg:hidden"
                >
                    {menuOpen ? (
                        <HiOutlineXMark className="h-7 w-7" />
                    ) : (
                        <HiOutlineBars3 className="h-7 w-7" />
                    )}
                </button>

            </nav>

            <div
                id="mobile-navigation"
                className={`overflow-hidden border-t border-line bg-bg-alt shadow-lg transition-[max-height,opacity,transform] duration-300 ease-out lg:hidden ${
                    menuOpen
                        ? "max-h-[80vh] translate-y-0 opacity-100"
                        : "pointer-events-none max-h-0 -translate-y-2 opacity-0"
                }`}
            >
                <ul className="max-h-[80vh] overflow-y-auto px-4 py-3">

                    {navItems.map((item) => {

                        if (!item.active || item.desktopOnly) return null;

                        const isActive =
                            item.slug === "/"
                                ? location.pathname === "/"
                                : location.pathname.startsWith(item.slug);
                        const isCreatePost = item.slug === "/add-post";

                        return (
                            <li key={item.name}>

                                <button
                                    onClick={() => handleNavigate(item.slug)}
                                    className={`flex h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium transition-colors ${
                                        isCreatePost
                                            ? "text-canopy hover:bg-mist"
                                            : isActive
                                              ? "bg-accent-soft text-canopy"
                                              : "text-ink-soft hover:bg-mist hover:text-canopy"
                                    }`}
                                >

                                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${
                                        isCreatePost ? "bg-sprout text-ink" : ""
                                    }`}>
                                        <item.icon className="h-5 w-5" />
                                    </span>

                                    <span>{item.name}</span>
                                </button>

                            </li>
                        );
                    })}

                    <li className="mt-3 border-t border-white/10 pt-3">
                        <button
                            type="button"
                            onClick={onToggleTheme}
                            aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`}
                            className="flex h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-ink-soft transition-colors hover:bg-mist hover:text-ink"
                        >
                            <span className="grid h-9 w-9 shrink-0 place-items-center">
                                {darkMode ? (
                                    <HiOutlineSun className="h-5 w-5" />
                                ) : (
                                    <HiOutlineMoon className="h-5 w-5" />
                                )}
                            </span>
                            <span>{darkMode ? "Light mode" : "Dark mode"}</span>
                        </button>
                    </li>

                    {authStatus && (
                        <li>
                            <button
                                onClick={() => handleNavigate("/profile")}
                                aria-current={isProfileActive ? "page" : undefined}
                                className={`flex h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium transition-colors ${
                                    isProfileActive
                                        ? "bg-accent-soft text-canopy"
                                        : "text-ink-soft hover:bg-mist hover:text-canopy"
                                }`}
                            >
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg">
                                    <HiOutlineUserCircle className="h-5 w-5" />
                                </span>
                                <span>Profile</span>
                            </button>
                        </li>
                    )}

                </ul>

            </div>

        </header>
    );
}

export default Header;