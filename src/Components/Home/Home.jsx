import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import { setIsAdmin } from "../../Store/authSlice";
import { isAdmin as checkIsAdmin } from "../../Services/auth";
import { fetchConferences } from "../../Services/conference";
import "./Home.css";

export function Home() {
  const isAuth = useSelector((state) => state.auth.isAuthenticated);
  const isAdmin = useSelector((state) => state.auth.isAdmin);
  const dispatch = useDispatch();
  const [conferences, setConferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function getSpeakerLabel(speakers) {
    if (!Array.isArray(speakers) || speakers.length === 0) {
      return "Aucun speaker";
    }

    const firstSpeaker = speakers[0];
    const firstName = firstSpeaker?.firstname || "";
    const lastName = firstSpeaker?.lastname || "";
    return `${firstName} ${lastName}`.trim() || "Speaker inconnu";
  }

  function getTextColor(backgroundColor) {
    const color = backgroundColor?.replace("#", "") || "";
    if (color.length !== 6) {
      return "#111827";
    }

    const red = parseInt(color.slice(0, 2), 16);
    const green = parseInt(color.slice(2, 4), 16);
    const blue = parseInt(color.slice(4, 6), 16);
    const luminance = 0.299 * red + 0.587 * green + 0.114 * blue;
    return luminance > 160 ? "#111827" : "#ffffff";
  }

  useEffect(() => {
    const loadHomeData = async () => {
      if (!isAuth) {
        setLoading(false);
        return;
      }

      try {
        const [adminStatus, conferencesData] = await Promise.all([
          checkIsAdmin(),
          fetchConferences(),
        ]);

        dispatch(setIsAdmin(adminStatus));
        setConferences(Array.isArray(conferencesData) ? conferencesData : []);
      } catch (loadError) {
        setError(loadError?.response?.data?.message || "Impossible de charger les conférences");
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, [dispatch, isAuth]);

  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="home-page">
      <h1>Accueil</h1>
      <h2>Conférences</h2>
      {loading && <p>Chargement des conférences...</p>}
      {error && <p className="home-error">{error}</p>}

      {!loading && !error && (
        <div className="conference-grid">
          {conferences.map((conference, index) => {
            const mainColor = conference?.design?.mainColor || "#e5e7eb";
            const textColor = getTextColor(mainColor);

            return (
              <article
                key={conference?.id || `${conference?.title || "conference"}-${index}`}
                className="conference-card"
                style={{ backgroundColor: mainColor, color: textColor }}
              >
                <input type="hidden" value={conference.id}></input>
                <h3>{conference?.title || "Sans titre"}</h3>
                <p><strong>Date :</strong> {conference?.date || "Non renseignée"}</p>
                <p><strong>Speaker :</strong> {getSpeakerLabel(conference?.speakers)}</p>
                <p><strong>Durée :</strong> {conference?.duration || "Non renseignée"}</p>
                <Link
                  to={`/conferenceDetail/${conference?.id || ""}`}
                  className="button-principal"
                >
                  Voir les détails
                </Link>
              </article>
            );
          })}
          {conferences.length === 0 && <p>Aucune conférence à afficher.</p>}
        </div>
      )}
    </div>
  );
}
