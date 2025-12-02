import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { socket } from "../socket";
import { baseUrl, customerToken } from "../config";
import { ORDER_ACCEPTED } from "../event";
import { toast } from "sonner";

const PRIMARY = "#ED1C24";

const OrderDetails = () => {
    const { orderId } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    // Fetch order details
    useEffect(() => {
        fetch(`${baseUrl}/api/order/${orderId}/details`, {
            headers: {
                authorization: `Bearer ${customerToken}`,
            },
        })
            .then((res) => res.json())
            .then((data) => {
                setOrder(data);
            })
            .catch(() => console.log("Failed to fetch order"))
            .finally(() => setLoading(false));
    }, [orderId]);

    // Real-time updates
    useEffect(() => {
        socket.on("connect", () => console.log("connected"))
        socket.on("SUCCESS", (m) => console.log("Socket: " + m));
        socket.on(ORDER_ACCEPTED, (data) => {
            console.log("Order accepted:", data)
            if (data._id === orderId) {
                setOrder(data);
                toast.success("Order Accepted")
            }
        });

        return () => socket.off("ORDER_UPDATED");
    }, [orderId]);

    if (loading) return <div style={{ padding: 20 }}>Loading...</div>;
    if (!order) return <div style={{ padding: 20 }}>Order not found.</div>;

    // Styles
    const container = {
        maxWidth: 600,
        margin: "0 auto",
        padding: 20,
        fontFamily: "Inter, sans-serif",
    };

    const section = { marginBottom: 24 };

    const sectionTitle = {
        fontSize: 18,
        fontWeight: 700,
        marginBottom: 10,
    };

    const card = {
        padding: 16,
        background: "#fff",
        borderRadius: 10,
        border: "1px solid #eee",
        boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
    };

    // Status Styles
    const timelineWrapper = { marginTop: 10 };
    const statusRow = { display: "flex", alignItems: "center", marginBottom: 10 };
    const dot = (active) => ({
        width: 14,
        height: 14,
        borderRadius: "50%",
        background: active ? PRIMARY : "#ddd",
        marginRight: 10,
    });
    const statusLabel = (active) => ({
        color: active ? PRIMARY : "#888",
        fontWeight: active ? 700 : 500,
    });

    const statusSteps = [
        "PAYMENT_PENDING",
        "PAYMENT_CONFIRMED",
        "PENDING_VENDOR_CONFIRMATION",
        "ACCEPTED",
        "PREPARING",
        "READY_FOR_DELIVERY",
        "RIDER_ASSIGNED",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
    ];

    const activeIndex = statusSteps.indexOf(order.orderStatus);

    return (
        <div style={container}>
            <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 20 }}>
                Order #{order._id.slice(-6)}
            </h2>

            {/* ───── STATUS TIMELINE ───── */}
            <div style={section}>
                <div style={sectionTitle}>Order Status</div>
                <div style={card}>
                    <div style={timelineWrapper}>
                        {statusSteps.map((step, index) => (
                            <div key={step} style={statusRow}>
                                <div style={dot(index <= activeIndex)}></div>
                                <div style={statusLabel(index <= activeIndex)}>
                                    {step.replace(/_/g, " ")}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ───── ITEMS ───── */}
            <div style={section}>
                <div style={sectionTitle}>Items</div>
                <div style={card}>
                    {order.items.map((item) => (
                        <div
                            key={item._id}
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                marginBottom: 10,
                            }}
                        >
                            <div>
                                <div style={{ fontWeight: 600 }}>
                                    {item.name}
                                </div>
                                <div style={{ fontSize: 12, color: "#666" }}>
                                    Qty: {item.quantity}
                                </div>
                            </div>

                            <div style={{ fontWeight: 700 }}>
                                £{item.price.toFixed(2)}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ───── DELIVERY ADDRESS ───── */}
            <div style={section}>
                <div style={sectionTitle}>Delivery Address</div>
                <div style={card}>
                    {order.deliveryAddress.street}, {order.deliveryAddress.city},{" "}
                    {order.deliveryAddress.postcode}
                    <br />
                    {order.deliveryAddress.country}
                </div>
            </div>

            {/* ───── DELIVERY INSTRUCTIONS ───── */}
            {order.deliveryInstructions && (
                <div style={section}>
                    <div style={sectionTitle}>Delivery Instructions</div>
                    <div style={card}>{order.deliveryInstructions}</div>
                </div>
            )}

            {/* ───── PRICE SUMMARY ───── */}
            <div style={section}>
                <div style={sectionTitle}>Order Summary</div>
                <div style={card}>
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            marginBottom: 6,
                        }}
                    >
                        <span>Subtotal</span>
                        <span>£{order.subtotal.toFixed(2)}</span>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            marginBottom: 6,
                        }}
                    >
                        <span>Delivery Fee</span>
                        <span>£{order.deliveryFee.toFixed(2)}</span>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            marginBottom: 6,
                        }}
                    >
                        <span>Service Charge</span>
                        <span>£{order.serviceCharge.toFixed(2)}</span>
                    </div>

                    <hr style={{ margin: "10px 0", opacity: 0.3 }} />

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontWeight: 700,
                            fontSize: 18,
                        }}
                    >
                        <span>Total</span>
                        <span>£{order.totalAmount.toFixed(2)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderDetails;
