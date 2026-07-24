import { useState, useEffect } from "react";

type Lang = "EN" | "ES";

interface Book {
  id: number;
  title: string;
  author: string;
  lang: Lang;
  pages: number;
  note?: string;
}

interface Section {
  block: string;
  books: Book[];
}

type StatusKey = "pending" | "reading" | "done";

interface StatusMeta {
  label: string;
  color: string;
  bg: string;
  border: string;
}

const BOOKS: Section[] = [
  {
    block: "En curso y entrada natural",
    books: [
      { id: 1, title: "1984", author: "George Orwell", lang: "EN", pages: 328, note: "Ya a la mitad" },
      { id: 2, title: "El extranjero", author: "Albert Camus", lang: "ES", pages: 100, note: "100 páginas" },
      { id: 3, title: "Of Mice and Men", author: "John Steinbeck", lang: "EN", pages: 112, note: "Cortísimo y devastador" },
      { id: 4, title: "Mitología", author: "Edith Hamilton", lang: "ES", pages: 380, note: "Mapa del mundo antiguo" },
    ]
  },
  {
    block: "Latinoamérica",
    books: [
      { id: 5, title: "El túnel", author: "Ernesto Sábato", lang: "ES", pages: 134 },
      { id: 6, title: "Pedro Páramo", author: "Juan Rulfo", lang: "ES", pages: 124, note: "Cortísimo, te rompe la cabeza" },
      { id: 7, title: "Cien años de soledad", author: "Gabriel García Márquez", lang: "ES", pages: 471 },
      { id: 8, title: "Ficciones", author: "Jorge Luis Borges", lang: "ES", pages: 174 },
      { id: 9, title: "Rayuela", author: "Julio Cortázar", lang: "ES", pages: 736, note: "Desafiante pero única" },
      { id: 10, title: "La ciudad y los perros", author: "Mario Vargas Llosa", lang: "ES", pages: 448 },
    ]
  },
  {
    block: "Anglosajones",
    books: [
      { id: 11, title: "Brave New World", author: "Aldous Huxley", lang: "EN", pages: 311 },
      { id: 12, title: "The Great Gatsby", author: "F. Scott Fitzgerald", lang: "EN", pages: 180 },
      { id: 13, title: "To Kill a Mockingbird", author: "Harper Lee", lang: "EN", pages: 281 },
      { id: 14, title: "The Catcher in the Rye", author: "J.D. Salinger", lang: "EN", pages: 277 },
    ]
  },
  {
    block: "Mundo Antiguo",
    books: [
      { id: 15, title: "La Odisea", author: "Homero", lang: "ES", pages: 480, note: "Gredos — trad. Pabón" },
      { id: 16, title: "La Ilíada", author: "Homero", lang: "ES", pages: 608, note: "Gredos — trad. Crespo Güemes" },
      { id: 17, title: "Metamorfosis", author: "Ovidio", lang: "ES", pages: 524 },
      { id: 18, title: "Eneida", author: "Virgilio", lang: "ES", pages: 442 },
      { id: 19, title: "Edipo Rey", author: "Sófocles", lang: "ES", pages: 80 },
      { id: 20, title: "Antígona", author: "Sófocles", lang: "ES", pages: 80 },
      { id: 21, title: "Medea", author: "Eurípides", lang: "ES", pages: 96 },
    ]
  },
  {
    block: "Literatura Española",
    books: [
      { id: 22, title: "La sombra del viento", author: "Carlos Ruiz Zafón", lang: "ES", pages: 565 },
      { id: 23, title: "Nada", author: "Carmen Laforet", lang: "ES", pages: 302 },
      { id: 24, title: "Don Quijote de la Mancha", author: "Miguel de Cervantes", lang: "ES", pages: 1250 },
    ]
  },
  {
    block: "Rusos",
    books: [
      { id: 25, title: "El maestro y Margarita", author: "Mijaíl Bulgákov", lang: "ES", pages: 480, note: "Empieza por este" },
      { id: 26, title: "Crimen y Castigo", author: "Fiódor Dostoievski", lang: "ES", pages: 671 },
      { id: 27, title: "Anna Karenina", author: "León Tolstói", lang: "ES", pages: 965 },
    ]
  },
  {
    block: "Franceses",
    books: [
      { id: 28, title: "El conde de Montecristo", author: "Alexandre Dumas", lang: "ES", pages: 1276, note: "Se lee como Netflix" },
      { id: 29, title: "Los miserables", author: "Victor Hugo", lang: "ES", pages: 1463 },
    ]
  },
  {
    block: "Filosofía Estoica",
    books: [
      { id: 30, title: "Meditaciones", author: "Marco Aurelio", lang: "ES", pages: 254, note: "Libro de cabecera, vuelve cada año" },
      { id: 31, title: "Cartas a Lucilio", author: "Séneca", lang: "ES", pages: 480 },
      { id: 32, title: "El Enchiridion", author: "Epicteto", lang: "ES", pages: 50, note: "50 páginas" },
    ]
  },
  {
    block: "Cima de la Lista",
    books: [
      { id: 33, title: "La Divina Comedia", author: "Dante Alighieri", lang: "ES", pages: 798, note: "El Everest" },
    ]
  },
];

