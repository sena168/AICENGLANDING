const buyButtons = document.querySelectorAll(".buy-btn");
const statusEl = document.getElementById("status");
const selectedProductEl = document.getElementById("selectedProduct");
const checkoutForm = document.getElementById("checkout-form");

const productNames = {
  "service-bootcamp": "AI Image Mastery Bootcamp",
  "service-mentor": "1-on-1 Prompt Fight Mentoring",
  "tool-bundle": "Suhu Toolstack Bundle"
};

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.style.color = isError ? "#ff8a95" : "#ffe4b2";
}

async function startCheckout(productId, triggerButton) {
  if (!checkoutForm.reportValidity()) {
    return;
  }

  const formData = new FormData(checkoutForm);
  const payload = {
    productId,
    name: String(formData.get("name") || ""),
    email: String(formData.get("email") || ""),
    phone: String(formData.get("phone") || "")
  };

  triggerButton.disabled = true;
  triggerButton.style.opacity = "0.6";
  setStatus(`Creating Duitku checkout for ${productNames[productId]}...`);

  try {
    const response = await fetch("/api/duitku/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (!response.ok) {
      const reason = data?.error || "Checkout failed.";
      throw new Error(reason);
    }

    setStatus("Redirecting to Duitku payment page...");
    window.location.href = data.paymentUrl;
  } catch (error) {
    setStatus(
      `${error.message} Configure server env first, then try again.`,
      true
    );
  } finally {
    triggerButton.disabled = false;
    triggerButton.style.opacity = "1";
  }
}

buyButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const productId = button.dataset.productId;
    selectedProductEl.value = productId;
    startCheckout(productId, button);
  });
});
