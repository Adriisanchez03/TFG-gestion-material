import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import express from 'express';
import cors from 'cors';
import { pool } from './db';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
function autenticarToken(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      mensaje: 'Token no proporcionado'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const usuario = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    );

    req.usuario = usuario;
    next();

  } catch (error) {
    return res.status(403).json({
      mensaje: 'Token no válido o caducado'
    });
  }
}

function permitirRoles(...rolesPermitidos: string[]) {
  return (req: any, res: any, next: any) => {
    if (!req.usuario) {
      return res.status(401).json({
        mensaje: 'Usuario no autenticado'
      });
    }

    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        mensaje: 'No tiene permisos para realizar esta acción'
      });
    }

    next();
  };
}
// Comprobación del servidor
app.get('/', (req, res) => {
  res.json({
    mensaje: 'Backend del sistema de gestión de material funcionando'
  });
});

// 1. CONSULTORR TODOS LOS MATERIALES
app.get(
  '/api/materiales',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR', 'CONSULTOR'),
  async (req, res) => {  
  try {
    const resultado = await pool.query(
      'SELECT * FROM material ORDER BY id_material'
    );

    res.json(resultado.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: 'Error al CONSULTORr los materiales'
    });
  }
});

// 2. CONSULTORR UN MATERIAL POR SU ID
app.get(
  '/api/materiales/:id',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR', 'CONSULTOR'),
  async (req, res) => {
  try {
    const { id } = req.params;

    const resultado = await pool.query(
      'SELECT * FROM material WHERE id_material = $1',
      [id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        mensaje: 'Material no encontrado'
      });
    }

    res.json(resultado.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: 'Error al CONSULTORr el material'
    });
  }
});

// 3. CREAR UN MATERIAL
app.post(
  '/api/materiales',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const { nombre, categoria, descripcion, observaciones } = req.body;

      const resultado = await pool.query(
        `INSERT INTO material
         (nombre, categoria, descripcion, observaciones)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [nombre, categoria, descripcion, observaciones]
      );

      res.status(201).json(resultado.rows[0]);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al registrar el material'
      });
    }
  }
);
// 4. MODIFICAR UN MATERIAL
app.put(
  '/api/materiales/:id',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { nombre, categoria, descripcion, observaciones } = req.body;

      const resultado = await pool.query(
        `UPDATE material
         SET nombre = $1,
             categoria = $2,
             descripcion = $3,
             observaciones = $4
         WHERE id_material = $5
         RETURNING *`,
        [nombre, categoria, descripcion, observaciones, id]
      );

      if (resultado.rows.length === 0) {
        return res.status(404).json({
          mensaje: 'Material no encontrado'
        });
      }

      res.json(resultado.rows[0]);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al modificar el material'
      });
    }
  }
);

// 5. ELIMINAR UN MATERIAL
// 5. ELIMINAR UN MATERIAL
app.delete(
  '/api/materiales/:id',
  autenticarToken,
  permitirRoles('ADMIN'),
  async (req, res) => {
    try {
      const { id } = req.params;

      const resultado = await pool.query(
        'DELETE FROM material WHERE id_material = $1 RETURNING *',
        [id]
      );

      if (resultado.rows.length === 0) {
        return res.status(404).json({
          mensaje: 'Material no encontrado'
        });
      }

      res.json({
        mensaje: 'Material eliminado correctamente'
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al eliminar el material'
      });
    }
  }
);
app.get(
  '/api/ubicaciones',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR', 'CONSULTOR'),
  async (req, res) => {
  try {
    const resultado = await pool.query(
      'SELECT * FROM ubicacion ORDER BY id_ubicacion'
    );
    res.json(resultado.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al CONSULTORr las ubicaciones' });
  }
});
// CREAR UNA UBICACIÓN
app.post(
  '/api/ubicaciones',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const { zona, taquilla, descripcion } = req.body

      if (!zona || !taquilla) {
        return res.status(400).json({
          mensaje: 'La zona y la taquilla son obligatorias'
        })
      }

      const resultado = await pool.query(
        `
        INSERT INTO ubicacion (zona, taquilla, descripcion)
        VALUES ($1, $2, $3)
        RETURNING *
        `,
        [zona, taquilla, descripcion || null]
      )

      res.status(201).json(resultado.rows[0])

    } catch (error) {
      console.error(error)

      res.status(500).json({
        mensaje: 'Error al crear la ubicación'
      })
    }
  }
)
app.get(
  '/api/ubicaciones/:id',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR', 'CONSULTOR'),
  async (req, res) => {
  try {
    const { id } = req.params;

    const resultado = await pool.query(
      'SELECT * FROM ubicacion WHERE id_ubicacion = $1',
      [id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Ubicación no encontrada' });
    }

    res.json(resultado.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al CONSULTORr la ubicación' });
  }
});

app.get(
  '/api/ubicaciones',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR', 'CONSULTOR'),
  async (req, res) => {
  try {
    const { zona, taquilla, descripcion } = req.body;

    const resultado = await pool.query(
      `INSERT INTO ubicacion
       (zona, taquilla, descripcion)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [zona, taquilla, descripcion]
    );

    res.status(201).json(resultado.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al registrar la ubicación' });
  }
  }
);