const STORAGE_KEY = "reading_tracker_state";

const STATUS: Record<StatusKey, StatusMeta> = {
  pending: { label: "Pendiente", color: "#9c8c7a", bg: "transparent", border: "#9c8c7a" },
  reading: { label: "Leyendo", color: "#c8a96e", bg: "rgba(200,169,110,0.12)", border: "#c8a96e" },
  done: { label: "Leído ✓", color: "#5a8a6a", bg: "rgba(90,138,106,0.12)", border: "#5a8a6a" },
};

export default function ReadingTracker() {
  const [bookState, setBookState] = useState<Record<number, StatusKey>>({});
  const [filter, setFilter] = useState<StatusKey | "all">("all");
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [expandedBlocks, setExpandedBlocks] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    BOOKS.forEach(b => init[b.block] = true);
    return init;
  });

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setBookState(JSON.parse(raw) as Record<number, StatusKey>);
      }
    } catch (e) {
      // No saved state yet, start fresh
    } finally {
      setLoaded(true);
    }
  }, []);

  // Save to localStorage whenever bookState changes (after initial load)
  useEffect(() => {
    if (!loaded) return;
    setSaving(true);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookState));
    } catch (e) {
      console.error("Error saving:", e);
    } finally {
      const t = setTimeout(() => setSaving(false), 800);
      return () => clearTimeout(t);
    }
  }, [bookState, loaded]);

  const getStatus = (id: number): StatusKey => bookState[id] || "pending";

  const cycleStatus = (id: number) => {
    const current = getStatus(id);
    const next: StatusKey = current === "pending" ? "reading" : current === "reading" ? "done" : "pending";
    setBookState(prev => ({ ...prev, [id]: next }));
  };

  const allBooks = BOOKS.flatMap(b => b.books);
  const doneCount = allBooks.filter(b => getStatus(b.id) === "done").length;
  const readingCount = allBooks.filter(b => getStatus(b.id) === "reading").length;
  const total = allBooks.length;
  const pct = Math.round((doneCount / total) * 100);

  const toggleBlock = (block: string) => setExpandedBlocks(prev => ({ ...prev, [block]: !prev[block] }));

  const filteredBooks = (books: Book[]): Book[] => {
    if (filter === "all") return books;
    return books.filter(b => getStatus(b.id) === filter);
  };

  if (!loaded) {
    return (
      <div style={{
        minHeight: "100vh", background: "#1a1510", display: "flex",
        alignItems: "center", justifyContent: "center", color: "#9c8c7a",
        fontFamily: "Georgia, serif", fontStyle: "italic", fontSize: 16,
      }}>
        Cargando tu lista...
      </div>
    );
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#1a1510",
      color: "#e8dcc8",
      fontFamily: "'Georgia', 'Times New Roman', serif",
      padding: "0 0 60px 0",
    }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(180deg, #0e0b08 0%, #1a1510 100%)",
        borderBottom: "1px solid #3a2e22",
        padding: "40px 24px 32px",
        textAlign: "center",
      }}>
        <div style={{ fontSize: 11, letterSpacing: "0.25em", color: "#9c8c7a", textTransform: "uppercase", marginBottom: 12 }}>
          Lista Maestra
        </div>
        <h1 style={{
          fontSize: "clamp(22px, 5vw, 38px)",
          fontWeight: "normal",
          color: "#f0e6d0",
          margin: "0 0 6px",
          letterSpacing: "0.02em",
          fontStyle: "italic",
        }}>
          Clásicos que Leer Antes de Morir
        </h1>
        <div style={{ fontSize: 13, color: "#7a6e62", marginBottom: 6 }}>Arturo López Caramón · 2025–2028</div>

        {/* Save indicator */}
        <div style={{
          fontSize: 11, color: saving ? "#c8a96e" : "#3a3028",
          marginBottom: 20, fontFamily: "sans-serif",
          transition: "color 0.3s",
          letterSpacing: "0.05em",
        }}>
          {saving ? "● Guardando..." : "● Guardado"}
        </div>

        {/* Progress bar */}
        <div style={{ maxWidth: 480, margin: "0 auto 20px" }}>
          <div style={{
            height: 3, background: "#2e2418", borderRadius: 2,
            overflow: "hidden", marginBottom: 10,
          }}>
            <div style={{
              height: "100%", width: `${pct}%`,
              background: "linear-gradient(90deg, #c8a96e, #e8c98a)",
              borderRadius: 2, transition: "width 0.6s ease",
            }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#7a6e62" }}>
            <span>{doneCount} de {total} leídos</span>
            <span style={{ color: "#c8a96e" }}>{pct}%</span>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: "flex", justifyContent: "center", gap: 32, marginBottom: 28 }}>
          {[
            { n: doneCount, label: "Leídos", color: "#5a8a6a" },
            { n: readingCount, label: "Leyendo", color: "#c8a96e" },
            { n: total - doneCount - readingCount, label: "Pendientes", color: "#6a5e52" },
          ].map(s => (
            <div key={s.label} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 24, fontWeight: "bold", color: s.color, fontFamily: "sans-serif" }}>{s.n}</div>
              <div style={{ fontSize: 11, color: "#7a6e62", letterSpacing: "0.1em", textTransform: "uppercase" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
          {[
            { key: "all" as const, label: "Todos" },
            { key: "reading" as const, label: "Leyendo" },
            { key: "done" as const, label: "Leídos" },
            { key: "pending" as const, label: "Pendientes" },
          ].map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)} style={{
              padding: "5px 14px", borderRadius: 20, border: "1px solid",
              borderColor: filter === f.key ? "#c8a96e" : "#3a2e22",
              background: filter === f.key ? "rgba(200,169,110,0.15)" : "transparent",
              color: filter === f.key ? "#c8a96e" : "#7a6e62",
              fontSize: 12, cursor: "pointer", fontFamily: "sans-serif",
              letterSpacing: "0.05em", transition: "all 0.2s",
            }}>{f.label}</button>
          ))}
        </div>
      </div>

      {/* Book list */}
      <div style={{ maxWidth: 680, margin: "0 auto", padding: "0 16px" }}>
        {BOOKS.map((section, si) => {
          const visible = filteredBooks(section.books);
          if (filter !== "all" && visible.length === 0) return null;
          const expanded = expandedBlocks[section.block];
          const blockDone = section.books.filter(b => getStatus(b.id) === "done").length;

          return (
            <div key={section.block} style={{ marginTop: 32 }}>
              <button onClick={() => toggleBlock(section.block)} style={{
                width: "100%", display: "flex", alignItems: "center",
                justifyContent: "space-between", background: "none", border: "none",
                borderBottom: "1px solid #2e2418", padding: "0 0 10px",
                cursor: "pointer", color: "#e8dcc8", marginBottom: 4,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{
                    fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase",
                    color: "#c8a96e", fontFamily: "sans-serif",
                  }}>
                    {String(si + 1).padStart(2, "0")}
                  </span>
                  <span style={{ fontSize: 15, fontStyle: "italic" }}>{section.block}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 11, color: "#5a8a6a", fontFamily: "sans-serif" }}>
                    {blockDone}/{section.books.length}
                  </span>
                  <span style={{ color: "#4a3e32", fontSize: 12, fontFamily: "sans-serif" }}>
                    {expanded ? "▲" : "▼"}
                  </span>
                </div>
              </button>

              {expanded && (filter === "all" ? section.books : visible).map((book, bi) => {
                const status = getStatus(book.id);
                const s = STATUS[status];

                return (
                  <div key={book.id} style={{
                    display: "flex", alignItems: "center", gap: 14,
                    padding: "13px 12px", borderBottom: "1px solid #221c14",
                    background: bi % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent",
                    transition: "background 0.2s",
                  }}>
                    <span style={{
                      fontSize: 11, color: "#4a3e32", fontFamily: "sans-serif",
                      minWidth: 22, textAlign: "right",
                    }}>{book.id}</span>

                    <span style={{
                      fontSize: 9, letterSpacing: "0.1em",
                      color: book.lang === "EN" ? "#7a9aaa" : "#9a8a7a",
                      fontFamily: "sans-serif",
                      border: `1px solid ${book.lang === "EN" ? "#2a4a5a" : "#3a2e22"}`,
                      borderRadius: 3, padding: "1px 5px", minWidth: 24, textAlign: "center",
                    }}>{book.lang}</span>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontSize: 15,
                        color: status === "done" ? "#7a6e5a" : "#e8dcc8",
                        fontStyle: "italic",
                        textDecoration: status === "done" ? "line-through" : "none",
                        textDecorationColor: "#4a3e32",
                        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                      }}>{book.title}</div>
                      <div style={{ fontSize: 11, color: "#6a5e52", fontFamily: "sans-serif", marginTop: 2 }}>
                        {book.author}
                        {book.note && <span style={{ color: "#4a8a6a", marginLeft: 8 }}>· {book.note}</span>}
                      </div>
                    </div>

                    <button onClick={() => cycleStatus(book.id)} style={{
                      padding: "4px 10px", borderRadius: 12,
                      border: `1px solid ${s.border}`, background: s.bg, color: s.color,
                      fontSize: 11, cursor: "pointer", fontFamily: "sans-serif",
                      whiteSpace: "nowrap", transition: "all 0.2s", letterSpacing: "0.03em",
                    }}>{s.label}</button>
                  </div>
                );
              })}
            </div>
          );
        })}

        <div style={{ textAlign: "center", marginTop: 48, color: "#3a2e22", fontSize: 12, fontStyle: "italic" }}>
          Toca el estado de cada libro para actualizarlo · Pendiente → Leyendo → Leído
        </div>
      </div>
    </div>
  );
}
