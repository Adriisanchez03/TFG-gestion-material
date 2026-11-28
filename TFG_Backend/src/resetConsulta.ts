import bcrypt from 'bcryptjs';
import { pool } from './db';

async function resetCONSULTOR() {
  try {
    const nuevaPassword = 'Admin1234';

    const passwordHash = await bcrypt.hash(nuevaPassword, 10);

    const resultado = await pool.query(
      `
      UPDATE usuario
      SET password_hash = $1
      WHERE nombre_usuario = $2
      RETURNING id_usuario, nombre_usuario, rol, activo
      `,
      [passwordHash, 'admin']
    );

    if (resultado.rowCount === 0) {
      console.log('No se encontró el usuario CONSULTOR');
    } else {
      console.log('Contraseña actualizada correctamente:');
      console.log(resultado.rows[0]);
    }

  } catch (error) {
    console.error('Error al actualizar la contraseña:', error);
  } finally {
    await pool.end();
  }
}

resetCONSULTOR();