async function startPayment(amount) {
  const res = await fetch("/api/payment/create-order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount }),
  });

  const data = await res.json();

  const options = {
    key: "<RAZORPAY_KEY_ID>",
    amount: data.order.amount,
    currency: "INR",
    name: "Rapido Clone",
    description: "Ride Payment",
    order_id: data.order.id,
    handler: async function (response) {
      const verify = await fetch("/api/payment/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(response),
      });

      const result = await verify.json();
      if (result.success) {
        alert("Payment Successful!");
      } else {
        alert("Payment Verification Failed!");
      }
    },
  };

  const razor = new Razorpay(options);
  razor.open();
}

document.getElementById("payBtn").onclick = () => startPayment(120); // Live price
