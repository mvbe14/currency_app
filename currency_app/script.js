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

const historyTitle = document.getElementById("history-title");
const historyOutput = document.getElementById("history-output");

const apiUrl = "https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json";
const baseHistoryUrl = "https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange";

let currencies = [];

// Виводимо поточну дату
currentDate.textContent = new Date().toLocaleDateString("uk-UA");

// Завантажуємо поточні курси валют
fetch(apiUrl)
  .then((response) => response.json())
  .then((data) => {
    currencies = data;

    renderCurrencies(data);
    fillDatalists(data);
  })
  .catch((err) => {
    console.error("Помилка завантаження даних:", err);
    currencyList.innerHTML = "<li>Не вдалося завантажити курси валют</li>";
  });

// Виведення списку валют
function renderCurrencies(data) {
  currencyList.innerHTML = "";

  data.forEach((currency) => {
    const li = document.createElement("li");

    li.classList.add("currency-item");

    li.innerHTML = `
      <span>${currency.cc} - ${currency.txt}</span>
      <span>${currency.rate.toFixed(2)} грн</span>
    `;

    li.addEventListener("click", () => {
      const allItems = document.querySelectorAll(".currency-item");

      allItems.forEach((item) => {
        item.classList.remove("active");
      });

      li.classList.add("active");

      loadCurrencyHistory(currency.cc, currency.txt);
    });

    currencyList.appendChild(li);
  });
}

// Заповнення datalist для конвертера
function fillDatalists(data) {
  currencySelect.innerHTML = "";
  currencySelectReverse.innerHTML = "";

  data.forEach((currency) => {
    const option1 = document.createElement("option");
    option1.value = currency.cc;
    option1.textContent = `${currency.cc} - ${currency.txt}`;
    currencySelect.appendChild(option1);

    const option2 = document.createElement("option");
    option2.value = currency.cc;
    option2.textContent = `${currency.cc} - ${currency.txt}`;
    currencySelectReverse.appendChild(option2);
  });
}

// Конвертація з іноземної валюти у гривні
function convertToUAH() {
  const amount = Number(amountForeign.value);
  const currencyCode = currencyInput.value.trim().toUpperCase();

  const currency = currencies.find((item) => item.cc === currencyCode);

  if (!currency || !amount) {
    amountUah.value = "";
    return;
  }

  amountUah.value = (amount * currency.rate).toFixed(2);
}

// Конвертація з гривні в іноземну валюту
function convertFromUAH() {
  const amount = Number(amountUahReverse.value);
  const currencyCode = currencyInputReverse.value.trim().toUpperCase();

  const currency = currencies.find((item) => item.cc === currencyCode);

  if (!currency || !amount) {
    amountForeignReverse.value = "";
    return;
  }

  amountForeignReverse.value = (amount / currency.rate).toFixed(2);
}

// Формування масиву дат у форматі YYYYMMDD
function getLastDates(days) {
  const dates = [];

  for (let i = 0; i < days; i++) {
    const date = new Date();

    date.setDate(date.getDate() - i);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    dates.push(`${year}${month}${day}`);
  }

  return dates;
}

// Отримання курсу конкретної валюти на конкретну дату
async function fetchRateByDate(valcode, date) {
  const url = `${baseHistoryUrl}?valcode=${valcode}&date=${date}&json`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    return data[0];
  } catch (error) {
    console.error("Помилка завантаження курсу:", error);
    throw error;
  }
}

// Завантаження історії курсу за тиждень
async function loadCurrencyHistory(currencyCode, currencyName) {
  historyTitle.textContent = `Курс ${currencyCode} за тиждень`;
  historyOutput.innerHTML = "<p>Завантаження...</p>";

  const dates = getLastDates(7);

  try {
    const requests = dates.map((date) => {
      return fetchRateByDate(currencyCode, date);
    });

    const history = await Promise.all(requests);

    const filteredHistory = history.filter((item) => item);

    const sortedHistory = filteredHistory.sort((a, b) => {
      const dateA = a.exchangedate.split(".").reverse().join("");
      const dateB = b.exchangedate.split(".").reverse().join("");

      return dateB.localeCompare(dateA);
    });

    console.log(`Історія курсу ${currencyCode}:`, sortedHistory);

    renderHistory(sortedHistory, currencyCode, currencyName);
  } catch (error) {
    historyOutput.innerHTML = "<p>Не вдалося завантажити історію курсу.</p>";
  }
}

// Виведення історії у таблицю
function renderHistory(history, currencyCode, currencyName) {
  if (history.length === 0) {
    historyOutput.innerHTML = "<p>Дані не знайдено</p>";
    return;
  }

  let markup = `
    <table class="history-table">
      <thead>
        <tr>
          <th>Дата</th>
          <th>Валюта</th>
          <th>Курс</th>
        </tr>
      </thead>
      <tbody>
  `;

  history.forEach((item) => {
    markup += `
      <tr>
        <td>${item.exchangedate}</td>
        <td>${currencyCode} - ${currencyName}</td>
        <td>${item.rate.toFixed(2)} грн</td>
      </tr>
    `;
  });

  markup += `
      </tbody>
    </table>
  `;

  historyOutput.innerHTML = markup;
}

// Події конвертера
amountForeign.addEventListener("input", convertToUAH);
currencyInput.addEventListener("input", convertToUAH);

amountUahReverse.addEventListener("input", convertFromUAH);
currencyInputReverse.addEventListener("input", convertFromUAH);