let searchResults = [];
let catalog = [];

const API_KEY = "AIzaSyCNq1hXYPYg9jhUNuNTntyiNk41s4bsCHY";

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const resultsDiv = document.getElementById("results");
const statusDiv = document.getElementById("status");
const catalogTable = document.getElementById("catalogTable");
const catalogCount = document.getElementById("catalogCount");
const downloadBtn = document.getElementById("downloadBtn");
const clearBtn = document.getElementById("clearBtn");


searchBtn.addEventListener("click", searchBooks);
downloadBtn.addEventListener("click", downloadCSV);
clearBtn.addEventListener("click", clearSearch);


async function searchBooks() {
    const query = searchInput.value.trim();
    if (!query) return;

    statusDiv.textContent = "Searching...";
    resultsDiv.innerHTML = "";

    const url = `https://www.googleapis.com/books/v1/volumes?q=intitle:${encodeURIComponent(query)}&maxResults=10&key=${API_KEY}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        searchResults = (data.items || []).map(item => ({
            id: item.id,
            title: item.volumeInfo.title || "Unknown Title",
            authors: (item.volumeInfo.authors || ["Unknown Author"]).join(", ")
        }));

        renderResults();
    } catch {
        statusDiv.textContent = "Error fetching results";
    }
}

function renderResults() {
    resultsDiv.innerHTML = "";
    statusDiv.textContent = searchResults.length ? "" : "No results found";
    clearBtn.disabled = searchResults.length === 0 && !searchInput.value;

    searchResults.forEach(book => {
        const isAdded = catalog.some(b => b.id === book.id);

        const card = document.createElement("div");
        card.className = "book-card";

        card.innerHTML = `
      <div class="book-title">${book.title}</div>
      <div class="book-author">${book.authors}</div>
      <button ${isAdded ? "disabled" : ""}>
        ${isAdded ? "Added" : "Add to Catalog"}
      </button>
    `;

        card.querySelector("button").addEventListener("click", () => {
            addToCatalog(book);
        });

        resultsDiv.appendChild(card);
    });
}

function addToCatalog(book) {
    catalog.push(book);
    renderCatalog();
    renderResults();
}

function removeFromCatalog(id) {
    catalog = catalog.filter(b => b.id !== id);
    renderCatalog();
    renderResults();
}

function renderCatalog() {
    catalogTable.innerHTML = "";

    catalog.forEach(book => {
        const row = document.createElement("tr");

        row.innerHTML = `
      <td>${book.title}</td>
      <td>${book.authors}</td>
      <td class="right">
        <button>✕</button>
      </td>
    `;

        row.querySelector("button").addEventListener("click", () => {
            removeFromCatalog(book.id);
        });

        catalogTable.appendChild(row);
    });

    catalogCount.textContent =
        `${catalog.length} book${catalog.length !== 1 ? "s" : ""}`;
}

function downloadCSV() {
    if (!catalog.length) return;

    const rows = [
        ["Title", "Author"],
        ...catalog.map(b => [b.title, b.authors])
    ];

    const csv = rows
        .map(row => row.map(f => `"${f.replace(/"/g, '""')}"`).join(","))
        .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "book_catalog.csv";
    link.click();

    URL.revokeObjectURL(url);
}

function clearSearch() {
    clearBtn.disabled = searchResults.length === 0 && !searchInput.value;
    searchInput.value = "";
    searchResults = [];
    resultsDiv.innerHTML = "";
    statusDiv.textContent = "";
}
