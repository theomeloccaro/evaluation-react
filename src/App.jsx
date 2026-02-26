import "./App.css";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";
import { Connexion } from "./Components/Connexion/Connexion";
import { Home } from "./Components/Home/Home";
import { Navbar } from "./Components/Navbar/Navbar";
import { AdminConference } from "./Components/AdminConference/AdminConference";
import { AdminUsers } from "./Components/AdminUsers/AdminUsers";
import { ConferenceDetail } from "./Components/ConferenceDetail/ConferenceDetail";

function RequireAuth({ children }) {
  const isAuth = useSelector((state) => state.auth.isAuthenticated);
  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function RequireAdmin({ children }) {
  const isAuth = useSelector((state) => state.auth.isAuthenticated);
  const isAdmin = useSelector((state) => state.auth.isAdmin);

  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <div className="App">
        <Navbar />
        <Routes>
          <Route
            path="/"
            element={
              <RequireAuth>
                <Home />
              </RequireAuth>
            }
          />
          <Route path="/login" element={<Connexion mode="login" />} />
          <Route path="/signup" element={<Connexion mode="signup" />} />
          <Route
            path="/admin/conference"
            element={
              <RequireAdmin>
                <AdminConference />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/users"
            element={
              <RequireAdmin>
                <AdminUsers />
              </RequireAdmin>
            }
          />
          <Route
            path="/conferenceDetail/:id"
            element={
              <RequireAuth>
                <ConferenceDetail />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
