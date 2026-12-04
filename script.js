const amountInput = document.getElementById("amount");
const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");
const convertButton = document.getElementById("convertButton");
const result = document.getElementById("result");
const rateInfo = document.getElementById("rateInfo");

if (
    amountInput &&
    fromCurrency &&
    toCurrency &&
    convertButton &&
    result &&
    rateInfo
) {
    async function convertCurrency() {
        const amount = Number(amountInput.value);
        const from = fromCurrency.value;
        const to = toCurrency.value;

        if (!amountInput.value || !Number.isFinite(amount) || amount <= 0) {
            result.textContent = "Please enter a valid amount.";
            rateInfo.textContent = "";
            return;
        }

        if (!from || !to) {
            result.textContent = "Please select both currencies.";
            rateInfo.textContent = "";
            return;
        }

        if (from === to) {
            result.textContent =
                `${amount.toLocaleString()} ${from} = ${amount.toLocaleString()} ${to}`;

            rateInfo.textContent = "Both currencies are the same.";
            return;
        }

        result.textContent = "Converting...";
        rateInfo.textContent = "";

        try {
            const response = await fetch(
                `https://open.er-api.com/v6/latest/${encodeURIComponent(from)}`
            );

            if (!response.ok) {
                throw new Error("Unable to retrieve exchange rates.");
            }

            const data = await response.json();

            if (
                data.result !== "success" ||
                typeof data.rates?.[to] !== "number"
            ) {
                throw new Error("Exchange rate unavailable.");
            }

            const rate = data.rates[to];
            const convertedAmount = amount * rate;

            result.textContent =
                `${amount.toLocaleString()} ${from} = ${convertedAmount.toLocaleString(
                    undefined,
                    { maximumFractionDigits: 2 }
                )} ${to}`;

            rateInfo.textContent =
                `1 ${from} = ${rate} ${to} | Last updated: ${data.time_last_update_utc}`;

        } catch (error) {
            result.textContent =
                "Conversion unavailable. Please try again.";

            rateInfo.textContent = error.message;
        }
    }

    convertButton.addEventListener("click", convertCurrency);
}
<script src="script.js"></script>
</body>
</html>
