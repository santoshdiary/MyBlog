import { useDispatch } from 'react-redux'
import authService from '../appwrite/auth' //apwirte
import { logout } from '../store/authSlice'  // for store updatation
import { useNavigate } from 'react-router-dom'
import { HiOutlineArrowLeftOnRectangle } from "react-icons/hi2";

function LogoutBtn({ compact = false }) {
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const logoutHandler = async () => {
        try {
            await authService.logOut()
        } catch (error) {
            console.error('Logout failed:', error)
        } finally {
            navigate('/', { replace: true })
            dispatch(logout())
        }
    }

    return (
       <button
  onClick={logoutHandler}
  aria-label={compact ? "Logout" : undefined}
  className={compact ? "mx-auto flex h-11 w-11 shrink-0 items-center justify-center gap-3 rounded-xl text-mist/70 transition hover:bg-white/10 hover:text-white lg:group-hover/sidebar:mx-0 lg:group-hover/sidebar:w-full lg:group-hover/sidebar:justify-start lg:group-hover/sidebar:px-2" : `
    rounded-lg
    bg-red-500
    px-5
    py-2.5
    text-sm
    font-medium
    text-white
    shadow-sm
    transition-all
    duration-200
    hover:bg-red-600
    hover:shadow-md
    active:scale-95
    focus:outline-none
    focus:ring-2
    focus:ring-red-300
  `}
>
  {compact && <HiOutlineArrowLeftOnRectangle className="h-7 w-7 shrink-0" />}
  <span className={compact ? "overflow-hidden whitespace-nowrap lg:max-w-0 lg:opacity-0 lg:transition-[max-width,opacity] lg:duration-200 lg:group-hover/sidebar:max-w-40 lg:group-hover/sidebar:opacity-100" : ""}>
    Logout
  </span>
</button>
    )
}

export default LogoutBtn
