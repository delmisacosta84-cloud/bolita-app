import { useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import fondo from "./assets/fondo_pro.png";

import logoFlorida from "./assets/florida.png";
import logoNY from "./assets/newyork.png";
import logoGeorgia from "./assets/georgia.png";
import bolitaCubana from "./assets/bolita_cubana.png";
import tripleCero from "./assets/triple_cero_gold.png";
import resultado from "./assets/resultado.png";
import logoTripleCero from "./assets/logo_triple_cero.png";

function formatearFecha(valor) {
  if (!valor) return "";

  const [year, month, day] = valor.split("-");
  const meses = [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
  ];

  const mesIndex = Number(month) - 1;
  if (mesIndex < 0 || mesIndex > 11) return valor;

  return `${Number(day)} ${meses[mesIndex]} ${year}`;
}

function limpiarDigitos(valor) {
  return valor.replace(/\D/g, "");
}
function obtenerDatosAutomaticos() {
  const ahoraFlorida = new Date(
    new Date().toLocaleString("en-US", { timeZone: "America/New_York" })
  );

  const year = ahoraFlorida.getFullYear();
  const month = String(ahoraFlorida.getMonth() + 1).padStart(2, "0");
  const day = String(ahoraFlorida.getDate()).padStart(2, "0");
  const fechaISO = `${year}-${month}-${day}`;

  const minutos =
    ahoraFlorida.getHours() * 60 + ahoraFlorida.getMinutes();

  if (minutos >= 1 && minutos <= 13 * 60) {
    return { estado: "Georgia", turno: "Día", fechaISO };
  }

  if (minutos >= 13 * 60 + 1 && minutos <= 14 * 60) {
    return { estado: "Florida", turno: "Día", fechaISO };
  }

  if (minutos >= 14 * 60 + 1 && minutos <= 18 * 60) {
    return { estado: "New York", turno: "Día", fechaISO };
  }

  if (minutos >= 18 * 60 + 1 && minutos <= 21 * 60) {
    return { estado: "Georgia", turno: "Tarde", fechaISO };
  }

  if (minutos >= 21 * 60 + 1 && minutos <= 22 * 60) {
    return { estado: "Florida", turno: "Noche", fechaISO };
  }

  if (minutos >= 22 * 60 + 1 && minutos <= 23 * 60) {
    return { estado: "New York", turno: "Noche", fechaISO };
  }

  return { estado: "Georgia", turno: "Noche", fechaISO };
}

const labelStyle = {
  display: "block",
  fontWeight: 700,
  marginBottom: 8,
  fontSize: 15,
  color: "#4f4861",
};

const fieldStyle = {
  width: "100%",
  minWidth: 0,
  padding: "12px 10px",
  boxSizing: "border-box",
  fontSize: 15,
  borderRadius: 14,
  border: "1px solid #d7d2e3",
  background: "#ffffff",
  outline: "none",
  color: "#201a2e",
};

const numberInputStyle = {
  width: "100%",
  minWidth: 0,
  padding: 14,
  boxSizing: "border-box",
  fontSize: 24,
  fontWeight: 800,
  textAlign: "center",
  borderRadius: 16,
  border: "2px solid #d8d3e2",
  background: "#faf9fd",
  outline: "none",
  color: "#171320",
};

const buttonBaseStyle = {
  padding: 14,
  color: "white",
  fontWeight: 800,
  border: "none",
  borderRadius: 16,
  cursor: "pointer",
  fontSize: 16,
  letterSpacing: "0.2px",
  transition: "transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease",
};

export default function App() {
  const datosAutomaticos = useMemo(() => obtenerDatosAutomaticos(), []);

  const [estado, setEstado] = useState(datosAutomaticos.estado);
  const [turno, setTurno] = useState(datosAutomaticos.turno);
  const [fechaISO, setFechaISO] = useState(datosAutomaticos.fechaISO);
  const [parte1, setParte1] = useState("");
  const [parte2, setParte2] = useState("");
  const [parte3, setParte3] = useState("");
  const [hoverDescargar, setHoverDescargar] = useState(false);
  const [hoverCompartir, setHoverCompartir] = useState(false);

  const inputParte1Ref = useRef(null);
  const inputParte2Ref = useRef(null);
  const inputParte3Ref = useRef(null);

  const fechaTexto = useMemo(() => formatearFecha(fechaISO), [fechaISO]);

  const numeroCompleto = useMemo(() => {
    if (!parte1 && !parte2 && !parte3) return "";
    return `${parte1 || "XXX"}-${parte2 || "XX"}-${parte3 || "XX"}`;
  }, [parte1, parte2, parte3]);

  const logoActual = useMemo(() => {
    if (estado === "Florida") return logoFlorida;
    if (estado === "New York") return logoNY;
    if (estado === "Georgia") return logoGeorgia;
    return null;
  }, [estado]);

  const manejarCambioParte1 = (e) => {
    const valor = limpiarDigitos(e.target.value).slice(0, 3);
    setParte1(valor);

    if (valor.length === 3) {
      inputParte2Ref.current?.focus();
      inputParte2Ref.current?.select();
    }
  };

  const manejarCambioParte2 = (e) => {
    const valor = limpiarDigitos(e.target.value).slice(0, 2);
    setParte2(valor);

    if (valor.length === 2) {
      inputParte3Ref.current?.focus();
      inputParte3Ref.current?.select();
    }
  };

  const manejarCambioParte3 = (e) => {
    const valor = limpiarDigitos(e.target.value).slice(0, 2);
    setParte3(valor);
  };

  const manejarKeyDownParte2 = (e) => {
    if (e.key === "Backspace" && !parte2) {
      inputParte1Ref.current?.focus();
    }
  };

  const manejarKeyDownParte3 = (e) => {
    if (e.key === "Backspace" && !parte3) {
      inputParte2Ref.current?.focus();
    }
  };

  const descargarImagen = async () => {
    const elemento = document.getElementById("preview");
    if (!elemento) return;

    const canvas = await html2canvas(elemento, {
      useCORS: true,
      scale: 2,
      backgroundColor: null,
    });

    const enlace = document.createElement("a");
    enlace.download = "resultado.jpg";
    enlace.href = canvas.toDataURL("image/jpeg", 0.95);
    enlace.click();
  };

  const compartirImagen = async () => {
    try {
      const elemento = document.getElementById("preview");
      if (!elemento) return;

      if (!navigator.share) {
        alert("Tu dispositivo no soporta compartir directo.");
        return;
      }

      const canvas = await html2canvas(elemento, {
        useCORS: true,
        scale: 2,
        backgroundColor: "#ffffff",
      });

      const blob = await new Promise((resolve) => {
        canvas.toBlob((b) => resolve(b), "image/jpeg", 0.95);
      });

      if (!blob || blob.size === 0) {
        alert("No se pudo generar la imagen para compartir.");
        return;
      }

      const file = new File([blob], "resultado.jpg", {
        type: "image/jpeg",
      });

      const shareData = {
        files: [file],
        title: "Resultado Bolita",
      };

      if (navigator.canShare && !navigator.canShare(shareData)) {
        alert("Tu dispositivo no soporta compartir directo.");
        return;
      }

      await navigator.share(shareData);
    } catch (error) {
      console.error("Error al compartir:", error);
      if (error?.name !== "AbortError") {
        alert("Ocurrió un error al intentar compartir la imagen.");
      }
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: 20,
        fontFamily:
          'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        background:
          "linear-gradient(180deg, #f7f4fb 0%, #f1edf7 50%, #ece7f4 100%)",
      }}
    >
      <div
        style={{
          maxWidth: 560,
          margin: "0 auto",
        }}
      >
        <h2
          style={{
            textAlign: "center",
            marginBottom: 22,
            fontSize: 28,
            fontWeight: 900,
            color: "#1b1627",
            letterSpacing: "-0.4px",
          }}
        >
          Generador Bolita
        </h2>

        <div
          style={{
            background: "rgba(255,255,255,0.88)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            borderRadius: 24,
            padding: 18,
            boxShadow:
              "0 12px 35px rgba(40, 25, 75, 0.10), 0 2px 8px rgba(40, 25, 75, 0.06)",
            border: "1px solid rgba(222, 216, 236, 0.9)",
            marginBottom: 18,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.05fr 1.05fr 0.9fr",
              gap: 10,
              marginBottom: 18,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>Estado</label>
              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                style={fieldStyle}
              >
                <option>Florida</option>
                <option>New York</option>
                <option>Georgia</option>
              </select>
            </div>

            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>Turno</label>
              <select
                value={turno}
                onChange={(e) => setTurno(e.target.value)}
                style={fieldStyle}
              >
                <option>Día</option>
                <option>Tarde</option>
                <option>Noche</option>
              </select>
            </div>

            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>Fecha</label>
              <input
                type="date"
                value={fechaISO}
                onChange={(e) => setFechaISO(e.target.value)}
                style={fieldStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Número ganador</label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1.15fr 16px 0.9fr 16px 0.9fr",
                gap: 6,
                alignItems: "center",
              }}
            >
              <input
                ref={inputParte1Ref}
                value={parte1}
                onChange={manejarCambioParte1}
                placeholder="123"
                inputMode="numeric"
                style={numberInputStyle}
              />
              <div
                style={{
                  textAlign: "center",
                  fontSize: 26,
                  fontWeight: 800,
                  color: "#6f6880",
                }}
              >
                -
              </div>
              <input
                ref={inputParte2Ref}
                value={parte2}
                onChange={manejarCambioParte2}
                onKeyDown={manejarKeyDownParte2}
                placeholder="45"
                inputMode="numeric"
                style={numberInputStyle}
              />
              <div
                style={{
                  textAlign: "center",
                  fontSize: 26,
                  fontWeight: 800,
                  color: "#6f6880",
                }}
              >
                -
              </div>
              <input
                ref={inputParte3Ref}
                value={parte3}
                onChange={manejarCambioParte3}
                onKeyDown={manejarKeyDownParte3}
                placeholder="67"
                inputMode="numeric"
                style={numberInputStyle}
              />
            </div>
          </div>
        </div>

        <div
          id="preview"
          style={{
            width: "100%",
            maxWidth: 420,
            margin: "0 auto",
            position: "relative",
            borderRadius: 28,
            overflow: "hidden",
            boxShadow: "0 16px 36px rgba(0,0,0,0.24)",
          }}
        >
          <img
            src={fondo}
            alt="Plantilla Bolita"
            style={{
              width: "100%",
              height: "auto",
              display: "block",
            }}
          />

          <img
            src={bolitaCubana}
            alt="Bolita Cubana"
            style={{
              position: "absolute",
              top: "8.5%",
              left: "53%",
              transform: "translateX(-50%)",
              width: "58%",
              height: "auto",
              pointerEvents: "none",
            }}
          />

          <img
            src={tripleCero}
            alt="Triple Cero"
            style={{
              position: "absolute",
              top: "30.5%",
              left: "50%",
              transform: "translateX(-50%)",
              width: "55%",
              height: "auto",
              pointerEvents: "none",
              filter:
                "drop-shadow(0px 4px 8px rgba(0,0,0,1)) drop-shadow(0px 0px 12px rgba(255,200,0,0.8))",
            }}
          />

          <div
            style={{
              position: "absolute",
              top: "44.2%",
              left: "50%",
              transform: "translateX(-50%)",
              width: "84%",
              textAlign: "center",
              color: "#f6c93f",
              fontWeight: 900,
              fontSize: "clamp(22px, 4.3vw, 30px)",
              textShadow: "2px 2px 6px rgba(0,0,0,0.92)",
              whiteSpace: "nowrap",
            }}
          >
            {estado} {turno}
          </div>

          <div
            style={{
              position: "absolute",
              top: "50.1%",
              left: "50%",
              transform: "translateX(-50%)",
              width: "84%",
              textAlign: "center",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "clamp(16px, 2.8vw, 20px)",
              textShadow: "2px 2px 6px rgba(0,0,0,0.95)",
              whiteSpace: "nowrap",
            }}
          >
            {fechaTexto}
          </div>

          {logoActual && (
            <img
              src={logoActual}
              alt={`Logo ${estado}`}
              style={{
                position: "absolute",
                top:
                  estado === "Florida"
                    ? "51.0%"
                    : estado === "New York"
                    ? "48.7%"
                    : "50.8%",
                left:
                  estado === "Florida"
                    ? "12.8%"
                    : estado === "New York"
                    ? "11.8%"
                    : "12.8%",
                transform: "translate(-50%, -50%)",
                width:
                  estado === "Florida"
                    ? "20.5%"
                    : estado === "New York"
                    ? "15.5%"
                    : "20.2%",
                maxWidth:
                  estado === "Florida"
                    ? "84px"
                    : estado === "New York"
                    ? "84px"
                    : "84px",
                maxHeight: "70px",
                objectFit: "contain",
                pointerEvents: "none",
              }}
            />
          )}

          <div
            style={{
              position: "absolute",
              top: "58.4%",
              left: "50%",
              transform: "translateX(-50%)",
              width: "82%",
              textAlign: "center",
              color: "#f6c93f",
              fontWeight: 900,
              fontSize: "clamp(38px, 7.2vw, 58px)",
              whiteSpace: "nowrap",
              textShadow: "3px 3px 7px rgba(0,0,0,0.9)",
            }}
          >
            {numeroCompleto}
          </div>

          <img
            src={logoTripleCero}
            alt="Logo Triple Cero"
            style={{
              position: "absolute",
              top: "66.2%",
              left: "50%",
              transform: "translateX(-50%)",
              width: "28%",
              height: "auto",
              pointerEvents: "none",
            }}
          />

          <div
            style={{
              position: "absolute",
              top: "85.2%",
              left: "50%",
              transform: "translateX(-50%)",
              width: "82%",
              textAlign: "center",
              background: "rgba(0, 0, 0, 0.38)",
              borderRadius: "14px",
              padding: "8px 10px",
              boxShadow: "0 4px 10px rgba(0,0,0,0.28)",
              lineHeight: "1.22",
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                color: "#ffffff",
                fontWeight: 800,
                fontSize: "clamp(13px, 2.4vw, 17px)",
                textShadow: "2px 2px 5px rgba(0,0,0,0.95)",
              }}
            >
              TikTok: <span style={{ color: "#f6c93f" }}>triplecero.oficial</span>
            </div>

            <div
              style={{
                color: "#ffffff",
                fontWeight: 800,
                fontSize: "clamp(13px, 2.4vw, 17px)",
                textShadow: "2px 2px 5px rgba(0,0,0,0.95)",
                marginTop: "2px",
              }}
            >
              WhatsApp: <span style={{ color: "#7dff9b" }}>+1 (786) 614-9982</span>
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 18,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
          }}
        >
          <button
            onClick={descargarImagen}
            onMouseEnter={() => setHoverDescargar(true)}
            onMouseLeave={() => setHoverDescargar(false)}
            style={{
              ...buttonBaseStyle,
              background: "linear-gradient(135deg, #14532d, #15803d)",
              boxShadow: hoverDescargar
                ? "0 14px 28px rgba(21,128,61,0.32)"
                : "0 8px 18px rgba(21,128,61,0.22)",
              transform: hoverDescargar ? "translateY(-1px)" : "translateY(0)",
              filter: hoverDescargar ? "brightness(1.04)" : "brightness(1)",
            }}
          >
            Descargar JPG
          </button>

          <button
            onClick={compartirImagen}
            onMouseEnter={() => setHoverCompartir(true)}
            onMouseLeave={() => setHoverCompartir(false)}
            style={{
              ...buttonBaseStyle,
              background: "linear-gradient(135deg, #1faa59, #25D366)",
              boxShadow: hoverCompartir
                ? "0 14px 28px rgba(37,211,102,0.32)"
                : "0 8px 18px rgba(37,211,102,0.22)",
              transform: hoverCompartir ? "translateY(-1px)" : "translateY(0)",
              filter: hoverCompartir ? "brightness(1.04)" : "brightness(1)",
            }}
          >
            Compartir
          </button>
        </div>
      </div>
    </div>
  );
}