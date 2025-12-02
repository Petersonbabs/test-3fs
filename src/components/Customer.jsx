import React, { useEffect, useState } from "react";
import { socket } from "../socket";
import { useNavigate } from "react-router-dom";
import { baseUrl } from "../config";
import axios from "axios";

/**
 * CartPage.jsx
 *
 * - Shows cart items (fetched from /api/cart)
 * - Shows order summary (tries /api/order/summary, falls back to internal calc)
 * - Proceed to checkout -> POST /api/order/create (stores clientSecret and navigates)
 * - Inline CSS only, primary color: #ED1C24
 *
 * NOTE: Adjust API endpoints / auth token retrieval to match your app.
 */

const PRIMARY = "#ED1C24";

export default function CartPage() {
    const [cart, setCart] = useState({ items: [], subtotal: 0 });
    const [summary, setSummary] = useState({
        subtotal: 0,
        deliveryFee: 0,
        serviceCharge: 0,
        total: 0,
    });
    const [loading, setLoading] = useState(false);
    const [logs, setLogs] = useState([]);
    const navigate = useNavigate();

    const addLog = (msg) =>
        setLogs((s) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...s]);

    // --- socket listeners (optional) ---
    useEffect(() => {
        socket.on("SUCCESS", (m) => addLog("Socket: " + m));
        socket.on("ERROR", (m) => addLog("Socket error: " + m));
        socket.on("ORDER_PAYMENT_CONFIRMED", (data) =>
            addLog("Payment confirmed: " + JSON.stringify(data))
        );

        return () => {
            socket.off("SUCCESS");
            socket.off("ERROR");
            socket.off("ORDER_PAYMENT_CONFIRMED");
        };
    }, []);

    // --- load cart from backend ---
    useEffect(() => {
        fetchCart();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
console.log(baseUrl)
    async function fetchCart() {
        try {
            // adapt to your auth flow
            const token = localStorage.getItem("token") || "";
            const res = await axios(`${baseUrl}/api/cart`, {
                headers: { Authorization: token ? `Bearer ${token}` : "" },
            });
            // console.log(await res)
            const data = await res.data;
            console.log(data)
            // if (!) throw new Error("Failed to fetch cart");
            const cartData = data.cart || data; // be flexible
            setCart(cartData);
            setSummary((s) => ({ ...s, subtotal: cartData.subtotal || 0 }));
            await fetchSummary(cartData.subtotal);
        } catch (err) {
            console.log(err)
            addLog("Could not load cart: " + (err.message || err));
            // fallback: nothing else (user can still proceed)
        }
    }

    // Try calling backend summary endpoint; if not available, fallback to internal calc
    async function fetchSummary(subtotal) {
        try {
            const token = localStorage.getItem("token") || "";
            const res = await fetch(`${baseUrl}/api/order/summary`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token ? `Bearer ${token}` : "",
                },
                body: JSON.stringify({ subtotal }),
            });

            if (!res.ok) throw new Error("summary endpoint failed");
            const data = await res.json();
            // expected shape: { subtotal, deliveryFee, serviceCharge, total }
            setSummary({
                subtotal: data.subtotal,
                deliveryFee: data.deliveryFee,
                serviceCharge: data.serviceCharge,
                total: data.total,
            });
        } catch (err) {
            // fallback local calc (must mirror backend logic roughly)
            const deliveryFee = calculateDeliveryFee(10.2); // default distance
            const serviceCharge = calculateServiceCharge(subtotal);
            setSummary({
                subtotal,
                deliveryFee,
                serviceCharge,
                total: +(subtotal + deliveryFee + serviceCharge).toFixed(2),
            });
            addLog("Using local summary calculation");
        }
    }

    // These should mirror backend formulas
    function calculateServiceCharge(amount) {
        const rate = 0.05; // 5% (match backend)
        const maxCharge = 20;
        const charge = amount * rate;
        return +(charge > maxCharge ? maxCharge : charge).toFixed(2);
    }

    function calculateDeliveryFee(distanceInKm = 1, isBusyTime = false) {
        const base = 2;
        const perKm = 0.6;
        const surge = isBusyTime ? 1.4 : 1;
        return +((base + distanceInKm * perKm) * surge).toFixed(2);
    }

    // Proceed to create order
    async function handleCheckout() {
        setLoading(true);
        try {
            const token = localStorage.getItem("token") || "";
            // supply deliveryAddress as needed; here we use a simple test address
            const payload = {
                deliveryAddress: {
                    street: "221B Baker Street",
                    city: "London",
                    postcode: "NW1 6XE",
                    lat: 51.523767,
                    lng: -0.158555,
                    label: "Home",
                    country: "UK",
                },
                deliveryInstructions: "Kindly call me when you are at the gate",
            };

            const res = await fetch(`${baseUrl}/api/order/create`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token ? `Bearer ${token}` : "",
                },
                body: JSON.stringify(payload),
            });

            const data = await res.json();
            if (!res.ok) {
                addLog("Create order failed: " + (data.message || JSON.stringify(data)));
                setLoading(false);
                return;
            }

            // Save clientSecret then navigate to checkout
            const clientSecret = data.clientSecret;
            if (clientSecret) {
                localStorage.setItem("clientSecret", clientSecret);
                addLog("Order created, clientSecret saved");
                navigate("/checkout");
            } else {
                addLog("Order created but no clientSecret returned");
            }
        } catch (err) {
            addLog("Checkout error: " + (err.message || err));
        } finally {
            setLoading(false);
        }
    }

    // UI inline styles
    const containerStyle = {
        fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
        padding: 20,
        maxWidth: 980,
        margin: "0 auto",
    };

    const headerStyle = {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 18,
    };

    const brandStyle = {
        display: "flex",
        alignItems: "center",
        gap: 12,
    };

    const logoStyle = {
        width: 44,
        height: 44,
        borderRadius: 8,
        background: PRIMARY,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#fff",
        fontWeight: "700",
    };

    const titleStyle = { margin: 0, fontSize: 20 };

    const gridStyle = {
        display: "grid",
        gridTemplateColumns: "1fr 360px",
        gap: 20,
    };

    const cardStyle = {
        padding: 16,
        borderRadius: 8,
        border: "1px solid #eee",
        background: "#fff",
    };

    const itemRow = {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "12px 0",
        borderBottom: "1px solid #f1f1f1",
    };

    const qtyStyle = {
        minWidth: 40,
        textAlign: "center",
        marginRight: 12,
    };

    const bold = { fontWeight: 600 };

    const summaryRow = {
        display: "flex",
        justifyContent: "space-between",
        padding: "8px 0",
    };

    const checkoutBtn = {
        width: "100%",
        padding: "12px 16px",
        background: PRIMARY,
        color: "#fff",
        border: "none",
        borderRadius: 6,
        fontWeight: 700,
        cursor: "pointer",
        fontSize: 16,
    };

    const secondaryBtn = {
        padding: "8px 12px",
        borderRadius: 6,
        border: `1px solid ${PRIMARY}`,
        background: "#fff",
        color: PRIMARY,
        cursor: "pointer",
        fontWeight: 600,
    };

    return (
        <div style={containerStyle}>
            <header style={headerStyle}>
                <div style={brandStyle}>
                    <div style={logoStyle}>3Fs</div>
                    <div>
                        <h1 style={titleStyle}>Cart</h1>
                        <div style={{ color: "#666", fontSize: 13 }}>Review your items & checkout</div>
                    </div>
                </div>

                <div>
                    <button
                        style={{
                            ...secondaryBtn,
                            marginRight: 8,
                        }}
                        onClick={() => {
                            // quick clear logs
                            setLogs([]);
                        }}
                    >
                        Clear logs
                    </button>
                    <button
                        style={{
                            ...secondaryBtn,
                            background: PRIMARY,
                            color: "#fff",
                            borderColor: PRIMARY,
                        }}
                        onClick={() => window.location.reload()}
                    >
                        Refresh
                    </button>
                </div>
            </header>

            <main style={gridStyle}>
                {/* Left: Cart Items */}
                <section style={cardStyle}>
                    <h3 style={{ marginTop: 0 }}>Items ({cart.items.length})</h3>
                    {cart.items.length === 0 ? (
                        <div style={{ padding: 24, textAlign: "center", color: "#666" }}>
                            No items in cart
                        </div>
                    ) : (
                        cart.items.map((it, i) => (
                            <div key={it._id || i} style={itemRow}>
                                <div style={{ display: "flex", alignItems: "center" }}>
                                    <img style={{ width: 56, height: 56, borderRadius: 8, background: "#fafafa", marginRight: 12 }} src={it.image} />
                                    <div>
                                        <div style={{ fontWeight: 700 }}>{it.name || it.meal?.name || "Meal"}</div>
                                        <div style={{ fontSize: 13, color: "#666" }}>{it.instructions || ""}</div>
                                    </div>
                                </div>

                                <div style={{ display: "flex", alignItems: "center" }}>
                                    <div style={qtyStyle}>x{it.quantity || 1}</div>
                                    <div style={{ textAlign: "right" }}>
                                        <div style={bold}>£{it.price.toLocaleString()}</div>
                                        <div style={{ fontSize: 12, color: "#666" }}>
                                            {(it.price * (it.quantity || 1)).toLocaleString()}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}

                    <div style={{ marginTop: 16 }}>
                        <button
                            style={{
                                ...secondaryBtn,
                                background: "#fff",
                                color: PRIMARY,
                                borderColor: PRIMARY,
                            }}
                            onClick={() => {
                                // sample: add fake item (for quick testing)
                                const newItem = {
                                    _id: String(Math.random()),
                                    name: "Test Meal",
                                    quantity: 1,
                                    price: 5500, // in pence
                                    instructions: "",
                                };
                                setCart((c) => ({
                                    ...c,
                                    items: [...c.items, newItem],
                                    subtotal: (c.subtotal || 0) + (newItem.price || 0),
                                }));
                                // update summary locally
                                setSummary((s) => {
                                    const subtotal = (cart.subtotal || 0) + newItem.price;
                                    const serviceCharge = calculateServiceCharge(subtotal / 100);
                                    const deliveryFee = calculateDeliveryFee(10.2);
                                    return {
                                        subtotal,
                                        serviceCharge,
                                        deliveryFee,
                                        total: +(subtotal / 100 + serviceCharge + deliveryFee).toFixed(2),
                                    };
                                });
                            }}
                        >
                            Add test item
                        </button>
                    </div>
                </section>

                {/* Right: Summary & Checkout */}
                <aside style={cardStyle}>
                    <h3 style={{ marginTop: 0 }}>Order summary</h3>

                    <div style={summaryRow}>
                        <div>Subtotal</div>
                        <div style={bold}>£{summary.subtotal.toLocaleString()}</div>
                    </div>

                    <div style={summaryRow}>
                        <div>Delivery fee</div>
                        <div style={bold}>£{(summary.deliveryFee || 0).toLocaleString()}</div>
                    </div>

                    <div style={summaryRow}>
                        <div>Service charge</div>
                        <div style={bold}>£{(summary.serviceCharge || 0).toLocaleString()}</div>
                    </div>

                    <div style={{ height: 1, background: "#eee", margin: "12px 0" }} />

                    <div style={{ ...summaryRow, fontSize: 18 }}>
                        <div style={bold}>Total</div>
                        <div style={bold}>£{(summary.total || (summary.subtotal + summary.deliveryFee + summary.serviceCharge)).toLocaleString()}</div>
                    </div>

                    <div style={{ marginTop: 18 }}>
                        <button style={checkoutBtn} onClick={handleCheckout} disabled={loading || cart.items.length === 0}>
                            {loading ? "Processing..." : "Proceed to Checkout"}
                        </button>
                    </div>

                    <div style={{ marginTop: 12 }}>
                        <button
                            style={{
                                ...secondaryBtn,
                                width: "100%",
                                background: "#fff",
                                color: PRIMARY,
                                borderColor: PRIMARY,
                            }}
                            onClick={() => {
                                // view logs toggle (simple)
                                const el = document.getElementById("logs");
                                if (el) el.style.display = el.style.display === "none" ? "block" : "none";
                            }}
                        >
                            Toggle logs
                        </button>
                    </div>
                </aside>
            </main>

            <section id="logs" style={{ marginTop: 20 }}>
                <h4 style={{ marginBottom: 8 }}>Activity logs</h4>
                <div style={{ maxHeight: 200, overflow: "auto", border: "1px solid #f1f1f1", padding: 12, borderRadius: 6 }}>
                    {logs.length === 0 ? (
                        <div style={{ color: "#666" }}>No activity yet</div>
                    ) : (
                        logs.map((l, i) => <div key={i} style={{ fontSize: 13, padding: "6px 0", borderBottom: "1px dashed #eee" }}>{l}</div>)
                    )}
                </div>
            </section>
        </div>
    );
}
