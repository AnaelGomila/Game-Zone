import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { obtenerJuegos } from '../servicios/servicioRawg';
import { obtenerJuegosLocalesPublicos } from '../servicios/servicioSugerencias';
import { adaptarJuegoLocal } from '../servicios/adaptadorJuegoLocal';
import TarjetaJuego from '../components/TarjetaJuego';
import '../styles/catalogo.css';
import '../styles/cargando.css';


const ORDEN_POR_RATING_HABILITADO = false;

function Catalogo() {
  const [searchParams, setSearchParams] = useSearchParams();

  const busqueda = searchParams.get('busqueda') || '';
  
  const orden =
    ORDEN_POR_RATING_HABILITADO && searchParams.get('orden') === 'rating'
      ? 'rating'
      : 'popular';
  const generoId = searchParams.get('genero') || '';
  const pagina = Number(searchParams.get('pagina')) || 1;

  const [juegos, setJuegos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [hayPaginaSiguiente, setHayPaginaSiguiente] = useState(false);
  const [hayPaginaAnterior, setHayPaginaAnterior] = useState(false);

  const [juegosComunidad, setJuegosComunidad] = useState([]);
  const [cargandoComunidad, setCargandoComunidad] = useState(true);

  useEffect(() => {
    obtenerJuegosLocalesPublicos()
      .then((resultado) => setJuegosComunidad(resultado))
      .catch((error) =>
        console.error('Error al traer juegos de la comunidad:', error.message)
      )
      .finally(() => setCargandoComunidad(false));
  }, []);

  useEffect(() => {
    setCargando(true);
    setError('');

    obtenerJuegos({ pagina, busqueda, orden, generoId })
      .then((resultado) => {
        setJuegos(resultado.juegos);
        setHayPaginaSiguiente(resultado.hayPaginaSiguiente);
        setHayPaginaAnterior(resultado.hayPaginaAnterior);
      })
      .catch((error) => {
        console.error('Error al traer juegos de RAWG:', error.message);

        const pareceLimiteDePedidos = error instanceof TypeError;
        setError(
          pareceLimiteDePedidos
            ? 'RAWG no respondió el pedido (puede ser el límite de pedidos por segundo). Esperá unos segundos y probá de nuevo.'
            : 'No se pudieron cargar los juegos. Probá de nuevo más tarde.'
        );
      })
      .finally(() => setCargando(false));
  }, [pagina, busqueda, orden, generoId]);

  function actualizarParametro(clave, valor) {
    const nuevos = new URLSearchParams(searchParams);
    if (valor) {
      nuevos.set(clave, valor);
    } else {
      nuevos.delete(clave);
    }
  
    if (clave !== 'pagina') {
      nuevos.delete('pagina');
    }
    setSearchParams(nuevos);
  }

  function limpiarBusqueda() {
    actualizarParametro('busqueda', '');
  }

  function irAPagina(nuevaPagina) {
    const nuevos = new URLSearchParams(searchParams);
    nuevos.set('pagina', String(nuevaPagina));
    setSearchParams(nuevos);
  }

  const juegosComunidadFiltrados = busqueda
    ? juegosComunidad.filter((sugerencia) =>
        sugerencia.nombre_juego.toLowerCase().includes(busqueda.toLowerCase())
      )
    : juegosComunidad;

  const juegosComunidadAdaptados = juegosComunidadFiltrados.map(adaptarJuegoLocal);

  return (
    <div className="catalogo">
      <h1>Catálogo de juegos</h1>

      {ORDEN_POR_RATING_HABILITADO && (
        <div className="catalogo-filtros">
          <label>
            Ordenar por
            <select value={orden} onChange={(evento) => actualizarParametro('orden', evento.target.value)}>
              <option value="popular">Más popular</option>
              <option value="rating">Mejor calificados</option>
            </select>
          </label>
        </div>
      )}

      {busqueda && !cargando && !error && (
        <p className="catalogo-resultado-busqueda">
          Resultados para "{busqueda}"{' '}
          <button type="button" className="catalogo-limpiar-busqueda" onClick={limpiarBusqueda}>
            Ver todos
          </button>
        </p>
      )}

      {cargando && <p className="cargando">Cargando juegos...</p>}
      {error && <p className="catalogo-error">{error}</p>}

      {!cargando && !error && (
        <>
          {juegos.length === 0 ? (
            <p className="catalogo-sin-resultados">
              No se encontraron juegos con estos filtros.
            </p>
          ) : (
            <div className="catalogo-grid">
              {juegos.map((juego) => (
                <TarjetaJuego key={juego.id} juego={juego} />
              ))}
            </div>
          )}

          {(hayPaginaAnterior || hayPaginaSiguiente) && (
            <div className="catalogo-paginacion">
              <button
                type="button"
                disabled={!hayPaginaAnterior || cargando}
                onClick={() => irAPagina(pagina - 1)}
              >
                ← Anterior
              </button>
              <span>Página {pagina}</span>
              <button
                type="button"
                disabled={!hayPaginaSiguiente || cargando}
                onClick={() => irAPagina(pagina + 1)}
              >
                Siguiente →
              </button>
            </div>
          )}
        </>
      )}

      {!cargandoComunidad && juegosComunidadAdaptados.length > 0 && (
        <div className="catalogo-comunidad" id="comunidad">
          <h2>Agregados por la comunidad</h2>
          <div className="catalogo-grid">
            {juegosComunidadAdaptados.map((juego) => (
              <TarjetaJuego key={juego.id} juego={juego} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Catalogo;