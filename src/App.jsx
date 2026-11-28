import { useEffect, useState } from "react";
import "./App.css";
import { useDispatch } from "react-redux";
import authService from "./appwrite/auth";
import { login, logout } from "./store/authSlice";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { Outlet, useLocation } from "react-router-dom";
import { domAnimation, LazyMotion, m, useReducedMotion } from "framer-motion";

function App() {
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    authService
      .getCurrentUser()
      .then((userData) => {
        if (userData) {
          dispatch(login({ userData }));
        } else {
          dispatch(logout());
        }
      })
      .finally(() => {
        setLoading(false);
      }); // loading is over
  }, []);

  return !loading ? (
    <LazyMotion features={domAnimation}>
      <div className="flex min-h-screen flex-col overflow-x-hidden bg-paper text-ink">
        <Header />
        <m.main
          key={location.pathname}
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.35,
            ease: "easeOut",
          }}
          className="min-h-screen flex-1 px-2 py-4 pt-20 sm:px-4 sm:pt-24 lg:px-6 lg:pt-28"
        >
          <Outlet />
        </m.main>
        <Footer />
      </div>
    </LazyMotion>
  ) : null;
}

export default App;
