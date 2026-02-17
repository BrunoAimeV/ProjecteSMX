document.addEventListener("DOMContentLoaded", () => {
    const generateBtn = document.getElementById("generate-btn");
    const qrContainer = document.getElementById("qr-code");
    const sizeSelect = document.getElementById("qr-size");
    const colorInput = document.getElementById("qr-color");
    const downloadBtn = document.getElementById("download-btn");
    const saveBtn = document.getElementById("save-btn");
    const clearBtn = document.getElementById("clear-btn");
    const shareBtn = document.getElementById("share-btn");
    const textInput = document.getElementById("text-input");
    const urlInput = document.getElementById("url-input");
    const imageInput = document.getElementById("image-input");
    const fileName = document.getElementById("file-name");
    const saveModal = document.getElementById("save-modal");
    const cancelSave = document.getElementById("cancel-save");
    const confirmSave = document.getElementById("confirm-save");
    const saveFilename = document.getElementById("save-filename");
    const saveFormat = document.getElementById("save-format");
    const saveFolder = document.getElementById("save-folder");
    const customFolderGroup = document.getElementById("custom-folder-group");
    const historyList = document.getElementById("history-list");
    const clearHistoryBtn = document.getElementById("clear-history");
    const exportHistoryBtn = document.getElementById("export-history");

    let selectedImage = null;
    let historialQRs = [];

    function cargarHistorialGuardado() {
        const historialGuardado = localStorage.getItem("historialQRs");
        if (historialGuardado) {
            try {
                historialQRs = JSON.parse(historialGuardado);
                actualizarHistorial();
            } catch (e) {
                historialQRs = [];
            }
        }
    }

    function guardarHistorial() {
        localStorage.setItem("historialQRs", JSON.stringify(historialQRs));
    }

    cargarHistorialGuardado();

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
        if (selectedImage) {
            fileName.textContent = "📷 " + selectedImage.name;
        } else {
            fileName.textContent = "Ningún archivo seleccionado";
        }
    });

    saveFolder.addEventListener("change", () => {
        if (saveFolder.value === "custom") {
            customFolderGroup.style.display = "block";
        } else {
            customFolderGroup.style.display = "none";
        }
    });

    generateBtn.addEventListener("click", () => {
        const activeTab = document.querySelector(".tab.active").dataset.tab;
        let valor = "";

        if (activeTab === "text") {
            valor = textInput.value.trim();
        } else if (activeTab === "url") {
            valor = urlInput.value.trim();
            if (valor && !valor.startsWith("http")) {
                valor = "https://" + valor;
            }
        } else if (activeTab === "image") {
            if (!selectedImage) {
                alert("Por favor selecciona una imagen");
                return;
            }
            
            if (selectedImage.size > 200000) {
                alert("La imagen es muy grande (máximo 200KB)");
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                generarQR(e.target.result, "imagen");
            };
            reader.readAsDataURL(selectedImage);
            return;
        }

        if (!valor) {
            alert("Por favor ingresa algún contenido");
            return;
        }

        generarQR(valor, activeTab);
    });

    function generarQR(texto, tipo = "texto") {
        qrContainer.innerHTML = "";

        new QRCode(qrContainer, {
            text: texto,
            width: Number(sizeSelect.value),
            height: Number(sizeSelect.value),
            colorDark: colorInput.value,
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });

        setTimeout(() => {
            downloadBtn.disabled = false;
            saveBtn.disabled = false;
            shareBtn.disabled = false;
            
            guardarEnHistorial(texto, tipo);
            
            mostrarMensaje("¡QR generado con éxito!");
        }, 100);
    }

    function guardarEnHistorial(texto, tipo) {
        const img = qrContainer.querySelector("img");
        if (!img) return;

        const nuevoQR = {
            id: Date.now(),
            texto: texto.length > 30 ? texto.substring(0, 30) + "..." : texto,
            tipo: tipo,
            imagen: img.src,
            fecha: new Date().toLocaleString()
        };

        historialQRs.unshift(nuevoQR);
        if (historialQRs.length > 20) historialQRs.pop();
        
        guardarHistorial();
        actualizarHistorial();
    }

    function actualizarHistorial() {
        if (!historyList) return;
        
        historyList.innerHTML = "";
        
        if (historialQRs.length === 0) {
            historyList.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 20px; color: #999;">No hay códigos QR en el historial</div>';
            return;
        }
        
        historialQRs.forEach(item => {
            const historyItem = document.createElement("div");
            historyItem.className = "history-item";
            historyItem.dataset.id = item.id;
            historyItem.dataset.text = item.texto;
            
            historyItem.innerHTML = `
                <div class="history-qr">
                    <img src="${item.imagen}" alt="QR">
                </div>
                <div class="history-text">${item.texto}</div>
                <div style="font-size: 10px; color: #999; margin-top: 5px;">${item.fecha}</div>
            `;
            
            historyItem.addEventListener("click", () => {
                qrContainer.innerHTML = "";
                const img = document.createElement("img");
                img.src = item.imagen;
                img.style.width = "100%";
                img.style.height = "100%";
                img.style.objectFit = "contain";
                qrContainer.appendChild(img);
                
                downloadBtn.disabled = false;
                saveBtn.disabled = false;
                shareBtn.disabled = false;
                
                mostrarMensaje("QR cargado del historial");
            });
            
            historyList.appendChild(historyItem);
        });
    }

    downloadBtn.addEventListener("click", () => {
        const img = qrContainer.querySelector("img");
        if (!img) {
            alert("Primero genera un código QR");
            return;
        }

        const a = document.createElement("a");
        a.href = img.src;
        a.download = "codigo-qr.png";
        a.click();
        
        mostrarMensaje("Descargando QR...");
    });

    saveBtn.addEventListener("click", () => {
        const img = qrContainer.querySelector("img");
        if (!img) {
            alert("Primero genera un código QR");
            return;
        }
        
        saveModal.style.display = "flex";
    });

    confirmSave.addEventListener("click", () => {
        const img = qrContainer.querySelector("img");
        if (!img) return;
        
        let nombreArchivo = saveFilename.value.trim() || "codigo-qr";
        const formato = saveFormat.value;
        
        if (formato === "png") nombreArchivo += ".png";
        else if (formato === "jpg") nombreArchivo += ".jpg";
        else if (formato === "svg") nombreArchivo += ".svg";
        
        const a = document.createElement("a");
        a.href = img.src;
        a.download = nombreArchivo;
        a.click();
        
        saveModal.style.display = "none";
        mostrarMensaje("QR guardado en el dispositivo");
    });

    cancelSave.addEventListener("click", () => {
        saveModal.style.display = "none";
    });

    window.addEventListener("click", (e) => {
        if (e.target === saveModal) {
            saveModal.style.display = "none";
        }
    });

    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener("click", () => {
            if (confirm("¿Estás seguro de que quieres borrar todo el historial?")) {
                historialQRs = [];
                guardarHistorial();
                actualizarHistorial();
                mostrarMensaje("Historial limpiado");
            }
        });
    }

    if (exportHistoryBtn) {
        exportHistoryBtn.addEventListener("click", () => {
            if (historialQRs.length === 0) {
                alert("No hay historial para exportar");
                return;
            }
            
            let textoHistorial = "HISTORIAL DE CÓDIGOS QR\n\n";
            historialQRs.forEach((item, index) => {
                textoHistorial += `${index + 1}. ${item.texto} - ${item.fecha}\n`;
            });
            
            const blob = new Blob([textoHistorial], { type: "text/plain" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "historial-qr.txt";
            a.click();
            
            mostrarMensaje("Historial exportado");
        });
    }

    clearBtn.addEventListener("click", () => {
        textInput.value = "";
        urlInput.value = "";
        imageInput.value = "";
        
        fileName.textContent = "Ningún archivo seleccionado";
        
        selectedImage = null;
        
        qrContainer.innerHTML = '<div class="qr-placeholder"><i class="fas fa-qrcode"></i><p>Tu QR aparecerá aquí</p></div>';
        
        downloadBtn.disabled = true;
        saveBtn.disabled = true;
        shareBtn.disabled = true;
        
        mostrarMensaje("Campos limpiados");
    });

    shareBtn.addEventListener("click", () => {
        const img = qrContainer.querySelector("img");
        if (!img) {
            alert("Primero genera un código QR");
            return;
        }

        if (navigator.share) {
            fetch(img.src)
                .then(res => res.blob())
                .then(blob => {
                    const file = new File([blob], "codigo-qr.png", { type: "image/png" });
                    navigator.share({
                        title: 'Mi Código QR',
                        text: 'Aquí tienes mi código QR',
                        files: [file]
                    }).catch(() => {
                        compartirAlternativo(img);
                    });
                })
                .catch(() => {
                    compartirAlternativo(img);
                });
        } else {
            compartirAlternativo(img);
        }
    });

    function compartirAlternativo(img) {
        const opcion = prompt(
            "Elige cómo compartir:\n" +
            "1. Abrir imagen (para guardarla)\n" +
            "2. Compartir por WhatsApp"
        );

        if (opcion === "1") {
            window.open(img.src, "_blank");
        } else if (opcion === "2") {
            window.open(`https://wa.me/?text=${encodeURIComponent("Mira mi código QR: " + window.location.href)}`, "_blank");
        }
    }

    function mostrarMensaje(texto) {
        let toast = document.getElementById("message-toast");
        
        if (!toast) {
            toast = document.createElement("div");
            toast.id = "message-toast";
            document.body.appendChild(toast);
        }
        
        toast.textContent = texto;
        toast.style.transform = "translateX(0)";
        
        setTimeout(() => {
            toast.style.transform = "translateX(150%)";
        }, 2000);
    }

    function actualizarEstadoOffline() {
        const indicator = document.getElementById("offline-indicator");
        if (indicator) {
            if (!navigator.onLine) {
                indicator.style.display = "inline-flex";
                indicator.innerHTML = '<i class="fas fa-wifi-slash"></i> Modo sin conexión';
            } else {
                indicator.style.display = "none";
            }
        }
    }

    window.addEventListener("online", actualizarEstadoOffline);
    window.addEventListener("offline", actualizarEstadoOffline);
    actualizarEstadoOffline();

    downloadBtn.disabled = true;
    saveBtn.disabled = true;
    shareBtn.disabled = true;
});