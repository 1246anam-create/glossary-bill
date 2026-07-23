/* ============================================================
   FreshMart Grocery - Complete Billing System (JavaScript)
   ============================================================ */

// ===================== PRODUCT CATALOG =====================
const products = [
    { name: "Rice (1 Kg)", price: 2.50 },
    { name: "Sugar (1 Kg)", price: 1.80 },
    { name: "Wheat Flour (1 Kg)", price: 1.60 },
    { name: "Milk (1 Ltr)", price: 1.20 },
    { name: "Eggs (12 pcs)", price: 3.00 },
    { name: "Cooking Oil (1 Ltr)", price: 4.50 },
    { name: "Tea (250 gms)", price: 2.00 },
    { name: "Biscuits (200 gms)", price: 1.00 },
    { name: "Salt (1 Kg)", price: 0.60 },
    { name: "Pasta (500 gms)", price: 1.50 },
    { name: "Cereal (500 gms)", price: 3.20 },
    { name: "Butter (500 gms)", price: 3.80 },
    { name: "Cheese (200 gms)", price: 2.50 },
    { name: "Tomato Ketchup", price: 2.20 },
    { name: "Soap (Bar)", price: 1.10 },
    { name: "Shampoo (200 ml)", price: 3.50 },
    { name: "Toothpaste", price: 2.80 },
    { name: "Detergent (1 Kg)", price: 4.00 },
    { name: "Cooking Soda", price: 0.80 },
    { name: "Bread", price: 1.40 },
    { name: "Juice (1 Ltr)", price: 2.60 },
    { name: "Mineral Water (1 Ltr)", price: 0.80 },
];

// ===================== STATE =====================
let billItems = [];

// ===================== DOM REFS =====================
const productSelect = document.getElementById("productSelect");
const productQty = document.getElementById("productQty");
const productPrice = document.getElementById("productPrice");
const addBtn = document.getElementById("addProductBtn");
const billBody = document.getElementById("billBody");
const subtotalSpan = document.getElementById("subtotal");
const discountPercent = document.getElementById("discountPercent");
const discountAmountInput = document.getElementById("discountAmountInput");
const taxPercent = document.getElementById("taxPercent");
const discountAmountSpan = document.getElementById("discountAmount");
const taxAmountSpan = document.getElementById("taxAmount");
const grandTotalSpan = document.getElementById("grandTotal");

const customerName = document.getElementById("customerName");
const customerPhone = document.getElementById("customerPhone");
const billNumber = document.getElementById("billNumber");
const billDate = document.getElementById("billDate");
const itemsCount = document.getElementById("itemsCount");

const printBtn = document.getElementById("printBtn");
const resetBtn = document.getElementById("resetBtn");

const validationMsg = document.getElementById("validationMsg");

// Print placeholders
const printCustName = document.getElementById("printCustomerName");
const printCustPhone = document.getElementById("printCustomerPhone");
const printBillNo = document.getElementById("printBillNo");
const printBillDate = document.getElementById("printBillDate");
const printBody = document.getElementById("printBody");
const printSubtotal = document.getElementById("printSubtotal");
const printDiscount = document.getElementById("printDiscount");
const printTax = document.getElementById("printTax");
const printGrand = document.getElementById("printGrand");
const printAmountWords = document.getElementById("printAmountWords");

// ===================== INIT =====================
function init() {
    populateProducts();
    generateBillNumber();
    setCurrentDateTime();
    document.getElementById("year").textContent = new Date().getFullYear();

    // Event listeners
    productSelect.addEventListener("change", onProductSelect);
    addBtn.addEventListener("click", addItemToBill);
    discountPercent.addEventListener("input", onDiscountPercentChange);
    discountAmountInput.addEventListener("input", onDiscountAmountChange);
    taxPercent.addEventListener("input", updateSummary);
    printBtn.addEventListener("click", printBill);
    resetBtn.addEventListener("click", resetAll);
}

// ===================== PRODUCT DROPDOWN =====================
function populateProducts() {
    productSelect.innerHTML = '<option value="">-- Select Product --</option>';
    products.forEach((p, index) => {
        const opt = document.createElement("option");
        opt.value = index;
        opt.textContent = `${p.name} — $${p.price.toFixed(2)}`;
        productSelect.appendChild(opt);
    });
}

function onProductSelect() {
    const index = parseInt(productSelect.value);
    if (!isNaN(index) && products[index]) {
        productPrice.value = products[index].price.toFixed(2);
        hideValidation();
    } else {
        productPrice.value = "";
    }
}

// ===================== BILL NUMBER & DATE =====================
function generateBillNumber() {
    const now = new Date();
    const yy = now.getFullYear().toString().slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const rand = Math.floor(1000 + Math.random() * 9000);
    billNumber.value = `INV-${yy}${mm}${dd}-${rand}`;
}

