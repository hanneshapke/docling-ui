// Backend URL
const BACKEND_URL = "http://127.0.0.1:5000";

// State
let currentFile = null;
let currentData = {
  markdown: null,
  json: null,
  filename: null,
};
let currentFormat = "markdown";

// DOM Elements
const welcomeState = document.getElementById("welcomeState");
const processingState = document.getElementById("processingState");
const resultState = document.getElementById("resultState");
const errorState = document.getElementById("errorState");

const uploadBtn = document.getElementById("uploadBtn");
const uploadBtnWelcome = document.getElementById("uploadBtnWelcome");
const exportBtn = document.getElementById("exportBtn");
const newDocBtn = document.getElementById("newDocBtn");
const retryBtn = document.getElementById("retryBtn");

const formatBtns = document.querySelectorAll(".format-btn");
const outputContent = document.getElementById("outputContent");
const outputTitle = document.getElementById("outputTitle");
const currentFilename = document.getElementById("currentFilename");
const processingFilename = document.getElementById("processingFilename");
const errorMessage = document.getElementById("errorMessage");
const pdfEmbed = document.getElementById("pdfEmbed");

// Initialize
init();

function init() {
  // Event listeners
  uploadBtn.addEventListener("click", handleUpload);
  uploadBtnWelcome.addEventListener("click", handleUpload);
  exportBtn.addEventListener("click", handleExport);
  newDocBtn.addEventListener("click", resetToWelcome);
  retryBtn.addEventListener("click", resetToWelcome);

  formatBtns.forEach((btn) => {
    btn.addEventListener("click", () => switchFormat(btn.dataset.format));
  });

  // Listen for upload trigger from tray menu
  window.electronAPI.onTriggerUpload(() => {
    handleUpload();
  });

  // Check backend health
  checkBackendHealth();
}

async function checkBackendHealth() {
  try {
    const response = await fetch(`${BACKEND_URL}/health`);
    if (!response.ok) {
      console.warn("Backend not responding");
    }
  } catch (error) {
    console.warn("Backend not available:", error);
  }
}

async function handleUpload() {
  try {
    // Use Electron API to select file
    const file = await window.electronAPI.selectPDF();

    if (!file) {
      return; // User cancelled
    }

    currentFile = file;

    // Show processing state
    showState("processing");
    processingFilename.textContent = file.name;

    // Convert base64 back to blob
    const byteCharacters = atob(file.buffer);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: "application/pdf" });

    // Create FormData
    const formData = new FormData();
    formData.append("file", blob, file.name);

    // Send to backend
    const response = await fetch(`${BACKEND_URL}/convert/both`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Conversion failed");
    }

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error || "Unknown error");
    }

    // Store results
    currentData = {
      markdown: result.markdown,
      json: result.json,
      filename: result.filename,
    };

    // Display results
    displayResults();
  } catch (error) {
    console.error("Upload error:", error);
    showError(error.message);
  }
}

function displayResults() {
  // Set filename
  currentFilename.textContent = currentData.filename;

  // Load PDF
  const pdfBlob = new Blob(
    [
      new Uint8Array(
        atob(currentFile.buffer)
          .split("")
          .map((c) => c.charCodeAt(0)),
      ),
    ],
    { type: "application/pdf" },
  );
  const pdfUrl = URL.createObjectURL(pdfBlob);
  pdfEmbed.src = pdfUrl;

  // Show current format
  switchFormat(currentFormat);

  // Show result state
  showState("result");
}

function switchFormat(format) {
  currentFormat = format;

  // Update button states
  formatBtns.forEach((btn) => {
    if (btn.dataset.format === format) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  // Update output
  if (format === "markdown") {
    outputTitle.textContent = "Markdown Output";
    outputContent.textContent = currentData.markdown || "";
  } else {
    outputTitle.textContent = "JSON Output";
    outputContent.textContent = JSON.stringify(currentData.json, null, 2) || "";
  }
}

async function handleExport() {
  try {
    const content =
      currentFormat === "markdown" ? currentData.markdown : currentData.json;

    const result = await window.electronAPI.saveFile({
      content: content,
      defaultName: currentData.filename,
      fileType: currentFormat,
    });

    if (result.success) {
      // Visual feedback
      const originalText = exportBtn.innerHTML;
      exportBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        Exported!
      `;
      exportBtn.disabled = true;

      setTimeout(() => {
        exportBtn.innerHTML = originalText;
        exportBtn.disabled = false;
      }, 2000);
    }
  } catch (error) {
    console.error("Export error:", error);
    alert("Failed to export file");
  }
}

function resetToWelcome() {
  currentFile = null;
  currentData = {
    markdown: null,
    json: null,
    filename: null,
  };
  currentFormat = "markdown";
  pdfEmbed.src = "";
  showState("welcome");
}

function showState(state) {
  welcomeState.style.display = "none";
  processingState.style.display = "none";
  resultState.style.display = "none";
  errorState.style.display = "none";

  switch (state) {
    case "welcome":
      welcomeState.style.display = "flex";
      break;
    case "processing":
      processingState.style.display = "flex";
      break;
    case "result":
      resultState.style.display = "flex";
      break;
    case "error":
      errorState.style.display = "flex";
      break;
  }
}

function showError(message) {
  errorMessage.textContent =
    message || "An unexpected error occurred. Please try again.";
  showState("error");
}
