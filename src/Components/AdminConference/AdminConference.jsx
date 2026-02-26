import React, { useEffect, useState } from "react";
import "./AdminConference.css";
import { createConference, deleteConference, fetchConferences, updateConference } from "../../Services/conference";

function emptySpeaker() {
	return { firstname: "", lastname: "" };
}

function emptyStakeholder() {
	return { firstname: "", lastname: "", job: "", img: "" };
}

export function AdminConference() {
	const initialDesign = { mainColor: "#0ea5a4", secondColor: "#0369a1" };

	function normalizeDateInput(value) {
		if (!value) return "";
		// If already YYYY-MM-DD or starts with that, keep it
		if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
		const d = new Date(value);
		if (isNaN(d.getTime())) return "";
		return d.toISOString().slice(0, 10);
	}

	const [title, setTitle] = useState("");
	const [date, setDate] = useState("");
	const [description, setDescription] = useState("");
	const [img, setImg] = useState("");
	const [content, setContent] = useState("");
	const [duration, setDuration] = useState("");
	const [osMap, setOsMap] = useState({ addressl1: "", addressl2: "", postalCode: "", city: "", coordinates: [] });
	const [speakers, setSpeakers] = useState([emptySpeaker()]);
	const [stakeholders, setStakeholders] = useState([emptyStakeholder()]);
	const [design, setDesign] = useState(initialDesign);
	const [message, setMessage] = useState("");
	const [error, setError] = useState("");

	// list management
	const [conferences, setConferences] = useState([]);
	const [listError, setListError] = useState("");
	const [loadingList, setLoadingList] = useState(true);
	const [editingId, setEditingId] = useState(null);
	const [showCreateForm, setShowCreateForm] = useState(false);

	const loadConferences = async () => {
		setListError("");
		setLoadingList(true);
		try {
			const data = await fetchConferences();
			setConferences(Array.isArray(data) ? data : []);
		} catch (err) {
			setListError(err?.response?.data?.message || "Impossible de charger les conférences.");
		} finally {
			setLoadingList(false);
		}
	};

	useEffect(() => {
		loadConferences();
	}, []);

	const clearForm = () => {
		setTitle("");
		setDate("");
		setDescription("");
		setImg("");
		setContent("");
		setDuration("");
		setOsMap({ addressl1: "", addressl2: "", postalCode: "", city: "", coordinates: [] });
		setSpeakers([emptySpeaker()]);
		setStakeholders([emptyStakeholder()]);
		setDesign(initialDesign);
		setEditingId(null);
	};

	const resetForm = () => {
		clearForm();
		setShowCreateForm(false);
		setMessage("");
		setError("");
	};

	const startEditConference = (conference) => {
		setEditingId(conference?.id || null);
		setShowCreateForm(true);
		setTitle(conference?.title || "");
		setDate(normalizeDateInput(conference?.date || ""));
		setDescription(conference?.description || "");
		setImg(conference?.img || "");
		setContent(conference?.content || "");
		setDuration(conference?.duration || "");
		setOsMap({
			addressl1: conference?.osMap?.addressl1 || "",
			addressl2: conference?.osMap?.addressl2 || "",
			postalCode: conference?.osMap?.postalCode || "",
			city: conference?.osMap?.city || "",
			coordinates: Array.isArray(conference?.osMap?.coordinates) ? conference.osMap.coordinates : [],
		});

		const conferenceSpeakers = Array.isArray(conference?.speakers) && conference.speakers.length > 0
			? conference.speakers.map((speaker) => ({ firstname: speaker?.firstname || "", lastname: speaker?.lastname || "" }))
			: [emptySpeaker()];

		const conferenceStakeholders = Array.isArray(conference?.stakeholders) && conference.stakeholders.length > 0
			? conference.stakeholders.map((stakeholder) => ({
				firstname: stakeholder?.firstname || "",
				lastname: stakeholder?.lastname || "",
				job: stakeholder?.job || "",
				img: stakeholder?.img || "",
			}))
			: [emptyStakeholder()];

		setSpeakers(conferenceSpeakers);
		setStakeholders(conferenceStakeholders);
		setDesign({
			mainColor: conference?.design?.mainColor || initialDesign.mainColor,
			secondColor: conference?.design?.secondColor || initialDesign.secondColor,
		});
		setMessage("");
		setError("");
	};

	const handleDeleteConference = async (conferenceId) => {
		setError("");
		setMessage("");
		if (!window.confirm("Supprimer cette conférence ?")) {
			return;
		}

		try {
			await deleteConference(conferenceId);
			setMessage("Conférence supprimée avec succès.");
			if (editingId === conferenceId) {
				resetForm();
			}
			await loadConferences();
		} catch (err) {
			setError(err?.response?.data?.message || "Impossible de supprimer la conférence.");
		}
	};

	const handleAddSpeaker = () => setSpeakers((s) => [...s, emptySpeaker()]);
	const handleRemoveSpeaker = (idx) => setSpeakers((s) => s.filter((_, i) => i !== idx));

	const handleAddStakeholder = () => setStakeholders((s) => [...s, emptyStakeholder()]);
	const handleRemoveStakeholder = (idx) => setStakeholders((s) => s.filter((_, i) => i !== idx));

	const handleSubmit = async (e) => {
		e?.preventDefault?.();
		setError("");
		setMessage("");

		const conferenceData = {
			title,
			date,
			description,
			img,
			content,
			duration,
			osMap: {
				addressl1: osMap.addressl1,
				addressl2: osMap.addressl2,
				postalCode: osMap.postalCode,
				city: osMap.city,
				coordinates: Array.isArray(osMap.coordinates) ? osMap.coordinates : [],
			},
			speakers: speakers.map((s) => ({ firstname: s.firstname, lastname: s.lastname })),
			stakeholders: stakeholders.map((s) => ({ firstname: s.firstname, lastname: s.lastname, job: s.job, img: s.img })),
			design: { mainColor: design.mainColor, secondColor: design.secondColor },
		};

		try {
			if (editingId) {
				await updateConference(editingId, conferenceData);
				setMessage("Conférence modifiée avec succès.");
			} else {
				await createConference({ conferenceData: { ...conferenceData, id: Date.now().toString() } });
				setMessage("Conférence créée avec succès.");
			}
			await loadConferences();
			clearForm();
			setShowCreateForm(false);
		} catch (err) {
			setError(err?.response?.data?.message || String(err));
		}
	};

	const handleToggleCreateForm = () => {
		setError("");
		setMessage("");
		if (showCreateForm) {
			resetForm();
			return;
		}

		clearForm();
		setShowCreateForm(true);
	};

	return (
		<div className="admin-conference">
			<h1>Gestion des conférences</h1>

			{!editingId && (
				<div className="admin-header-actions">
					<button type="button" className="toggle-form-button" onClick={handleToggleCreateForm}>
						{showCreateForm ? "Fermer le formulaire" : "Ajouter conférence"}
					</button>
				</div>
			)}

			{message && <p style={{ color: "green" }}>{message}</p>}
			{error && <p style={{ color: "red" }}>{error}</p>}

			{(showCreateForm || editingId) && (
				<>
					<h2>{editingId ? "Modifier une conférence" : "Créer une conférence"}</h2>
					<form onSubmit={handleSubmit}>
				<div>
					<label htmlFor="conference-title">Titre *</label>
					<input id="conference-title" name="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
				</div>

				<div>
					<label htmlFor="conference-date">Date *</label>
					<input id="conference-date" name="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
				</div>

				<div>
					<label htmlFor="conference-description">Description *</label>
					<textarea id="conference-description" name="description" value={description} onChange={(e) => setDescription(e.target.value)} required />
				</div>

				<div>
					<label htmlFor="conference-img">Image (URL) *</label>
					<input id="conference-img" name="img" value={img} onChange={(e) => setImg(e.target.value)} required />
				</div>

				<div>
					<label htmlFor="conference-content">Contenu *</label>
					<textarea id="conference-content" name="content" value={content} onChange={(e) => setContent(e.target.value)} required />
				</div>

				<div>
					<label htmlFor="conference-duration">Durée</label>
					<input id="conference-duration" name="duration" value={duration} onChange={(e) => setDuration(e.target.value)} />
				</div>

				<h3 className="fieldset-title">Adresse (osMap)</h3>
				<fieldset>
					<label className="sr-only" htmlFor="conference-address1">Adresse ligne 1</label>
					<input id="conference-address1" name="addressl1" placeholder="Ligne 1" value={osMap.addressl1} onChange={(e) => setOsMap((o) => ({ ...o, addressl1: e.target.value }))} />
					<label className="sr-only" htmlFor="conference-address2">Adresse ligne 2</label>
					<input id="conference-address2" name="addressl2" placeholder="Ligne 2" value={osMap.addressl2} onChange={(e) => setOsMap((o) => ({ ...o, addressl2: e.target.value }))} />
					<label className="sr-only" htmlFor="conference-postal">Code postal</label>
					<input id="conference-postal" name="postalCode" placeholder="Code postal" value={osMap.postalCode} onChange={(e) => setOsMap((o) => ({ ...o, postalCode: e.target.value }))} />
					<label className="sr-only" htmlFor="conference-city">Ville</label>
					<input id="conference-city" name="city" placeholder="Ville" value={osMap.city} onChange={(e) => setOsMap((o) => ({ ...o, city: e.target.value }))} />
					<label className="sr-only" htmlFor="conference-coordinates">Coordonnées</label>
					<input id="conference-coordinates" name="coordinates" placeholder="Coordonnées (lat,lng) séparées par ; pour plusieurs"
						value={Array.isArray(osMap.coordinates) ? osMap.coordinates.join(";") : ""}
						onChange={(e) => setOsMap((o) => ({ ...o, coordinates: e.target.value ? e.target.value.split(";").map(s => s.trim()) : [] }))}
					/>
				</fieldset>

				<h3 className="fieldset-title">Speakers</h3>
				<fieldset>
					{speakers.map((s, idx) => (
						<div key={idx}>
							<label className="sr-only" htmlFor={`speaker-firstname-${idx}`}>Prénom speaker {idx + 1}</label>
							<input id={`speaker-firstname-${idx}`} name={`speakers[${idx}].firstname`} placeholder="Prénom" value={s.firstname} onChange={(e) => setSpeakers(prev => prev.map((p,i) => i===idx ? { ...p, firstname: e.target.value } : p))} required />
							<label className="sr-only" htmlFor={`speaker-lastname-${idx}`}>Nom speaker {idx + 1}</label>
							<input id={`speaker-lastname-${idx}`} name={`speakers[${idx}].lastname`} placeholder="Nom" value={s.lastname} onChange={(e) => setSpeakers(prev => prev.map((p,i) => i===idx ? { ...p, lastname: e.target.value } : p))} required />
							{speakers.length > 1 && <button type="button" onClick={() => handleRemoveSpeaker(idx)}>Supprimer</button>}
						</div>
					))}
					<button type="button" onClick={handleAddSpeaker}>Ajouter un speaker</button>
				</fieldset>

				<h3 className="fieldset-title">Stakeholders</h3>
				<fieldset>
					{stakeholders.map((s, idx) => (
						<div key={idx}>
							<label className="sr-only" htmlFor={`stakeholder-firstname-${idx}`}>Prénom stakeholder {idx + 1}</label>
							<input id={`stakeholder-firstname-${idx}`} name={`stakeholders[${idx}].firstname`} placeholder="Prénom" value={s.firstname} onChange={(e) => setStakeholders(prev => prev.map((p,i) => i===idx ? { ...p, firstname: e.target.value } : p))} required />
							<label className="sr-only" htmlFor={`stakeholder-lastname-${idx}`}>Nom stakeholder {idx + 1}</label>
							<input id={`stakeholder-lastname-${idx}`} name={`stakeholders[${idx}].lastname`} placeholder="Nom" value={s.lastname} onChange={(e) => setStakeholders(prev => prev.map((p,i) => i===idx ? { ...p, lastname: e.target.value } : p))} required />
							<label className="sr-only" htmlFor={`stakeholder-job-${idx}`}>Métier stakeholder {idx + 1}</label>
							<input id={`stakeholder-job-${idx}`} name={`stakeholders[${idx}].job`} placeholder="Métier" value={s.job} onChange={(e) => setStakeholders(prev => prev.map((p,i) => i===idx ? { ...p, job: e.target.value } : p))} />
							<label className="sr-only" htmlFor={`stakeholder-img-${idx}`}>Image stakeholder {idx + 1}</label>
							<input id={`stakeholder-img-${idx}`} name={`stakeholders[${idx}].img`} placeholder="Image (URL)" value={s.img} onChange={(e) => setStakeholders(prev => prev.map((p,i) => i===idx ? { ...p, img: e.target.value } : p))} />
							{stakeholders.length > 1 && <button type="button" onClick={() => handleRemoveStakeholder(idx)}>Supprimer</button>}
						</div>
					))}
					<button type="button" onClick={handleAddStakeholder}>Ajouter un stakeholder</button>
				</fieldset>

				<h3 className="fieldset-title">Design</h3>
				<fieldset>
					<div className="color-row">
						<label className="small-action" htmlFor="conference-main-color">Couleur principale</label>
						<input id="conference-main-color" name="mainColor" type="color" value={design.mainColor} onChange={(e) => setDesign(d => ({ ...d, mainColor: e.target.value }))} required />
						<span className="color-preview" style={{ background: design.mainColor }} />
					</div>

					<div className="color-row">
						<label className="small-action" htmlFor="conference-second-color">Couleur secondaire</label>
						<input id="conference-second-color" name="secondColor" type="color" value={design.secondColor} onChange={(e) => setDesign(d => ({ ...d, secondColor: e.target.value }))} required />
						<span className="color-preview" style={{ background: design.secondColor }} />
					</div>
				</fieldset>

				<div>
					<button
						type={editingId ? "button" : "submit"}
						onClick={editingId ? handleSubmit : undefined}
						className="button-principal"
					>
						{editingId ? "Enregistrer les modifications" : "Créer la conférence"}
					</button>
					{(editingId || showCreateForm) && (
						<button type="button" onClick={resetForm} className="cancel-button">
							Annuler
						</button>
					)}
				</div>
					</form>
				</>
			)}

			{!editingId && (
				<section className="admin-backoffice-list">
				<h2>Liste des conférences</h2>
				{loadingList && <p>Chargement des conférences...</p>}
				{listError && <p className="list-error">{listError}</p>}

				{!loadingList && !listError && (
					<div className="admin-table-wrapper">
						<table className="admin-table">
							<thead>
								<tr>
									<th>Titre</th>
									<th>Date</th>
									<th>Durée</th>
									<th>Actions</th>
								</tr>
							</thead>
							<tbody>
								{conferences.map((conference, index) => (
									<tr key={conference?.id || `${conference?.title || "conference"}-${index}`}>
										<td>{conference?.title || "Sans titre"}</td>
										<td>{conference?.date || "-"}</td>
										<td>{conference?.duration || "-"}</td>
										<td className="admin-actions-cell">
											<button type="button" className="admin-action-btn admin-action-btn--edit" onClick={() => startEditConference(conference)}>
												Modifier
											</button>
											<button type="button" className="admin-action-btn admin-action-btn--delete" onClick={() => handleDeleteConference(conference?.id)}>
												Supprimer
											</button>
										</td>
									</tr>
								))}
							</tbody>
						</table>
						{conferences.length === 0 && <p className="empty-list">Aucune conférence enregistrée.</p>}
					</div>
				)}
				</section>
			)}
		</div>
	);
}

