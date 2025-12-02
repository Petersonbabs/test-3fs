import { io } from "socket.io-client";
import { baseUrl, vendorToken } from "./config";
export const socket = io("http://localhost:4001", {
    transports: ["websocket"],
    query: {token: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5MGJjNmY4NjAyNGM5M2I0MGViYmJjMyIsImVtYWlsIjoidGltaWViYWJzQGdtYWlsLmNvbSIsInJvbGUiOiJDdXN0b21lciIsImlhdCI6MTc2Mjg1OTE4NiwiZXhwIjoxNzY1NDUxMTg2fQ.hOAIlpAznENmqAUEIBw_EB2EyIu1Ob5S20rRO900czM"}
});

export const vendorSocket = io(`${baseUrl}`, {
    transports: ["websocket"],
    query: {token: vendorToken}
})