import { useState, useEffect } from "react";

// ─── CONTRASEÑA ───────────────────────────────────────────────────
// Para cambiarla: edita este valor y haz push al repo
const APP_PASSWORD = "olivos2026";

// ─── CONSTANTES DEL SISTEMA DE PRECIOS ───────────────────────────
const BASE_MENSUAL_C1 = 115000;
const BASE_CASUAL_C1  = 7509;

const MULT_CATEGORIA = { primer_equipo: 1.0, sub_mayor: 0.75, sub_menor: 0.60 };
const MULT_GENERO    = { varonil: 1.0, femenil: 0.80 };
const MULT_CANCHA    = { c1: 1.0, c2: 0.75, ambas: 1.60 };

const COSTO_VEST_TRAINING = { c1: 1000, c2: 500 };
const COSTO_VEST_PARTIDO  = { c1: 1500, c2: 1000 };
const MEDIO_CAMPO = 0.55;

const PUBLICO = {
  c1: { con: { 1: 4000, 10: 3600, 18: 3250 }, sin: { 1: 3500, 10: 3200, 18: 3000 } },
  c2: { con: { 1: 3000, 10: 2800, 18: 2500 }, sin: { 1: 2750, 10: 2450, 18: 2150 } },
};

function fmt(n) {
  return `$${Math.round(n).toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// ─── COMPONENTES UI ───────────────────────────────────────────────
function Tag({ label, active, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "8px 16px",
        borderRadius: "4px",
        border: active ? "2px solid #00e676" : "2px solid #2a2a2a",
        background: active ? "#00e67612" : "transparent",
        color: active ? "#00e676" : disabled ? "#333" : "#777",
        cursor: disabled ? "default" : "pointer",
        fontSize: "12px",
        fontFamily: "'DM Mono', monospace",
        fontWeight: active ? "600" : "400",
        transition: "all 0.12s",
        letterSpacing: "0.4px",
      }}
    >
      {label}
    </button>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: "24px" }}>
      <div style={{
        fontSize: "9px", letterSpacing: "3px", color: "#444",
        fontFamily: "'DM Mono', monospace", marginBottom: "10px",
        textTransform: "uppercase",
      }}>
        {title}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
        {children}
      </div>
    </div>
  );
}

function Row({ label, value, highlight, indent, dim }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "7px 0", borderBottom: "1px solid #161616",
      paddingLeft: indent ? "14px" : "0",
    }}>
      <span style={{
        fontSize: "12px",
        color: highlight ? "#00e676" : dim ? "#444" : indent ? "#555" : "#888",
        fontFamily: "'DM Mono', monospace",
      }}>
        {label}
      </span>
      <span style={{
        fontSize: highlight ? "15px" : "12px",
        color: highlight ? "#00e676" : dim ? "#444" : "#bbb",
        fontFamily: "'DM Mono', monospace",
        fontWeight: highlight ? "700" : "400",
      }}>
        {typeof value === "number" ? fmt(value) : value}
      </span>
    </div>
  );
}

// ─── PANTALLA DE CONTRASEÑA ───────────────────────────────────────
function PasswordGate({ onUnlock }) {
  const [val, setVal]     = useState("");
  const [error, setError] = useState(false);

  function tryUnlock() {
    if (val === APP_PASSWORD) {
      onUnlock();
    } else {
      setError(true);
      setVal("");
      setTimeout(() => setError(false), 1200);
    }
  }

  return (
    <div style={{
      minHeight: "100vh", background: "#0a0a0a",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      fontFamily: "'DM Mono', monospace",
    }}>
      <div style={{ textAlign: "center", maxWidth: "320px", width: "90%" }}>
        <div style={{
          fontSize: "34px", letterSpacing: "8px", color: "#00e676",
          fontFamily: "'Bebas Neue', cursive", marginBottom: "6px",
        }}>
          OLIVOS MX
        </div>
        <div style={{ fontSize: "10px", letterSpacing: "3px", color: "#444", marginBottom: "52px" }}>
          COTIZADOR INTERNO
        </div>

        <input
          type="password"
          value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => e.key === "Enter" && tryUnlock()}
          placeholder="Contraseña"
          autoFocus
          style={{
            width: "100%", padding: "14px 16px",
            background: "#111",
            border: `1px solid ${error ? "#f44336" : "#2a2a2a"}`,
            borderRadius: "4px", color: "#fff", fontSize: "14px",
            fontFamily: "'DM Mono', monospace", outline: "none",
            marginBottom: "12px", boxSizing: "border-box",
            transition: "border-color 0.2s",
          }}
        />
        <button
          onClick={tryUnlock}
          style={{
            width: "100%", padding: "14px",
            background: "#00e676", border: "none",
            borderRadius: "4px", color: "#0a0a0a",
            fontSize: "13px", fontFamily: "'DM Mono', monospace",
            fontWeight: "700", cursor: "pointer", letterSpacing: "2px",
          }}
        >
          ENTRAR
        </button>
        {error && (
          <div style={{ color: "#f44336", fontSize: "11px", marginTop: "10px" }}>
            Contraseña incorrecta
          </div>
        )}
      </div>
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────
export default function App() {
  const [auth, setAuth] = useState(() => {
    try { return sessionStorage.getItem("olivos_auth") === "1"; }
    catch { return false; }
  });

  function handleUnlock() {
    try { sessionStorage.setItem("olivos_auth", "1"); } catch {}
    setAuth(true);
  }

  if (!auth) return <PasswordGate onUnlock={handleUnlock} />;
  return <Cotizador />;
}

// ─── COTIZADOR ────────────────────────────────────────────────────
function Cotizador() {
  const [tipo,       setTipo]       = useState("institucional");
  const [modalidad,  setModalidad]  = useState("casual");
  const [categoria,  setCategoria]  = useState("primer_equipo");
  const [genero,     setGenero]     = useState("varonil");
  const [cancha,     setCancha]     = useState("c1");
  const [campo,      setCampo]      = useState("completo");
  const [vestidor,   setVestidor]   = useState(false);
  const [tipoSesion, setTipoSesion] = useState("entrenamiento");
  const [volumen,    setVolumen]    = useState(1);
  const [resultado,  setResultado]  = useState(null);

  useEffect(() => { if (tipoSesion === "partido") setVestidor(true); }, [tipoSesion]);
  useEffect(() => { if (modalidad === "mensual")  setVestidor(false); }, [modalidad]);

  useEffect(() => { calcular(); }, [
    tipo, modalidad, categoria, genero,
    cancha, campo, vestidor, tipoSesion, volumen,
  ]);

  function calcular() {
    let subtotal = 0;
    const desglose = [];

    const cKey   = cancha === "ambas" ? "c1" : cancha;
    const mulCat  = MULT_CATEGORIA[categoria];
    const mulGen  = MULT_GENERO[genero];
    const mulCan  = MULT_CANCHA[cancha];
    const mulCamp = campo === "medio" ? MEDIO_CAMPO : 1.0;

    if (tipo === "publico") {
      const cSel = cancha === "ambas" ? "c1" : cancha;
      const vKey = vestidor ? "con" : "sin";
      let base   = PUBLICO[cSel][vKey][volumen] ?? PUBLICO[cSel][vKey][1];
      desglose.push({ label: `Lista pública ${cSel.toUpperCase()} ${vestidor ? "c/" : "s/"}vestidor — ${volumen} juego(s)`, value: base });

      if (cancha === "ambas") {
        const b2 = PUBLICO["c2"][vKey][volumen] ?? PUBLICO["c2"][vKey][1];
        base += b2;
        desglose.push({ label: "Cancha 2 misma modalidad", value: b2, indent: true });
        desglose.push({ label: "Suma C1 + C2", value: base, indent: true });
      }
      if (campo === "medio") {
        base *= MEDIO_CAMPO;
        desglose.push({ label: "× Medio campo (0.55)", value: base, indent: true });
      }
      subtotal = Math.round(base);

    } else if (modalidad === "casual") {
      let base = BASE_CASUAL_C1;
      desglose.push({ label: "Base casual — 1er equipo varonil C1", value: base });
      base *= mulCat;
      desglose.push({ label: `× Categoría (${mulCat})`, value: Math.round(base), indent: true });
      if (mulGen < 1) {
        base *= mulGen;
        desglose.push({ label: "× Femenil (0.80)", value: Math.round(base), indent: true });
      }
      base *= mulCan;
      desglose.push({ label: `× Cancha (${mulCan})`, value: Math.round(base), indent: true });
      if (mulCamp < 1) {
        base *= mulCamp;
        desglose.push({ label: "× Medio campo (0.55)", value: Math.round(base), indent: true });
      }
      if (tipoSesion === "entrenamiento" && vestidor) {
        const cv = COSTO_VEST_TRAINING[cKey] ?? 1000;
        base += cv;
        desglose.push({ label: "+ Vestidor entrenamiento", value: cv, indent: true });
      } else if (tipoSesion === "partido") {
        const cv = COSTO_VEST_PARTIDO[cKey] ?? 1500;
        base += cv;
        desglose.push({ label: "+ Vestidores partido (local+visit.+árb.)", value: cv, indent: true });
      }
      subtotal = Math.round(base);

    } else {
      // mensual
      let base = BASE_MENSUAL_C1;
      desglose.push({ label: "Base mensual — 1er equipo varonil C1", value: base });
      base *= mulCat;
      desglose.push({ label: `× Categoría (${mulCat})`, value: Math.round(base), indent: true });
      if (mulGen < 1) {
        base *= mulGen;
        desglose.push({ label: "× Femenil (0.80)", value: Math.round(base), indent: true });
      }
      base *= mulCan;
      desglose.push({ label: `× Cancha (${mulCan})`, value: Math.round(base), indent: true });
      if (mulCamp < 1) {
        base *= mulCamp;
        desglose.push({ label: "× Medio campo (0.55)", value: Math.round(base), indent: true });
      }
      subtotal = Math.round(base);
    }

    const iva    = Math.round(subtotal * 0.16);
    const total  = subtotal + iva;
    const retIva = Math.round(subtotal * 0.106667);
    const retIsr = Math.round(subtotal * 0.10);
    const neto   = total - retIva - retIsr;
    setResultado({ subtotal, iva, total, retIva, retIsr, neto, desglose });
  }

  const isPublico = tipo === "publico";
  const isMensual = modalidad === "mensual";
  const isPartido = tipoSesion === "partido";

  return (
    <div style={{
      minHeight: "100vh", background: "#0a0a0a",
      color: "#fff", fontFamily: "'DM Mono', monospace",
    }}>
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500;600&family=Bebas+Neue&display=swap"
        rel="stylesheet"
      />

      {/* Header */}
      <div style={{
        borderBottom: "1px solid #171717", padding: "20px 28px",
        display: "flex", alignItems: "center", gap: "14px",
      }}>
        <div style={{
          width: "7px", height: "7px", borderRadius: "50%",
          background: "#00e676", boxShadow: "0 0 10px #00e676",
        }} />
        <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "20px", letterSpacing: "4px" }}>
          OLIVOS MX
        </span>
        <span style={{ fontSize: "9px", letterSpacing: "3px", color: "#333", paddingTop: "2px" }}>
          COTIZADOR
        </span>
      </div>

      {/* Body */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 360px",
        minHeight: "calc(100vh - 61px)",
      }}>
        {/* LEFT — Configuración */}
        <div style={{ padding: "28px", borderRight: "1px solid #171717", overflowY: "auto" }}>

          <Section title="01 — Cliente">
            <Tag label="Público general" active={tipo === "publico"}
              onClick={() => { setTipo("publico"); setModalidad("casual"); }} />
            <Tag label="Institucional" active={tipo === "institucional"}
              onClick={() => setTipo("institucional")} />
          </Section>

          {!isPublico && (
            <Section title="02 — Modalidad">
              <Tag label="Casual / sesión" active={modalidad === "casual"}
                onClick={() => setModalidad("casual")} />
              <Tag label="Contrato mensual L-V" active={modalidad === "mensual"}
                onClick={() => setModalidad("mensual")} />
            </Section>
          )}

          {!isPublico && (
            <Section title="03 — Categoría">
              <Tag label="1er Equipo"        active={categoria === "primer_equipo"} onClick={() => setCategoria("primer_equipo")} />
              <Tag label="Sub Mayor (21/23)" active={categoria === "sub_mayor"}     onClick={() => setCategoria("sub_mayor")} />
              <Tag label="Sub Menor (14–19)" active={categoria === "sub_menor"}     onClick={() => setCategoria("sub_menor")} />
            </Section>
          )}

          {!isPublico && (
            <Section title="04 — Género">
              <Tag label="Varonil" active={genero === "varonil"} onClick={() => setGenero("varonil")} />
              <Tag label="Femenil" active={genero === "femenil"} onClick={() => setGenero("femenil")} />
            </Section>
          )}

          <Section title={isPublico ? "02 — Cancha" : "05 — Cancha"}>
            <Tag label="Cancha 1" active={cancha === "c1"}    onClick={() => setCancha("c1")} />
            <Tag label="Cancha 2" active={cancha === "c2"}    onClick={() => setCancha("c2")} />
            {!isPublico && (
              <Tag label="C1 + C2" active={cancha === "ambas"} onClick={() => setCancha("ambas")} />
            )}
          </Section>

          <Section title={isPublico ? "03 — Campo" : "06 — Campo"}>
            <Tag label="Campo completo" active={campo === "completo"} onClick={() => setCampo("completo")} />
            <Tag label="Medio campo"    active={campo === "medio"}    onClick={() => setCampo("medio")} />
          </Section>

          <Section title={isPublico ? "04 — Sesión" : "07 — Sesión"}>
            <Tag label="Entrenamiento" active={tipoSesion === "entrenamiento"}
              onClick={() => setTipoSesion("entrenamiento")} />
            <Tag label="Partido"       active={tipoSesion === "partido"}
              onClick={() => setTipoSesion("partido")} />
          </Section>

          {tipoSesion === "entrenamiento" && !isMensual && (
            <Section title={isPublico ? "05 — Servicios" : "08 — Servicios"}>
              <Tag
                label={vestidor ? "Vestidor ✓" : "Vestidor"}
                active={vestidor}
                onClick={() => setVestidor(v => !v)}
              />
            </Section>
          )}

          {isPartido && (
            <div style={{
              padding: "10px 14px", background: "#00e67606",
              border: "1px solid #00e67625", borderRadius: "4px",
              fontSize: "11px", color: "#00e676",
              letterSpacing: "0.4px", marginBottom: "16px",
            }}>
              Partido incluye vestidor local + visitante + árbitros — obligatorio
            </div>
          )}

          {isPublico && (
            <Section title="05 — Volumen de juegos">
              <Tag label="1 juego"   active={volumen === 1}  onClick={() => setVolumen(1)} />
              <Tag label="10 juegos" active={volumen === 10} onClick={() => setVolumen(10)} />
              <Tag label="18 juegos" active={volumen === 18} onClick={() => setVolumen(18)} />
            </Section>
          )}

        </div>

        {/* RIGHT — Resultado */}
        <div style={{ padding: "28px", background: "#0d0d0d", display: "flex", flexDirection: "column" }}>
          <div style={{
            fontSize: "9px", letterSpacing: "3px", color: "#444", marginBottom: "20px",
          }}>
            DESGLOSE
          </div>

          {resultado && (
            <>
              <div style={{ marginBottom: "20px" }}>
                {resultado.desglose.map((item, i) => (
                  <Row key={i} label={item.label} value={item.value} indent={item.indent} />
                ))}
              </div>

              <div style={{ borderTop: "1px solid #222", marginBottom: "12px" }} />
              <Row label="Subtotal (sin IVA)" value={resultado.subtotal} />
              <Row label="IVA 16%"            value={resultado.iva}      indent />
              <Row label="Total factura"       value={resultado.total} />

              <div style={{ borderTop: "1px solid #1a1a1a", margin: "8px 0" }} />
              <Row label="− Ret. IVA 10.67%" value={fmt(resultado.retIva)} indent dim />
              <Row label="− Ret. ISR 10%"    value={fmt(resultado.retIsr)} indent dim />

              <div style={{ borderTop: "1px solid #333", margin: "14px 0 8px" }} />
              <Row label="PAGO NETO" value={resultado.neto} highlight />

              {/* Chip resumen */}
              <div style={{
                marginTop: "28px", padding: "14px",
                background: "#00e67604", border: "1px solid #00e67618",
                borderRadius: "4px",
              }}>
                <div style={{ fontSize: "9px", color: "#444", letterSpacing: "2px", marginBottom: "8px" }}>
                  CONFIGURACIÓN
                </div>
                <div style={{ fontSize: "11px", color: "#666", lineHeight: "1.9" }}>
                  {isPublico ? "Público" : "Institucional"}
                  {!isPublico && ` · ${isMensual ? "Mensual" : "Casual"}`}
                  {!isPublico && ` · ${categoria === "primer_equipo" ? "1er Eq." : categoria === "sub_mayor" ? "Sub Mayor" : "Sub Menor"}`}
                  {!isPublico && ` · ${genero === "varonil" ? "Varonil" : "Femenil"}`}
                  {` · ${cancha === "c1" ? "C1" : cancha === "c2" ? "C2" : "C1+C2"}`}
                  {` · ${campo === "completo" ? "Campo completo" : "Medio campo"}`}
                  {` · ${isPartido ? "Partido" : "Entrenamiento"}`}
                  {!isPartido && !isMensual && (vestidor ? " · Con vestidor" : " · Sin vestidor")}
                  {isPublico && ` · ${volumen} juego(s)`}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
