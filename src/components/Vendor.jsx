import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { Bell } from "lucide-react";
import { Toaster, toast } from "sonner";
import { baseUrl, vendorToken } from "../config";

const socket = io(baseUrl, {
    transports: ["websocket"],
    query: {
        token:
            `Bearer ${vendorToken}`, // vendor token
    },
});

export default function VendorTest() {
    const [logs, setLogs] = useState([]);
    const [notifications, setNotifications] = useState([]);

    const addLog = (msg) => setLogs((prev) => [...prev, msg]);

    useEffect(() => {
        socket.on("SUCCESS", (msg) => addLog("Auth success: " + msg));
        socket.on("ERROR", (msg) => addLog("Auth error: " + msg));

        socket.on("connect", () => {
            addLog("Connected as Vendor: " + socket.id);
        });

        socket.on("NEW_ORDER", (data) => {
            console.log(data)
            addLog("NEW_ORDER: (" + data.items.length + " meals)");
        });

        socket.on("PENDING_VENDOR_CONFIRMATION", (data) => {
            addLog("Vendor must confirm: " + JSON.stringify(data));
        });

        // 🔥 SONNER TOAST FOR INCOMING NOTIFICATIONS
        socket.on("NEW_NOTIFICATION", (data) => {
            console.log("🔥 Notification:", data);

            toast(
                <div>
                    <strong>{data.title}</strong>
                    <p style={{ margin: "4px 0" }}>{data.message}</p>
                </div>,
                {
                    duration: 4500,
                    position: "top-right",
                }
            );

            // Add to local state
            setNotifications((prev) => [data, ...prev]);
        });

        return () => {
            socket.off("NEW_NOTIFICATION");
        };
    }, []);

    // ---------- Inline Styles ----------
    const bellWrapper = {
        position: "fixed",
        top: 20,
        right: 20,
        cursor: "pointer",
    };

    const badge = {
        position: "absolute",
        top: -4,
        right: -4,
        background: "#ED1C24",
        color: "#fff",
        borderRadius: "50%",
        width: 18,
        height: 18,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 10,
        fontWeight: "bold",
    };

    const notifItem = {
        background: "#f8f8f8",
        padding: "10px",
        borderRadius: "8px",
        marginBottom: "8px",
        border: "1px solid #eee",
    };

    return (
        <div>
            {/* Sonner container */}
            <Toaster richColors position="top-right" />

            {/* 🔔 Notification Bell */}
            <div style={bellWrapper}>
                <Bell size={28} color="#333" />
                {notifications.length > 0 && (
                    <div style={badge}>{notifications.length}</div>
                )}
            </div>

            <h2>Vendor Test Panel</h2>

            {/* Logs */}
            <div style={{ marginTop: 20 }}>
                {logs.map((log, i) => (
                    <p key={i}>{log}</p>
                ))}
            </div>

            {/* Notification list */}
            <div style={{ marginTop: 30 }}>
                <h3>Notifications:</h3>

                {notifications.map((n, i) => (
                    <div key={i} style={notifItem}>
                        <strong>{n.title}</strong>
                        <p style={{ margin: "4px 0" }}>{n.message}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
