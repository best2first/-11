(function () {
  "use strict";

  const displayEl = document.getElementById("display");
  const expressionEl = document.getElementById("expression");
  const keysEl = document.getElementById("keys");

  let display = "0";
  let stored = null;
  let pendingOp = null;
  let fresh = true;

  const opSymbols = { "+": "+", "-": "−", "*": "×", "/": "÷" };

  function formatNum(n) {
    if (!Number.isFinite(n)) return "오류";
    const s = String(n);
    if (s.length > 12) {
      const exp = n.toExponential(6);
      return exp.length > 12 ? n.toExponential(4) : exp;
    }
    return s.replace(/\.0+$/, "").replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
  }

  function updateView() {
    displayEl.textContent = display;
    if (stored !== null && pendingOp) {
      expressionEl.textContent =
        formatNum(stored) + " " + (opSymbols[pendingOp] || pendingOp);
    } else {
      expressionEl.textContent = "";
    }
    keysEl.querySelectorAll(".key-op").forEach((btn) => {
      const v = btn.getAttribute("data-value");
      btn.classList.toggle("is-active", pendingOp === v && stored !== null);
    });
  }

  function inputDigit(d) {
    if (!fresh && display === "오류") return;
    if (fresh) {
      display = d === "0" ? "0" : d;
      fresh = false;
    } else if (display === "0" && d !== "0") {
      display = d;
    } else if (display.replace("-", "").replace(".", "").length < 12) {
      display = display === "0" ? d : display + d;
    }
  }

  function inputDecimal() {
    if (!fresh && display === "오류") return;
    if (fresh) {
      display = "0.";
      fresh = false;
      return;
    }
    if (!display.includes(".")) display += ".";
  }

  function toNumber() {
    const n = parseFloat(display);
    return Number.isFinite(n) ? n : NaN;
  }

  function applyOp(a, op, b) {
    switch (op) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "*":
        return a * b;
      case "/":
        return b === 0 ? NaN : a / b;
      default:
        return b;
    }
  }

  function commitOp(nextOp) {
    const cur = toNumber();
    if (display === "오류" || !Number.isFinite(cur)) {
      display = "오류";
      stored = null;
      pendingOp = null;
      fresh = true;
      return;
    }
    if (stored === null || pendingOp === null) {
      stored = cur;
    } else {
      const result = applyOp(stored, pendingOp, cur);
      if (!Number.isFinite(result)) {
        display = "오류";
        stored = null;
        pendingOp = null;
        fresh = true;
        return;
      }
      stored = result;
      display = formatNum(result);
    }
    pendingOp = nextOp;
    fresh = true;
  }

  function equals() {
    if (pendingOp === null || stored === null) return;
    const cur = toNumber();
    if (!Number.isFinite(cur)) {
      display = "오류";
      stored = null;
      pendingOp = null;
      fresh = true;
      return;
    }
    const result = applyOp(stored, pendingOp, cur);
    if (!Number.isFinite(result)) {
      display = "오류";
    } else {
      display = formatNum(result);
    }
    stored = null;
    pendingOp = null;
    fresh = true;
  }

  function clearAll() {
    display = "0";
    stored = null;
    pendingOp = null;
    fresh = true;
  }

  function toggleSign() {
    if (fresh && display === "오류") return;
    if (display === "0" || display === "0.") return;
    if (display.startsWith("-")) display = display.slice(1);
    else display = "-" + display;
    fresh = false;
  }

  function percent() {
    const n = toNumber();
    if (!Number.isFinite(n) || display === "오류") return;
    display = formatNum(n / 100);
    fresh = false;
  }

  keysEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".key");
    if (!btn) return;
    const action = btn.getAttribute("data-action");
    const value = btn.getAttribute("data-value");

    switch (action) {
      case "digit":
        inputDigit(value);
        break;
      case "decimal":
        inputDecimal();
        break;
      case "operator":
        commitOp(value);
        break;
      case "equals":
        equals();
        break;
      case "clear":
        clearAll();
        break;
      case "sign":
        toggleSign();
        break;
      case "percent":
        percent();
        break;
      default:
        break;
    }
    updateView();
  });

  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea, [contenteditable=true]")) return;
    const k = e.key;
    if (k >= "0" && k <= "9") {
      e.preventDefault();
      inputDigit(k);
    } else if (k === ".") {
      e.preventDefault();
      inputDecimal();
    } else if (k === "+" || k === "-" || k === "*" || k === "/") {
      e.preventDefault();
      commitOp(k);
    } else if (k === "Enter" || k === "=") {
      e.preventDefault();
      equals();
    } else if (k === "Escape" || k.toLowerCase() === "c") {
      e.preventDefault();
      clearAll();
    } else if (k === "Backspace") {
      e.preventDefault();
      if (!fresh && display !== "오류" && display.length > 1) {
        display = display.slice(0, -1);
      } else {
        display = "0";
        fresh = true;
      }
    }
    updateView();
  });

  updateView();
})();
