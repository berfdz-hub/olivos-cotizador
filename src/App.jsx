import { useState, useEffect } from "react";

const APP_PASSWORD = "olivos2026";

// ─── CÁLCULO 7.5 — constantes originales ─────────────────────────
const BASE_MENSUAL_C1 = 115000;
const BASE_CASUAL_C1  = 7509;
const MULT_CATEGORIA  = { primer_equipo: 1.0, sub_mayor: 0.75, sub_menor: 0.60 };
const MULT_GENERO     = { varonil: 1.0, femenil: 0.80 };
const MULT_CANCHA     = { c1: 1.0, c2: 0.75, ambas: 1.60 };
const COSTO_VEST_ENT  = { c1: 1000, c2: 500 };
const COSTO_VEST_PART = { c1: 1500, c2: 1000 };
const MEDIO_CAMPO     = 0.55;
const PUBLICO = {
  c1: { con: { 1: 4000, 10: 3600, 18: 3250 }, sin: { 1: 3500, 10: 3200, 18: 3000 } },
  c2: { con: { 1: 3000, 10: 2800, 18: 2500 }, sin: { 1: 2750, 10: 2450, 18: 2150 } },
};

// ─── CÁLCULO F — constantes ───────────────────────────────────────
const DEFAULT_COSTO_HORA = { c1: 23.06, c2: 9.91 };
const DEFAULT_MTTO = 96;
const DEFAULT_JUGADORES = { primer_equipo: 30, sub_mayor: 24, sub_menor: 24 };

// ─── PALETA ───────────────────────────────────────────────────────
const C = {
  bg:      "#F5F6FA",
  surface: "#FFFFFF",
  border:  "#E4E7EF",
  green:   "#1A6B3A",
  greenL:  "#E8F5EE",
  greenM:  "#C3E6D0",
  text:    "#1A1F36",
  sub:     "#6B7280",
  muted:   "#9CA3AF",
  accent:  "#0F4C81",
  red:     "#DC2626",
};

function fmt(n) {
  return `$${Math.round(n).toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// ─── UI ATOMS ─────────────────────────────────────────────────────
function Chip({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: "7px 14px", borderRadius: "20px", border: "none", cursor: "pointer",
      background: active ? C.green : C.bg,
      color: active ? "#fff" : C.sub,
      fontSize: "13px", fontFamily: "system-ui, sans-serif",
      fontWeight: active ? "600" : "400",
      transition: "all 0.15s",
      boxShadow: active ? `0 2px 8px ${C.green}40` : "none",
    }}>{label}</button>
  );
}

function SecLabel({ n, text }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
      <div style={{ width: "22px", height: "22px", borderRadius: "50%", background: C.greenL, color: C.green, fontSize: "11px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "system-ui", flexShrink: 0 }}>{n}</div>
      <span style={{ fontSize: "12px", fontWeight: "600", color: C.sub, letterSpacing: "0.5px", textTransform: "uppercase", fontFamily: "system-ui" }}>{text}</span>
    </div>
  );
}

function Sec({ n, title, children }) {
  return (
    <div style={{ marginBottom: "20px" }}>
      <SecLabel n={n} text={title} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>{children}</div>
    </div>
  );
}

function DesgRow({ label, value, indent, bold }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: `1px solid ${C.border}`, paddingLeft: indent ? "12px" : "0" }}>
      <span style={{ fontSize: "12px", color: indent ? C.muted : C.sub, fontFamily: "system-ui" }}>{label}</span>
      <span style={{ fontSize: bold ? "13px" : "12px", fontWeight: bold ? "700" : "600", color: bold ? C.green : C.accent, fontFamily: "'DM Mono', monospace" }}>{typeof value === "number" ? fmt(value) : value}</span>
    </div>
  );
}

function NumStepper({ label, value, onChange, suffix, min = 1 }) {
  return (
    <div style={{ marginBottom: "20px" }}>
      <SecLabel n="" text={label} />
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <button onClick={() => onChange(Math.max(min, value - 1))} style={{ width: "36px", height: "36px", borderRadius: "8px", border: `1.5px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: "20px", color: C.text, display: "flex", alignItems: "center", justifyContent: "center" }}>−</button>
        <div style={{ fontSize: "24px", fontWeight: "700", color: C.text, minWidth: "44px", textAlign: "center", fontFamily: "'DM Mono', monospace" }}>{value}</div>
        <button onClick={() => onChange(value + 1)} style={{ width: "36px", height: "36px", borderRadius: "8px", border: `1.5px solid ${C.border}`, background: C.surface, cursor: "pointer", fontSize: "20px", color: C.text, display: "flex", alignItems: "center", justifyContent: "center" }}>+</button>
        {suffix && <span style={{ fontSize: "13px", color: C.sub, fontFamily: "system-ui" }}>{suffix}</span>}
      </div>
    </div>
  );
}

