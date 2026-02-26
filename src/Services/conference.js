import axios from "axios";
import { getJwt } from "./auth";
const SERVER = "http://localhost:4555";

const authApi = axios.create({
	baseURL: SERVER,
	headers: {
		"Content-Type": "application/json",
	},
});



export async function fetchConferences() {
    const jwt = getJwt();
    const response = await authApi.get("/conferences", {
        headers: {
            "Authorization": `Bearer ${jwt}`,
        },
    });
    return response.data;
}

export async function fetchSingleConference(id) {
    const jwt = getJwt();
    const response = await authApi.get(`/conference/${id}`, {
        headers: {
            "Authorization": `Bearer ${jwt}`,
        },
    });
    return response.data;
}

export async function createConference({conferenceData}) {
    const jwt = getJwt();
    const response = await authApi.post("/conference", conferenceData, {
        headers: { 
            "Authorization": `Bearer ${jwt}`,
        },
    });
    return response.data;
}

export async function deleteConference(id) {
    const jwt = getJwt();
    const response = await authApi.delete(`/conference/${id}`, {
        headers: { 
            "Authorization": `Bearer ${jwt}`,
        },
    });
    return response.data;
}

export async function updateConference(id, conferenceData) {
    const jwt = getJwt();
    const response = await authApi.patch(`/conference/${id}`, conferenceData, {
        headers: { 
            "Authorization": `Bearer ${jwt}`,
        },
    });
    return response.data;
}
