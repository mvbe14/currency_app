const currencyList = document.getElementById("currency-list");

const currentDate = document.getElementById("current-date");

const currencySelect = document.getElementById("currency-select");
const currencySelectReverse = document.getElementById("currency-select-reverse");

const amountForeign = document.getElementById("amount-foreign");
const currencyInput = document.getElementById("currency-input");
const amountUah = document.getElementById("amount-uah");

const amountUahReverse = document.getElementById("amount-uah-reverse");
const currencyInputReverse = document.getElementById("currency-input-reverse");
const amountForeignReverse = document.getElementById("amount-foreign-reverse");

let currencies = [];

// Поточна дата
currentDate.textContent = new Date().toLocaleDateString("uk-UA");

// Fetch API
fetch("https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json")
  .then((response) => response.json())

  .then((data) => {

    currencies = data;

    renderCurrencies(data);

    fillDatalists(data);
  })

  .catch((err) => {
    console.error("Помилка:", err);
  });

// Виведення списку валют
function renderCurrencies(data) {

  currencyList.innerHTML = "";

  data.forEach((currency) => {

    const li = document.createElement("li");

    li.classList.add("currency-item");

    li.innerHTML = `
      <span>
        ${currency.cc} - ${currency.txt}
      </span>

      <span>
        ${currency.rate.toFixed(2)} грн
      </span>
    `;

    currencyList.appendChild(li);
  });
}

// Заповнення datalist
function fillDatalists(data) {

  data.forEach((currency) => {

    const option1 = document.createElement("option");

    option1.value = currency.cc;

    currencySelect.appendChild(option1);

    const option2 = document.createElement("option");

    option2.value = currency.cc;

    currencySelectReverse.appendChild(option2);
  });
}

// Валюта -> гривня
function convertToUAH() {

  const amount = Number(amountForeign.value);

  const currencyCode = currencyInput.value;

  const currency = currencies.find(
    (item) => item.cc === currencyCode
  );

  if (!currency || !amount) {
    amountUah.value = "";
    return;
  }

  amountUah.value = (amount * currency.rate).toFixed(2);
}

// Гривня -> валюта
function convertFromUAH() {

  const amount = Number(amountUahReverse.value);

  const currencyCode = currencyInputReverse.value;

  const currency = currencies.find(
    (item) => item.cc === currencyCode
  );

  if (!currency || !amount) {
    amountForeignReverse.value = "";
    return;
  }

  amountForeignReverse.value =
    (amount / currency.rate).toFixed(2);
}

// Події
amountForeign.addEventListener("input", convertToUAH);

currencyInput.addEventListener("input", convertToUAH);

amountUahReverse.addEventListener("input", convertFromUAH);

currencyInputReverse.addEventListener("input", convertFromUAH);