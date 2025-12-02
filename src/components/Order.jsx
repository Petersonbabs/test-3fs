import React, { useEffect, useState } from "react";
import { baseUrl, customerToken } from "../config";

const PRIMARY = "#ED1C24";

const Order = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch customer orders (mock for now)
        fetch(`${baseUrl}/api/my-orders`, {
            headers: {
                authorization: `Bearer ${customerToken}`,
            },
        })
            .then((res) => res.json())
            .then((data) => {
                setOrders(data.orders || []);
            })
            .catch(() => console.log("Failed to load orders"))
            .finally(() => setLoading(false));
    }, []);

    const container = {
        maxWidth: 600,
        margin: "0 auto",
        padding: 20,
        fontFamily: "Inter, sans-serif",
    };

    const title = {
        fontSize: 28,
        fontWeight: 700,
        marginBottom: 20,
    };

    const orderCard = {
        background: "#fff",
        padding: 16,
        borderRadius: 10,
        border: "1px solid #eee",
        marginBottom: 14,
        cursor: "pointer",
        boxShadow: "0 3px 8px rgba(0,0,0,0.04)",
    };

    const row = { display: "flex", justifyContent: "space-between" };

    const badge = (status) => {
        const colors = {
            PAYMENT_PENDING: "#999",
            PAYMENT_CONFIRMED: PRIMARY,
            PENDING_VENDOR_CONFIRMATION: "#f59e0b",
            ON_THE_WAY: "#2563eb",
            COMPLETED: "green",
            CANCELLED: "red",
        };

        return {
            padding: "4px 10px",
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 600,
            color: "#fff",
            background: colors[status] || "#666",
        };
    };

    if (loading) return <div style={container}>Loading orders...</div>;

    return (
        <div style={container}>
            <h2 style={title}>My Orders</h2>

            {orders.length === 0 && (
                <p style={{ textAlign: "center", color: "#666" }}>
                    You have no orders yet.
                </p>
            )}

            {orders.map((order) => (
                <div
                    key={order._id}
                    style={orderCard}
                    onClick={() => (window.location.href = `/order/${order._id}`)}
                >
                    <div style={row}>
                        <div>
                            <div style={{ fontWeight: 700, marginBottom: 5 }}>
                                Order #{order._id.slice(-6)}
                            </div>
                            <div style={{ fontSize: 14, color: "#666" }}>
                                {new Date(order.createdAt).toLocaleDateString()}
                            </div>
                        </div>

                        <div style={badge(order.orderStatus)}>
                            {order.orderStatus.replace(/_/g, " ")}
                        </div>
                    </div>

                    <hr style={{ margin: "12px 0", opacity: 0.2 }} />

                    <div style={row}>
                        <div style={{ fontSize: 14 }}>
                            {order.items.length} items
                        </div>
                        <div style={{ fontWeight: 700 }}>
                            £{order.totalAmount.toFixed(2)}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Order;
