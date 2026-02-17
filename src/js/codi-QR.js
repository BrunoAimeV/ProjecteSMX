document.addEventListener("DOMContentLoaded", () => {

    // Elementos principales
    const generateBtn = document.getElementById("generate-btn");
    const qrContainer = document.getElementById("qr-code");
    const sizeSelect = document.getElementById("qr-size");
    const colorInput = document.getElementById("qr-color");
    const downloadBtn = document.getElementById("download-btn");
    const saveBtn = document.getElementById("save-btn"); // Cambiado de save-device-btn a save-btn
    const clearBtn = document.getElementById("clear-btn");
    const shareBtn = document.getElementById("share-btn");

    // Inputs para cada pestaña
    const textInput = document.getElementById("text-input");
    const urlInput = document.getElementById("url-input");
    const imageInput = document.getElementById("image-input");
    const fileName = document.getElementById("file-name");

    // Elementos del modal
    const saveModal = document.getElementById("save-modal");
    const cancelSave = document.getElementById("cancel-save");
    const confirmSave = document.getElementById("confirm-save");
    const saveFilename = document.getElementById("save-filename");
    const saveFormat = document.getElementById("save-format");
    const saveFolder = document.getElementById("save-folder");
    const customFolderGroup = document.getElementById("custom-folder-group");
    const customFolderName = document.getElementById("custom-folder-name");

    // Historial
    const historyList = document.getElementById("history-list");
    const clearHistoryBtn = document.getElementById("clear-history");
    const exportHistoryBtn = document.getElementById("export-history");

    let selectedImage = null;
    let historialQRs = []; // Array para guardar el historial

    // Sistema de pestañas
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

    // Manejar la selección de imagen
    imageInput.addEventListener("change", () => {
        selectedImage = imageInput.files[0] || null;
        if (selectedImage) {
            fileName.textContent = "📷 " + selectedImage.name;
        } else {
            fileName.textContent = "Ningún archivo seleccionado";
        }
    });

    // Mostrar/ocultar campo de carpeta personalizada en el modal
    saveFolder.addEventListener("change", () => {
        if (saveFolder.value === "custom") {
            customFolderGroup.style.display = "block";
        } else {
            customFolderGroup.style.display = "none";
        }
    });

    // Botón GENERAR QR
    generateBtn.addEventListener("click", () => {
        const activeTab = document.querySelector(".tab.active").dataset.tab;
        let valor = "";

        if (activeTab === "text") {
            valor = textInput.value.trim();
        } else if (activeTab === "url") {
            valor = urlInput.value.trim();
            // Asegurar que la URL tenga http:// si no lo tiene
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

    // Función para GENERAR el QR
    function generarQR(texto, tipo = "texto") {
        // Limpiar contenedor
        qrContainer.innerHTML = "";

        // Crear nuevo QR
        new QRCode(qrContainer, {
            text: texto,
            width: Number(sizeSelect.value),
            height: Number(sizeSelect.value),
            colorDark: colorInput.value,
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });

        // Esperar un momento para que se genere el QR
        setTimeout(() => {
            // Habilitar botones
            downloadBtn.disabled = false;
            saveBtn.disabled = false;
            shareBtn.disabled = false;
            
            // Guardar en historial
            guardarEnHistorial(texto, tipo);
            
            // Mostrar mensaje
            mostrarMensaje("¡QR generado con éxito!");
        }, 100);
    }

    // Función para guardar en historial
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

        historialQRs.unshift(nuevoQR); // Añadir al principio
        if (historialQRs.length > 10) historialQRs.pop(); // Mantener solo 10
        
        actualizarHistorial();
    }

    // Función para actualizar el historial en la interfaz
    function actualizarHistorial() {
        if (!historyList) return;
        
        historyList.innerHTML = "";
        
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
            `;
            
            historyItem.addEventListener("click", () => {
                // Cargar QR del historial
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

    // Botón DESCARGAR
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

    // Botón GUARDAR EN DISPOSITIVO (abre el modal)
    saveBtn.addEventListener("click", () => {
        const img = qrContainer.querySelector("img");
        if (!img) {
            alert("Primero genera un código QR");
            return;
        }
        
        // Mostrar modal
        saveModal.style.display = "flex";
    });

    // Confirmar guardado desde el modal
    confirmSave.addEventListener("click", () => {
        const img = qrContainer.querySelector("img");
        if (!img) return;
        
        let nombreArchivo = saveFilename.value.trim() || "codigo-qr";
        const formato = saveFormat.value;
        
        // Añadir extensión según formato
        if (formato === "png") nombreArchivo += ".png";
        else if (formato === "jpg") nombreArchivo += ".jpg";
        else if (formato === "svg") nombreArchivo += ".svg";
        
        // Crear enlace de descarga
        const a = document.createElement("a");
        a.href = img.src;
        a.download = nombreArchivo;
        a.click();
        
        // Cerrar modal
        saveModal.style.display = "none";
        mostrarMensaje("QR guardado en el dispositivo");
    });

    // Cancelar guardado
    cancelSave.addEventListener("click", () => {
        saveModal.style.display = "none";
    });

    // Cerrar modal si se hace clic fuera
    window.addEventListener("click", (e) => {
        if (e.target === saveModal) {
            saveModal.style.display = "none";
        }
    });

    // Botón LIMPIAR
    clearBtn.addEventListener("click", () => {
        // Limpiar inputs
        textInput.value = "";
        urlInput.value = "";
        imageInput.value = "";
        
        // Limpiar nombre de archivo
        fileName.textContent = "Ningún archivo seleccionado";
        
        selectedImage = null;
        
        // Limpiar QR
        qrContainer.innerHTML = '<div class="qr-placeholder"><i class="fas fa-qrcode"></i><p>Tu QR aparecerá aquí</p></div>';
        
        // Deshabilitar botones
        downloadBtn.disabled = true;
        saveBtn.disabled = true;
        shareBtn.disabled = true;
        
        mostrarMensaje("Todo ha sido limpiado");
    });

    // Botón COMPARTIR
    shareBtn.addEventListener("click", () => {
        const img = qrContainer.querySelector("img");
        if (!img) {
            alert("Primero genera un código QR");
            return;
        }

        // Verificar si el navegador soporta compartir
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

    // Función alternativa para compartir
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

    // Botón LIMPIAR HISTORIAL
    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener("click", () => {
            historialQRs = [];
            actualizarHistorial();
            mostrarMensaje("Historial limpiado");
        });
    }

    // Botón EXPORTAR HISTORIAL
    if (exportHistoryBtn) {
        exportHistoryBtn.addEventListener("click", () => {
            if (historialQRs.length === 0) {
                alert("No hay historial para exportar");
                return;
            }
            
            // Crear un texto con el historial
            let textoHistorial = "HISTORIAL DE CÓDIGOS QR\n\n";
            historialQRs.forEach((item, index) => {
                textoHistorial += `${index + 1}. ${item.texto} - ${item.fecha}\n`;
            });
            
            // Crear archivo para descargar
            const blob = new Blob([textoHistorial], { type: "text/plain" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "historial-qr.txt";
            a.click();
            
            mostrarMensaje("Historial exportado");
        });
    }

    // Función para mostrar mensajes temporales
    function mostrarMensaje(texto) {
        let toast = document.getElementById("message-toast");
        
        if (!toast) {
            toast = document.createElement("div");
            toast.id = "message-toast";
            toast.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 12px 20px;
                background-color: #0066cc;
                color: white;
                border-radius: 5px;
                z-index: 1000;
                transition: all 0.3s ease;
                transform: translateX(150%);
            `;
            document.body.appendChild(toast);
        }
        
        toast.textContent = texto;
        toast.style.transform = "translateX(0)";
        
        setTimeout(() => {
            toast.style.transform = "translateX(150%)";
        }, 2000);
    }

    // Inicializar estado de botones
    downloadBtn.disabled = true;
    saveBtn.disabled = true;
    shareBtn.disabled = true;

    // Detectar si estamos offline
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

});