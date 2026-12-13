import { useEffect, useState } from 'react';
import { useAuth } from '../contexto/ContextoAuth';
import { useAlerta } from '../contexto/ContextoAlerta';
import {
  obtenerTodosLosUsuarios,
  cambiarRolUsuario,
  actualizarTituloAdmin,
  cambiarEstadoActivoUsuario,
} from '../servicios/servicioUsuarios';
import '../styles/adminTabla.css';
import '../styles/cargando.css';

function AdminUsuarios() {
  const { usuario } = useAuth();
  const { mostrarAlerta } = useAlerta();

  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [actualizandoId, setActualizandoId] = useState(null);

  const [titulosEditados, setTitulosEditados] = useState({});
  const [guardandoTituloId, setGuardandoTituloId] = useState(null);

  useEffect(() => {
    obtenerTodosLosUsuarios()
      .then((resultado) => setUsuarios(resultado))
      .catch((error) => {
        console.error('Error al traer usuarios:', error.message);
        setError('No se pudieron cargar los usuarios.');
      })
      .finally(() => setCargando(false));
  }, []);

  async function manejarCambiarRol(usuarioFila) {
    const nuevoRol = usuarioFila.rol === 'admin' ? 'usuario' : 'admin';
    setActualizandoId(usuarioFila.id);

    try {
      await cambiarRolUsuario(usuarioFila.id, nuevoRol);
      setUsuarios((actuales) =>
        actuales.map((fila) =>
          fila.id === usuarioFila.id ? { ...fila, rol: nuevoRol } : fila
        )
      );
      mostrarAlerta(
        `${usuarioFila.nombre} ahora es ${nuevoRol === 'admin' ? 'admin' : 'usuario'}.`,
        'exito'
      );
    } catch (error) {
      console.error('Error al cambiar rol:', error.message);
      mostrarAlerta('No se pudo cambiar el rol.', 'error');
    } finally {
      setActualizandoId(null);
    }
  }

  async function manejarGuardarTitulo(fila) {
    const nuevoTitulo = (titulosEditados[fila.id] ?? fila.titulo_admin ?? '').trim();
    setGuardandoTituloId(fila.id);

    try {
      await actualizarTituloAdmin(fila.id, nuevoTitulo);
      setUsuarios((actuales) =>
        actuales.map((f) => (f.id === fila.id ? { ...f, titulo_admin: nuevoTitulo || null } : f))
      );
      mostrarAlerta('Título actualizado.', 'exito');
    } catch (error) {
      console.error('Error al actualizar título:', error.message);
      mostrarAlerta('No se pudo actualizar el título.', 'error');
    } finally {
      setGuardandoTituloId(null);
    }
  }

  async function manejarCambiarEstado(usuarioFila) {
    const nuevoEstado = !usuarioFila.activo;
    setActualizandoId(usuarioFila.id);

    try {
      await cambiarEstadoActivoUsuario(usuarioFila.id, nuevoEstado);
      setUsuarios((actuales) =>
        actuales.map((fila) =>
          fila.id === usuarioFila.id ? { ...fila, activo: nuevoEstado } : fila
        )
      );
      mostrarAlerta(
        `${usuarioFila.nombre} fue ${nuevoEstado ? 'habilitado' : 'deshabilitado'}.`,
        nuevoEstado ? 'exito' : 'info'
      );
    } catch (error) {
      console.error('Error al cambiar estado:', error.message);
      mostrarAlerta('No se pudo cambiar el estado.', 'error');
    } finally {
      setActualizandoId(null);
    }
  }

  return (
    <div className="admin-panel">
      <h1>Admin: Usuarios</h1>
      <p className="admin-panel-ayuda">
        Promové o degradá usuarios entre los roles "usuario" y "admin". No se
        muestra el email: solo vive en la sesión de Supabase Auth, no en la
        tabla `usuarios` que puede leer el panel.
      </p>

      {cargando && <p className="cargando">Cargando usuarios...</p>}
      {error && <p className="formulario-simple-error">{error}</p>}

      {!cargando && !error && (
        <div className="admin-tabla-envoltorio">
        <table className="admin-tabla">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Rol</th>
              <th>Título</th>
              <th>Estado</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((fila) => {
              const esUsuarioActual = fila.id === usuario?.id;
              const bloqueadoPorProteccion = fila.protegido && !esUsuarioActual;
              const valorTitulo = titulosEditados[fila.id] ?? fila.titulo_admin ?? '';
              return (
                <tr key={fila.id}>
                  <td>
                    {fila.nombre || '—'}
                    {esUsuarioActual && ' (vos)'}
                    {fila.protegido && ' 🔒'}
                  </td>
                  <td>{fila.rol}</td>
                  <td>
                    <div className="admin-tabla-titulo">
                      <input
                        type="text"
                        value={valorTitulo}
                        placeholder="Sin título"
                        disabled={bloqueadoPorProteccion}
                        onChange={(evento) =>
                          setTitulosEditados((actuales) => ({
                            ...actuales,
                            [fila.id]: evento.target.value,
                          }))
                        }
                      />
                      <button
                        type="button"
                        disabled={guardandoTituloId === fila.id || bloqueadoPorProteccion}
                        onClick={() => manejarGuardarTitulo(fila)}
                      >
                        {guardandoTituloId === fila.id ? 'Guardando...' : 'Guardar'}
                      </button>
                    </div>
                  </td>
                  <td>
                    <span
                      className={
                        fila.activo ? 'admin-tabla-estado-activo' : 'admin-tabla-estado-inactivo'
                      }
                    >
                      {fila.activo ? 'Activo' : 'Deshabilitado'}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      disabled={esUsuarioActual || fila.protegido || actualizandoId === fila.id}
                      onClick={() => manejarCambiarRol(fila)}
                      title={
                        fila.protegido
                          ? 'Admin protegido: no se puede modificar'
                          : esUsuarioActual
                            ? 'No podés cambiar tu propio rol'
                            : undefined
                      }
                    >
                      {fila.rol === 'admin' ? 'Bajar a usuario' : 'Subir a admin'}
                    </button>
                    <button
                      type="button"
                      className="admin-tabla-boton-estado"
                      disabled={esUsuarioActual || fila.protegido || actualizandoId === fila.id}
                      onClick={() => manejarCambiarEstado(fila)}
                      title={
                        fila.protegido
                          ? 'Admin protegido: no se puede modificar'
                          : esUsuarioActual
                            ? 'No podés deshabilitar tu propia cuenta'
                            : undefined
                      }
                    >
                      {fila.activo ? 'Deshabilitar' : 'Habilitar'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      )}
    </div>
  );
}

export default AdminUsuarios;