app.put(
  '/api/ubicaciones/:id',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { zona, taquilla, descripcion } = req.body;

      const resultado = await pool.query(
        `UPDATE ubicacion
         SET zona = $1,
             taquilla = $2,
             descripcion = $3
         WHERE id_ubicacion = $4
         RETURNING *`,
        [zona, taquilla, descripcion, id]
      );

      if (resultado.rows.length === 0) {
        return res.status(404).json({
          mensaje: 'Ubicación no encontrada'
        });
      }

      res.json(resultado.rows[0]);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al modificar la ubicación'
      });
    }
  }
);

app.delete(
  '/api/ubicaciones/:id',
  autenticarToken,
  permitirRoles('ADMIN'),
  async (req, res) => {
    try {
      const { id } = req.params;

      const resultado = await pool.query(
        'DELETE FROM ubicacion WHERE id_ubicacion = $1 RETURNING *',
        [id]
      );

      if (resultado.rows.length === 0) {
        return res.status(404).json({
          mensaje: 'Ubicación no encontrada'
        });
      }

      res.json({
        mensaje: 'Ubicación eliminada correctamente'
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al eliminar la ubicación'
      });
    }
  }
);
app.get(
  '/api/secciones',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR', 'CONSULTOR'),
  async (req, res) => {
    try {
      const resultado = await pool.query(
        'SELECT * FROM seccion ORDER BY id_seccion'
      );

      res.json(resultado.rows);

    } catch (error) {
      console.error(error);

      res.status(500).json({
        mensaje: 'Error al CONSULTORr las secciones'
      });
    }
  }
);
app.get(
  '/api/personal',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR', 'CONSULTOR'),
  async (req, res) => {
    try {
      const resultado = await pool.query(
        'SELECT * FROM personal ORDER BY id_personal'
      );

      res.json(resultado.rows);

    } catch (error) {
      console.error(error);

      res.status(500).json({
        mensaje: 'Error al CONSULTORr el personal'
      });
    }
  }
);
app.post('/api/auth/login', async (req, res) => {
  try {
    const { nombre_usuario, password } = req.body;

    const resultado = await pool.query(
      `SELECT id_usuario, nombre_usuario, password_hash, rol, activo
       FROM usuario
       WHERE nombre_usuario = $1`,
      [nombre_usuario]
    );

    if (resultado.rows.length === 0) {
      return res.status(401).json({
        mensaje: 'Usuario o contraseña incorrectos'
      });
    }

    const usuario = resultado.rows[0];

    if (!usuario.activo) {
      return res.status(403).json({
        mensaje: 'Usuario desactivado'
      });
    }

    const passwordCorrecta = await bcrypt.compare(
      password,
      usuario.password_hash
    );

    if (!passwordCorrecta) {
      return res.status(401).json({
        mensaje: 'Usuario o contraseña incorrectos'
      });
    }

  const token = jwt.sign(
  {
    id_usuario: usuario.id_usuario,
    rol: usuario.rol
  },
  process.env.JWT_SECRET as string,
  { expiresIn: '8h' }

    );

    res.json({
      mensaje: 'Inicio de sesión correcto',
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre_usuario: usuario.nombre_usuario,
        rol: usuario.rol
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: 'Error al iniciar sesión'
    });
  }
});
app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
// =========================
// LOTES
// =========================

