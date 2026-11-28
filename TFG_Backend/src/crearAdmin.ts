import bcrypt from 'bcryptjs';
import { pool } from './db';

async function crearUsuarios() {
  try {
    const hashGestor = await bcrypt.hash('Gestor1234!', 10);
    const hashCONSULTOR = await bcrypt.hash('CONSULTOR1234!', 10);

    await pool.query(
      `INSERT INTO usuario
       (nombre_usuario, password_hash, rol, activo)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (nombre_usuario) DO NOTHING`,
      ['gestor', hashGestor, 'GESTOR', true]
    );

    await pool.query(
      `INSERT INTO usuario
       (nombre_usuario, password_hash, rol, activo)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (nombre_usuario) DO NOTHING`,
      ['CONSULTOR', hashCONSULTOR, 'CONSULTOR', true]
    );

    console.log('Usuarios GESTOR y CONSULTOR creados correctamente');

  } catch (error) {
    console.error('Error al crear los usuarios:', error);
  } finally {
    await pool.end();
  }
}

crearUsuarios();