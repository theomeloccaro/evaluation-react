import React, { useEffect, useState } from "react";
import "./AdminUsers.css";
import { deleteUser, fetchUsers, updateUserType } from "../../Services/user";

export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadUsers = async () => {
    setListError("");
    setLoadingList(true);
    try {
      const data = await fetchUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setListError(err?.response?.data?.message || "Impossible de charger les utilisateurs.");
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    if (!message) {
      return;
    }

    const timeoutId = setTimeout(() => {
      setMessage("");
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [message]);

  const handleToggleUserType = async (realId, newType) => {
    setError("");
    setMessage("");

    if (!realId) {
      setError("Identifiant utilisateur manquant.");
      return;
    }

    try {
      await updateUserType(realId, newType);
      setMessage("Rôle utilisateur modifié avec succès.");
      await loadUsers();
    } catch (err) {
      setError(err?.response?.data?.message || "Impossible de modifier le rôle utilisateur.");
    }
  };

  const handleDeleteUser = async (realId) => {
    setError("");
    setMessage("");
    if (!window.confirm("Supprimer cet utilisateur ?")) {
      return;
    }

    try {
      await deleteUser(realId);
      setMessage("Utilisateur supprimé avec succès.");
      await loadUsers();
    } catch (err) {
      setError(err?.response?.data?.message || "Impossible de supprimer cet utilisateur.");
    }
  };

  return (
    <div className="admin-users">
      <h1>Gestion des utilisateurs</h1>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      <section className="admin-backoffice-list">
        <h2>Liste des utilisateurs</h2>
        {loadingList && <p>Chargement des utilisateurs...</p>}
        {listError && <p className="list-error">{listError}</p>}

        {!loadingList && !listError && (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Rôle</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, index) => {
                  const realId = user?._id || user?.id;
                  const username = user.id || `Utilisateur ${index + 1}`;
                  const newType = user?.type === "admin" ? "user" : "admin";
                  return (
                    <tr key={realId || `${user?.id || "user"}-${index}`}>
                      <td>{username}</td>
                      <td>{user?.type || "user"}</td>
                      <td className="admin-actions-cell">
                        <button type="button" className="admin-action-btn admin-action-btn--edit" onClick={() => handleToggleUserType(username, newType)}>
                          Changer rôle
                        </button>
                        <button type="button" className="admin-action-btn admin-action-btn--delete" onClick={() => handleDeleteUser(realId)}>
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {users.length === 0 && <p className="empty-list">Aucun utilisateur trouvé.</p>}
          </div>
        )}
      </section>
    </div>
  );
}
