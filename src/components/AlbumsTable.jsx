import { useEffect, useMemo, useState, useCallback } from "react";
import { fetchAlbums } from "../services/api";

function SkeletonTable({ rows = 10 }) {
  return (
    <div className="skeletonWrap">
      <div className="skeletonHeader" />
      {Array.from({ length: rows }).map((_, i) => (
        <div className="skeletonRow" key={i}>
          <div className="skeletonCell small" />
          <div className="skeletonCell" />
          <div className="skeletonCell small" />
        </div>
      ))}
    </div>
  );
}

export default function AlbumsTable({ onLogout }) {
  const PAGE_SIZE = 10;

  const [albums, setAlbums] = useState([]);
  const [loadingAlbums, setLoadingAlbums] = useState(false);
  const [albumsError, setAlbumsError] = useState("");

  // requisito: 10 iniciales, luego +10 acumulativo
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // búsqueda
  const [query, setQuery] = useState("");

  const loadAlbums = useCallback(async (signal) => {
    try {
      setLoadingAlbums(true);
      setAlbumsError("");

      const data = await fetchAlbums({ signal, timeoutMs: 8000 });
      setAlbums(data);
      setVisibleCount(PAGE_SIZE);
    } catch (e) {
      setAlbumsError(e?.message || "Ocurrió un error cargando los datos.");
    } finally {
      setLoadingAlbums(false);
    }
  }, []);

  // ✅ Cargar albums al iniciar + AbortController cleanup
  useEffect(() => {
    const controller = new AbortController();
    loadAlbums(controller.signal);
    return () => controller.abort();
  }, [loadAlbums]);

  const filteredAlbums = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return albums;
    return albums.filter((a) => a.title.toLowerCase().includes(q));
  }, [albums, query]);

  const visibleAlbums = useMemo(() => {
    return filteredAlbums.slice(0, visibleCount);
  }, [filteredAlbums, visibleCount]);

  const canLoadMore = visibleCount < filteredAlbums.length;
  const isLoadMoreDisabled = loadingAlbums || !!albumsError || !canLoadMore;

  const handleLoadMore = useCallback(() => {
    setVisibleCount((c) => Math.min(c + PAGE_SIZE, filteredAlbums.length));
  }, [filteredAlbums.length]);

  const handleQueryChange = useCallback((v) => {
    setQuery(v);
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleRetry = useCallback(() => {
    const controller = new AbortController();
    loadAlbums(controller.signal);
  }, [loadAlbums]);

  return (
    <div className="card">
      <div className="headerRow">
        <div>
          <h1 className="title">Álbumes</h1>
          <p className="subtitle">Listado de álbumes</p>
        </div>

        <button className="btnSecondary" onClick={onLogout}>
          Cerrar sesión
        </button>
      </div>

      {/* barra de búsqueda */}
      <div className="toolbar">
        <div className="searchBox">
          <label className="label" style={{ margin: 0 }}>
            Buscar por título
            <input
              className="input"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Ej: sunt, quidem..."
              disabled={loadingAlbums || !!albumsError}
            />
          </label>

          <div className="muted" style={{ marginTop: 6 }}>
            Resultados: <strong>{filteredAlbums.length}</strong>
          </div>
        </div>
      </div>

      {/* ✅ LOADING PRO: skeleton */}
      {loadingAlbums ? <SkeletonTable rows={10} /> : null}

      {/* ✅ Error con retry */}
      {albumsError ? (
        <div className="alert">
          {albumsError}
          <div style={{ marginTop: 10, display: "flex", gap: 10 }}>
            <button className="btn" onClick={handleRetry}>
              Reintentar
            </button>
          </div>
        </div>
      ) : null}

      {!loadingAlbums && !albumsError ? (
        <>
          <div className="tableWrap">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: 80 }}>ID</th>
                  <th>Título</th>
                  <th style={{ width: 90 }}>User</th>
                </tr>
              </thead>
              <tbody>
                {visibleAlbums.map((a) => (
                  <tr key={a.id}>
                    <td>{a.id}</td>
                    <td>{a.title}</td>
                    <td>{a.userId}</td>
                  </tr>
                ))}

                {visibleAlbums.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="emptyRow">
                      No hay resultados con ese filtro.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          <div className="footerRow">
            <span className="muted">
              Mostrando <strong>{visibleAlbums.length}</strong> de{" "}
              <strong>{filteredAlbums.length}</strong>
            </span>

            <div className="rightActions">
              {!canLoadMore && filteredAlbums.length > 0 ? (
                <span className="badgeOk">No hay más registros</span>
              ) : null}

              <button
                className="btn"
                onClick={handleLoadMore}
                disabled={isLoadMoreDisabled}
                title={
                  loadingAlbums
                    ? "Cargando..."
                    : albumsError
                    ? "Hay un error, reintenta."
                    : !canLoadMore
                    ? "No hay más registros"
                    : "Cargar 10 más"
                }
              >
                Ver más
              </button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
