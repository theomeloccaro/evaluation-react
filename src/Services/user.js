import axios from "axios";
import { getJwt } from "./auth";
const SERVER = "http://localhost:4555";

const Api = axios.create({
	baseURL: SERVER,
	headers: {
		"Content-Type": "application/json",
	},
});

export async function fetchUsers() {
    const jwt = getJwt();
    const response = await Api.get("/users", {
        headers: {
            "Authorization": `Bearer ${jwt}`,
        },
    });
    return response.data;
}

export async function deleteUser(id) {
    const jwt = getJwt();
    const response = await Api.delete(`/user/${id}`, {
        headers: { 
            "Authorization": `Bearer ${jwt}`,
        },
    });
    return response.data;
}   

export async function updateUserType(id, type) {
    const jwt = getJwt();
    const response = await Api.patch(`/usertype/${id}`, { newType: type }, {
        headers: {
            "Authorization": `Bearer ${jwt}`,
        },
    });
    return response.data;
}