function setCurrentDateTime() {
    const now = new Date();
    const options = {
        year: "numeric", month: "short", day: "numeric",
        hour: "2-digit", minute: "2-digit", hour12: true,
    };
    billDate.value = now.toLocaleDateString("en-US", options);
}

// ===================== VALIDATION =====================
function hideValidation() {
    validationMsg.className = "validation-msg";
    validationMsg.textContent = "";
}

function showValidation(message, type) {
    if (type === "success") {
        validationMsg.className = "validation-msg success";
    } else {
        validationMsg.className = "validation-msg error";
    }
    validationMsg.textContent = message;

    // Auto-hide success messages after 2 seconds
    if (type === "success") {
        setTimeout(hideValidation, 2000);
    }
}

// ===================== ADD ITEM =====================
function addItemToBill() {
    // --- Validation ---
    const index = parseInt(productSelect.value);
    if (isNaN(index) || !products[index]) {
        showValidation("Please select a valid product.", "error");
        productSelect.focus();
        return;
    }

    const qty = parseFloat(productQty.value);
    if (isNaN(qty) || qty <= 0) {
        showValidation("Please enter a valid quantity (greater than 0).", "error");
        productQty.focus();
        return;
    }

    const price = parseFloat(productPrice.value);
    if (isNaN(price) || price < 0) {
        showValidation("Please enter a valid price (0 or more).", "error");
        productPrice.focus();
        return;
    }

    const product = products[index];
    const total = qty * price;

    billItems.push({
        productName: product.name,
        qty: qty,
        price: price,
        total: total,
    });

    renderBillTable();
    updateSummary();
    clearProductInputs();
    showValidation(`"${product.name}" added to bill.`, "success");
}

// ===================== RENDER TABLE =====================
function renderBillTable() {
    if (billItems.length === 0) {
        billBody.innerHTML = `
            <tr class="empty-row">
                <td colspan="6">No items added yet. Select a product above.</td>
            </tr>`;
        itemsCount.textContent = "0";
        return;
    }

    let html = "";
    billItems.forEach((item, i) => {
        html += `
            <tr>
                <td>${i + 1}</td>
                <td><strong>${escapeHtml(item.productName)}</strong></td>
                <td>${item.qty}</td>
                <td>$${item.price.toFixed(2)}</td>
                <td><strong>$${item.total.toFixed(2)}</strong></td>
                <td>
                    <button class="btn-remove" data-index="${i}" title="Remove item">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </td>
            </tr>`;
    });

    billBody.innerHTML = html;
    itemsCount.textContent = billItems.length;

    // Attach remove handlers
    document.querySelectorAll(".btn-remove").forEach((btn) => {
        btn.addEventListener("click", function () {
            const idx = parseInt(this.dataset.index);
            removeItem(idx);
        });
    });
}

// ===================== REMOVE ITEM =====================
function removeItem(index) {
    if (index >= 0 && index < billItems.length) {
        const removed = billItems[index];
        billItems.splice(index, 1);
        renderBillTable();
        updateSummary();
        showValidation(`"${removed.productName}" removed from bill.`, "success");
    }
}

// ===================== DISCOUNT BIDIRECTIONAL =====================
let updatingDiscount = false;

function onDiscountPercentChange() {
    if (updatingDiscount) return;
    const subtotal = billItems.reduce((sum, item) => sum + item.total, 0);
    if (subtotal <= 0) {
        discountAmountInput.value = "0";
        updateSummary();
        return;
    }
    const pct = parseFloat(discountPercent.value) || 0;
    const clamped = Math.min(100, Math.max(0, pct));
    discountPercent.value = clamped;
    const amt = subtotal * (clamped / 100);
    updatingDiscount = true;
    discountAmountInput.value = amt.toFixed(2);
    updatingDiscount = false;
    updateSummary();
}

function onDiscountAmountChange() {
    if (updatingDiscount) return;
    const subtotal = billItems.reduce((sum, item) => sum + item.total, 0);
    if (subtotal <= 0) {
        discountPercent.value = "0";
        updateSummary();
        return;
    }
    const amt = parseFloat(discountAmountInput.value) || 0;
    const maxAmt = Math.max(0, amt);
    discountAmountInput.value = maxAmt.toFixed(2);
    const pct = subtotal > 0 ? (maxAmt / subtotal) * 100 : 0;
    const clamped = Math.min(100, pct);
    updatingDiscount = true;
    discountPercent.value = clamped.toFixed(2);
    updatingDiscount = false;
    updateSummary();
}

