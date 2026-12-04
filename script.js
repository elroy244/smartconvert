"use strict";

/* =========================================
   SMARTCONVERT - CURRENCY CONVERTER
========================================= */

function initializeCurrencyConverter() {

    const amountInput = document.getElementById("amount");
    const fromCurrency = document.getElementById("fromCurrency");
    const toCurrency = document.getElementById("toCurrency");
    const convertButton = document.getElementById("convertButton");
    const result = document.getElementById("result");
    const rateInfo = document.getElementById("rateInfo");

    // Check that all required HTML elements exist.
    if (
        !amountInput ||
        !fromCurrency ||
        !toCurrency ||
        !convertButton ||
        !result ||
        !rateInfo
    ) {
        console.error("SmartConvert: Currency converter elements are missing.");
        return;
    }

    // Format numbers for display.
    function formatNumber(number) {
        return number.toLocaleString(undefined, {
            maximumFractionDigits: 2
        });
    }

    // Display error messages.
    function showError(message) {
        result.textContent = message;
        rateInfo.textContent = "";
    }

    // Main conversion function.
    async function convertCurrency() {

        const amountText = amountInput.value.trim();
        const amount = Number(amountText);
        const from = fromCurrency.value;
        const to = toCurrency.value;

        // Validate amount.
        if (
            amountText === "" ||
            !Number.isFinite(amount) ||
            amount <= 0
        ) {
            showError("Please enter a valid amount.");
            return;
        }

        // Validate currency selections.
        if (!from || !to) {
            showError("Please select both currencies.");
            return;
        }

        // Same currency calculation.
        if (from === to) {

            result.textContent =
                `${formatNumber(amount)} ${from} = ${formatNumber(amount)} ${to}`;

            rateInfo.textContent = "Both currencies are the same.";

            return;
        }

        // Show loading status.
        result.textContent = "Converting...";
        rateInfo.textContent = "";

        convertButton.disabled = true;
        convertButton.textContent = "Please wait...";

        const controller = new AbortController();

        const timeout = setTimeout(function () {
            controller.abort();
        }, 15000);

        try {

            const apiURL =
                `https://open.er-api.com/v6/latest/${encodeURIComponent(from)}`;

            const response = await fetch(apiURL, {
                method: "GET",
                headers: {
                    "Accept": "application/json"
                },
                signal: controller.signal
            });

            if (!response.ok) {
                throw new Error(
                    `Exchange service error (${response.status}).`
                );
            }

            const data = await response.json();

            // Verify API response.
            if (
                data.result !== "success" ||
                !data.rates ||
                typeof data.rates[to] !== "number"
            ) {
                throw new Error(
                    "Exchange rate unavailable for the selected currencies."
                );
            }

            // Calculate conversion.
            const rate = data.rates[to];
            const convertedAmount = amount * rate;

            if (!Number.isFinite(convertedAmount)) {
                throw new Error("Unable to calculate this conversion.");
            }

            // Display result.
            result.textContent =
                `${formatNumber(amount)} ${from} = ${formatNumber(convertedAmount)} ${to}`;

            // Display exchange rate information.
            rateInfo.textContent =
                `1 ${from} = ${formatNumber(rate)} ${to}`;

            if (data.time_last_update_utc) {
                rateInfo.textContent +=
                    ` | Last updated: ${data.time_last_update_utc}`;
            }

        } catch (error) {

            console.error("SmartConvert conversion error:", error);

            if (error.name === "AbortError") {
                showError(
                    "The request timed out. Please check your connection and try again."
                );
            } else {
                showError(
                    "Conversion unavailable. Please try again later."
                );

                rateInfo.textContent = error.message;
            }

        } finally {

            clearTimeout(timeout);

            convertButton.disabled = false;
            convertButton.textContent = "Convert";

        }
    }

    // Connect the button to the conversion function.
    convertButton.addEventListener("click", function (event) {
        event.preventDefault();
        convertCurrency();
    });

    console.log("SmartConvert currency converter initialized.");

}

// Initialize after the HTML document is ready.
if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeCurrencyConverter
    );

} else {

    initializeCurrencyConverter();

}
