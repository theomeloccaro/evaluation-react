import axios from "axios";

const SERVER = "http://localhost:4555";
const JWT_STORAGE_KEY = "jwt";

const authApi = axios.create({
	baseURL: SERVER,
	headers: {
		"Content-Type": "application/json",
	},
});

function extractJwt(payload) {
	if (typeof payload === "string") {
		return payload.trim();
	}

	if (payload && typeof payload === "object") {
		if (typeof payload.jwt === "string") {
			return payload.jwt.trim();
		}

		if (typeof payload.token === "string") {
			return payload.token.trim();
		}

		if (typeof payload.accessToken === "string") {
			return payload.accessToken.trim();
		}

		if (typeof payload.data === "string") {
			return payload.data.trim();
		}
	}

	return "";
}

function saveJwt(jwt) {
	if (jwt) {
		localStorage.setItem(JWT_STORAGE_KEY, jwt);
	}
}

export function getJwt() {
	return localStorage.getItem(JWT_STORAGE_KEY);
}

export function isAuthenticated() {
	return Boolean(getJwt());
}

export function logout() {
	localStorage.removeItem(JWT_STORAGE_KEY);
}

export async function login({ id, password }) {
	const response = await authApi.post("/login", { id, password });
	const jwt = extractJwt(response.data);
	saveJwt(jwt);
	return response.data;
}

export async function signup({ id, password }) {
	const response = await authApi.post("/signup", { id, password });
	const jwt = extractJwt(response.data);
	saveJwt(jwt);
	return response.data;
}

export async function isAdmin() {
    const jwt = getJwt();
    if (!jwt) {
        return false;
    }
    const response = await authApi.get("/isadmin", {
        headers: { Authorization: `Bearer ${jwt}` },
    });
    return response.data?.isAdmin === true;
}