import API_BASE_URL from "./api";

export const initiateMpesaPayment = async (phone, orderId) => {

    const response = await fetch(
        `${API_BASE_URL}/api/payments/stk-push/`,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
            },

            body: JSON.stringify({
                phone,
                order_id: orderId,
            }),
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Payment failed");
    }

    return data;
};