// ===================== SUMMARY =====================
function updateSummary() {
    const subtotal = billItems.reduce((sum, item) => sum + item.total, 0);
    subtotalSpan.textContent = `$${subtotal.toFixed(2)}`;

    const discPct = parseFloat(discountPercent.value) || 0;
    const discAmt = parseFloat(discountAmountInput.value) || 0;
    const taxPct = parseFloat(taxPercent.value) || 0;

    // Ensure discount amount matches percentage if not being actively edited
    const computedDiscAmt = subtotal * (discPct / 100);
    // Use the discount amount input value if it differs from computed (user manually entered $ amount)
    const finalDiscAmt = Math.min(discAmt, subtotal);
    const taxAmt = subtotal * (taxPct / 100);
    const grandTotal = subtotal - finalDiscAmt + taxAmt;

    discountAmountSpan.textContent = `-$${finalDiscAmt.toFixed(2)}`;
    taxAmountSpan.textContent = `+$${taxAmt.toFixed(2)}`;
    grandTotalSpan.textContent = `$${Math.max(0, grandTotal).toFixed(2)}`;
}

// ===================== PRINT =====================
function printBill() {
    if (billItems.length === 0) {
        showValidation("Cannot print. No items in the bill.", "error");
        return;
    }

    // Populate print fields
    printCustName.textContent = customerName.value.trim() || "Walk-in Customer";
    printCustPhone.textContent = customerPhone.value.trim() || "N/A";
    printBillNo.textContent = billNumber.value;
    printBillDate.textContent = billDate.value;

    // Print table rows
    let html = "";
    billItems.forEach((item, i) => {
        html += `
            <tr>
                <td>${i + 1}</td>
                <td>${escapeHtml(item.productName)}</td>
                <td>${item.qty}</td>
                <td>$${item.price.toFixed(2)}</td>
                <td>$${item.total.toFixed(2)}</td>
            </tr>`;
    });
    printBody.innerHTML = html;

    // Print summary
    const subtotal = billItems.reduce((sum, item) => sum + item.total, 0);
    const discPct = parseFloat(discountPercent.value) || 0;
    const discAmt = parseFloat(discountAmountInput.value) || 0;
    const taxPct = parseFloat(taxPercent.value) || 0;
    const finalDiscAmt = Math.min(discAmt, subtotal);
    const taxAmt = subtotal * (taxPct / 100);
    const grand = subtotal - finalDiscAmt + taxAmt;

    printSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    printDiscount.textContent = `-$${finalDiscAmt.toFixed(2)}${discPct > 0 ? ` (${discPct}%)` : ""}`;
    printTax.textContent = `+$${taxAmt.toFixed(2)}${taxPct > 0 ? ` (${taxPct}%)` : ""}`;
    printGrand.textContent = `$${Math.max(0, grand).toFixed(2)}`;

    // Amount in words
    const words = numberToWords(Math.max(0, grand));
    printAmountWords.textContent = `Amount in Words: ${words}`;

    // Delay print to let DOM update
    setTimeout(() => {
        window.print();
    }, 200);
}

// ===================== RESET =====================
function resetAll() {
    if (billItems.length === 0 && !customerName.value && !customerPhone.value) {
        return; // nothing to reset
    }

    if (!confirm("Are you sure you want to clear the entire bill? This cannot be undone.")) {
        return;
    }

    billItems = [];
    renderBillTable();
    updateSummary();

    customerName.value = "";
    customerPhone.value = "";
    discountPercent.value = "0";
    discountAmountInput.value = "0";
    taxPercent.value = "0";

    clearProductInputs();
    generateBillNumber();
    setCurrentDateTime();
    hideValidation();
}

// ===================== HELPERS =====================
function clearProductInputs() {
    productSelect.value = "";
    productQty.value = "1";
    productPrice.value = "";
}

function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

// ===================== AMOUNT IN WORDS =====================
function numberToWords(num) {
    if (num === 0) return "Zero";

    const ones = [
        "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
        "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
        "Seventeen", "Eighteen", "Nineteen"
    ];
    const tens = [
        "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"
    ];

    function convertUnder1000(n) {
        let str = "";
        if (n >= 100) {
            str += ones[Math.floor(n / 100)] + " Hundred ";
            n %= 100;
        }
        if (n >= 20) {
            str += tens[Math.floor(n / 10)] + " ";
            n %= 10;
        }
        if (n > 0) {
            str += ones[n] + " ";
        }
        return str.trim();
    }

    let dollars = Math.floor(num);
    let cents = Math.round((num - dollars) * 100);

    let words = "";

    if (dollars >= 1000000) {
        words += convertUnder1000(Math.floor(dollars / 1000000)) + " Million ";
        dollars %= 1000000;
    }
    if (dollars >= 1000) {
        words += convertUnder1000(Math.floor(dollars / 1000)) + " Thousand ";
        dollars %= 1000;
    }
    if (dollars > 0) {
        words += convertUnder1000(dollars);
    }

    words = words.trim() + " Dollars";

    if (cents > 0) {
        words += " and " + convertUnder1000(cents) + " Cents";
    }

    return words;
}

// ===================== START =====================
document.addEventListener("DOMContentLoaded", init);
