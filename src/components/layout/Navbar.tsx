import { useAuth } from "@bunbase/react-sdk";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Avatar } from "../ui/Avatar";
import { Button } from "../ui/Button";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar() {
  const location = useLocation();
  const isAuthenticated = useAuth((s) => s.isAuthenticated);
  const user = useAuth((s) => s.user);
  const { logout } = useAuth();

  async function handleLogout() {
    await logout();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/85 backdrop-blur">
      <nav className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3">
        <Link
          to="/"
          aria-label="Go to homepage"
          className="text-xl font-semibold tracking-tight text-brand transition-colors hover:text-foreground"
        >
          BunBase Blogs
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          {isAuthenticated ? (
            <>
              <Link
                to="/posts/new"
                state={{ backgroundLocation: location }}
                aria-label="Create new post"
                className="rounded-lg bg-brand px-3 py-1.5 text-sm font-medium text-white transition-all hover:brightness-110 active:scale-95"
              >
                New Post
              </Link>
              <NavLink
                to="/profile"
                aria-label="View profile"
                className={({ isActive }) =>
                  `rounded-md px-2 py-1 text-sm transition-colors hover:text-foreground ${isActive ? "text-foreground" : "text-foreground-muted"}`
                }
              >
                Profile
              </NavLink>
              <div className="hidden items-center gap-2 text-xs text-foreground-muted sm:flex">
                <Avatar name={user?.email ?? "User"} />
                <span>{user?.email}</span>
              </div>
              <ThemeToggle />
              <Button aria-label="Logout" variant="ghost" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                aria-label="Login"
                className="text-sm text-foreground-muted transition-colors hover:text-foreground"
              >
                Login
              </Link>
              <Link
                to="/register"
                aria-label="Register"
                className="text-sm text-foreground-muted transition-colors hover:text-foreground"
              >
                Register
              </Link>
              <ThemeToggle />
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
