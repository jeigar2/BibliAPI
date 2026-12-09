import { useEffect, useState } from 'react';
import { BibliaInfoClient, LibroInfo } from './lib/bibliaInfo';
import { buscarVersiculos, VersiculoItem } from './lib/buscarVersiculos';

const bibliaClient = new BibliaInfoClient();

const EJEMPLOS = ['Gn 1, 1-5', 'Sal 23', '1 Co 1, 3-6', 'Jn 3, 16'];

export function App() {
  const [referencia, setReferencia] = useState('Gn 1, 1-5');
  const [libros, setLibros] = useState<LibroInfo[]>([]);
  const [testamento, setTestamento] = useState<'TODOS' | 'AT' | 'NT'>('TODOS');
  const [resultado, setResultado] = useState<{
    libro: LibroInfo;
    capitulo: number;
    versiculos: VersiculoItem[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    bibliaClient
      .cargar()
      .then(() => {
        setLibros(bibliaClient.obtenerTodosLibros());
        return ejecutarBusqueda('Gn 1, 1-5');
      })
      .catch((err) => setError(String(err)));
  }, []);

  async function ejecutarBusqueda(refTexto: string) {
    setCargando(true);
    setError(null);
    try {
      const res = await buscarVersiculos(refTexto, bibliaClient);
      if ('error' in res && res.error) {
        setError(res.error);
        setResultado(null);
      } else if ('libro' in res) {
        setResultado(res);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error inesperado');
      setResultado(null);
    } finally {
      setCargando(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (referencia.trim()) {
      ejecutarBusqueda(referencia);
    }
  }

  const librosFiltrados = libros.filter(
    (l) => testamento === 'TODOS' || l.testamento === testamento
  );

  return (
    <div className="container">
      <header className="header">
        <h1>BibliAPI</h1>
        <p>Consulta bíblica 100% estática en el navegador</p>
      </header>

      <form onSubmit={handleSubmit} className="search-form">
        <input
          type="text"
          value={referencia}
          onChange={(e) => setReferencia(e.target.value)}
          placeholder="Ej: Gn 1, 1-5 | Sal 23 | 1 Co 1, 3-6"
          aria-label="Referencia bíblica"
        />
        <button type="submit" disabled={cargando}>
          {cargando ? 'Buscando...' : 'Buscar'}
        </button>
      </form>

      <div className="ejemplos">
        <span>Ejemplos:</span>
        {EJEMPLOS.map((ej) => (
          <button
            key={ej}
            type="button"
            className="chip"
            onClick={() => {
              setReferencia(ej);
              ejecutarBusqueda(ej);
            }}
          >
            {ej}
          </button>
        ))}
      </div>

      {error && <div className="error">{error}</div>}

      {resultado && (
        <section className="resultado">
          <h2>
            {resultado.libro.nombre} {resultado.capitulo}{' '}
            <span className="badge">{resultado.libro.testamento}</span>
          </h2>
          <div className="versiculos">
            {resultado.versiculos.map((v, idx) => (
              <p key={idx} className="versiculo">
                {v.texto}
              </p>
            ))}
          </div>
        </section>
      )}

      <section className="libros-section">
        <div className="libros-header">
          <h3>Libros ({librosFiltrados.length})</h3>
          <div className="filtros">
            {(['TODOS', 'AT', 'NT'] as const).map((t) => (
              <button
                key={t}
                type="button"
                className={testamento === t ? 'activo' : ''}
                onClick={() => setTestamento(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="libros-grid">
          {librosFiltrados.map((l) => (
            <button
              key={l.abreviatura}
              type="button"
              className="libro-card"
              onClick={() => {
                const ref = `${l.abreviatura} 1`;
                setReferencia(ref);
                ejecutarBusqueda(ref);
              }}
            >
              <strong>{l.nombre}</strong>
              <span>
                {l.abreviatura} · {l.totalCapitulos} cap.
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export default App;
