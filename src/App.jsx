import { useEffect, useState } from "react";
import "./App.css";
import { useDispatch } from "react-redux";
import authService from "./appwrite/auth";
import dbservice from "./appwrite/configDb";
import { login, logout } from "./store/authSlice";
import Header from "./components/Header";
import Footer from "./components/Footer";
import SearchBar from "./components/SearchBar";
import { Outlet, useLocation } from "react-router-dom";
import { domAnimation, LazyMotion, m, useReducedMotion } from "framer-motion";
import ThemeContext from "./context/ThemeContext";

function App() {
  const [loading, setLoading] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("myblog-theme") === "dark"
  );
  const dispatch = useDispatch();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("myblog-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    authService
      .getCurrentUser()
      .then((userData) => {
        if (userData) {
          dispatch(login({ userData }));
          dbservice.ensureUserProfile(userData).then((profile) => {
            if (!profile) {
              console.error("Could not ensure the signed-in user's profile exists.");
            }
          }).catch((error) => {
            console.error("Failed to ensure the signed-in user's profile.", error);
          });
        } else {
          dispatch(logout());
        }
      })
      .finally(() => {
        setLoading(false);
      }); // loading is over
  }, [dispatch]);

  return !loading ? (
    <LazyMotion features={domAnimation}>
      <ThemeContext.Provider value={darkMode}>
        <div className="flex min-h-screen flex-col overflow-x-hidden bg-paper text-ink">
          <Header
            darkMode={darkMode}
            onToggleTheme={() => setDarkMode((current) => !current)}
            searchOpen={searchOpen}
            onToggleSearch={() => setSearchOpen((current) => !current)}
            onCloseSearch={() => setSearchOpen(false)}
          />
          {searchOpen && (
            <div className="fixed inset-x-3 top-14 z-40 lg:inset-x-auto lg:right-6 lg:top-4 lg:w-96">
              <SearchBar />
            </div>
          )}
          <m.main
            key={location.pathname}
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.35,
              ease: "easeOut",
            }}
            className={`min-h-screen flex-1 px-2 py-4 pt-14 pb-24 sm:px-4 sm:pt-14 lg:ml-20 lg:px-6 lg:pb-4 ${
              searchOpen ? "lg:pt-16" : "lg:pt-8"
            }`}
          >
            <Outlet />
          </m.main>
          <div className="pb-20 lg:ml-20 lg:pb-0">
            <Footer />
          </div>
        </div>
      </ThemeContext.Provider>
    </LazyMotion>
  ) : null;
}

export default App;