// CONSULTORR TODOS LOS LOTES
app.get(
  '/api/lotes',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR', 'CONSULTOR'),
  async (req, res) => {
  try {
    const resultado = await pool.query(`
      SELECT 
        l.id_lote,
        l.nombre,
        l.descripcion,
        l.estado,
        l.id_ubicacion,
        u.zona,
        u.taquilla,
        l.observaciones
      FROM lote l
      LEFT JOIN ubicacion u 
        ON l.id_ubicacion = u.id_ubicacion
      ORDER BY l.id_lote
    `);

    res.json(resultado.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: 'Error al CONSULTORr los lotes'
    });
  }
});


// CREAR UN LOTE
app.post(
  '/api/lotes',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const {
        nombre,
        descripcion,
        estado,
        id_ubicacion,
        observaciones
      } = req.body;

      const resultado = await pool.query(
        `INSERT INTO lote
        (nombre, descripcion, estado, id_ubicacion, observaciones)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *`,
        [
          nombre,
          descripcion,
          estado,
          id_ubicacion,
          observaciones
        ]
      );

      res.status(201).json(resultado.rows[0]);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al registrar el lote'
      });
    }
  }
);
// MODIFICAR UN LOTE
app.put(
  '/api/lotes/:id',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const { id } = req.params;

      const {
        nombre,
        descripcion,
        estado,
        id_ubicacion,
        observaciones
      } = req.body;

      const resultado = await pool.query(
        `UPDATE lote
         SET nombre = $1,
             descripcion = $2,
             estado = $3,
             id_ubicacion = $4,
             observaciones = $5
         WHERE id_lote = $6
         RETURNING *`,
        [
          nombre,
          descripcion,
          estado,
          id_ubicacion,
          observaciones,
          id
        ]
      );

      if (resultado.rows.length === 0) {
        return res.status(404).json({
          mensaje: 'Lote no encontrado'
        });
      }

      res.json(resultado.rows[0]);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al modificar el lote'
      });
    }
  }
);
// ELIMINAR UN LOTE
app.delete(
  '/api/lotes/:id',
  autenticarToken,
  permitirRoles('ADMIN'),
  async (req, res) => {
    try {
      const { id } = req.params;

      const resultado = await pool.query(
        `DELETE FROM lote
         WHERE id_lote = $1
         RETURNING *`,
        [id]
      );

      if (resultado.rows.length === 0) {
        return res.status(404).json({
          mensaje: 'Lote no encontrado'
        });
      }

      res.json({
        mensaje: 'Lote eliminado correctamente',
        lote: resultado.rows[0]
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al eliminar el lote'
      });
    }
  }
);
// =========================
// EXISTENCIAS
// =========================

// CONSULTORR EXISTENCIAS
app.get(
  '/api/existencias',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR', 'CONSULTOR'),
  async (req, res) => {
  try {
    const resultado = await pool.query(`
      SELECT
        e.id_existencia,
        e.id_material,
        m.nombre AS material,
        e.id_ubicacion,
        u.zona,
        u.taquilla,
        e.cantidad,
        e.observaciones
      FROM existencia e
      JOIN material m
        ON e.id_material = m.id_material
      JOIN ubicacion u
        ON e.id_ubicacion = u.id_ubicacion
      ORDER BY e.id_existencia
    `);

    res.json(resultado.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: 'Error al CONSULTORr las existencias'
    });
  }
});

// =========================
// MOVIMIENTOS
// =========================

// CONSULTORR TODOS LOS MOVIMIENTOS
app.get(
  '/api/movimientos',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR', 'CONSULTOR'),
  async (req, res) => {
  try {
    const resultado = await pool.query(`
      SELECT
        mov.id_movimiento,
        mov.id_material,
        m.nombre AS material,
        mov.tipo_movimiento,
        mov.cantidad,
        mov.id_ubicacion_origen,
        uo.zona AS zona_origen,
        uo.taquilla AS taquilla_origen,
        mov.id_ubicacion_destino,
        ud.zona AS zona_destino,
        ud.taquilla AS taquilla_destino,
        mov.fecha,
        mov.observaciones
      FROM movimiento mov
      JOIN material m
        ON mov.id_material = m.id_material
      LEFT JOIN ubicacion uo
        ON mov.id_ubicacion_origen = uo.id_ubicacion
      LEFT JOIN ubicacion ud
        ON mov.id_ubicacion_destino = ud.id_ubicacion
      ORDER BY mov.id_movimiento
    `);

    res.json(resultado.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: 'Error al CONSULTORr los movimientos'
    });
  }
});


