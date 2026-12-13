import { supabase } from './supabaseClient';

export async function obtenerTodosLosUsuarios() {
  const { data, error } = await supabase
    .from('usuarios')
    .select('id, nombre, rol, titulo_admin, activo, protegido')
    .order('nombre', { ascending: true });

  if (error) {
    throw new Error(`Error al traer los usuarios: ${error.message}`);
  }

  return data;
}

export async function cambiarRolUsuario(id, nuevoRol) {
  const { error } = await supabase.from('usuarios').update({ rol: nuevoRol }).eq('id', id);

  if (error) {
    throw new Error(`Error al cambiar el rol: ${error.message}`);
  }
}

export async function actualizarPerfilPropio(usuarioId, cambios) {
  const { error } = await supabase.from('usuarios').update(cambios).eq('id', usuarioId);

  if (error) {
    throw new Error(`Error al actualizar el perfil: ${error.message}`);
  }
}

export async function obtenerUsuarioPorId(id) {
  const { data, error } = await supabase
    .from('usuarios')
    .select(
      'id, nombre, nickname, nacionalidad, rol, avatar_url, portada_url, redes_sociales, titulo_admin, color_texto'
    )
    .eq('id', id)
    .single();

  if (error) {
    throw new Error(`Error al traer el perfil: ${error.message}`);
  }

  return data;
}

export async function actualizarTituloAdmin(id, titulo) {
  const { error } = await supabase
    .from('usuarios')
    .update({ titulo_admin: titulo || null })
    .eq('id', id);

  if (error) {
    throw new Error(`Error al actualizar el título: ${error.message}`);
  }
}

export async function buscarUsuarios(texto) {
  const { data, error } = await supabase
    .from('usuarios')
    .select('id, nombre, nickname, avatar_url')
    .or(`nombre.ilike.%${texto}%,nickname.ilike.%${texto}%`)
    .limit(6);

  if (error) {
    throw new Error(`Error al buscar usuarios: ${error.message}`);
  }

  return data;
}

export async function cambiarEstadoActivoUsuario(id, activo) {
  const { error } = await supabase.from('usuarios').update({ activo }).eq('id', id);

  if (error) {
    throw new Error(`Error al cambiar el estado del usuario: ${error.message}`);
  }
}