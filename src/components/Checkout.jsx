import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useState } from "react";
import { useNavigate } from "react-router-dom";


const PRIMARY = "#ED1C24";

const Checkout = () => {
    const stripe = useStripe();
    const elements = useElements();
    const [status, setStatus] = useState("");
    const navigate = useNavigate()

    const handlePay = async () => {
        if (!stripe || !elements) return;
        setStatus("Processing payment...");

        const result = await stripe.confirmCardPayment(
            localStorage.getItem("clientSecret"),
            {
                payment_method: {
                    card: elements.getElement(CardElement),
                },
            }
        );
        console.log(result)

        if (result.error) {
            setStatus("Payment failed: " + result.error.message);
        } else if (result.paymentIntent.status === "succeeded") {
            setStatus("Payment successful!");
            navigate("/order/")
        }
    };

    // ----------- Inline styles -----------
    const container = {
        maxWidth: 480,
        margin: "40px auto",
        padding: "20px",
        borderRadius: "10px",
        fontFamily: "Inter, sans-serif",
    };

    const header = {
        textAlign: "center",
        marginBottom: 24,
        fontSize: "26px",
        fontWeight: "700",
        color: PRIMARY,
    };

    const cardBox = {
        background: "#fff",
        padding: "20px",
        borderRadius: "10px",
        border: "1px solid #e5e5e5",
        boxShadow: "0 4px 10px rgba(0,0,0,0.05)",
        marginBottom: "18px",
    };

    const payBtn = {
        width: "100%",
        padding: "14px",
        fontSize: "16px",
        fontWeight: 700,
        borderRadius: "8px",
        border: "none",
        background: PRIMARY,
        color: "#fff",
        cursor: "pointer",
        marginTop: "12px",
    };

    const statusText = {
        marginTop: "16px",
        fontSize: "14px",
        textAlign: "center",
        color: status.includes("failed") ? "red" : "#333",
    };

    const backBtn = {
        marginTop: 14,
        width: "100%",
        background: "#fff",
        padding: "12px",
        borderRadius: "8px",
        border: `1px solid ${PRIMARY}`,
        color: PRIMARY,
        cursor: "pointer",
        fontWeight: 600,
    };

    return (
        <div style={container}>
            <h2 style={header}>Checkout</h2>

            <div style={cardBox}>
                <label style={{ fontSize: 14, marginBottom: 8, display: "block" }}>
                    Enter your card details:
                </label>

                <div style={{
                    padding: "12px",
                    border: "1px solid #ddd",
                    borderRadius: 6,
                    marginBottom: 10,
                }}>
                    <CardElement
                        options={{
                            style: {
                                base: {
                                    fontSize: "16px",
                                    color: "#333",
                                    "::placeholder": { color: "#999" },
                                },
                                invalid: { color: "red" },
                            },
                        }}
                    />
                </div>

                <button onClick={handlePay} style={payBtn}>
                    Pay Now
                </button>

                <button onClick={() => window.history.back()} style={backBtn}>
                    Back to Cart
                </button>

                {status && <p style={statusText}>{status}</p>}
            </div>
        </div>
    );
};

export default Checkout;
