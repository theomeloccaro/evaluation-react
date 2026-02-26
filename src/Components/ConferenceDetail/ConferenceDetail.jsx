import React, { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { fetchSingleConference } from "../../Services/conference";
import { Link } from "react-router-dom";
import "./ConferenceDetail.css";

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

export function ConferenceDetail() {
  const isAuth = useSelector((state) => state.auth.isAuthenticated);
  const { id } = useParams();
  const [conference, setConference] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadConference = async () => {
      if (!id) {
        setError("ID de conférence manquant");
        setLoading(false);
        return;
      }

      try {
        const data = await fetchSingleConference(id);
        setConference(data);
      } catch (loadError) {
        setError(loadError?.response?.data?.message || "Impossible de charger la conférence");
      } finally {
        setLoading(false);
      }
    };

    loadConference();
  }, [id]);

  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return <div className="conference-detail-page"><p>Chargement...</p></div>;
  }

  if (error) {
    return <div className="conference-detail-page"><p className="conference-detail-error">{error}</p></div>;
  }

  const mainColor = conference?.design?.mainColor || "#e5e7eb";
  const textColor = getTextColor(mainColor);
  const speakers = Array.isArray(conference?.speakers) ? conference.speakers : [];
  const stakeholders = Array.isArray(conference?.stakeholders) ? conference.stakeholders : [];

  return (
    <section className="conference-detail-page" style={{ backgroundColor: mainColor, color: textColor }}>
      <h1>{conference?.title || "Conférence"}</h1>
      <p><strong>Date :</strong> {conference?.date || "-"}</p>
      <p><strong>Durée :</strong> {conference?.duration || "-"}</p>
      <p><strong>Description :</strong> {conference?.description || "-"}</p>
      <p><strong>Contenu :</strong> {conference?.content || "-"}</p>
      <img src={conference?.img || ""} alt={conference?.title || "Image de la conférence"} className="conference-detail-image" />

      <div className="conference-detail-block" style={{ backgroundColor: mainColor, color: textColor }}>
        <h2>Adresse</h2>
        <p>{conference?.osMap?.addressl1 || ""}</p>
        <p>{conference?.osMap?.addressl2 || ""}</p>
        <p>{conference?.osMap?.postalCode || ""} {conference?.osMap?.city || ""}</p>
      </div>

      <div className="conference-detail-block" style={{ backgroundColor: mainColor, color: textColor }}>
        <h2>Speakers</h2>
        {speakers.length === 0 && <p>Aucun speaker.</p>}
        {speakers.map((speaker, index) => (
          <p key={`${speaker?.firstname || "speaker"}-${index}`}>
            {speaker?.firstname || ""} {speaker?.lastname || ""}
          </p>
        ))}
      </div>

      <div className="conference-detail-block" style={{ backgroundColor: mainColor, color: textColor }}>
        <h2>Stakeholders</h2>
        {stakeholders.length === 0 && <p>Aucun stakeholder.</p>}
        {stakeholders.map((stakeholder, index) => (
          <p key={`${stakeholder?.firstname || "stakeholder"}-${index}`}>
            {stakeholder?.firstname || ""} {stakeholder?.lastname || ""} {stakeholder?.job ? `- ${stakeholder.job}` : ""}
          </p>
        ))}
      </div>
     <Link to={`/`} className="button-principal">
     Retour aux conférences
     </Link>
    </section>
  );
}
