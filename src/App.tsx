import { Route, Routes, useLocation } from "react-router-dom";
import { AuthGuard } from "./components/auth/AuthGuard";
import { Navbar } from "./components/layout/Navbar";
import { CreatePostPage } from "./pages/CreatePostPage";
import { EditPostPage } from "./pages/EditPostPage";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { PostDetailPage } from "./pages/PostDetailPage";
import { ProfilePage } from "./pages/ProfilePage";
import { RegisterPage } from "./pages/RegisterPage";

function App() {
  const location = useLocation();
  const state = location.state as { backgroundLocation?: Location } | undefined;
  const backgroundLocation = state?.backgroundLocation;

  return (
    <main className="min-h-screen bg-surface text-foreground">
      <Navbar />
      <div className="mx-auto w-full max-w-6xl px-4 py-8">
        <Routes location={backgroundLocation ?? location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/posts/:slug" element={<PostDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<AuthGuard />}>
            <Route path="/posts/new" element={<CreatePostPage />} />
            <Route path="/posts/:slug/edit" element={<EditPostPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Routes>
        {backgroundLocation ? (
          <Routes>
            <Route element={<AuthGuard />}>
              <Route path="/posts/new" element={<CreatePostPage />} />
              <Route path="/posts/:slug/edit" element={<EditPostPage />} />
            </Route>
          </Routes>
        ) : null}
      </div>
    </main>
  );
}

export default App;