function NumInput({ label, value, onChange, prefix, suffix, step = 1, min = 0, width = "100px" }) {
  return (
    <div>
      <div style={{ fontSize: "11px", fontWeight: "600", color: C.sub, letterSpacing: "0.5px", textTransform: "uppercase", fontFamily: "system-ui", marginBottom: "6px" }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
        {prefix && <span style={{ fontSize: "13px", color: C.sub }}>{prefix}</span>}
        <input type="number" value={value} min={min} step={step}
          onChange={e => onChange(Number(e.target.value))}
          style={{ width, padding: "9px 12px", border: `1.5px solid ${C.border}`, borderRadius: "8px", fontSize: "14px", color: C.text, background: C.surface, fontFamily: "system-ui", outline: "none", boxSizing: "border-box" }} />
        {suffix && <span style={{ fontSize: "13px", color: C.sub }}>{suffix}</span>}
      </div>
    </div>
  );
}

// ─── PASSWORD ─────────────────────────────────────────────────────
function PasswordGate({ onUnlock }) {
  const [val, setVal] = useState("");
  const [err, setErr] = useState(false);
  function tryUnlock() {
    if (val === APP_PASSWORD) { onUnlock(); }
    else { setErr(true); setVal(""); setTimeout(() => setErr(false), 1200); }
  }
  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "system-ui" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;600&display=swap');`}</style>
      <div style={{ width: "320px", textAlign: "center" }}>
        <div style={{ width: "56px", height: "56px", borderRadius: "16px", background: C.green, margin: "0 auto 20px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: "26px" }}>🏟️</span>
        </div>
        <div style={{ fontSize: "22px", fontWeight: "700", color: C.text, marginBottom: "4px" }}>Olivos MX</div>
        <div style={{ fontSize: "13px", color: C.sub, marginBottom: "32px" }}>Cotizador interno</div>
        <input type="password" value={val} autoFocus
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => e.key === "Enter" && tryUnlock()}
          placeholder="Contraseña"
          style={{ width: "100%", padding: "14px 16px", background: C.surface, border: `1.5px solid ${err ? C.red : C.border}`, borderRadius: "8px", color: C.text, fontSize: "16px", fontFamily: "system-ui", outline: "none", marginBottom: "12px", boxSizing: "border-box", textAlign: "center", transition: "border-color 0.2s" }}
        />
        <button onClick={tryUnlock} style={{ width: "100%", padding: "13px", background: C.green, border: "none", borderRadius: "8px", color: "#fff", fontSize: "15px", fontWeight: "600", cursor: "pointer", fontFamily: "system-ui" }}>
          Entrar
        </button>
        {err && <div style={{ color: C.red, fontSize: "12px", marginTop: "10px" }}>Contraseña incorrecta</div>}
      </div>
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────
export default function App() {
  const [auth, setAuth] = useState(() => { try { return sessionStorage.getItem("olivos_auth") === "1"; } catch { return false; } });
  function handleUnlock() { try { sessionStorage.setItem("olivos_auth", "1"); } catch {} setAuth(true); }
  if (!auth) return <PasswordGate onUnlock={handleUnlock} />;
  return <Cotizador />;
}

function Cotizador() {
  const [modo, setModo] = useState("75");
  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "system-ui" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;600&display=swap'); * { box-sizing: border-box; margin: 0; padding: 0; } ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 4px; }`}</style>

      {/* Header */}
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: C.green, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: "18px" }}>🏟️</span>
          </div>
          <div>
            <div style={{ fontSize: "16px", fontWeight: "700", color: C.text }}>Olivos MX</div>
            <div style={{ fontSize: "11px", color: C.sub }}>Cotizador de canchas</div>
          </div>
        </div>
        <div style={{ display: "flex", background: C.bg, borderRadius: "10px", padding: "4px", gap: "4px", border: `1px solid ${C.border}` }}>
          {[["75", "Cálculo 7.5"], ["F", "Cálculo F"]].map(([m, label]) => (
            <button key={m} onClick={() => setModo(m)} style={{
              padding: "8px 20px", borderRadius: "7px", border: "none", cursor: "pointer",
              background: modo === m ? C.surface : "transparent",
              color: modo === m ? C.green : C.sub,
              fontSize: "13px", fontWeight: modo === m ? "700" : "400",
              boxShadow: modo === m ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
              transition: "all 0.15s", fontFamily: "system-ui",
            }}>{label}</button>
          ))}
        </div>
      </div>

      {modo === "75" ? <Modo75 /> : <ModoF />}
    </div>
  );
}

