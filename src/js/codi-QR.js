document.addEventListener("DOMContentLoaded", () => {

    const generateBtn = document.getElementById("generate-btn");
    const qrContainer = document.getElementById("qr-code");
    const sizeSelect = document.getElementById("qr-size");
    const colorInput = document.getElementById("qr-color");
    const downloadBtn = document.getElementById("download-btn");

    const textInput = document.getElementById("text-input");
    const urlInput = document.getElementById("url-input");
    const imageInput = document.getElementById("image-input");

    let selectedImage = null;

    const tabs = document.querySelectorAll(".tab");
    const tabContents = document.querySelectorAll(".tab-content");

    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("active"));
            tabContents.forEach(c => c.classList.remove("active"));
            tab.classList.add("active");
            document.getElementById(tab.dataset.tab + "-tab").classList.add("active");
        });
    });

    imageInput.addEventListener("change", () => {
        selectedImage = imageInput.files[0] || null;
    });

    generateBtn.addEventListener("click", () => {
        const activeTab = document.querySelector(".tab.active").dataset.tab;

        if (activeTab === "text") {
            const value = textInput.value.trim();
            if (!value) return;
            generarQR(value);
        }

        if (activeTab === "url") {
            const value = urlInput.value.trim();
            if (!value) return;
            generarQR(value);
        }

        if (activeTab === "image") {
            if (!selectedImage) return;

            if (selectedImage.size > 200000) return;

            const reader = new FileReader();
            reader.onload = () => {
                generarQR(reader.result);
            };
            reader.readAsDataURL(selectedImage);
        }
    });

    function generarQR(texto) {
        qrContainer.innerHTML = "";

        new QRCode(qrContainer, {
            text: texto,
            width: Number(sizeSelect.value),
            height: Number(sizeSelect.value),
            colorDark: colorInput.value,
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });

        downloadBtn.disabled = false;
    }

    downloadBtn.addEventListener("click", () => {
        const img = qrContainer.querySelector("img");
        if (!img) return;

        const a = document.createElement("a");
        a.href = img.src;
        a.download = "codigo-qr.png";
        a.click();
    });

});