// REGISTRAR UN MOVIMIENTO
// REGISTRAR UN MOVIMIENTO Y ACTUALIZAR EXISTENCIAS
app.post(
  '/api/movimientos',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {

    const cliente = await pool.connect();

    try {
      const {
        id_material,
        tipo_movimiento,
        cantidad,
        id_ubicacion_origen,
        id_ubicacion_destino,
        fecha,
        observaciones
      } = req.body;

      if (cantidad <= 0) {
        return res.status(400).json({
          mensaje: 'La cantidad debe ser mayor que cero'
        });
      }

      await cliente.query('BEGIN');

      // =========================
      // ENTRADA
      // =========================
      if (tipo_movimiento === 'ENTRADA') {

        if (!id_ubicacion_destino) {
          await cliente.query('ROLLBACK');

          return res.status(400).json({
            mensaje: 'Una entrada necesita una ubicación de destino'
          });
        }

        await cliente.query(
          `INSERT INTO existencia
            (id_material, id_ubicacion, cantidad)
           VALUES ($1, $2, $3)
           ON CONFLICT (id_material, id_ubicacion)
           DO UPDATE SET cantidad = existencia.cantidad + EXCLUDED.cantidad`,
          [
            id_material,
            id_ubicacion_destino,
            cantidad
          ]
        );
      }

      // =========================
      // SALIDA
      // =========================
      else if (tipo_movimiento === 'SALIDA') {

        if (!id_ubicacion_origen) {
          await cliente.query('ROLLBACK');

          return res.status(400).json({
            mensaje: 'Una salida necesita una ubicación de origen'
          });
        }

        const existencia = await cliente.query(
          `SELECT cantidad
           FROM existencia
           WHERE id_material = $1
             AND id_ubicacion = $2`,
          [
            id_material,
            id_ubicacion_origen
          ]
        );

        if (
          existencia.rows.length === 0 ||
          existencia.rows[0].cantidad < cantidad
        ) {
          await cliente.query('ROLLBACK');

          return res.status(400).json({
            mensaje: 'No hay cantidad suficiente disponible'
          });
        }

        await cliente.query(
          `UPDATE existencia
           SET cantidad = cantidad - $1
           WHERE id_material = $2
             AND id_ubicacion = $3`,
          [
            cantidad,
            id_material,
            id_ubicacion_origen
          ]
        );
      }

      // =========================
      // CAMBIO DE UBICACIÓN
      // =========================
      else if (tipo_movimiento === 'CAMBIO_UBICACION') {

        if (!id_ubicacion_origen || !id_ubicacion_destino) {
          await cliente.query('ROLLBACK');

          return res.status(400).json({
            mensaje:
              'Un cambio de ubicación necesita origen y destino'
          });
        }

        const existenciaOrigen = await cliente.query(
          `SELECT cantidad
           FROM existencia
           WHERE id_material = $1
             AND id_ubicacion = $2`,
          [
            id_material,
            id_ubicacion_origen
          ]
        );

        if (
          existenciaOrigen.rows.length === 0 ||
          existenciaOrigen.rows[0].cantidad < cantidad
        ) {
          await cliente.query('ROLLBACK');

          return res.status(400).json({
            mensaje:
              'No hay cantidad suficiente en la ubicación de origen'
          });
        }

        await cliente.query(
          `UPDATE existencia
           SET cantidad = cantidad - $1
           WHERE id_material = $2
             AND id_ubicacion = $3`,
          [
            cantidad,
            id_material,
            id_ubicacion_origen
          ]
        );

        await cliente.query(
          `INSERT INTO existencia
            (id_material, id_ubicacion, cantidad)
           VALUES ($1, $2, $3)
           ON CONFLICT (id_material, id_ubicacion)
           DO UPDATE SET cantidad = existencia.cantidad + EXCLUDED.cantidad`,
          [
            id_material,
            id_ubicacion_destino,
            cantidad
          ]
        );
      }

      else {
        await cliente.query('ROLLBACK');

        return res.status(400).json({
          mensaje: 'Tipo de movimiento no válido'
        });
      }

      // REGISTRAR EL MOVIMIENTO
      const resultado = await cliente.query(
        `INSERT INTO movimiento
        (
          id_material,
          tipo_movimiento,
          cantidad,
          id_ubicacion_origen,
          id_ubicacion_destino,
          fecha,
          observaciones
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
          id_material,
          tipo_movimiento,
          cantidad,
          id_ubicacion_origen,
          id_ubicacion_destino,
          fecha,
          observaciones
        ]
      );

      await cliente.query('COMMIT');

      res.status(201).json(resultado.rows[0]);

    } catch (error) {

      await cliente.query('ROLLBACK');

      console.error(error);

      res.status(500).json({
        mensaje: 'Error al registrar el movimiento'
      });

    } finally {

      cliente.release();

    }
  }
);
// =========================
// ARMAMENTO
// =========================

// CONSULTORR TODO EL ARMAMENTO
app.get(
  '/api/armamento',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR', 'CONSULTOR'),
  async (req, res) => {
  try {
    const resultado = await pool.query(`
      SELECT
        id_armamento,
        tipo,
        numero_serie,
        estado,
        disponibilidad,
        observaciones
      FROM armamento
      ORDER BY id_armamento
    `);

    res.json(resultado.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: 'Error al CONSULTORr el armamento'
    });
  }
});


// REGISTRAR ARMAMENTO
app.post(
  '/api/armamento',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const {
        tipo,
        numero_serie,
        estado,
        disponibilidad,
        observaciones
      } = req.body;

      const resultado = await pool.query(
        `INSERT INTO armamento
        (
          tipo,
          numero_serie,
          estado,
          disponibilidad,
          observaciones
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *`,
        [
          tipo,
          numero_serie,
          estado,
          disponibilidad,
          observaciones
        ]
      );

      res.status(201).json(resultado.rows[0]);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al registrar el armamento'
      });
    }
  }
);
// MODIFICAR ARMAMENTO
app.put(
  '/api/armamento/:id',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const { id } = req.params;

      const {
        tipo,
        numero_serie,
        estado,
        disponibilidad,
        observaciones
      } = req.body;

      const resultado = await pool.query(
        `UPDATE armamento
         SET tipo = $1,
             numero_serie = $2,
             estado = $3,
             disponibilidad = $4,
             observaciones = $5
         WHERE id_armamento = $6
         RETURNING *`,
        [
          tipo,
          numero_serie,
          estado,
          disponibilidad,
          observaciones,
          id
        ]
      );

      if (resultado.rows.length === 0) {
        return res.status(404).json({
          mensaje: 'Armamento no encontrado'
        });
      }

      res.json(resultado.rows[0]);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al modificar el armamento'
      });
    }
  }
);
// ELIMINAR ARMAMENTO
app.delete(
  '/api/armamento/:id',
  autenticarToken,
  permitirRoles('ADMIN'),
  async (req, res) => {
    try {
      const { id } = req.params;

      const resultado = await pool.query(
        `DELETE FROM armamento
         WHERE id_armamento = $1
         RETURNING *`,
        [id]
      );

      if (resultado.rows.length === 0) {
        return res.status(404).json({
          mensaje: 'Armamento no encontrado'
        });
      }

      res.json({
        mensaje: 'Armamento eliminado correctamente',
        armamento: resultado.rows[0]
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al eliminar el armamento'
      });
    }
  }
);
// =========================
// VEHÍCULOS
// =========================

// CONSULTORR TODOS LOS VEHÍCULOS
// CONSULTORR TODOS LOS VEHÍCULOS
app.get(
  '/api/vehiculos',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR', 'CONSULTOR'),
  async (req, res) => {
  try {
    const resultado = await pool.query(`
      SELECT
        id_vehiculo,
        tipo,
        matricula,
        estado_operativo,
        disponibilidad,
        observaciones
      FROM vehiculo
      ORDER BY id_vehiculo
    `);

    res.json(resultado.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: 'Error al CONSULTORr los vehículos'
    });
  }
});


// REGISTRAR VEHÍCULO
// REGISTRAR VEHÍCULO
app.post(
  '/api/vehiculos',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const {
        tipo,
        matricula,
        estado_operativo,
        disponibilidad,
        observaciones
      } = req.body;

      const resultado = await pool.query(
        `INSERT INTO vehiculo
        (
          tipo,
          matricula,
          estado_operativo,
          disponibilidad,
          observaciones
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *`,
        [
          tipo,
          matricula,
          estado_operativo,
          disponibilidad,
          observaciones
        ]
      );

      res.status(201).json(resultado.rows[0]);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al registrar el vehículo'
      });
    }
  }
);
// MODIFICAR VEHÍCULO
app.put(
  '/api/vehiculos/:id',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const { id } = req.params;

      const {
        tipo,
        matricula,
        estado_operativo,
        disponibilidad,
        observaciones
      } = req.body;

      const resultado = await pool.query(
        `UPDATE vehiculo
         SET tipo = $1,
             matricula = $2,
             estado_operativo = $3,
             disponibilidad = $4,
             observaciones = $5
         WHERE id_vehiculo = $6
         RETURNING *`,
        [
          tipo,
          matricula,
          estado_operativo,
          disponibilidad,
          observaciones,
          id
        ]
      );

      if (resultado.rows.length === 0) {
        return res.status(404).json({
          mensaje: 'Vehículo no encontrado'
        });
      }

      res.json(resultado.rows[0]);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al modificar el vehículo'
      });
    }
  }
);
// ELIMINAR VEHÍCULO
app.delete(
  '/api/vehiculos/:id',
  autenticarToken,
  permitirRoles('ADMIN'),
  async (req, res) => {
    try {
      const { id } = req.params;

      const resultado = await pool.query(
        `DELETE FROM vehiculo
         WHERE id_vehiculo = $1
         RETURNING *`,
        [id]
      );

      if (resultado.rows.length === 0) {
        return res.status(404).json({
          mensaje: 'Vehículo no encontrado'
        });
      }

      res.json({
        mensaje: 'Vehículo eliminado correctamente',
        vehiculo: resultado.rows[0]
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al eliminar el vehículo'
      });
    }
  }
);
// =========================
// ASIGNACIONES
// =========================

// CONSULTORR TODAS LAS ASIGNACIONES
app.get(
  '/api/asignaciones',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR', 'CONSULTOR'),
  async (req, res) => {
  try {
    const resultado = await pool.query(`
      SELECT
        a.id_asignacion,
        a.id_material,
        m.nombre AS material,
        a.id_armamento,
        ar.tipo AS armamento,
        a.id_personal,
        p.nombre AS nombre_personal,
        p.apellidos AS apellidos_personal,
        a.id_seccion,
        s.nombre AS seccion,
        a.fecha_asignacion,
        a.fecha_devolucion,
        a.estado,
        a.observaciones
      FROM asignacion a
      LEFT JOIN material m
        ON a.id_material = m.id_material
      LEFT JOIN armamento ar
        ON a.id_armamento = ar.id_armamento
      LEFT JOIN personal p
        ON a.id_personal = p.id_personal
      LEFT JOIN seccion s
        ON a.id_seccion = s.id_seccion
      ORDER BY a.id_asignacion
    `);

    res.json(resultado.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: 'Error al CONSULTORr las asignaciones'
    });
  }
});


// REGISTRAR UNA ASIGNACIÓN
app.post(
  '/api/asignaciones',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const {
        id_material,
        id_armamento,
        id_personal,
        id_seccion,
        fecha_asignacion,
        fecha_devolucion,
        estado,
        observaciones
      } = req.body;

      const resultado = await pool.query(
        `INSERT INTO asignacion
        (
          id_material,
          id_armamento,
          id_personal,
          id_seccion,
          fecha_asignacion,
          fecha_devolucion,
          estado,
          observaciones
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *`,
        [
          id_material,
          id_armamento,
          id_personal,
          id_seccion,
          fecha_asignacion,
          fecha_devolucion,
          estado,
          observaciones
        ]
      );

      res.status(201).json(resultado.rows[0]);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al registrar la asignación'
      });
    }
  }
);
// MODIFICAR UNA ASIGNACIÓN
app.put(
  '/api/asignaciones/:id',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const { id } = req.params;

      const {
        id_material,
        id_armamento,
        id_personal,
        id_seccion,
        fecha_asignacion,
        fecha_devolucion,
        estado,
        observaciones
      } = req.body;

      const resultado = await pool.query(
        `UPDATE asignacion
         SET id_material = $1,
             id_armamento = $2,
             id_personal = $3,
             id_seccion = $4,
             fecha_asignacion = $5,
             fecha_devolucion = $6,
             estado = $7,
             observaciones = $8
         WHERE id_asignacion = $9
         RETURNING *`,
        [
          id_material,
          id_armamento,
          id_personal,
          id_seccion,
          fecha_asignacion,
          fecha_devolucion,
          estado,
          observaciones,
          id
        ]
      );

      if (resultado.rows.length === 0) {
        return res.status(404).json({
          mensaje: 'Asignación no encontrada'
        });
      }

      res.json(resultado.rows[0]);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al modificar la asignación'
      });
    }
  }
);
// =========================
// CONTENIDO DE LOTES
// =========================

// CONSULTORR CONTENIDO DE LOS LOTES
app.get(
  '/api/contenido-lotes',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR', 'CONSULTOR'),
  async (req, res) => {
  try {
    const resultado = await pool.query(`
      SELECT
        cl.id_contenido_lote,
        cl.id_lote,
        l.nombre AS lote,
        cl.id_material,
        m.nombre AS material,
        cl.cantidad_prevista,
        cl.cantidad_actual,
        cl.observaciones
      FROM contenido_lote cl
      JOIN lote l
        ON cl.id_lote = l.id_lote
      JOIN material m
        ON cl.id_material = m.id_material
      ORDER BY cl.id_contenido_lote
    `);

    res.json(resultado.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: 'Error al CONSULTORr el contenido de los lotes'
    });
  }
});


// REGISTRAR MATERIAL EN UN LOTE
app.post(
  '/api/contenido-lotes',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const {
        id_lote,
        id_material,
        cantidad_prevista,
        cantidad_actual,
        observaciones
      } = req.body;

      const resultado = await pool.query(
        `INSERT INTO contenido_lote
        (
          id_lote,
          id_material,
          cantidad_prevista,
          cantidad_actual,
          observaciones
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *`,
        [
          id_lote,
          id_material,
          cantidad_prevista,
          cantidad_actual,
          observaciones
        ]
      );

      res.status(201).json(resultado.rows[0]);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al registrar el contenido del lote'
      });
    }
  }
);
// MODIFICAR CONTENIDO DE UN LOTE
app.put(
  '/api/contenido-lotes/:id',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const { id } = req.params;

      const {
        id_lote,
        id_material,
        cantidad_prevista,
        cantidad_actual,
        observaciones
      } = req.body;

      const resultado = await pool.query(
        `UPDATE contenido_lote
         SET id_lote = $1,
             id_material = $2,
             cantidad_prevista = $3,
             cantidad_actual = $4,
             observaciones = $5
         WHERE id_contenido_lote = $6
         RETURNING *`,
        [
          id_lote,
          id_material,
          cantidad_prevista,
          cantidad_actual,
          observaciones,
          id
        ]
      );

      if (resultado.rows.length === 0) {
        return res.status(404).json({
          mensaje: 'Contenido de lote no encontrado'
        });
      }

      res.json(resultado.rows[0]);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al modificar el contenido del lote'
      });
    }
  }
);
// =========================
// INCIDENCIAS
// =========================

// CONSULTORR TODAS LAS INCIDENCIAS
app.get(
  '/api/incidencias',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR', 'CONSULTOR'),
  async (req, res) => {
  try {
    const resultado = await pool.query(`
      SELECT
        i.id_incidencia,
        i.id_material,
        m.nombre AS material,
        i.id_armamento,
        ar.tipo AS armamento,
        i.id_vehiculo,
        v.tipo AS vehiculo,
        v.matricula,
        i.fecha,
        i.descripcion,
        i.estado,
        i.observaciones
      FROM incidencia i
      LEFT JOIN material m
        ON i.id_material = m.id_material
      LEFT JOIN armamento ar
        ON i.id_armamento = ar.id_armamento
      LEFT JOIN vehiculo v
        ON i.id_vehiculo = v.id_vehiculo
      ORDER BY i.id_incidencia
    `);

    res.json(resultado.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: 'Error al CONSULTORr las incidencias'
    });
  }
});


// REGISTRAR UNA INCIDENCIA
app.post(
  '/api/incidencias',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const {
        id_material,
        id_armamento,
        id_vehiculo,
        fecha,
        descripcion,
        estado,
        observaciones
      } = req.body;

      const resultado = await pool.query(
        `INSERT INTO incidencia
        (
          id_material,
          id_armamento,
          id_vehiculo,
          fecha,
          descripcion,
          estado,
          observaciones
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
          id_material,
          id_armamento,
          id_vehiculo,
          fecha,
          descripcion,
          estado,
          observaciones
        ]
      );

      res.status(201).json(resultado.rows[0]);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al registrar la incidencia'
      });
    }
  }
);
// MODIFICAR UNA INCIDENCIA
app.put(
  '/api/incidencias/:id',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const { id } = req.params;

      const {
        id_material,
        id_armamento,
        id_vehiculo,
        fecha,
        descripcion,
        estado,
        observaciones
      } = req.body;

      const resultado = await pool.query(
        `UPDATE incidencia
         SET id_material = $1,
             id_armamento = $2,
             id_vehiculo = $3,
             fecha = $4,
             descripcion = $5,
             estado = $6,
             observaciones = $7
         WHERE id_incidencia = $8
         RETURNING *`,
        [
          id_material,
          id_armamento,
          id_vehiculo,
          fecha,
          descripcion,
          estado,
          observaciones,
          id
        ]
      );

      if (resultado.rows.length === 0) {
        return res.status(404).json({
          mensaje: 'Incidencia no encontrada'
        });
      }

      res.json(resultado.rows[0]);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al modificar la incidencia'
      });
    }
  }
);
// =========================
// MANTENIMIENTOS
// =========================