// ─── MODO 7.5 — idéntico al app anterior ─────────────────────────
function Modo75() {
  const [tipo,       setTipo]       = useState("institucional");
  const [modalidad,  setModalidad]  = useState("casual");
  const [categoria,  setCategoria]  = useState("primer_equipo");
  const [genero,     setGenero]     = useState("varonil");
  const [cancha,     setCancha]     = useState("c1");
  const [campo,      setCampo]      = useState("completo");
  const [vestidor,   setVestidor]   = useState(false);
  const [tipoSesion, setTipoSesion] = useState("entrenamiento");
  const [volumen,    setVolumen]    = useState(1);
  const [sesiones,   setSesiones]   = useState(1);
  const [resultado,  setResultado]  = useState(null);

  useEffect(() => { if (tipoSesion === "partido") setVestidor(true); }, [tipoSesion]);
  useEffect(() => { if (modalidad === "mensual") setVestidor(false); }, [modalidad]);
  useEffect(() => { calcular(); }, [tipo, modalidad, categoria, genero, cancha, campo, vestidor, tipoSesion, volumen, sesiones]);

  function calcular() {
    const desglose = [];
    const cKey  = cancha === "ambas" ? "c1" : cancha;
    const mulCat = MULT_CATEGORIA[categoria];
    const mulGen = MULT_GENERO[genero];
    const mulCan = MULT_CANCHA[cancha];
    const mulCmp = campo === "medio" ? MEDIO_CAMPO : 1.0;
    let unitario = 0;

    if (tipo === "publico") {
      const cSel = cancha === "ambas" ? "c1" : cancha;
      const vKey = vestidor ? "con" : "sin";
      let base   = PUBLICO[cSel][vKey][volumen] ?? PUBLICO[cSel][vKey][1];
      desglose.push({ label: `Lista pública ${cSel.toUpperCase()} ${vestidor ? "c/" : "s/"}vestidor — ${volumen} juego(s)`, value: base });
      if (cancha === "ambas") {
        const b2 = PUBLICO["c2"][vKey][volumen] ?? PUBLICO["c2"][vKey][1];
        base += b2;
        desglose.push({ label: "+ Cancha 2", value: b2, indent: true });
        desglose.push({ label: "Suma C1 + C2", value: base, indent: true });
      }
      if (campo === "medio") { base *= MEDIO_CAMPO; desglose.push({ label: "× Medio campo (0.55)", value: base, indent: true }); }
      unitario = Math.round(base);

    } else if (modalidad === "casual") {
      let base = BASE_CASUAL_C1;
      desglose.push({ label: "Base casual — 1er equipo varonil C1", value: base });
      base *= mulCat; desglose.push({ label: `× Categoría (${mulCat})`, value: Math.round(base), indent: true });
      if (mulGen < 1) { base *= mulGen; desglose.push({ label: "× Femenil (0.80)", value: Math.round(base), indent: true }); }
      base *= mulCan; desglose.push({ label: `× Cancha (${mulCan})`, value: Math.round(base), indent: true });
      if (mulCmp < 1) { base *= mulCmp; desglose.push({ label: "× Medio campo (0.55)", value: Math.round(base), indent: true }); }
      if (tipoSesion === "entrenamiento" && vestidor) {
        const cv = COSTO_VEST_ENT[cKey]; base += cv;
        desglose.push({ label: "+ Vestidor entrenamiento", value: cv, indent: true });
      } else if (tipoSesion === "partido") {
        const cv = COSTO_VEST_PART[cKey]; base += cv;
        desglose.push({ label: "+ Vestidores partido", value: cv, indent: true });
      }
      unitario = Math.round(base);

    } else {
      let base = BASE_MENSUAL_C1;
      desglose.push({ label: "Base mensual — 1er equipo varonil C1", value: base });
      base *= mulCat; desglose.push({ label: `× Categoría (${mulCat})`, value: Math.round(base), indent: true });
      if (mulGen < 1) { base *= mulGen; desglose.push({ label: "× Femenil (0.80)", value: Math.round(base), indent: true }); }
      base *= mulCan; desglose.push({ label: `× Cancha (${mulCan})`, value: Math.round(base), indent: true });
      if (mulCmp < 1) { base *= mulCmp; desglose.push({ label: "× Medio campo (0.55)", value: Math.round(base), indent: true }); }
      unitario = Math.round(base);
    }

    const totalBase = modalidad === "mensual" ? unitario * sesiones : unitario * sesiones;
    const iva    = Math.round(totalBase * 0.16);
    const total  = totalBase + iva;
    const retIva = Math.round(totalBase * 0.106667);
    const retIsr = Math.round(totalBase * 0.10);
    const neto   = total - retIva - retIsr;
    setResultado({ unitario, sesiones, totalBase, iva, total, retIva, retIsr, neto, desglose });
  }

  const isPublico = tipo === "publico";
  const isMensual = modalidad === "mensual";
  const isPartido = tipoSesion === "partido";

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", minHeight: "calc(100vh - 65px)" }}>
      <div style={{ padding: "24px 28px", overflowY: "auto" }}>
        <div style={{ maxWidth: "560px" }}>

          <Sec n="1" title="Tipo de cliente">
            <Chip label="Público general" active={tipo === "publico"} onClick={() => { setTipo("publico"); setModalidad("casual"); }} />
            <Chip label="Institucional"   active={tipo === "institucional"} onClick={() => setTipo("institucional")} />
          </Sec>

          {!isPublico && (
            <Sec n="2" title="Modalidad">
              <Chip label="Casual por sesión"    active={modalidad === "casual"}  onClick={() => setModalidad("casual")} />
              <Chip label="Contrato mensual L-V" active={modalidad === "mensual"} onClick={() => setModalidad("mensual")} />
            </Sec>
          )}

          {!isPublico && (
            <Sec n="3" title="Categoría">
              <Chip label="1er Equipo"        active={categoria === "primer_equipo"} onClick={() => setCategoria("primer_equipo")} />
              <Chip label="Sub Mayor (21/23)" active={categoria === "sub_mayor"}     onClick={() => setCategoria("sub_mayor")} />
              <Chip label="Sub Menor (14–19)" active={categoria === "sub_menor"}     onClick={() => setCategoria("sub_menor")} />
            </Sec>
          )}

          {!isPublico && (
            <Sec n="4" title="Género">
              <Chip label="Varonil" active={genero === "varonil"} onClick={() => setGenero("varonil")} />
              <Chip label="Femenil" active={genero === "femenil"} onClick={() => setGenero("femenil")} />
            </Sec>
          )}

          <Sec n={isPublico ? "2" : "5"} title="Cancha">
            <Chip label="Cancha 1" active={cancha === "c1"}    onClick={() => setCancha("c1")} />
            <Chip label="Cancha 2" active={cancha === "c2"}    onClick={() => setCancha("c2")} />
            {!isPublico && <Chip label="C1 + C2" active={cancha === "ambas"} onClick={() => setCancha("ambas")} />}
          </Sec>

          <Sec n={isPublico ? "3" : "6"} title="Campo">
            <Chip label="Campo completo" active={campo === "completo"} onClick={() => setCampo("completo")} />
            <Chip label="Medio campo"    active={campo === "medio"}    onClick={() => setCampo("medio")} />
          </Sec>

          <Sec n={isPublico ? "4" : "7"} title="Tipo de sesión">
            <Chip label="Entrenamiento" active={tipoSesion === "entrenamiento"} onClick={() => setTipoSesion("entrenamiento")} />
            <Chip label="Partido"       active={tipoSesion === "partido"}       onClick={() => setTipoSesion("partido")} />
          </Sec>

          {tipoSesion === "entrenamiento" && !isMensual && (
            <Sec n={isPublico ? "5" : "8"} title="Servicios">
              <Chip label={vestidor ? "Con vestidor ✓" : "Sin vestidor"} active={vestidor} onClick={() => setVestidor(v => !v)} />
            </Sec>
          )}

          {isPartido && (
            <div style={{ padding: "10px 14px", background: C.greenL, border: `1px solid ${C.greenM}`, borderRadius: "8px", fontSize: "12px", color: C.green, fontWeight: "500", marginBottom: "20px" }}>
              Partido incluye vestidor local + visitante + árbitros — obligatorio
            </div>
          )}

          {isPublico && (
            <Sec n="5" title="Volumen de juegos">
              <Chip label="1 juego"   active={volumen === 1}  onClick={() => setVolumen(1)} />
              <Chip label="10 juegos" active={volumen === 10} onClick={() => setVolumen(10)} />
              <Chip label="18 juegos" active={volumen === 18} onClick={() => setVolumen(18)} />
            </Sec>
          )}

          {!isMensual
            ? <NumStepper label={isPartido ? "Número de partidos" : "Número de sesiones"} value={sesiones} onChange={setSesiones} suffix={isPartido ? "partido(s)" : "sesión(es)"} />
            : <NumStepper label="Número de meses" value={sesiones} onChange={setSesiones} suffix="mes(es)" />
          }

        </div>
      </div>
      <PanelFiscal resultado={resultado} titulo="Cálculo 7.5 — Multiplicadores" desglose={resultado?.desglose} sesiones={sesiones} labelSesion={isMensual ? "mes(es)" : isPartido ? "partido(s)" : "sesión(es)"} />
    </div>
  );
}

