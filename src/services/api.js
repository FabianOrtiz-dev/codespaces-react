const API_URL = "https://jsonplaceholder.typicode.com/albums";

export async function fetchAlbums({ signal, timeoutMs = 8000 } = {}) {
  // Timeout + AbortController (patrón limpio)
  const controller = new AbortController();

  // si recibimos signal externo, conectarlo
  const externalSignal = signal;

  const timeoutId = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    // combinar abort externo + interno
    const res = await fetch(API_URL, {
      signal: externalSignal ?? controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Error HTTP ${res.status}: no se pudieron cargar los álbumes.`);
    }

    return await res.json();
  } catch (err) {
    // Mejor mensaje
    if (err?.name === "AbortError") {
      throw new Error("La solicitud tardó demasiado o fue cancelada.");
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}