// CONSULTORR TODOS LOS MANTENIMIENTOS
app.get(
  '/api/mantenimientos',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR', 'CONSULTOR'),
  async (req, res) => {
  try {
    const resultado = await pool.query(`
      SELECT
        mt.id_mantenimiento,
        mt.id_vehiculo,
        v.tipo AS vehiculo,
        v.matricula,
        mt.tipo,
        mt.fecha,
        mt.descripcion,
        mt.resultado,
        mt.observaciones
      FROM mantenimiento mt
      JOIN vehiculo v
        ON mt.id_vehiculo = v.id_vehiculo
      ORDER BY mt.id_mantenimiento
    `);

    res.json(resultado.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: 'Error al CONSULTORr los mantenimientos'
    });
  }
});


// REGISTRAR UN MANTENIMIENTO
app.post(
  '/api/mantenimientos',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const {
        id_vehiculo,
        tipo,
        fecha,
        descripcion,
        resultado,
        observaciones
      } = req.body;

      const resultadoCONSULTOR = await pool.query(
        `INSERT INTO mantenimiento
        (
          id_vehiculo,
          tipo,
          fecha,
          descripcion,
          resultado,
          observaciones
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
        [
          id_vehiculo,
          tipo,
          fecha,
          descripcion,
          resultado,
          observaciones
        ]
      );

      res.status(201).json(resultadoCONSULTOR.rows[0]);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al registrar el mantenimiento'
      });
    }
  }
);
// MODIFICAR UN MANTENIMIENTO
app.put(
  '/api/mantenimientos/:id',
  autenticarToken,
  permitirRoles('ADMIN', 'GESTOR'),
  async (req, res) => {
    try {
      const { id } = req.params;

      const {
        id_vehiculo,
        tipo,
        fecha,
        descripcion,
        resultado,
        observaciones
      } = req.body;

      const resultadoCONSULTOR = await pool.query(
        `UPDATE mantenimiento
         SET id_vehiculo = $1,
             tipo = $2,
             fecha = $3,
             descripcion = $4,
             resultado = $5,
             observaciones = $6
         WHERE id_mantenimiento = $7
         RETURNING *`,
        [
          id_vehiculo,
          tipo,
          fecha,
          descripcion,
          resultado,
          observaciones,
          id
        ]
      );

      if (resultadoCONSULTOR.rows.length === 0) {
        return res.status(404).json({
          mensaje: 'Mantenimiento no encontrado'
        });
      }

      res.json(resultadoCONSULTOR.rows[0]);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensaje: 'Error al modificar el mantenimiento'
      });
    }
  }
);