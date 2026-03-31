import { io } from "socket.io-client";

const token = localStorage.getItem("token"); // seu JWT

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";
const socket = io(SOCKET_URL, {
  auth: {
    token: token,
  },
});

export default socket;
