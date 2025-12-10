document.getElementById("pickColorBtn").addEventListener("click", pickColor);

async function pickColor() {
  try {
    const eyeDropper = new EyeDropper();
    const result = await eyeDropper.open();
    const hex = result.sRGBHex;
    const rgb = hexToRgb(hex);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

    showCurrentColor(hex, rgb, hsl);
    saveColor(hex);

  } catch (err) {
    console.log("Cancelled", err);
  }
}

// Display selected color
function showCurrentColor(hex, rgb, hsl) {
  document.getElementById("currentColor").classList.remove("hidden");

  document.getElementById("colorBox").style.background = hex;
  document.getElementById("hexVal").textContent = hex;
  document.getElementById("rgbVal").textContent = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  document.getElementById("hslVal").textContent = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
}

// HEX → RGB
function hexToRgb(hex) {
  hex = hex.replace("#", "");
  const bigint = parseInt(hex, 16);

  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255
  };
}

// RGB → HSL
function rgbToHsl(r, g, b) {
  (r /= 255), (g /= 255), (b /= 255);

  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h,
    s,
    l = (max + min) / 2;

  if (max == min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }

    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

// Save to history
function saveColor(hex) {
  chrome.storage.sync.get(["colors"], (data) => {
    let colors = data.colors || [];

    if (!colors.includes(hex)) {
      colors.push(hex);
    }

    chrome.storage.sync.set({ colors });
    loadHistory();
  });
}

// Load saved colors
function loadHistory() {
  chrome.storage.sync.get(["colors"], (data) => {
    const history = document.getElementById("history");
    history.innerHTML = "";

    (data.colors || []).forEach((color) => {
      const div = document.createElement("div");
      div.className = "historyColor";
      div.style.background = color;

      // Delete button
      const del = document.createElement("button");
      del.className = "deleteBtn";
      del.textContent = "X";
      del.onclick = () => deleteColor(color);

      div.appendChild(del);
      history.appendChild(div);
    });
  });
}

// Delete from history
function deleteColor(hex) {
  chrome.storage.sync.get(["colors"], (data) => {
    let colors = data.colors.filter((c) => c !== hex);
    chrome.storage.sync.set({ colors });
    loadHistory();
  });
}

// Copy Buttons
document.querySelectorAll(".copyBtn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const type = btn.getAttribute("data-type");

    let val =
      type === "hex"
        ? document.getElementById("hexVal").textContent
        : type === "rgb"
        ? document.getElementById("rgbVal").textContent
        : document.getElementById("hslVal").textContent;

    navigator.clipboard.writeText(val);
  });
});

// Load history on popup open
loadHistory();