// ─── MODO F — Horas Hombre ────────────────────────────────────────
function ModoF() {
  const [cancha,    setCancha]    = useState("c1");
  const [categoria, setCategoria] = useState("sub_mayor");
  const [hInicio,   setHInicio]   = useState("06:30");
  const [hFin,      setHFin]      = useState("09:30");
  const [diasSem,   setDiasSem]   = useState(5);
  const [semMes,    setSemMes]    = useState(4);
  const [jugadores, setJugadores] = useState(24);
  const [costoHr,   setCostoHr]   = useState(DEFAULT_COSTO_HORA.c1);
  const [mtto,      setMtto]      = useState(DEFAULT_MTTO);
  const [meses,     setMeses]     = useState(1);
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    setCostoHr(cancha === "c2" ? DEFAULT_COSTO_HORA.c2 : DEFAULT_COSTO_HORA.c1);
  }, [cancha]);

  useEffect(() => {
    setJugadores(DEFAULT_JUGADORES[categoria]);
  }, [categoria]);

  useEffect(() => { calcular(); }, [cancha, hInicio, hFin, diasSem, semMes, jugadores, costoHr, mtto, meses]);

  function hrsRange(ini, fin) {
    const [h1, m1] = ini.split(":").map(Number);
    const [h2, m2] = fin.split(":").map(Number);
    return Math.max(0, ((h2 * 60 + m2) - (h1 * 60 + m1)) / 60);
  }

  function calcular() {
    const hrs      = hrsRange(hInicio, hFin);
    const hrsMes   = hrs * diasSem * semMes;
    const hhTot    = jugadores * hrsMes;
    const importe  = hhTot * costoHr;
    const mttoAmt  = importe * (mtto / 100);
    const totalMes = importe + mttoAmt;
    const rentaSes = diasSem * semMes > 0 ? totalMes / (diasSem * semMes) : 0;

    const base   = totalMes * meses;
    const iva    = Math.round(base * 0.16);
    const total  = Math.round(base) + iva;
    const retIva = Math.round(base * 0.106667);
    const retIsr = Math.round(base * 0.10);
    const neto   = total - retIva - retIsr;

    setResultado({ hrs, hrsMes, hhTot, importe, mttoAmt, totalMes, rentaSes, meses, base: Math.round(base), iva, total, retIva, retIsr, neto });
  }

  const r = resultado;

  const desgloseHH = r ? [
    { label: "Hrs / sesión",          value: `${r.hrs.toFixed(1)} hrs` },
    { label: `× ${diasSem} días/sem × ${semMes} sem/mes`, value: `${r.hrsMes.toFixed(1)} hrs/mes` },
    { label: `× ${jugadores} jugadores`, value: `${Math.round(r.hhTot).toLocaleString("es-MX")} HH` },
    { label: `× $${costoHr}/hr`,      value: r.importe, isMoney: true },
    { label: `+ MTTO+ADM ${mtto}%`,   value: r.mttoAmt, isMoney: true, indent: true },
    { label: "Total / mes sin IVA",   value: r.totalMes, isMoney: true, bold: true },
    { label: "Renta por sesión",      value: r.rentaSes, isMoney: true, muted: true },
  ] : [];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", minHeight: "calc(100vh - 65px)" }}>
      <div style={{ padding: "24px 28px", overflowY: "auto" }}>
        <div style={{ maxWidth: "560px" }}>

          <Sec n="1" title="Cancha">
            <Chip label="Cancha 1" active={cancha === "c1"} onClick={() => setCancha("c1")} />
            <Chip label="Cancha 2" active={cancha === "c2"} onClick={() => setCancha("c2")} />
          </Sec>

          <Sec n="2" title="Categoría">
            <Chip label="1er Equipo"        active={categoria === "primer_equipo"} onClick={() => setCategoria("primer_equipo")} />
            <Chip label="Sub Mayor (21/23)" active={categoria === "sub_mayor"}     onClick={() => setCategoria("sub_mayor")} />
            <Chip label="Sub Menor (14–19)" active={categoria === "sub_menor"}     onClick={() => setCategoria("sub_menor")} />
          </Sec>

          {/* Horario */}
          <div style={{ marginBottom: "20px" }}>
            <SecLabel n="3" text="Horario de uso" />
            <div style={{ display: "flex", gap: "16px", alignItems: "flex-end", flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: "11px", fontWeight: "600", color: C.sub, marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Entrada</div>
                <input type="time" value={hInicio} onChange={e => setHInicio(e.target.value)}
                  style={{ padding: "9px 12px", border: `1.5px solid ${C.border}`, borderRadius: "8px", fontSize: "14px", color: C.text, background: C.surface, outline: "none", fontFamily: "system-ui" }} />
              </div>
              <div style={{ paddingBottom: "10px", color: C.sub, fontSize: "18px" }}>→</div>
              <div>
                <div style={{ fontSize: "11px", fontWeight: "600", color: C.sub, marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Salida</div>
                <input type="time" value={hFin} onChange={e => setHFin(e.target.value)}
                  style={{ padding: "9px 12px", border: `1.5px solid ${C.border}`, borderRadius: "8px", fontSize: "14px", color: C.text, background: C.surface, outline: "none", fontFamily: "system-ui" }} />
              </div>
              <div style={{ paddingBottom: "6px" }}>
                <div style={{ fontSize: "28px", fontWeight: "700", color: C.green, fontFamily: "'DM Mono', monospace" }}>
                  {r ? r.hrs.toFixed(1) : "0.0"}
                </div>
                <div style={{ fontSize: "11px", color: C.sub }}>hrs / sesión</div>
              </div>
            </div>
          </div>

          {/* Frecuencia + Jugadores */}
          <div style={{ marginBottom: "20px" }}>
            <SecLabel n="4" text="Frecuencia y jugadores" />
            <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
              <NumInput label="Días / semana" value={diasSem} min={1} onChange={setDiasSem} />
              <NumInput label="Semanas / mes" value={semMes}  min={1} onChange={setSemMes} />
              <NumInput label="Jugadores"     value={jugadores} min={1} onChange={setJugadores} />
            </div>
          </div>

          {/* Parámetros financieros */}
          <div style={{ marginBottom: "20px" }}>
            <SecLabel n="5" text="Parámetros financieros" />
            <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
              <NumInput label="Costo / hora" value={costoHr} step={0.01} min={0} onChange={setCostoHr} prefix="$" />
              <NumInput label="MTTO + ADM"   value={mtto}    step={1}    min={0} onChange={setMtto}    suffix="%" />
            </div>
            <div style={{ marginTop: "8px", fontSize: "11px", color: C.muted }}>
              Default: C1 = $23.06/hr · C2 = $9.91/hr · MTTO = 96%
            </div>
          </div>

          <NumStepper label="Número de meses" value={meses} onChange={setMeses} suffix="mes(es)" />

        </div>
      </div>

      <PanelFiscal resultado={resultado} titulo="Cálculo F — Horas Hombre" desgloseHH={desgloseHH} sesiones={meses} labelSesion="mes(es)" />
    </div>
  );
}

// ─── PANEL FISCAL (compartido) ────────────────────────────────────
function PanelFiscal({ resultado, titulo, desglose, desgloseHH, sesiones, labelSesion }) {
  const r = resultado;
  if (!r) return <div style={{ background: C.surface, borderLeft: `1px solid ${C.border}` }} />;

  return (
    <div style={{ background: C.surface, borderLeft: `1px solid ${C.border}`, padding: "24px", overflowY: "auto" }}>
      <div style={{ fontSize: "11px", fontWeight: "600", color: C.sub, letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: "16px", fontFamily: "system-ui" }}>
        {titulo}
      </div>

      {/* Desglose multiplicadores (7.5) */}
      {desglose && (
        <div style={{ background: C.bg, borderRadius: "10px", padding: "14px", marginBottom: "14px" }}>
          <div style={{ fontSize: "10px", fontWeight: "600", color: C.muted, letterSpacing: "0.5px", marginBottom: "8px" }}>MULTIPLICADORES</div>
          {desglose.map((item, i) => (
            <DesgRow key={i} label={item.label} value={item.value} indent={item.indent} />
          ))}
          <div style={{ borderTop: `1.5px solid ${C.border}`, marginTop: "8px", paddingTop: "8px", display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: "12px", fontWeight: "700", color: C.text, fontFamily: "system-ui" }}>Precio unitario</span>
            <span style={{ fontSize: "14px", fontWeight: "700", color: C.green, fontFamily: "'DM Mono', monospace" }}>{fmt(r.unitario)}</span>
          </div>
        </div>
      )}

      {/* Desglose HH (F) */}
      {desgloseHH && desgloseHH.length > 0 && (
        <div style={{ background: C.bg, borderRadius: "10px", padding: "14px", marginBottom: "14px" }}>
          <div style={{ fontSize: "10px", fontWeight: "600", color: C.muted, letterSpacing: "0.5px", marginBottom: "8px" }}>HORAS HOMBRE</div>
          {desgloseHH.map((item, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: `1px solid ${C.border}`, paddingLeft: item.indent ? "12px" : "0" }}>
              <span style={{ fontSize: "12px", color: item.muted ? C.muted : item.indent ? C.muted : C.sub, fontFamily: "system-ui" }}>{item.label}</span>
              <span style={{ fontSize: item.bold ? "13px" : "12px", fontWeight: item.bold ? "700" : "600", color: item.muted ? C.muted : item.bold ? C.green : C.accent, fontFamily: "'DM Mono', monospace" }}>
                {item.isMoney ? fmt(item.value) : item.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Multiplicador de sesiones */}
      {sesiones > 1 && (
        <div style={{ background: C.greenL, borderRadius: "8px", padding: "10px 14px", marginBottom: "14px", display: "flex", justifyContent: "space-between", alignItems: "center", border: `1px solid ${C.greenM}` }}>
          <span style={{ fontSize: "12px", color: C.green, fontFamily: "system-ui" }}>× {sesiones} {labelSesion}</span>
          <span style={{ fontSize: "15px", fontWeight: "700", color: C.green, fontFamily: "'DM Mono', monospace" }}>{fmt(r.base ?? r.totalBase)}</span>
        </div>
      )}

      {/* Fiscal */}
      <div style={{ background: C.bg, borderRadius: "10px", padding: "14px" }}>
        <div style={{ fontSize: "10px", fontWeight: "600", color: C.muted, letterSpacing: "0.5px", marginBottom: "8px" }}>FISCAL</div>
        {[
          ["Subtotal sin IVA", r.base ?? r.totalBase, false, false],
          ["IVA 16%",          r.iva,                 false, true],
          ["Total factura",    r.total,               false, false],
          ["− Ret. IVA 10.67%", fmt(r.retIva),        true,  true],
          ["− Ret. ISR 10%",    fmt(r.retIsr),        true,  true],
        ].map(([l, v, dim, indent]) => (
          <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${C.border}`, paddingLeft: indent ? "12px" : "0" }}>
            <span style={{ fontSize: "12px", color: dim ? C.muted : C.sub, fontFamily: "system-ui" }}>{l}</span>
            <span style={{ fontSize: "12px", fontWeight: "600", color: dim ? C.muted : C.accent, fontFamily: "'DM Mono', monospace" }}>{typeof v === "number" ? fmt(v) : v}</span>
          </div>
        ))}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 10px", background: C.greenL, borderRadius: "8px", marginTop: "10px", border: `1px solid ${C.greenM}` }}>
          <span style={{ fontSize: "14px", fontWeight: "700", color: C.green, fontFamily: "system-ui" }}>PAGO NETO</span>
          <span style={{ fontSize: "22px", fontWeight: "700", color: C.green, fontFamily: "'DM Mono', monospace" }}>{fmt(r.neto)}</span>
        </div>
      </div>
    </div>
  );
}
