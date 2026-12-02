import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Provider } from 'react-redux'
import store from './store/store'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AuthLayout, Login } from './components/index.js'
import Home from './pages/Home.jsx' 
import MyPosts from './pages/MyPost.jsx'
import SavedPosts from './pages/SavedPosts.jsx'

import AddPost from "./pages/AddPost.jsx";
import Signup from './pages/Signup.jsx'
import EditPost from "./pages/EditPost.jsx";
import Post from "./pages/Post.jsx";
import AllPosts from "./pages/AllPost.jsx";
import About from './pages/About.jsx'
import Profile from './pages/Profile.jsx'
import Explore from './pages/Explore.jsx'

const savedTheme = localStorage.getItem("myblog-theme");
document.documentElement.classList.toggle("dark", savedTheme === "dark");

const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            {
                path: "/",
                element: <Home />,
            },
            {
                path: "/login",
                element: (
                    <AuthLayout authentication={false}>
                        <Login />
                    </AuthLayout>
                ),
            },
            {
                path: "/signup",
                element: (
                    <AuthLayout authentication={false}>
                        <Signup />
                    </AuthLayout>
                ),
            },
        
            {
                path: "/add-post",
                element: (
                    <AuthLayout authentication>
                        {" "}
                        <AddPost />
                    </AuthLayout>
                ),
            },
            {
                path: "/edit-post/:slug",
                element: (
                    <AuthLayout authentication>
                        {" "}
                        <EditPost />
                    </AuthLayout>
                ),
            },
            {
                path: "/post/:slug",
                element: <Post />,
            },
            {
                path: "/about",
                element: <About />
            },
            {
                path: "/my-posts",
                element: <MyPosts />
            },
            {
                path: "/explore",
                element: <Explore />
            },
            {
                path: "/saved-posts",
                element: (
                    <AuthLayout authentication>
                        <SavedPosts />
                    </AuthLayout>
                ),
            },
            {
                path: "/profile",
                element: (
                    <AuthLayout authentication>
                        <Profile />
                    </AuthLayout>
                ),
            },
            {
                path: "/profile/:userId",
                element: <Profile />,
            },
        ],
    },
])

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <Provider store={store}>
            <RouterProvider router={router} />
        </Provider>
    </StrictMode>,
)
