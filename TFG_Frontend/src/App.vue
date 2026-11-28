<script setup lang="ts">

import { ref, watch } from 'vue'

const nombreUsuario = ref('')
const password = ref('')
const mostrarContrasena = ref(false)
const mensajeError = ref('')
const sesionIniciada = ref(false)
const rolUsuario = ref('')
const mostrarFormularioMaterial = ref(false)
const materialEditando = ref<Material | null>(null)
  const materialPendienteEliminar = ref<Material | null>(null)

function pedirEliminarMaterial(material: Material) {
  materialPendienteEliminar.value = material
}
  const mensajeApp = ref('')
const tipoMensaje = ref<'ok' | 'error'>('ok')
let temporizadorMensaje: ReturnType<typeof setTimeout> | null = null

watch(mensajeApp, (nuevoMensaje) => {
  if (temporizadorMensaje !== null) {
    clearTimeout(temporizadorMensaje)
  }

  if (nuevoMensaje) {
    temporizadorMensaje = setTimeout(() => {
      mensajeApp.value = ''
    }, 4000)
  }
})
const mostrarFormularioUbicacion = ref(false)
const ubicacionPendienteEliminar = ref<Ubicacion | null>(null)
function pedirEliminarUbicacion(ubicacion: Ubicacion) {
  ubicacionPendienteEliminar.value = ubicacion
}

async function confirmarEliminarUbicacion() {
  if (!ubicacionPendienteEliminar.value) return

  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch(
      `/api/ubicaciones/${ubicacionPendienteEliminar.value.id_ubicacion}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const datos = await respuesta.json()

    if (!respuesta.ok) {
      mensajeApp.value =
        datos.mensaje || 'No se pudo eliminar la ubicación'
      tipoMensaje.value = 'error'
      ubicacionPendienteEliminar.value = null
      return
    }

    mensajeApp.value = 'Ubicación eliminada correctamente'
    tipoMensaje.value = 'ok'

    ubicacionPendienteEliminar.value = null

    await cargarUbicaciones()

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al conectar con el servidor'
    tipoMensaje.value = 'error'
  }
}
const nuevaUbicacion = ref({
  zona: '',
  taquilla: '',
  descripcion: ''
})
const ubicacionEditando = ref<Ubicacion | null>(null)

function editarUbicacion(ubicacion: Ubicacion) {
  ubicacionEditando.value = { ...ubicacion }
}
async function guardarCambiosUbicacion() {
  if (!ubicacionEditando.value) return

  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch(
      `/api/ubicaciones/${ubicacionEditando.value.id_ubicacion}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          zona: ubicacionEditando.value.zona,
          taquilla: ubicacionEditando.value.taquilla,
          descripcion: ubicacionEditando.value.descripcion,
        }),
      }
    )

    const datos = await respuesta.json()

    if (!respuesta.ok) {
      mensajeApp.value = datos.mensaje || 'No se pudo modificar la ubicación'
      tipoMensaje.value = 'error'
      return
    }

    mensajeApp.value = 'Ubicación modificada correctamente'
    tipoMensaje.value = 'ok'

    ubicacionEditando.value = null

    await cargarUbicaciones()

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al conectar con el servidor'
    tipoMensaje.value = 'error'
  }
}
function editarMaterial(material: Material) {
  materialEditando.value = { ...material }
}
async function guardarCambiosMaterial() {
  if (!materialEditando.value) return

  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch(
      `/api/materiales/${materialEditando.value.id_material}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nombre: materialEditando.value.nombre,
          categoria: materialEditando.value.categoria,
          descripcion: materialEditando.value.descripcion,
          observaciones: materialEditando.value.observaciones,
        }),
      }
    )

    const datos = await respuesta.json()

    if (!respuesta.ok) {
      mensajeApp.value = datos.mensaje || 'No se pudo modificar el material'
tipoMensaje.value = 'error'
      return
    }

    mensajeApp.value = 'Material modificado correctamente'
tipoMensaje.value = 'ok'
    materialEditando.value = null

    await cargarMateriales()

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al conectar con el servidor'
tipoMensaje.value = 'error'
  }
}
async function eliminarMaterial(material: Material) {

  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch(
      `/api/materiales/${material.id_material}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const datos = await respuesta.json()

    if (!respuesta.ok) {
      mensajeApp.value = 'No se pudo eliminar el material'
tipoMensaje.value = 'error'
      return
    }

    mensajeApp.value = 'Material eliminado correctamente'
tipoMensaje.value = 'ok'
materialPendienteEliminar.value = null

    await cargarMateriales()

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al conectar con el servidor'
tipoMensaje.value = 'error'
  }
}
const nuevoMaterial = ref({
  nombre: '',
  categoria: '',
  descripcion: '',
  observaciones: ''
})
interface Material {
  id_material: number
  nombre: string
  categoria: string
  descripcion: string
  observaciones: string | null
}
interface Material {
  id_material: number
  nombre: string
  categoria: string
  descripcion: string
  observaciones: string | null
}

const materiales = ref<Material[]>([])
const busquedaMaterial = ref('')
const categoriaSeleccionada = ref('')
const totalMateriales = ref<number | null>(null)
  async function cargarTotalMateriales() {
  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('/api/materiales', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!respuesta.ok) {
      throw new Error('No se pudo CONSULTORr el total de materiales')
    }

    const datos: Material[] = await respuesta.json()
    totalMateriales.value = datos.length

  } catch (error) {
    console.error('Error al cargar estadísticas:', error)
    totalMateriales.value = null
  }
}
const vistaActual = ref('inicio')
async function iniciarSesion() {
  mensajeError.value = ''

  try {
    const respuesta = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nombre_usuario: nombreUsuario.value,
        password: password.value,
      }),
    })

    const datos = await respuesta.json()

    if (!respuesta.ok) {
      mensajeError.value = datos.mensaje || 'Error al iniciar sesión'
      return
    }

    localStorage.setItem('token', datos.token)
    const payload = JSON.parse(
  atob(datos.token.split('.')[1])
)

rolUsuario.value = payload.rol
   sesionIniciada.value = true
cargarTotalMateriales()
cargarTotalVehiculos()
  } catch (error) {
    console.error(error)
    mensajeError.value = 'No se pudo conectar con el servidor'
  }
}
function cerrarSesion() {
  localStorage.removeItem('token')
  sesionIniciada.value = false
  nombreUsuario.value = ''
  password.value = ''
  rolUsuario.value = ''
  mensajeApp.value = ''
  vistaActual.value = 'inicio'
mensajeApp.value = ''
mostrarFormularioAsignacion.value = false
asignacionEditando.value = null
}

async function cargarMateriales() {
  async function guardarMaterial() {
  if (!nuevoMaterial.value.nombre || !nuevoMaterial.value.categoria) {
mensajeApp.value = 'Debe indicar al menos el nombre y la categoría'
tipoMensaje.value = 'error'
    return
  }

  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('/api/materiales', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(nuevoMaterial.value),
    })

    const datos = await respuesta.json()

    if (!respuesta.ok) {
      mensajeApp.value = datos.mensaje || 'No se pudo crear el material'
tipoMensaje.value = 'error'
      return
    }

    mensajeApp.value = 'Material creado correctamente'
tipoMensaje.value = 'ok'

    nuevoMaterial.value = {
      nombre: '',
      categoria: '',
      descripcion: '',
      observaciones: ''
    }

    mostrarFormularioMaterial.value = false

    await cargarMateriales()

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al conectar con el servidor'
tipoMensaje.value = 'error'
  }
}
  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('/api/materiales', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!respuesta.ok) {
      throw new Error('Error al CONSULTORr los materiales')
    }

    materiales.value = await respuesta.json()
    mostrarFormularioMaterial.value = false
    vistaActual.value = 'materiales'

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'No se pudieron cargar los materiales'
tipoMensaje.value = 'error'
  }
}
async function guardarMaterial() {
  if (!nuevoMaterial.value.nombre || !nuevoMaterial.value.categoria) {
    mensajeApp.value = 'Debe indicar al menos el nombre y la categoría'
tipoMensaje.value = 'error'
    return
  }

  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('/api/materiales', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(nuevoMaterial.value),
    })

    const datos = await respuesta.json()

    if (!respuesta.ok) {
      mensajeApp.value = datos.mensaje || 'No se pudo crear el material'
tipoMensaje.value = 'error'
      return
    }

    mensajeApp.value = 'Material creado correctamente'
tipoMensaje.value = 'ok'

    nuevoMaterial.value = {
      nombre: '',
      categoria: '',
      descripcion: '',
      observaciones: ''
    }

    mostrarFormularioMaterial.value = false

    await cargarMateriales()

  } catch (error) {
    console.error(error)
mensajeApp.value = 'Error al conectar con el servidor'
tipoMensaje.value = 'error'  }
}
async function cargarUbicaciones() {
  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('/api/ubicaciones', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!respuesta.ok) {
      mensajeApp.value = 'No se pudieron cargar las ubicaciones'
      tipoMensaje.value = 'error'
      return
    }

    ubicaciones.value = await respuesta.json()
    vistaActual.value = 'ubicaciones'

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al conectar con el servidor'
    tipoMensaje.value = 'error'
  }
}
async function guardarUbicacion() {
  if (!nuevaUbicacion.value.zona || !nuevaUbicacion.value.taquilla) {
    mensajeApp.value = 'Debe indicar la zona y la ubicación específica'
    tipoMensaje.value = 'error'
    return
  }

  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('/api/ubicaciones', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(nuevaUbicacion.value),
    })

const textoRespuesta = await respuesta.text()

console.log('Estado:', respuesta.status)
console.log('Respuesta del backend:', textoRespuesta)

let datos: any = {}

if (textoRespuesta) {
  try {
    datos = JSON.parse(textoRespuesta)
  } catch {
    datos = { mensaje: textoRespuesta }
  }
}

if (!respuesta.ok) {
  mensajeApp.value =
    datos.mensaje || `No se pudo crear la ubicación. Error ${respuesta.status}`
  tipoMensaje.value = 'error'
  return
}

    mensajeApp.value = 'Ubicación creada correctamente'
    tipoMensaje.value = 'ok'

    nuevaUbicacion.value = {
      zona: '',
      taquilla: '',
      descripcion: ''
    }

    mostrarFormularioUbicacion.value = false

    await cargarUbicaciones()

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al conectar con el servidor'
    tipoMensaje.value = 'error'
  }
}
interface Ubicacion {
  id_ubicacion: number
  zona: string
  taquilla: string
  descripcion: string | null
}

const ubicaciones = ref<Ubicacion[]>([])
const busquedaUbicacion = ref('')

// =========================
// LOTES
// =========================

interface Lote {
  id_lote: number
  nombre: string
  descripcion: string | null
  estado: string
  id_ubicacion: number | null
  zona: string | null
  taquilla: string | null
  observaciones: string | null
}

const lotes = ref<Lote[]>([])
interface ContenidoLote {
  id_contenido_lote: number
  id_lote: number
  lote: string
  id_material: number
  material: string
  cantidad_prevista: number
  cantidad_actual: number
  observaciones: string | null
}

const contenidoLotes = ref<ContenidoLote[]>([])
const loteSeleccionado = ref<Lote | null>(null)
  async function verContenidoLote(lote: Lote) {
  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('/api/contenido-lotes', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!respuesta.ok) {
      throw new Error('Error al CONSULTORr el contenido del lote')
    }

    const datos: ContenidoLote[] = await respuesta.json()

    contenidoLotes.value = datos.filter(
      (contenido) => contenido.id_lote === lote.id_lote
    )

    loteSeleccionado.value = lote

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'No se pudo CONSULTORr el contenido del lote'
    tipoMensaje.value = 'error'
  }
}
// =========================
// MOVIMIENTOS
// =========================

interface Movimiento {
  id_movimiento: number
  id_material: number
  material: string
  tipo_movimiento: string
  cantidad: number
  id_ubicacion_origen: number | null
  zona_origen: string | null
  taquilla_origen: string | null
  id_ubicacion_destino: number | null
  zona_destino: string | null
  taquilla_destino: string | null
  fecha: string
  observaciones: string | null
}

const movimientos = ref<Movimiento[]>([])
// =========================
// ARMAMENTO
// =========================

interface Armamento {
  id_armamento: number
  tipo: string
  numero_serie: string
  estado: string
  disponibilidad: string | boolean | null
  observaciones: string | null
}

const armamentos = ref<Armamento[]>([])
// =========================
// VEHÍCULOS
// =========================

interface Vehiculo {
  id_vehiculo: number
  tipo: string
  matricula: string
  estado_operativo: string
  disponibilidad: string
  observaciones: string | null
}

const vehiculos = ref<Vehiculo[]>([])
const busquedaVehiculo = ref('')
const filtroEstadoVehiculo = ref('')
const filtroDisponibilidadVehiculo = ref('')
const totalVehiculos = ref<number | null>(null)
  const vehiculosNoOperativos = ref<number | null>(null)
  async function cargarTotalVehiculos() {
  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('/api/vehiculos', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!respuesta.ok) {
      throw new Error('No se pudo CONSULTORr el total de vehículos')
    }

    const datos: Vehiculo[] = await respuesta.json()
    totalVehiculos.value = datos.length
    vehiculosNoOperativos.value = datos.filter(
  (vehiculo) => vehiculo.estado_operativo === 'NO OPERATIVO'
).length

  } catch (error) {
    console.error('Error al cargar vehículos:', error)
    totalVehiculos.value = null
  }
}
// =========================
// ASIGNACIONES
// =========================

interface Asignacion {
  id_asignacion: number
  id_material: number | null
  material: string | null
  id_armamento: number | null
  armamento: string | null
  id_personal: number | null
  nombre_personal: string | null
  apellidos_personal: string | null
  id_seccion: number | null
  seccion: string | null
  fecha_asignacion: string
  fecha_devolucion: string | null
  estado: string
  observaciones: string | null
}

const asignaciones = ref<Asignacion[]>([])
// =========================
// INCIDENCIAS
// =========================

interface Incidencia {
  id_incidencia: number
  id_material: number | null
  material: string | null
  id_armamento: number | null
  armamento: string | null
  id_vehiculo: number | null
  vehiculo: string | null
  matricula: string | null
  fecha: string
  descripcion: string
  estado: string
  observaciones: string | null
}

const incidencias = ref<Incidencia[]>([])
// =========================
// MANTENIMIENTOS
// =========================

interface Mantenimiento {
  id_mantenimiento: number
  id_vehiculo: number
  vehiculo: string
  matricula: string
  tipo: string
  fecha: string
  descripcion: string
  resultado: string | null
  observaciones: string | null
}

const mantenimientos = ref<Mantenimiento[]>([])
const mostrarFormularioMantenimiento = ref(false)
const mantenimientoEditando = ref<Mantenimiento | null>(null)
  function editarMantenimiento(mantenimiento: Mantenimiento) {
  mantenimientoEditando.value = { ...mantenimiento }

  const convertirFecha = (fecha: string): string => {
    return new Date(fecha).toLocaleDateString('sv-SE', {
      timeZone: 'Europe/Madrid'
    })
  }

  nuevoMantenimiento.value = {
    id_vehiculo: mantenimiento.id_vehiculo,
    tipo: mantenimiento.tipo,
    fecha: convertirFecha(mantenimiento.fecha),
    descripcion: mantenimiento.descripcion,
    resultado: mantenimiento.resultado || '',
    observaciones: mantenimiento.observaciones || ''
  }

  mostrarFormularioMantenimiento.value = true
}

const nuevoMantenimiento = ref({
  id_vehiculo: null as number | null,
  tipo: '',
  fecha: '',
  descripcion: '',
  resultado: '',
  observaciones: ''
})
function abrirFormularioNuevoMantenimiento() {
  mantenimientoEditando.value = null

  nuevoMantenimiento.value = {
    id_vehiculo: null,
    tipo: '',
    fecha: '',
    descripcion: '',
    resultado: '',
    observaciones: ''
  }

  mostrarFormularioMantenimiento.value = true
}
async function cargarMantenimientos() {
  mostrarFormularioMantenimiento.value = false
mantenimientoEditando.value = null
  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('http://localhost:3000/api/mantenimientos', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    if (!respuesta.ok) {
      throw new Error('Error al cargar los mantenimientos')
    }

    mantenimientos.value = await respuesta.json()

const respuestaVehiculos = await fetch('http://localhost:3000/api/vehiculos', {
  headers: {
    Authorization: `Bearer ${token}`
  }
})

if (!respuestaVehiculos.ok) {
  throw new Error('Error al cargar los vehículos')
}

vehiculos.value = await respuestaVehiculos.json()

vistaActual.value = 'mantenimientos'

  } catch (error) {
    mensajeApp.value = 'No se pudieron cargar los mantenimientos'
    tipoMensaje.value = 'error'
  }
}
async function cargarOpcionesIncidencia() {
  try {
    const token = localStorage.getItem('token')

    const headers = {
      Authorization: `Bearer ${token}`
    }

    const [respuestaMateriales, respuestaArmamento, respuestaVehiculos] =
      await Promise.all([
        fetch('http://localhost:3000/api/materiales', { headers }),
        fetch('http://localhost:3000/api/armamento', { headers }),
        fetch('http://localhost:3000/api/vehiculos', { headers })
      ])

    if (
      !respuestaMateriales.ok ||
      !respuestaArmamento.ok ||
      !respuestaVehiculos.ok
    ) {
      throw new Error('Error al cargar las opciones')
    }

    materiales.value = await respuestaMateriales.json()
    armamentos.value = await respuestaArmamento.json()
    vehiculos.value = await respuestaVehiculos.json()

  } catch (error) {
    mensajeApp.value = 'No se pudieron cargar las opciones de incidencias'
    tipoMensaje.value = 'error'
  }
}
async function guardarMantenimiento() {
  if (!nuevoMantenimiento.value.id_vehiculo) {
    mensajeApp.value = 'Selecciona un vehículo'
    tipoMensaje.value = 'error'
    return
  }

  if (
    !nuevoMantenimiento.value.tipo.trim() ||
    !nuevoMantenimiento.value.fecha ||
    !nuevoMantenimiento.value.descripcion.trim()
  ) {
    mensajeApp.value = 'Completa el tipo, la fecha y la descripción'
    tipoMensaje.value = 'error'
    return
  }

  try {
    const token = localStorage.getItem('token')

    const datos = {
      ...nuevoMantenimiento.value,
      resultado: nuevoMantenimiento.value.resultado || null,
      observaciones: nuevoMantenimiento.value.observaciones || null
    }

const esEdicion = mantenimientoEditando.value !== null

const url = esEdicion
  ? `http://localhost:3000/api/mantenimientos/${mantenimientoEditando.value!.id_mantenimiento}`
  : 'http://localhost:3000/api/mantenimientos'

const respuesta = await fetch(url, {
  method: esEdicion ? 'PUT' : 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  },
  body: JSON.stringify(datos)
})

    if (!respuesta.ok) {
      throw new Error('No se pudo guardar el mantenimiento')
    }

    mostrarFormularioMantenimiento.value = false

    nuevoMantenimiento.value = {
      id_vehiculo: null,
      tipo: '',
      fecha: '',
      descripcion: '',
      resultado: '',
      observaciones: ''
    }

    await cargarMantenimientos()

   mensajeApp.value = esEdicion
  ? 'Mantenimiento modificado correctamente'
  : 'Mantenimiento añadido correctamente'

tipoMensaje.value = 'ok'

mantenimientoEditando.value = null
  } catch (error) {
    mensajeApp.value = 'Error al añadir el mantenimiento'
    tipoMensaje.value = 'error'
  }
}
const mostrarFormularioIncidencia = ref(false)
const incidenciaEditando = ref<Incidencia | null>(null)
  function editarIncidencia(incidencia: Incidencia) {
  incidenciaEditando.value = { ...incidencia }

  const convertirFecha = (fecha: string): string => {
    return new Date(fecha).toLocaleDateString('sv-SE', {
      timeZone: 'Europe/Madrid'
    })
  }

  nuevaIncidencia.value = {
    id_material: incidencia.id_material,
    id_armamento: incidencia.id_armamento,
    id_vehiculo: incidencia.id_vehiculo,
    fecha: convertirFecha(incidencia.fecha),
    descripcion: incidencia.descripcion,
    estado: incidencia.estado,
    observaciones: incidencia.observaciones || ''
  }

  mostrarFormularioIncidencia.value = true
}

const nuevaIncidencia = ref({
  id_material: null as number | null,
  id_armamento: null as number | null,
  id_vehiculo: null as number | null,
  fecha: '',
  descripcion: '',
  estado: 'ABIERTA',
  observaciones: ''
})
function abrirFormularioNuevaIncidencia() {
  incidenciaEditando.value = null

  nuevaIncidencia.value = {
    id_material: null,
    id_armamento: null,
    id_vehiculo: null,
    fecha: '',
    descripcion: '',
    estado: 'ABIERTA',
    observaciones: ''
  }

  mostrarFormularioIncidencia.value = true
}
async function cargarIncidencias() {
  mostrarFormularioIncidencia.value = false
incidenciaEditando.value = null
  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('http://localhost:3000/api/incidencias', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    if (!respuesta.ok) {
      throw new Error('Error al cargar las incidencias')
    }

incidencias.value = await respuesta.json()
await cargarOpcionesIncidencia()
vistaActual.value = 'incidencias'

  } catch (error) {
    mensajeApp.value = 'No se pudieron cargar las incidencias'
    tipoMensaje.value = 'error'
  }
}
async function guardarIncidencia() {
  if (
    !nuevaIncidencia.value.id_material &&
    !nuevaIncidencia.value.id_armamento &&
    !nuevaIncidencia.value.id_vehiculo
  ) {
    mensajeApp.value = 'Selecciona un material, armamento o vehículo'
    tipoMensaje.value = 'error'
    return
  }

  if (!nuevaIncidencia.value.fecha || !nuevaIncidencia.value.descripcion.trim()) {
    mensajeApp.value = 'La fecha y la descripción son obligatorias'
    tipoMensaje.value = 'error'
    return
  }

  try {
    const token = localStorage.getItem('token')

    const datos = {
      ...nuevaIncidencia.value,
      observaciones: nuevaIncidencia.value.observaciones || null
    }
const esEdicion = incidenciaEditando.value !== null

const url = esEdicion
  ? `http://localhost:3000/api/incidencias/${incidenciaEditando.value!.id_incidencia}`
  : 'http://localhost:3000/api/incidencias'

const respuesta = await fetch(url, {
  method: esEdicion ? 'PUT' : 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  },
  body: JSON.stringify(datos)
})
    if (!respuesta.ok) {
      throw new Error('No se pudo guardar la incidencia')
    }

    mostrarFormularioIncidencia.value = false

    nuevaIncidencia.value = {
      id_material: null,
      id_armamento: null,
      id_vehiculo: null,
      fecha: '',
      descripcion: '',
      estado: 'ABIERTA',
      observaciones: ''
    }

    await cargarIncidencias()
mensajeApp.value = esEdicion
  ? 'Incidencia modificada correctamente'
  : 'Incidencia añadida correctamente'

tipoMensaje.value = 'ok'

incidenciaEditando.value = null

  } catch (error) {
    mensajeApp.value = 'Error al añadir la incidencia'
    tipoMensaje.value = 'error'
  }
}
// PERSONAL Y SECCIONES PARA ASIGNACIONES

interface Personal {
  id_personal: number
  nombre: string
  apellidos: string
}

interface Seccion {
  id_seccion: number
  nombre: string
}

const personalAsignaciones = ref<Personal[]>([])
const seccionesAsignaciones = ref<Seccion[]>([])
async function cargarPersonalYSecciones() {
  try {
    const token = localStorage.getItem('token')

    const headers = {
      Authorization: `Bearer ${token}`
    }

    const [respuestaPersonal, respuestaSecciones] = await Promise.all([
      fetch('http://localhost:3000/api/personal', { headers }),
      fetch('http://localhost:3000/api/secciones', { headers })
    ])

    if (!respuestaPersonal.ok || !respuestaSecciones.ok) {
      throw new Error('Error al cargar personal y secciones')
    }

    personalAsignaciones.value = await respuestaPersonal.json()
    seccionesAsignaciones.value = await respuestaSecciones.json()

  } catch (error) {
    mensajeApp.value = 'No se pudieron cargar el personal y las secciones'
    tipoMensaje.value = 'error'
  }
}
async function cargarMaterialesYArmamentoAsignacion() {
  try {
    const token = localStorage.getItem('token')

    const headers = {
      Authorization: `Bearer ${token}`
    }

    const [respuestaMateriales, respuestaArmamento] = await Promise.all([
      fetch('http://localhost:3000/api/materiales', { headers }),
      fetch('http://localhost:3000/api/armamento', { headers })
    ])

    if (!respuestaMateriales.ok || !respuestaArmamento.ok) {
      throw new Error('Error al cargar materiales y armamento')
    }

    materiales.value = await respuestaMateriales.json()
    armamentos.value = await respuestaArmamento.json()

  } catch (error) {
    mensajeApp.value = 'No se pudieron cargar los materiales y el armamento'
    tipoMensaje.value = 'error'
  }
}
const mostrarFormularioAsignacion = ref(false)
const asignacionEditando = ref<Asignacion | null>(null)
  function prepararNuevaAsignacion() {
  asignacionEditando.value = null

  nuevaAsignacion.value = {
    id_material: null,
    id_armamento: null,
    id_personal: null,
    id_seccion: null,
    fecha_asignacion: '',
    fecha_devolucion: '',
    estado: 'ACTIVA',
    observaciones: ''
  }

  mostrarFormularioAsignacion.value = true
}
  function editarAsignacion(asignacion: Asignacion) {
  asignacionEditando.value = { ...asignacion }

  const convertirFecha = (fecha: string | null): string => {
    if (!fecha) return ''

    return new Date(fecha).toLocaleDateString('sv-SE', {
      timeZone: 'Europe/Madrid'
    })
  }

  nuevaAsignacion.value = {
    id_material: asignacion.id_material,
    id_armamento: asignacion.id_armamento,
    id_personal: asignacion.id_personal,
    id_seccion: asignacion.id_seccion,
    fecha_asignacion: convertirFecha(asignacion.fecha_asignacion),
    fecha_devolucion: convertirFecha(asignacion.fecha_devolucion),
    estado: asignacion.estado,
    observaciones: asignacion.observaciones || ''
  }

  mostrarFormularioAsignacion.value = true
}

const nuevaAsignacion = ref({
  id_material: null as number | null,
  id_armamento: null as number | null,
  id_personal: null as number | null,
  id_seccion: null as number | null,
  fecha_asignacion: '',
  fecha_devolucion: '',
  estado: 'ACTIVA',
  observaciones: ''
})
function formatearFechaAsignacion(fecha: string | null): string {
  if (!fecha) return '-'

  return new Date(fecha).toLocaleDateString('es-ES', {
    timeZone: 'Europe/Madrid'
  })
}
async function cargarAsignaciones() {
  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('http://localhost:3000/api/asignaciones', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    if (!respuesta.ok) {
      throw new Error('Error al cargar las asignaciones')
    }

   asignaciones.value = await respuesta.json()
await cargarPersonalYSecciones()
await cargarMaterialesYArmamentoAsignacion()
vistaActual.value = 'asignaciones'

  } catch (error) {
    mensajeApp.value = 'No se pudieron cargar las asignaciones'
    tipoMensaje.value = 'error'
  }
}
async function guardarAsignacion() {
  if (!nuevaAsignacion.value.id_material && !nuevaAsignacion.value.id_armamento) {
    mensajeApp.value = 'Selecciona un material o un armamento'
    tipoMensaje.value = 'error'
    return
  }

  if (!nuevaAsignacion.value.id_personal && !nuevaAsignacion.value.id_seccion) {
    mensajeApp.value = 'Selecciona una persona o una sección'
    tipoMensaje.value = 'error'
    return
  }

  if (!nuevaAsignacion.value.fecha_asignacion) {
    mensajeApp.value = 'Indica la fecha de asignación'
    tipoMensaje.value = 'error'
    return
  }

  try {
    const token = localStorage.getItem('token')

    const datos = {
      ...nuevaAsignacion.value,
      fecha_devolucion: nuevaAsignacion.value.fecha_devolucion || null,
      observaciones: nuevaAsignacion.value.observaciones || null
    }

   const esEdicion = asignacionEditando.value !== null

const url = esEdicion
  ? `http://localhost:3000/api/asignaciones/${asignacionEditando.value!.id_asignacion}`
  : 'http://localhost:3000/api/asignaciones'

const respuesta = await fetch(url, {
  method: esEdicion ? 'PUT' : 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  },
  body: JSON.stringify(datos)
})
    if (!respuesta.ok) {
      throw new Error('No se pudo guardar la asignación')
    }

    mostrarFormularioAsignacion.value = false

    nuevaAsignacion.value = {
      id_material: null,
      id_armamento: null,
      id_personal: null,
      id_seccion: null,
      fecha_asignacion: '',
      fecha_devolucion: '',
      estado: 'ACTIVA',
      observaciones: ''
    }

   await cargarAsignaciones()

mensajeApp.value = esEdicion
  ? 'Asignación modificada correctamente'
  : 'Asignación añadida correctamente'

tipoMensaje.value = 'ok'

asignacionEditando.value = null

  } catch (error) {
    mensajeApp.value = 'Error al añadir la asignación'
    tipoMensaje.value = 'error'
  }
}
const mostrarFormularioVehiculo = ref(false)
const vehiculoEditando = ref<Vehiculo | null>(null)
  const vehiculoPendienteEliminar = ref<Vehiculo | null>(null)
  function editarVehiculo(vehiculo: Vehiculo) {
  vehiculoEditando.value = { ...vehiculo }

  nuevoVehiculo.value = {
    tipo: vehiculo.tipo,
    matricula: vehiculo.matricula,
    estado_operativo: vehiculo.estado_operativo,
    disponibilidad: vehiculo.disponibilidad,
    observaciones: vehiculo.observaciones || ''
  }

  mostrarFormularioVehiculo.value = true
}
const nuevoVehiculo = ref({
  tipo: '',
  matricula: '',
  estado_operativo: 'OPERATIVO',
  disponibilidad: 'DISPONIBLE',
  observaciones: ''
})
function abrirFormularioNuevoVehiculo() {
  vehiculoEditando.value = null

  nuevoVehiculo.value = {
    tipo: '',
    matricula: '',
    estado_operativo: 'OPERATIVO',
    disponibilidad: 'DISPONIBLE',
    observaciones: ''
  }

  mostrarFormularioVehiculo.value = true
}
async function cargarVehiculos() {
  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('http://localhost:3000/api/vehiculos', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    if (!respuesta.ok) {
      throw new Error('Error al cargar los vehículos')
    }

    vehiculos.value = await respuesta.json()
    vistaActual.value = 'vehiculos'

  } catch (error) {
    mensajeApp.value = 'No se pudieron cargar los vehículos'
    tipoMensaje.value = 'error'
  }
}
async function guardarVehiculo() {
  try {
    const token = localStorage.getItem('token')

const esEdicion = vehiculoEditando.value !== null
if (
  !String(nuevoVehiculo.value.tipo ?? '').trim() ||
  !String(nuevoVehiculo.value.matricula ?? '').trim() ||
  !String(nuevoVehiculo.value.estado_operativo ?? '').trim() ||
  !String(nuevoVehiculo.value.disponibilidad ?? '').trim()
) {
  mensajeApp.value = 'DEBES COMPLETAR LOS CAMPOS OBLIGATORIOS DEL VEHÍCULO'
  tipoMensaje.value = 'error'
  return
}
const url = esEdicion
  ? `http://localhost:3000/api/vehiculos/${vehiculoEditando.value!.id_vehiculo}`
  : 'http://localhost:3000/api/vehiculos'

const respuesta = await fetch(url, {
  method: esEdicion ? 'PUT' : 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  },
  body: JSON.stringify(nuevoVehiculo.value)
})

    if (!respuesta.ok) {
      throw new Error('No se pudo guardar el vehículo')
    }

mensajeApp.value = esEdicion
  ? 'Vehículo modificado correctamente'
  : 'Vehículo añadido correctamente'

tipoMensaje.value = 'ok'

mostrarFormularioVehiculo.value = false
vehiculoEditando.value = null

    nuevoVehiculo.value = {
      tipo: '',
      matricula: '',
      estado_operativo: 'OPERATIVO',
      disponibilidad: 'DISPONIBLE',
      observaciones: ''
    }

    await cargarVehiculos()

  } catch (error) {
    mensajeApp.value = 'Error al añadir el vehículo'
    tipoMensaje.value = 'error'
  }
}
async function eliminarVehiculo() {
  if (!vehiculoPendienteEliminar.value) return

  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch(
      `http://localhost:3000/api/vehiculos/${vehiculoPendienteEliminar.value.id_vehiculo}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    if (!respuesta.ok) {
      throw new Error('No se pudo eliminar el vehículo')
    }

    vehiculoPendienteEliminar.value = null

    await cargarVehiculos()

    mensajeApp.value = 'Vehículo eliminado correctamente'
    tipoMensaje.value = 'ok'

  } catch (error) {
    mensajeApp.value = 'Error al eliminar el vehículo'
    tipoMensaje.value = 'error'
  }
}
const armamentoEditando = ref<Armamento | null>(null)
// ELIMINACIÓN DE ARMAMENTO
const armamentoPendienteEliminar = ref<Armamento | null>(null)

function pedirEliminarArmamento(arma: Armamento) {
  armamentoPendienteEliminar.value = arma
}
// CONFIRMAR ELIMINACIÓN DE ARMAMENTO
async function confirmarEliminarArmamento() {
  if (!armamentoPendienteEliminar.value) return

  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch(
      `/api/armamento/${armamentoPendienteEliminar.value.id_armamento}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    if (!respuesta.ok) {
      const datosError = await respuesta.json().catch(() => ({}))

      mensajeApp.value =
        datosError.mensaje || 'No se pudo eliminar el armamento'
      tipoMensaje.value = 'error'
      return
    }

    mensajeApp.value = 'Armamento eliminado correctamente'
    tipoMensaje.value = 'ok'

    armamentoPendienteEliminar.value = null

    await cargarArmamento()

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al conectar con el servidor'
    tipoMensaje.value = 'error'
  }
}
  // SELECCIONAR ARMAMENTO PARA MODIFICAR
function editarArmamento(arma: Armamento) {
  armamentoEditando.value = { ...arma }
  mostrarFormularioArmamento.value = false
}
// GUARDAR MODIFICACIONES DE ARMAMENTO
async function guardarEdicionArmamento() {
  if (!armamentoEditando.value) return

  const arma = armamentoEditando.value

  if (
    !arma.tipo.trim() ||
    !arma.numero_serie.trim() ||
    !arma.estado.trim() ||
    !String(arma.disponibilidad ?? '').trim()
  ) {
    mensajeApp.value = 'Debe completar los campos obligatorios'
    tipoMensaje.value = 'error'
    return
  }

  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch(
      `/api/armamento/${arma.id_armamento}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          tipo: arma.tipo.trim(),
          numero_serie: arma.numero_serie.trim(),
          estado: arma.estado.trim(),
          disponibilidad: String(arma.disponibilidad).trim(),
          observaciones: arma.observaciones,
        }),
      }
    )

    if (!respuesta.ok) {
      const datosError = await respuesta.json().catch(() => ({}))

      mensajeApp.value =
        datosError.mensaje || 'No se pudo modificar el armamento'
      tipoMensaje.value = 'error'
      return
    }

    mensajeApp.value = 'Armamento modificado correctamente'
    tipoMensaje.value = 'ok'

    armamentoEditando.value = null

    await cargarArmamento()

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al conectar con el servidor'
    tipoMensaje.value = 'error'
  }
}
// FORMULARIO PARA REGISTRAR ARMAMENTO
const mostrarFormularioArmamento = ref(false)

const nuevoArmamento = ref({
  tipo: '',
  numero_serie: '',
  estado: '',
  disponibilidad: '',
  observaciones: ''
})
// CONSULTORR ARMAMENTO
async function cargarArmamento() {
  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('/api/armamento', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!respuesta.ok) {
      mensajeApp.value = 'No se pudo cargar el armamento'
      tipoMensaje.value = 'error'
      return
    }

    armamentos.value = await respuesta.json()
    vistaActual.value = 'armamento'

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al conectar con el servidor'
    tipoMensaje.value = 'error'
  }
}
// REGISTRAR ARMAMENTO
async function guardarArmamento() {
  if (
    !nuevoArmamento.value.tipo.trim() ||
    !nuevoArmamento.value.numero_serie.trim() ||
    !nuevoArmamento.value.estado.trim() ||
    !nuevoArmamento.value.disponibilidad.trim()
  ) {
    mensajeApp.value = 'Debe completar los campos obligatorios'
    tipoMensaje.value = 'error'
    return
  }

  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('/api/armamento', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        tipo: nuevoArmamento.value.tipo.trim(),
        numero_serie: nuevoArmamento.value.numero_serie.trim(),
        estado: nuevoArmamento.value.estado.trim(),
        disponibilidad: nuevoArmamento.value.disponibilidad.trim(),
        observaciones: nuevoArmamento.value.observaciones,
      }),
    })

    if (!respuesta.ok) {
      const datosError = await respuesta.json().catch(() => ({}))

      mensajeApp.value =
        datosError.mensaje || 'No se pudo registrar el armamento'
      tipoMensaje.value = 'error'
      return
    }

    mensajeApp.value = 'Armamento registrado correctamente'
    tipoMensaje.value = 'ok'

    nuevoArmamento.value = {
      tipo: '',
      numero_serie: '',
      estado: '',
      disponibilidad: '',
      observaciones: ''
    }

    mostrarFormularioArmamento.value = false

    await cargarArmamento()

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al conectar con el servidor'
    tipoMensaje.value = 'error'
  }
}
// FORMULARIO PARA REGISTRAR MOVIMIENTOS
const mostrarFormularioMovimiento = ref(false)

const nuevoMovimiento = ref({
  id_material: null as number | null,
  tipo_movimiento: '',
  cantidad: 1,
  id_ubicacion_origen: null as number | null,
  id_ubicacion_destino: null as number | null,
  fecha: '',
  observaciones: ''
})
// CONSULTORR MOVIMIENTOS
// CONSULTORR MOVIMIENTOS
async function cargarMovimientos() {
  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('/api/movimientos', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!respuesta.ok) {
      mensajeApp.value = 'No se pudieron cargar los movimientos'
      tipoMensaje.value = 'error'
      return
    }

    movimientos.value = await respuesta.json()
    vistaActual.value = 'movimientos'

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al conectar con el servidor'
    tipoMensaje.value = 'error'
  }
}

// CARGAR OPCIONES PARA REGISTRAR MOVIMIENTOS
async function cargarOpcionesMovimiento() {
  try {
    const token = localStorage.getItem('token')

    const [respuestaMateriales, respuestaUbicaciones] =
      await Promise.all([
        fetch('/api/materiales', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        fetch('/api/ubicaciones', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ])

    if (!respuestaMateriales.ok || !respuestaUbicaciones.ok) {
      mensajeApp.value = 'No se pudieron cargar los materiales y ubicaciones'
      tipoMensaje.value = 'error'
      return
    }

    materiales.value = await respuestaMateriales.json()
    ubicaciones.value = await respuestaUbicaciones.json()

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al cargar materiales y ubicaciones'
    tipoMensaje.value = 'error'
  }
}
// REGISTRAR MOVIMIENTO
async function guardarMovimiento() {
  const movimiento = nuevoMovimiento.value

  // VALIDAR MATERIAL
  if (!movimiento.id_material) {
    mensajeApp.value = 'Debe seleccionar un material'
    tipoMensaje.value = 'error'
    return
  }

  // VALIDAR TIPO
  if (!['ENTRADA', 'SALIDA', 'CAMBIO_UBICACION'].includes(movimiento.tipo_movimiento)) {
    mensajeApp.value = 'Debe seleccionar un tipo de movimiento'
    tipoMensaje.value = 'error'
    return
  }

  // VALIDAR CANTIDAD
  if (!Number.isInteger(movimiento.cantidad) || movimiento.cantidad <= 0) {
    mensajeApp.value = 'La cantidad debe ser un número entero mayor que cero'
    tipoMensaje.value = 'error'
    return
  }

  // VALIDAR FECHA
  if (!movimiento.fecha) {
    mensajeApp.value = 'Debe indicar la fecha del movimiento'
    tipoMensaje.value = 'error'
    return
  }

  // VALIDAR ORIGEN
  if (
    (movimiento.tipo_movimiento === 'SALIDA' ||
      movimiento.tipo_movimiento === 'CAMBIO_UBICACION') &&
    !movimiento.id_ubicacion_origen
  ) {
    mensajeApp.value = 'Debe seleccionar una ubicación de origen'
    tipoMensaje.value = 'error'
    return
  }

  // VALIDAR DESTINO
  if (
    (movimiento.tipo_movimiento === 'ENTRADA' ||
      movimiento.tipo_movimiento === 'CAMBIO_UBICACION') &&
    !movimiento.id_ubicacion_destino
  ) {
    mensajeApp.value = 'Debe seleccionar una ubicación de destino'
    tipoMensaje.value = 'error'
    return
  }

  // VALIDAR CAMBIO DE UBICACIÓN
  if (
    movimiento.tipo_movimiento === 'CAMBIO_UBICACION' &&
    movimiento.id_ubicacion_origen === movimiento.id_ubicacion_destino
  ) {
    mensajeApp.value = 'La ubicación de origen y destino deben ser diferentes'
    tipoMensaje.value = 'error'
    return
  }

  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('/api/movimientos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        id_material: movimiento.id_material,
        tipo_movimiento: movimiento.tipo_movimiento,
        cantidad: movimiento.cantidad,
        id_ubicacion_origen:
          movimiento.tipo_movimiento === 'ENTRADA'
            ? null
            : movimiento.id_ubicacion_origen,
        id_ubicacion_destino:
          movimiento.tipo_movimiento === 'SALIDA'
            ? null
            : movimiento.id_ubicacion_destino,
        fecha: movimiento.fecha,
        observaciones: movimiento.observaciones,
      }),
    })

    if (!respuesta.ok) {
      const datosError = await respuesta.json().catch(() => ({}))

      mensajeApp.value =
        datosError.mensaje || 'No se pudo registrar el movimiento'
      tipoMensaje.value = 'error'
      return
    }

    mensajeApp.value = 'Movimiento registrado correctamente'
    tipoMensaje.value = 'ok'
    setTimeout(() => {
  if (mensajeApp.value === 'Movimiento registrado correctamente') {
    mensajeApp.value = ''
    
  }
}, 4000)

    mostrarFormularioMovimiento.value = false

    nuevoMovimiento.value = {
      id_material: null,
      tipo_movimiento: '',
      cantidad: 1,
      id_ubicacion_origen: null,
      id_ubicacion_destino: null,
      fecha: '',
      observaciones: ''
    }

    await cargarMovimientos()

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al conectar con el servidor'
    tipoMensaje.value = 'error'
  }
}
const loteEditando = ref<Lote | null>(null)
  // ELIMINACIÓN DE LOTES
const lotePendienteEliminar = ref<Lote | null>(null)

function pedirEliminarLote(lote: Lote) {
  lotePendienteEliminar.value = lote
}
// CONFIRMAR ELIMINACIÓN DE UN LOTE
async function confirmarEliminarLote() {
  if (!lotePendienteEliminar.value) return

  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch(
      `/api/lotes/${lotePendienteEliminar.value.id_lote}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    if (!respuesta.ok) {
      mensajeApp.value = 'No se pudo eliminar el lote'
      tipoMensaje.value = 'error'
      return
    }

    mensajeApp.value = 'Lote eliminado correctamente'
    tipoMensaje.value = 'ok'

    lotePendienteEliminar.value = null

    await cargarLotes()

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al conectar con el servidor'
    tipoMensaje.value = 'error'
  }
}
  // SELECCIONAR LOTE PARA MODIFICAR
function editarLote(lote: Lote) {
  loteEditando.value = { ...lote }
  mostrarFormularioLote.value = false
}
// GUARDAR MODIFICACIONES DE UN LOTE
async function guardarEdicionLote() {
  if (!loteEditando.value) return

  if (
    !loteEditando.value.nombre.trim() ||
    !loteEditando.value.estado.trim()
  ) {
    mensajeApp.value = 'Debe indicar el nombre y el estado del lote'
    tipoMensaje.value = 'error'
    return
  }

  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch(
      `/api/lotes/${loteEditando.value.id_lote}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nombre: loteEditando.value.nombre.trim(),
          descripcion: loteEditando.value.descripcion,
          estado: loteEditando.value.estado.trim(),
          id_ubicacion: loteEditando.value.id_ubicacion || null,
          observaciones: loteEditando.value.observaciones,
        }),
      }
    )

    if (!respuesta.ok) {
      mensajeApp.value = 'No se pudo modificar el lote'
      tipoMensaje.value = 'error'
      return
    }

    mensajeApp.value = 'Lote modificado correctamente'
    tipoMensaje.value = 'ok'

    loteEditando.value = null

    await cargarLotes()

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al conectar con el servidor'
    tipoMensaje.value = 'error'
  }
}
// FORMULARIO PARA CREAR LOTES
const mostrarFormularioLote = ref(false)

const nuevoLote = ref({
  nombre: '',
  descripcion: '',
  estado: '',
  id_ubicacion: null as number | null,
  observaciones: ''
})
// CONSULTORR LOTES
async function cargarLotes() {
  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('/api/lotes', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!respuesta.ok) {
      mensajeApp.value = 'No se pudieron cargar los lotes'
      tipoMensaje.value = 'error'
      return
    }

    lotes.value = await respuesta.json()
    vistaActual.value = 'lotes'

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al conectar con el servidor'
    tipoMensaje.value = 'error'
  }
}
// CREAR UN LOTE
async function guardarLote() {
  if (!nuevoLote.value.nombre.trim() || !nuevoLote.value.estado.trim()) {
    mensajeApp.value = 'Debe indicar el nombre y el estado del lote'
    tipoMensaje.value = 'error'
    return
  }

  try {
    const token = localStorage.getItem('token')

    const respuesta = await fetch('/api/lotes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        nombre: nuevoLote.value.nombre.trim(),
        descripcion: nuevoLote.value.descripcion,
        estado: nuevoLote.value.estado.trim(),
        id_ubicacion: nuevoLote.value.id_ubicacion || null,
        observaciones: nuevoLote.value.observaciones
      }),
    })

    if (!respuesta.ok) {
      mensajeApp.value = 'No se pudo guardar el lote'
      tipoMensaje.value = 'error'
      return
    }

    mensajeApp.value = 'Lote creado correctamente'
    tipoMensaje.value = 'ok'

    nuevoLote.value = {
      nombre: '',
      descripcion: '',
      estado: '',
      id_ubicacion: null,
      observaciones: ''
    }

    mostrarFormularioLote.value = false

    await cargarLotes()

  } catch (error) {
    console.error(error)
    mensajeApp.value = 'Error al conectar con el servidor'
    tipoMensaje.value = 'error'
  }
}
</script>


<template>
  <!-- LOGIN -->
  <div v-if="!sesionIniciada" class="pagina-login">
  <div class="login">
      <img
  src="/escudo-ingenieros.png"
  alt="Escudo de Ingenieros"
  style="
    display: block;
    width: 90px;
    height: auto;
    margin: 0 auto 15px;
  "
/>
      <h1>Sistema de Gestión de Material</h1>
      <p class="subtitulo">CIA de INGENIEROS</p>
      <p
  style="
    color: #6b247b;
    font-weight: bold;
    text-align: center;
    margin: 15px 0 20px;
  "
>
  ACCESO AL SISTEMA
</p>

      <form @submit.prevent="iniciarSesion">
        <div class="campo">
          <label for="usuario">👤 Usuario</label>
          <input
            id="usuario"
            v-model="nombreUsuario"
            type="text"
            placeholder="Introduzca su usuario"
            required
          />
        </div>
        <label for="password">🔒 Contraseña</label>
<div style="display: flex; align-items: center; gap: 8px;">
  <input
    id="password"
    v-model="password"
    :type="mostrarContrasena ? 'text' : 'password'"
    placeholder="Introduzca su contraseña"
    required
    style="flex: 1; min-width: 0; width: auto;"
  />

  <button
    type="button"
    @click="mostrarContrasena = !mostrarContrasena"
    :aria-label="mostrarContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'"
    style="
      width: 42px;
      flex-shrink: 0;
      padding: 8px;
      background-color: #6b247b;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 18px;
    "
  >
    {{ mostrarContrasena ? '🔒' : '👁️' }}
  </button>
</div>

        <button
  type="submit"
  style="background-color: #6b247b; color: white;"
>
  INICIAR SESIÓN
</button>

        <p v-if="mensajeError" class="error">
          {{ mensajeError }}
        </p>
      </form>
    </div>
  </div>

  <!-- PANTALLA PRINCIPAL -->
  <div v-if="sesionIniciada" class="pagina-principal">
    <header class="cabecera">
      <div>
        <h2>Sistema de Gestión de Material</h2>
        <p>Compañía de Ingenieros</p>
        <p>Rol: {{ rolUsuario }}</p>
      </div>

      <button class="boton-salir" @click="cerrarSesion">
        Cerrar sesión
      </button>
    </header>
<div
  v-if="mensajeApp"
  :class="['mensaje-app', tipoMensaje]"
  style="background-color: #64267d; color: white; text-transform: uppercase; border-color: #64267d;"
>
  {{ mensajeApp }}
</div>
    <main class="contenido">

  <!-- INICIO -->
  <div v-if="vistaActual === 'inicio'">
    <h1>Inicio</h1>
    <p>Seleccione una opción para acceder a la gestión del material.</p>


    <div class="menu">
      <button @click="cargarMateriales">Materiales</button>
      <button @click="cargarUbicaciones">Ubicaciones</button>
      <button @click="cargarLotes">Lotes</button>
      <button @click="cargarMovimientos">Movimientos</button>
      <button @click="cargarArmamento">Armamento</button>
      <button @click="cargarVehiculos">
  Vehículos
</button>
      <button @click="cargarAsignaciones">
  Asignaciones
</button>
      <button @click="cargarIncidencias">
  Incidencias
</button>
      <button @click="cargarMantenimientos">
  Mantenimientos
</button>
    </div>
  </div>

  <!-- MATERIALES -->
  <div v-else-if="vistaActual === 'materiales'">

    <button class="boton-volver" @click="vistaActual = 'inicio'">
      Volver
    </button>

    <h1>Materiales</h1>
    <!-- CONFIRMAR ELIMINACIÓN DE MATERIAL -->
<div
  v-if="materialPendienteEliminar"
  role="dialog"
  aria-modal="true"
  style="
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 20px;
  "
>
  <div
    style="
      background: white;
      padding: 25px;
      border-radius: 12px;
      width: 100%;
      max-width: 480px;
      text-align: center;
    "
  >
    <h2 style="color: #64267d;">
      CONFIRMAR ELIMINACIÓN
    </h2>

    <p style="text-transform: uppercase;">
      ¿SEGURO QUE DESEAS ELIMINAR EL MATERIAL
      «{{ materialPendienteEliminar.nombre }}»?
    </p>

<p style="color: #666; font-size: 13px;">
  ESTA ACCIÓN NO SE PUEDE DESHACER.
</p>
    <div style="display: flex; justify-content: center; gap: 15px;">
      <button
        type="button"
        style="background: #64267d; color: white;"
        @click="materialPendienteEliminar = null"
      >
        CANCELAR
      </button>

      <button
        type="button"
        style="background: #64267d; color: white;"
        @click="eliminarMaterial(materialPendienteEliminar)"
      >
        SÍ, ELIMINAR
      </button>
    </div>
  </div>
</div>

    <button
      v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'"
      class="boton-nuevo"
      @click="mostrarFormularioMaterial = true"
    >
      Añadir material
    </button>

    <!-- NUEVO MATERIAL -->
    <div
 v-if="mostrarFormularioMaterial && (rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR')"      
      class="formulario-material"
    >
      <h2>Nuevo material</h2>

    <label for="nombre-material">NOMBRE *</label>
<input
  id="nombre-material"
  v-model="nuevoMaterial.nombre"
  type="text"
  placeholder="Introduce el nombre del material"
/>

      <label for="categoria-material">CATEGORÍA *</label>
<input
  id="categoria-material"
  v-model="nuevoMaterial.categoria"
  type="text"
  placeholder="Introduce la categoría del material"
/>
<label for="descripcion-material">DESCRIPCIÓN</label>
<input
  id="descripcion-material"
  v-model="nuevoMaterial.descripcion"
  type="text"
  placeholder="Introduce una descripción del material"
/>
   <label for="observaciones-material">OBSERVACIONES</label>
<input
  id="observaciones-material"
  v-model="nuevoMaterial.observaciones"
  type="text"
  placeholder="Introduce observaciones adicionales"
/>
      <button @click="guardarMaterial">
        Guardar
      </button>

      <button
        class="boton-cancelar"
        @click="mostrarFormularioMaterial = false"
      >
        Cancelar
      </button>
    </div>

    <!-- MODIFICAR MATERIAL -->
    <div
      v-if="materialEditando"
      class="formulario-material"
    >
      <h2>Modificar material</h2>
<label>NOMBRE *</label>
      <input
        v-model="materialEditando.nombre"
        type="text"
        placeholder="Nombre"
      />
<label>CATEGORÍA *</label>
      <input
        v-model="materialEditando.categoria"
        type="text"
        placeholder="Categoría"
      />
<label>DESCRIPCIÓN</label>
      <input
        v-model="materialEditando.descripcion"
        type="text"
        placeholder="Descripción"
      />
<label>OBSERVACIONES</label>
      <input
        v-model="materialEditando.observaciones"
        type="text"
        placeholder="Observaciones"
      />

     <button @click="guardarCambiosMaterial">
  Guardar cambios
</button>
      <button
        class="boton-cancelar"
        @click="materialEditando = null"
      >
        Cancelar
      </button>
    </div>

    <!-- TABLA MATERIALES -->
     <!-- BUSCADOR DE MATERIALES -->
<div class="buscador">
  <label for="buscar-material">BUSCAR MATERIAL:</label>

  <input
    id="buscar-material"
    v-model="busquedaMaterial"
    type="text"
    placeholder="Escribe el nombre del material..."
  />
  <label for="filtro-categoria">FILTRAR POR CATEGORÍA:</label>

<select
  id="filtro-categoria"
  v-model="categoriaSeleccionada"
>
  <option value="">TODAS LAS CATEGORÍAS</option>

  <option
    v-for="categoria in [...new Set(materiales.map(m => m.categoria))]"
    :key="categoria"
    :value="categoria"
  >
    {{ categoria }}
  </option>
</select>
</div>
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Nombre</th>
          <th>Categoría</th>
          <th>Descripción</th>
          <th>Observaciones</th>
          <th v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'">
  Acciones
</th>
        </tr>
      </thead>

      <tbody>
        <tr
          v-for="material in materiales.filter(m =>
  m.nombre.toLowerCase().includes(busquedaMaterial.toLowerCase().trim()) &&
  (categoriaSeleccionada === '' || m.categoria === categoriaSeleccionada)
)"
          :key="material.id_material"
        >
          <td>{{ material.id_material }}</td>
          <td>{{ material.nombre }}</td>
          <td>{{ material.categoria }}</td>
          <td>{{ material.descripcion }}</td>
          <td>{{ material.observaciones || '-' }}</td>
          

          <td v-if="rolUsuario !== 'CONSULTOR'">
            <button
              class="boton-editar"
              @click="editarMaterial(material)"
            >
              Modificar
            </button>

            <button
              v-if="rolUsuario === 'ADMIN'"
              class="boton-eliminar"
              @click="pedirEliminarMaterial(material)"
            >
              Eliminar
            </button>
          </td>
        </tr>
      </tbody>
      
    </table>

  </div>

  <!-- UBICACIONES -->
<div v-else-if="vistaActual === 'ubicaciones'">

  <button
    class="boton-volver"
    @click="vistaActual = 'inicio'"
  >
    Volver
  </button>

  <h1>Ubicaciones</h1>

  <button
    v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'"
    class="boton-nuevo"
    @click="mostrarFormularioUbicacion = true"
  >
    Añadir ubicación
  </button>

  <!-- NUEVA UBICACIÓN -->
  <div
    v-if="mostrarFormularioUbicacion"
    class="formulario-material"
  >
    <h2>Nueva ubicación</h2>

    <label for="zona-ubicacion">ZONA *</label>
<input
  id="zona-ubicacion"
  v-model="nuevaUbicacion.zona"
  type="text"
  placeholder="Introduce la zona de almacenamiento"
/>

 <label for="ubicacion-especifica">UBICACIÓN ESPECÍFICA</label>
<input
  id="ubicacion-especifica"
  v-model="nuevaUbicacion.taquilla"
  type="text"
  placeholder="Ej.: Taquilla 1, Estantería A, Patio o Contenedor 2"
/>
  <label for="descripcion-ubicacion">DESCRIPCIÓN</label>
<input
  id="descripcion-ubicacion"
  v-model="nuevaUbicacion.descripcion"
  type="text"
  placeholder="Introduce una descripción de la ubicación"
/>
    <button @click="guardarUbicacion">
      Guardar
    </button>

    <button
      class="boton-cancelar"
      @click="mostrarFormularioUbicacion = false"
    >
      Cancelar
    </button>
  </div>

  <!-- MODIFICAR UBICACIÓN -->
  <div
    v-if="ubicacionEditando"
    class="formulario-material"
  >
    <h2>Modificar ubicación</h2>

    <input
      v-model="ubicacionEditando.zona"
      type="text"
      placeholder="Zona"
    />

    <input
      v-model="ubicacionEditando.taquilla"
      type="text"
      placeholder="Taquilla"
    />

    <input
      v-model="ubicacionEditando.descripcion"
      type="text"
      placeholder="Descripción"
    />

    <button @click="guardarCambiosUbicacion">
  Guardar cambios
</button>

    <button
      class="boton-cancelar"
      @click="ubicacionEditando = null"
    >
      Cancelar
    </button>
  </div>
<div
  v-if="ubicacionPendienteEliminar"
  class="confirmacion"
  role="dialog"
  aria-modal="true"
  style="
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 1000;
    width: min(480px, calc(100vw - 40px));
    padding: 25px;
    border-radius: 12px;
    background: white;
    box-shadow: 0 0 0 200vmax rgba(0, 0, 0, 0.55);
    text-align: center;
    text-transform: uppercase;
  "
>
<h2 style="color: #64267d; margin-bottom: 20px;">
  CONFIRMAR ELIMINACIÓN
</h2>
  <p>
    ¿Seguro que desea eliminar la ubicación
    <strong>
      {{ ubicacionPendienteEliminar.zona }} -
      {{ ubicacionPendienteEliminar.taquilla }}
    </strong>?
  </p>
<p
  style="
    text-transform: uppercase;
    font-size: 13px;
    color: #666;
    margin: 15px 0 20px;
  "
>
  ESTA ACCIÓN NO SE PUEDE DESHACER.
</p>
<button
  type="button"
  class="boton-cancelar"
  @click="ubicacionPendienteEliminar = null"
>
  CANCELAR
</button>

<button
  type="button"
  class="boton-cancelar"
  @click="confirmarEliminarUbicacion"
>
  SÍ, ELIMINAR
</button>
</div>
  <!-- TABLA UBICACIONES -->
   <!-- BUSCADOR DE UBICACIONES -->
<div class="buscador">
  <label for="buscar-ubicacion">
    BUSCAR POR ZONA:
  </label>

  <input
    id="buscar-ubicacion"
    v-model="busquedaUbicacion"
    type="text"
    placeholder="Escribe una zona..."
  />
  
</div>
  <table>
    <thead>
      <tr>
        <th>ID</th>
        <th>Zona</th>
        <th>UBICACIÓN ESPECÍFICA</th>
        <th>Descripción</th>
        <th v-if="rolUsuario !== 'CONSULTOR'">Acciones</th>
      </tr>
    </thead>

    <tbody>
   <tr
  v-for="ubicacion in ubicaciones.filter(u =>
    u.zona.toLowerCase().includes(busquedaUbicacion.toLowerCase().trim())
  )"
  :key="ubicacion.id_ubicacion"
>
 
        <td>{{ ubicacion.id_ubicacion }}</td>
        <td>{{ ubicacion.zona }}</td>
        <td>{{ ubicacion.taquilla }}</td>
        <td>{{ ubicacion.descripcion || '-' }}</td>

        <td v-if="rolUsuario !== 'CONSULTOR'">
          <button
            class="boton-editar"
            @click="editarUbicacion(ubicacion)"
          >
            Modificar
          </button>

          <button
  v-if="rolUsuario === 'ADMIN'"
  class="boton-eliminar"
  @click="pedirEliminarUbicacion(ubicacion)"
>
  Eliminar
</button>
        </td>
      </tr>
    </tbody>
  </table>

</div>
<!-- LOTES -->
<div v-else-if="vistaActual === 'lotes'">

  <button
    class="boton-volver"
    @click="vistaActual = 'inicio'"
  >
    Volver
  </button>

  <h1>Lotes</h1>
<!-- BOTÓN AÑADIR LOTE -->
<button
  v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'"
  class="boton-anadir"
  @click="mostrarFormularioLote = !mostrarFormularioLote; loteEditando = null"
>
  Añadir lote
</button>
<!-- FORMULARIO CREAR LOTE -->
<div
  v-if="mostrarFormularioLote"
  class="formulario-material"
>
  <h2>Nuevo lote</h2>

  <label>NOMBRE *</label>
  <input
    v-model="nuevoLote.nombre"
    type="text"
    placeholder="Nombre del lote"
  />

  <label>Descripción:</label>
  <input
    v-model="nuevoLote.descripcion"
    type="text"
    placeholder="Descripción del lote"
  />

  <label>ESTADO *</label>
  <input
    v-model="nuevoLote.estado"
    type="text"
    placeholder="Estado del lote"
  />

  <label>UBICACIÓN:</label>
  <input
    v-model.number="nuevoLote.id_ubicacion"
    type="number"
    placeholder="Ubicación"
  />

  <label>Observaciones:</label>
  <input
    v-model="nuevoLote.observaciones"
    type="text"
    placeholder="Observaciones"
  />
<button
  type="button"
  @click="guardarLote"
>
  Guardar lote
</button>
  <button
    type="button"
    class="boton-cancelar"
    @click="mostrarFormularioLote = false"
  >
    Cancelar
  </button>
</div>
<!-- FORMULARIO MODIFICAR LOTE -->
<div
  v-if="loteEditando"
  class="formulario-material"
>
  <h2>Modificar lote</h2>

  <label>NOMBRE *</label>
  <input
    v-model="loteEditando.nombre"
    type="text"
  />

  <label>Descripción:</label>
  <input
    v-model="loteEditando.descripcion"
    type="text"
  />

  <label>ESTADO *</label>
  <input
    v-model="loteEditando.estado"
    type="text"
  />

  <label>UBICACIÓN:</label>
  <input
    v-model.number="loteEditando.id_ubicacion"
    type="number"
  />

  <label>Observaciones:</label>
  <input
    v-model="loteEditando.observaciones"
    type="text"
  />
<button
  type="button"
  @click="guardarEdicionLote"
>
  Guardar cambios
</button>
  <button
    type="button"
    class="boton-cancelar"
    @click="loteEditando = null"
  >
    Cancelar
  </button>

</div>
<!-- CONFIRMAR ELIMINACIÓN DE LOTE -->
<div
  v-if="lotePendienteEliminar"
  class="formulario-material"
  role="dialog"
  aria-modal="true"
  style="
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 1000;
    width: min(480px, calc(100vw - 40px));
    padding: 25px;
    border-radius: 12px;
    background: white;
    box-shadow: 0 0 0 200vmax rgba(0, 0, 0, 0.55);
    text-align: center;
    text-transform: uppercase;
  "
>
  <h2 style="color: #64267d; margin-bottom: 20px;">
  CONFIRMAR ELIMINACIÓN
</h2>

  <p>
    ¿Está seguro de que desea eliminar el lote
    <strong>{{ lotePendienteEliminar.nombre }}</strong>?
  </p>
<p
  style="
    text-transform: uppercase;
    font-size: 13px;
    color: #666;
    margin: 15px 0 20px;
  "
>
  ESTA ACCIÓN NO SE PUEDE DESHACER.
</p>
<button
  type="button"
  class="boton-cancelar"
  @click="lotePendienteEliminar = null"
>
  CANCELAR
</button>

<button
  type="button"
  class="boton-cancelar"
  @click="confirmarEliminarLote"
>
  SÍ, ELIMINAR
</button>
</div>
  <!-- TABLA LOTES -->
  <table>
    <thead>
      <tr>
        <th>ID</th>
        <th>Nombre</th>
        <th>Descripción</th>
        <th>Estado</th>
       <th>UBICACIÓN</th>
        <th>Observaciones</th>
        <th>CONTENIDO</th>
        <th v-if="rolUsuario !== 'CONSULTOR'">Acciones</th>
      </tr>
    </thead>

    <tbody>
      <tr
        v-for="lote in lotes"
        :key="lote.id_lote"
      >
        <td>{{ lote.id_lote }}</td>
        <td>{{ lote.nombre }}</td>
        <td>{{ lote.descripcion || '-' }}</td>
        <td>{{ lote.estado }}</td>
       <td>
  {{ [lote.zona, lote.taquilla].filter(Boolean).join(' - ') || '-' }}
</td>
        <td>{{ lote.observaciones || '-' }}</td>

        <td>
  <button
    type="button"
    class="boton-editar"
    @click="verContenidoLote(lote)"
  >
    VER CONTENIDO
  </button>
</td>
        <td v-if="rolUsuario !== 'CONSULTOR'">
  <button
    class="boton-editar"
    @click="editarLote(lote)"
  >
    Modificar
  </button>
  <button
  v-if="rolUsuario === 'ADMIN'"
  class="boton-eliminar"
  @click="pedirEliminarLote(lote)"
>
  Eliminar
</button>
</td>
      </tr>
    </tbody>
  </table>
  <!-- FICHA DE CONTENIDO DEL LOTE -->
<div
  v-if="loteSeleccionado"
  class="formulario-material"
  style="margin-top: 20px;"
>
  <h2>CONTENIDO DEL LOTE: {{ loteSeleccionado.nombre }}</h2>

  <p v-if="contenidoLotes.length === 0">
    NO HAY MATERIALES REGISTRADOS EN ESTE LOTE.
  </p>

  <table v-else>
    <thead>
      <tr>
        <th>MATERIAL</th>
        <th>CANTIDAD PREVISTA</th>
        <th>CANTIDAD ACTUAL</th>
        <th>OBSERVACIONES</th>
      </tr>
    </thead>

    <tbody>
      <tr
        v-for="contenido in contenidoLotes"
        :key="contenido.id_contenido_lote"
      >
        <td>{{ contenido.material }}</td>
        <td>{{ contenido.cantidad_prevista }}</td>
        <td>{{ contenido.cantidad_actual }}</td>
        <td>{{ contenido.observaciones || '-' }}</td>
      </tr>
    </tbody>
  </table>

  <button
    type="button"
    class="boton-cancelar"
    style="margin-top: 15px;"
    @click="loteSeleccionado = null"
  >
    CERRAR FICHA
  </button>
</div>

  <p v-if="lotes.length === 0">
    No hay lotes registrados.
  </p>

</div>
<!-- MOVIMIENTOS -->
<div v-else-if="vistaActual === 'movimientos'">

  <button
    class="boton-volver"
    @click="vistaActual = 'inicio'"
  >
    Volver
  </button>

  <h1>Movimientos</h1>
  <!-- BOTÓN REGISTRAR MOVIMIENTO -->
<button
  v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'"
  class="boton-anadir"
  @click="mostrarFormularioMovimiento = !mostrarFormularioMovimiento; mostrarFormularioMovimiento && cargarOpcionesMovimiento()"
>
  Registrar movimiento
</button>
<!-- FORMULARIO REGISTRAR MOVIMIENTO -->
<div
  v-if="mostrarFormularioMovimiento"
  class="formulario-material"
>
  <h2>Registrar movimiento</h2>

<label>MATERIAL *</label>

<select v-model.number="nuevoMovimiento.id_material">
  <option :value="null">Seleccione un material</option>

  <option
    v-for="material in materiales"
    :key="material.id_material"
    :value="material.id_material"
  >
    {{ material.nombre }}
  </option>
</select>

  <label>TIPO DE MOVIMIENTO *</label>
  <select v-model="nuevoMovimiento.tipo_movimiento">
    <option value="">Seleccione un tipo</option>
    <option value="ENTRADA">ENTRADA</option>
    <option value="SALIDA">SALIDA</option>
    <option value="CAMBIO_UBICACION">
      CAMBIO DE UBICACIÓN
    </option>
  </select>

  <label>CANTIDAD *</label>
  <input
    v-model.number="nuevoMovimiento.cantidad"
    type="number"
    min="1"
  />

  <template
    v-if="
      nuevoMovimiento.tipo_movimiento === 'SALIDA' ||
      nuevoMovimiento.tipo_movimiento === 'CAMBIO_UBICACION'
    "
  >
<label>UBICACIÓN DE ORIGEN *</label>

<select v-model.number="nuevoMovimiento.id_ubicacion_origen">
  <option :value="null">Seleccione una ubicación</option>

  <option
    v-for="ubicacion in ubicaciones"
    :key="ubicacion.id_ubicacion"
    :value="ubicacion.id_ubicacion"
  >
    {{ ubicacion.zona }} - {{ ubicacion.taquilla }}
  </option>
</select>
  </template>

  <template
    v-if="
      nuevoMovimiento.tipo_movimiento === 'ENTRADA' ||
      nuevoMovimiento.tipo_movimiento === 'CAMBIO_UBICACION'
    "
  >
<label><label>UBICACIÓN DE DESTINO *</label></label>

<select v-model.number="nuevoMovimiento.id_ubicacion_destino">
  <option :value="null">Seleccione una ubicación</option>

  <option
    v-for="ubicacion in ubicaciones"
    :key="ubicacion.id_ubicacion"
    :value="ubicacion.id_ubicacion"
  >
    {{ ubicacion.zona }} - {{ ubicacion.taquilla }}
  </option>
</select>
  </template>

  <label>FECHA *</label>
  <input
    v-model="nuevoMovimiento.fecha"
    type="date"
  />

  <label>Observaciones</label>
  <input
    v-model="nuevoMovimiento.observaciones"
    type="text"
    placeholder="Observaciones del movimiento"
  />
<button
  type="button"
  @click="guardarMovimiento"
>
  Guardar movimiento
</button>
  <button
    type="button"
    class="boton-cancelar"
    @click="mostrarFormularioMovimiento = false"
  >
    Cancelar
  </button>

</div>
  <!-- TABLA MOVIMIENTOS -->
  <table>
    <thead>
      <tr>
        <th>ID</th>
        <th>Material</th>
        <th>Tipo</th>
        <th>Cantidad</th>
        <th>Origen</th>
        <th>Destino</th>
        <th>Fecha</th>
        <th>Observaciones</th>
      </tr>
    </thead>

    <tbody>
      <tr
        v-for="movimiento in movimientos"
        :key="movimiento.id_movimiento"
      >
        <td>{{ movimiento.id_movimiento }}</td>

        <td>{{ movimiento.material }}</td>

        <td>{{
  movimiento.tipo_movimiento === 'CAMBIO_UBICACION'
    ? 'CAMBIO DE UBICACIÓN'
    : movimiento.tipo_movimiento
}}</td>

        <td>{{ movimiento.cantidad }}</td>

        <td>
          {{ movimiento.zona_origen || '-' }}
          {{ movimiento.taquilla_origen || '' }}
        </td>

        <td>
          {{ movimiento.zona_destino || '-' }}
          {{ movimiento.taquilla_destino || '' }}
        </td>

        <td>
         {{ new Date(movimiento.fecha).toLocaleDateString('es-ES', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric'
}) }}
        </td>

        <td>{{ movimiento.observaciones || '-' }}</td>
      </tr>
    </tbody>
  </table>

  <p v-if="movimientos.length === 0">
    No hay movimientos registrados.
  </p>

</div>
<!-- ARMAMENTO -->
<div v-else-if="vistaActual === 'armamento'">

  <button
    class="boton-volver"
    @click="vistaActual = 'inicio'"
  >
    Volver
  </button>

  <h1>Armamento</h1>
<!-- BOTÓN REGISTRAR ARMAMENTO -->
<button
  v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'"
  class="boton-anadir"
  @click="mostrarFormularioArmamento = !mostrarFormularioArmamento"
>
  Registrar armamento
</button>
<!-- FORMULARIO REGISTRAR ARMAMENTO -->
<div
  v-if="mostrarFormularioArmamento"
  class="formulario-material"
>
  <h2>Registrar armamento</h2>

  <label>TIPO *</label>
  <input
    v-model="nuevoArmamento.tipo"
    type="text"
    placeholder="Tipo de armamento"
  />

  <label>NÚMERO DE SERIE *</label>
  <input
    v-model="nuevoArmamento.numero_serie"
    type="text"
    placeholder="Número de serie"
  />

  <label>ESTADO *</label>
  <input
    v-model="nuevoArmamento.estado"
    type="text"
    placeholder="Estado del armamento"
  />

  <label>DISPONIBILIDAD *</label>
  <input
    v-model="nuevoArmamento.disponibilidad"
    type="text"
    placeholder="Disponibilidad"
  />

  <label>Observaciones</label>
  <input
    v-model="nuevoArmamento.observaciones"
    type="text"
    placeholder="Observaciones"
  />

  <button
  type="button"
  @click="guardarArmamento"
>
  Guardar armamento
</button>

<button
  type="button"
  class="boton-cancelar"
  @click="mostrarFormularioArmamento = false"
>
  Cancelar
</button>

</div>
<!-- FORMULARIO MODIFICAR ARMAMENTO -->
<div
  v-if="armamentoEditando"
  class="formulario-material"
>
  <h2>Modificar armamento</h2>

  <label>	TIPO *</label>
  <input
    v-model="armamentoEditando.tipo"
    type="text"
  />

  <label>NÚMERO DE SERIE *</label>
  <input
    v-model="armamentoEditando.numero_serie"
    type="text"
  />

  <label>ESTADO *</label>
  <input
    v-model="armamentoEditando.estado"
    type="text"
  />

  <label>DISPONIBILIDAD *</label>
  <input
    v-model="armamentoEditando.disponibilidad"
    type="text"
  />

  <label>Observaciones:</label>
  <input
    v-model="armamentoEditando.observaciones"
    type="text"
  />
<button
  type="button"
  @click="guardarEdicionArmamento"
>
  Guardar cambios
</button>
  <button
    type="button"
    class="boton-cancelar"
    @click="armamentoEditando = null"
  >
    Cancelar
  </button>

</div>

<!-- CONFIRMAR ELIMINACIÓN DE ARMAMENTO -->
<div
  v-if="armamentoPendienteEliminar"
  style="
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 20px;
    box-sizing: border-box;
  "
>
<div
    class="formulario-material"
    style="
      background: white;
      padding: 25px;
      border-radius: 12px;
      width: 100%;
      max-width: 480px;
      box-sizing: border-box;
          text-align: center;
  "
>
<h2
  style="
    color: #64267d;
    text-align: center;
    margin-bottom: 20px;
  "
>
  CONFIRMAR ELIMINACIÓN
</h2>

 <p style="text-align: center; text-transform: uppercase;">
  ¿SEGURO QUE DESEAS ELIMINAR EL ARMAMENTO
  <strong>{{ armamentoPendienteEliminar.tipo }}</strong>
  CON NÚMERO DE SERIE
  <strong>{{ armamentoPendienteEliminar.numero_serie }}</strong>?
</p>

<p
  style="
    text-align: center;
    color: #666;
    font-size: 13px;
    margin: 15px 0 20px;
  "
>
  ESTA ACCIÓN NO SE PUEDE DESHACER.
</p>

  <button
  type="button"
  class="boton-cancelar"
  @click="armamentoPendienteEliminar = null"
>
  CANCELAR
</button>

<button
  type="button"
  class="boton-cancelar"
  @click="confirmarEliminarArmamento"
>
  SÍ, ELIMINAR
</button>
  

   
</div>   <!-- Cierra el fondo oscurecido -->
</div>
  <!-- TABLA ARMAMENTO -->
  <table>
    <thead>
      <tr>
        <th>ID</th>
        <th>Tipo</th>
        <th>Número de serie</th>
        <th>Estado</th>
        <th>Disponibilidad</th>
        <th>Observaciones</th>
        <th v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'">
  Acciones
</th>
      </tr>
    </thead>

    <tbody>
      <tr
        v-for="arma in armamentos"
        :key="arma.id_armamento"
      >
        <td>{{ arma.id_armamento }}</td>
        <td>{{ arma.tipo }}</td>
        <td>{{ arma.numero_serie }}</td>
        <td>{{ arma.estado }}</td>
        <td>{{ arma.disponibilidad ?? '-' }}</td>
        <td>{{ arma.observaciones || '-' }}</td>
        <td v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'">
  <button
    class="boton-editar"
    @click="editarArmamento(arma)"
  >
    Modificar
  </button>
  <button
  v-if="rolUsuario === 'ADMIN'"
  class="boton-eliminar"
  @click="pedirEliminarArmamento(arma)"
>
  Eliminar
</button>
</td>
      </tr>
    </tbody>
  </table>

  <p v-if="armamentos.length === 0">
    No hay armamento registrado.
  </p>

</div>
<!-- ========================= -->
<!-- VEHÍCULOS -->
<!-- ========================= -->

<div v-else-if="vistaActual === 'vehiculos'">

  <h2>Gestión de Vehículos</h2>
  <button
  class="boton-volver"
  @click="vistaActual = 'inicio'; mensajeApp = ''"
>
  Volver
</button>
  <button
  v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'"
  @click="abrirFormularioNuevoVehiculo"
>
  Añadir vehículo
</button>

<!-- FORMULARIO PARA AÑADIR VEHÍCULO -->

<div v-if="mostrarFormularioVehiculo">

<h3>
  {{ vehiculoEditando ? 'MODIFICAR VEHÍCULO' : 'AÑADIR NUEVO VEHÍCULO' }}
</h3>
  <label>TIPO *</label>
  <input
    v-model="nuevoVehiculo.tipo"
    type="text"
    placeholder="Ejemplo: Camión ligero"
  />

  <label>MATRÍCULA *</label>
  <input
    v-model="nuevoVehiculo.matricula"
    type="text"
    placeholder="Ejemplo: ET-003"
  />

  <label>ESTADO OPERATIVO *</label>
  <select v-model="nuevoVehiculo.estado_operativo">
    <option value="OPERATIVO">OPERATIVO</option>
    <option value="NO OPERATIVO">NO OPERATIVO</option>
  </select>

 <label>DISPONIBILIDAD *</label>
  <select v-model="nuevoVehiculo.disponibilidad">
    <option value="DISPONIBLE">DISPONIBLE</option>
    <option value="NO DISPONIBLE">NO DISPONIBLE</option>
  </select>

  <label>OBSERVACIONES</label>
  <input
    v-model="nuevoVehiculo.observaciones"
    type="text"
    placeholder="Observaciones del vehículo"
  />
<button @click="guardarVehiculo">
  {{ vehiculoEditando ? 'GUARDAR CAMBIOS' : 'GUARDAR VEHÍCULO' }}
</button>
<button
  type="button"
  class="boton-cancelar"
  @click="
    mostrarFormularioVehiculo = false;
    vehiculoEditando = null
  "
>
  CANCELAR
</button>
</div>
<!-- BUSCADOR DE VEHÍCULOS -->
<div class="buscador">
  <label for="buscar-vehiculo">BUSCAR POR MATRÍCULA:</label>

  <input
    id="buscar-vehiculo"
    v-model="busquedaVehiculo"
    type="text"
    placeholder="Escribe una matrícula..."
  />
  <label for="filtro-estado-vehiculo">ESTADO OPERATIVO:</label>

<select
  id="filtro-estado-vehiculo"
v-model="filtroEstadoVehiculo">  <option value="">TODOS LOS ESTADOS</option>
<option value="OPERATIVO">OPERATIVO</option>
<option value="NO OPERATIVO">NO OPERATIVO</option>
</select>
<label for="filtro-disponibilidad-vehiculo">
  DISPONIBILIDAD:
</label>

<select
  id="filtro-disponibilidad-vehiculo"
  v-model="filtroDisponibilidadVehiculo"
>
  <option value="">TODAS LAS DISPONIBILIDADES</option>

  <option value="DISPONIBLE">DISPONIBLE</option>
<option value="NO DISPONIBLE">NO DISPONIBLE</option>
</select>
 
</div>
  <table border="1" cellpadding="8">
    <thead>
      <tr>
        <th>ID</th>
        <th>Tipo</th>
        <th>Matrícula</th>
        <th>Estado operativo</th>
        <th>Disponibilidad</th>
        <th>Observaciones</th>
        <th v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'">
  Acciones
</th>
      </tr>
    </thead>

    <tbody>
      <tr
  v-for="vehiculo in vehiculos.filter(v =>
    v.matricula.toLowerCase().includes(busquedaVehiculo.toLowerCase().trim()) &&
    (filtroEstadoVehiculo === '' || v.estado_operativo === filtroEstadoVehiculo) &&
    (filtroDisponibilidadVehiculo === '' || v.disponibilidad === filtroDisponibilidadVehiculo)
  )"
  :key="vehiculo.id_vehiculo"
>
 
        <td>{{ vehiculo.id_vehiculo }}</td>
        <td>{{ vehiculo.tipo }}</td>
        <td>{{ vehiculo.matricula }}</td>
        <td>{{ vehiculo.estado_operativo }}</td>
        <td>{{ vehiculo.disponibilidad }}</td>
        <td>{{ vehiculo.observaciones }}</td>
       <td v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'">
  <div style="display: flex; gap: 10px; align-items: center;">
<div style="display: flex; gap: 10px; align-items: center;">

  <button @click="editarVehiculo(vehiculo)">
    Modificar
  </button>

  <button
    v-if="rolUsuario === 'ADMIN'"
    @click="vehiculoPendienteEliminar = vehiculo"
    style="background-color: #a52a2a; color: white;"
  >
    Eliminar
  </button>

</div>

  </div>
</td>

      </tr>
    </tbody>
  </table>
<!-- CONFIRMACIÓN DE ELIMINACIÓN DE VEHÍCULO -->

<!-- CONFIRMACIÓN DE ELIMINACIÓN DE VEHÍCULO -->
<div
  v-if="vehiculoPendienteEliminar"
  style="
    position: fixed;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
  "
>
  <div
    style="
      background-color: white;
      padding: 30px;
      border-radius: 12px;
      width: 90%;
      max-width: 520px;
      text-align: center;
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.25);
    "
  >
    <h3 style="color: #6b247b;">CONFIRMAR ELIMINACIÓN DE VEHÍCULO</h3>

    <p>
      ¿Seguro que quieres eliminar el vehículo
      <strong>{{ vehiculoPendienteEliminar.matricula }}</strong>?
    </p>

    <p style="color: #666; font-size: 14px;">
      ESTA ACCIÓN NO SE PUEDE DESHACER.
    </p>

    <div
      style="
        display: flex;
        justify-content: center;
        gap: 12px;
        margin-top: 20px;
      "
    >
      <button
        type="button"
        class="boton-cancelar"
        @click="vehiculoPendienteEliminar = null"
      >
        CANCELAR
      </button>

      <button
        type="button"
        class="boton-cancelar"
        @click="eliminarVehiculo"
      >
        SÍ, ELIMINAR
      </button>
    </div>
  </div>
</div>
  <p v-if="vehiculos.length === 0">
    No hay vehículos registrados.
  </p>

</div>
<!-- ========================= -->
<!-- ASIGNACIONES -->
<!-- ========================= -->

<div v-else-if="vistaActual === 'asignaciones'">

  <h2>Gestión de Asignaciones</h2>

  <button
    class="boton-volver"
    @click="vistaActual = 'inicio'; mensajeApp = ''"
  >
    Volver
  </button>
  <button
  v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'"
  @click="prepararNuevaAsignacion"
>
  Añadir asignación
</button>
<!-- FORMULARIO DE ASIGNACIONES -->

<div
  v-if="mostrarFormularioAsignacion && (rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR')"
>

  <h3>
  {{ asignacionEditando ? 'Modificar asignación' : 'Nueva asignación' }}
</h3>
<p style="color: #666; font-size: 14px; margin: 8px 0;">
  <strong>MATERIAL O ARMAMENTO *:</strong>
  Selecciona al menos uno de los dos.
</p>
  <label>Material:</label>
<select v-model="nuevaAsignacion.id_material">
  <option :value="null">Sin material asignado</option>

  <option
    v-for="material in materiales"
    :key="material.id_material"
    :value="material.id_material"
  >
    {{ material.nombre }}
  </option>
</select>

<label>Armamento:</label>
<select v-model="nuevaAsignacion.id_armamento">
  <option :value="null">Sin armamento asignado</option>

  <option
    v-for="arma in armamentos"
    :key="arma.id_armamento"
    :value="arma.id_armamento"
  >
    {{ arma.tipo }} - {{ arma.numero_serie }}
  </option>
</select>
<p style="color: #666; font-size: 14px; margin: 8px 0;">
  <strong>PERSONAL O SECCIÓN *:</strong>
  Selecciona al menos uno de los dos.
</p>
<label>Personal:</label>
<select v-model="nuevaAsignacion.id_personal">
  <option :value="null">Sin personal asignado</option>

  <option
    v-for="persona in personalAsignaciones"
    :key="persona.id_personal"
    :value="persona.id_personal"
  >
    {{ persona.nombre }} {{ persona.apellidos }}
  </option>
</select>

<label>Sección:</label>
<select v-model="nuevaAsignacion.id_seccion">
  <option :value="null">Sin sección asignada</option>

  <option
    v-for="seccion in seccionesAsignaciones"
    :key="seccion.id_seccion"
    :value="seccion.id_seccion"
  >
    {{ seccion.nombre }}
  </option>
</select>
<label>Fecha de asignación *</label>  <input
    v-model="nuevaAsignacion.fecha_asignacion"
    type="date"
  />

  <label>Fecha de devolución:</label>
  <input
    v-model="nuevaAsignacion.fecha_devolucion"
    type="date"
  />

  <label>Estado:</label>
  <select v-model="nuevaAsignacion.estado">
    <option value="ACTIVA">ACTIVA</option>
    <option value="FINALIZADA">FINALIZADA</option>
  </select>

  <label>Observaciones:</label>
  <input
    v-model="nuevaAsignacion.observaciones"
    type="text"
    placeholder="Observaciones de la asignación"
  />
<button
  @click="guardarAsignacion"
>
 {{ asignacionEditando ? 'GUARDAR CAMBIOS' : 'GUARDAR ASIGNACIÓN' }}
</button>
<button
  type="button"
  class="boton-cancelar"
  @click="
    mostrarFormularioAsignacion = false;
    asignacionEditando = null
  "
>
  CANCELAR
</button>
</div>

  <table border="1" cellpadding="8">
    <thead>
      <tr>
        <th>ID</th>
        <th>Material</th>
        <th>Armamento</th>
        <th>Personal</th>
        <th>Sección</th>
        <th>Fecha asignación</th>
        <th>Fecha devolución</th>
        <th>Estado</th>
        <th>Observaciones</th>
        <th v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'">
  Acciones
</th>
      </tr>
    </thead>

    <tbody>
      <tr
        v-for="asignacion in asignaciones"
        :key="asignacion.id_asignacion"
      >
        <td>{{ asignacion.id_asignacion }}</td>
        <td>{{ asignacion.material || '-' }}</td>
        <td>{{ asignacion.armamento || '-' }}</td>
        <td>
          {{ asignacion.nombre_personal || '' }}
          {{ asignacion.apellidos_personal || '' }}
        </td>
        <td>{{ asignacion.seccion || '-' }}</td>
        <td>{{ formatearFechaAsignacion(asignacion.fecha_asignacion) }}</td>
<td>{{ formatearFechaAsignacion(asignacion.fecha_devolucion) }}</td>
        <td>{{ asignacion.estado }}</td>
        <td>{{ asignacion.observaciones || '-' }}</td>
        <td v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'">
  <button
    @click="editarAsignacion(asignacion)"
  >
    Modificar
  </button>
</td>
      </tr>
    </tbody>
  </table>

  <p v-if="asignaciones.length === 0">
    No hay asignaciones registradas.
  </p>

</div>
<!-- ========================= -->
<!-- INCIDENCIAS -->
<!-- ========================= -->

<div v-else-if="vistaActual === 'incidencias'">

  <h2>Gestión de Incidencias</h2>

  <button
    class="boton-volver"
    @click="vistaActual = 'inicio'; mensajeApp = ''"
  >
    Volver
  </button>
<button
 v-if="(rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR') && !incidenciaEditando"
  @click="abrirFormularioNuevaIncidencia"
>
  Añadir incidencia
</button>
<!-- FORMULARIO DE INCIDENCIAS -->

<div
  v-if="mostrarFormularioIncidencia && (rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR')"
>
  <h3>
  {{ incidenciaEditando ? 'Modificar incidencia' : 'Nueva incidencia' }}
</h3>
<p style="color: #666; font-size: 14px; margin: 8px 0;">
  <strong>MATERIAL, ARMAMENTO O VEHÍCULO *:</strong>
  Selecciona al menos uno de los tres.
</p>
  <label>Material:</label>
  <select v-model="nuevaIncidencia.id_material">
    <option :value="null">Sin material</option>

    <option
      v-for="material in materiales"
      :key="material.id_material"
      :value="material.id_material"
    >
      {{ material.nombre }}
    </option>
  </select>

  <label>Armamento:</label>
  <select v-model="nuevaIncidencia.id_armamento">
    <option :value="null">Sin armamento</option>

    <option
      v-for="arma in armamentos"
      :key="arma.id_armamento"
      :value="arma.id_armamento"
    >
      {{ arma.tipo }} - {{ arma.numero_serie }}
    </option>
  </select>

  <label>Vehículo:</label>
  <select v-model="nuevaIncidencia.id_vehiculo">
    <option :value="null">Sin vehículo</option>

    <option
      v-for="vehiculo in vehiculos"
      :key="vehiculo.id_vehiculo"
      :value="vehiculo.id_vehiculo"
    >
      {{ vehiculo.tipo }} - {{ vehiculo.matricula }}
    </option>
  </select>

<label>Fecha *</label>
  <input
    v-model="nuevaIncidencia.fecha"
    type="date"
  />

  <label>Descripción *</label>
  <input
    v-model="nuevaIncidencia.descripcion"
    type="text"
    placeholder="Describe la incidencia"
  />

  <label>Estado:</label>
  <select v-model="nuevaIncidencia.estado">
    <option value="ABIERTA">ABIERTA</option>
    <option value="EN PROCESO">EN PROCESO</option>
    <option value="RESUELTA">RESUELTA</option>
  </select>

  <label>Observaciones:</label>
  <input
    v-model="nuevaIncidencia.observaciones"
    type="text"
    placeholder="Observaciones de la incidencia"
  />
<button @click="guardarIncidencia">
  {{ incidenciaEditando ? 'GUARDAR CAMBIOS' : 'GUARDAR INCIDENCIA' }}
</button>
<button
  type="button"
  class="boton-cancelar"
  @click="
    mostrarFormularioIncidencia = false;
    incidenciaEditando = null
  "
>
  CANCELAR
</button>
</div>
  <table border="1" cellpadding="8">
    <thead>
      <tr>
        <th>ID</th>
        <th>Material</th>
        <th>Armamento</th>
        <th>Vehículo</th>
        <th>Fecha</th>
        <th>Descripción</th>
        <th>Estado</th>
        <th>Observaciones</th>
        <th v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'">
  Acciones
</th>
      </tr>
    </thead>

    <tbody>
      <tr
        v-for="incidencia in incidencias"
        :key="incidencia.id_incidencia"
      >
        <td>{{ incidencia.id_incidencia }}</td>
        <td>{{ incidencia.material || '-' }}</td>
        <td>{{ incidencia.armamento || '-' }}</td>
        <td>
          {{ incidencia.vehiculo || '-' }}
          {{ incidencia.matricula || '' }}
        </td>
        <td>{{ formatearFechaAsignacion(incidencia.fecha) }}</td>
        <td>{{ incidencia.descripcion }}</td>
        <td>{{ incidencia.estado }}</td>
        <td>{{ incidencia.observaciones || '-' }}</td>
        <td v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'">
  <button
    @click="editarIncidencia(incidencia)"
  >
    Modificar
  </button>
</td>
      </tr>
    </tbody>
  </table>

  <p v-if="incidencias.length === 0">
    No hay incidencias registradas.
  </p>

</div>
<!-- ========================= -->
<!-- MANTENIMIENTOS -->
<!-- ========================= -->

<div v-else-if="vistaActual === 'mantenimientos'">

  <h2>Gestión de Mantenimientos</h2>

  <button
    class="boton-volver"
    @click="vistaActual = 'inicio'; mensajeApp = ''"
  >
    Volver
  </button>

<button
  v-if="(rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR') && !mantenimientoEditando"
@click="abrirFormularioNuevoMantenimiento">
  Añadir mantenimiento
</button>
<!-- FORMULARIO DE MANTENIMIENTOS -->

<div
  v-if="mostrarFormularioMantenimiento && (rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR')"
>
  <h3>
  {{ mantenimientoEditando ? 'Modificar mantenimiento' : 'Nuevo mantenimiento' }}
</h3>

  <label>Vehículo *</label>
  <select v-model="nuevoMantenimiento.id_vehiculo">
    <option :value="null">Selecciona un vehículo</option>

    <option
      v-for="vehiculo in vehiculos"
      :key="vehiculo.id_vehiculo"
      :value="vehiculo.id_vehiculo"
    >
      {{ vehiculo.tipo }} - {{ vehiculo.matricula }}
    </option>
  </select>

  <label>Tipo de mantenimiento *</label>
  <input
    v-model="nuevoMantenimiento.tipo"
    type="text"
    placeholder="Ejemplo: Preventivo"
  />

  <label>Fecha *</label>
  <input
    v-model="nuevoMantenimiento.fecha"
    type="date"
  />

  <label>Descripción *</label>
  <input
    v-model="nuevoMantenimiento.descripcion"
    type="text"
    placeholder="Descripción del mantenimiento"
  />

  <label>Resultado:</label>
  <input
    v-model="nuevoMantenimiento.resultado"
    type="text"
    placeholder="Resultado del mantenimiento"
  />

  <label>Observaciones:</label>
  <input
    v-model="nuevoMantenimiento.observaciones"
    type="text"
    placeholder="Observaciones adicionales"
  />
<button @click="guardarMantenimiento">
  {{ mantenimientoEditando ? 'GUARDAR CAMBIOS' : 'GUARDAR MANTENIMIENTO' }}
</button>
<button
  type="button"
  class="boton-cancelar"
  @click="
    mostrarFormularioMantenimiento = false;
    mantenimientoEditando = null
  "
>
  CANCELAR
</button>
</div>
  <table border="1" cellpadding="8">
    <thead>
      <tr>
        <th>ID</th>
        <th>Vehículo</th>
        <th>Matrícula</th>
        <th>Tipo</th>
        <th>Fecha</th>
        <th>Descripción</th>
        <th>Resultado</th>
        <th>Observaciones</th>
        <th v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'">
  Acciones
</th>
      </tr>
    </thead>

    <tbody>
      <tr
        v-for="mantenimiento in mantenimientos"
        :key="mantenimiento.id_mantenimiento"
      >
        <td>{{ mantenimiento.id_mantenimiento }}</td>
        <td>{{ mantenimiento.vehiculo }}</td>
        <td>{{ mantenimiento.matricula }}</td>
        <td>{{ mantenimiento.tipo }}</td>
        <td>{{ formatearFechaAsignacion(mantenimiento.fecha) }}</td>
        <td>{{ mantenimiento.descripcion }}</td>
        <td>{{ mantenimiento.resultado || '-' }}</td>
        <td>{{ mantenimiento.observaciones || '-' }}</td>
        <td v-if="rolUsuario === 'ADMIN' || rolUsuario === 'GESTOR'">
  <button
    @click="editarMantenimiento(mantenimiento)"
  >
    Modificar
  </button>
</td>
      </tr>
    </tbody>
  </table>

  <p v-if="mantenimientos.length === 0">
    No hay mantenimientos registrados.
  </p>

</div>
  </main>
</div>
</template>

<style scoped>
* {
  box-sizing: border-box;
}
.error {
  margin-top: 15px;
  text-align: center;
  color: #b00020;
  font-weight: bold;
}
.pagina-login {
  min-height: 100vh;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f2f3f2;
  font-family: Arial, sans-serif;
}

.login {
 width: 520px;
max-width: calc(100vw - 40px);
box-sizing: border-box;
  background-color: white;
  padding: 40px;
  border-radius: 8px;
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.15);
}

h1 {
  margin: 0;
  text-align: center;
  font-size: 25px;
  color: #28382b;
}

.subtitulo {
  text-align: center;
  color: #666;
  margin-top: 8px;
  margin-bottom: 35px;
}

.campo {
  margin-bottom: 20px;
}

label {
  display: block;
  margin-bottom: 7px;
  font-weight: bold;
  color: #333;
}

input {
  width: 100%;
  padding: 12px;
  border: 1px solid #bbb;
  border-radius: 5px;
  font-size: 15px;
}

input:focus {
  outline: none;
  border-color: #405c43;
}

button {
  width: 100%;
  padding: 12px;
  margin-top: 10px;
  border: none;
  border-radius: 5px;
  background-color: #df07f369;
  color: white;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
}

button:hover {
  background-color: #324a35;
}
.pagina-principal {
  min-height: 100vh;
  background-color: #f2f3f2;
  font-family: Arial, sans-serif;
}

.cabecera {
  background-color: #28382b;
  color: white;
  padding: 20px 35px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cabecera h2 {
  margin: 0;
}

.cabecera p {
  margin: 5px 0 0;
}

.boton-salir {
  width: auto;
  padding: 10px 18px;
  margin: 0;
  background-color: #8b2e2e;
}

.boton-salir:hover {
  background-color: #702424;
}

.contenido {
  padding: 40px;
}

.menu {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-top: 30px;
}

.menu button {
  min-height: 90px;
  font-size: 17px;
}
.pagina-principal {
  min-height: 100vh;
  background-color: #f2f3f2;
  font-family: Arial, sans-serif;
}

.cabecera {
  background-color: #28382b;
  color: white;
  padding: 20px 35px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cabecera h2 {
  margin: 0;
}

.cabecera p {
  margin: 5px 0 0;
}

.boton-salir {
  width: auto;
  padding: 10px 18px;
  margin: 0;
  background-color: #8b2e2e;
}

.boton-salir:hover {
  background-color: #702424;
}

.contenido {
  padding: 40px;
}

.menu {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-top: 30px;
}

.menu button {
  min-height: 90px;
  font-size: 17px;
}
table {
  width: 100%;
  margin-top: 25px;
  border-collapse: collapse;
  background-color: white;
}

th,
td {
  padding: 12px;
  border: 1px solid #ccc;
  text-align: left;
}

th {
  background-color: #405c43;
  color: white;
}

.boton-volver {
  width: auto;
  padding: 10px 18px;
  margin-bottom: 20px;
}
.boton-nuevo {
  width: auto;
  padding: 10px 18px;
  margin-bottom: 15px;
}

.boton-editar,
.boton-eliminar {
  width: auto;
  padding: 7px 12px;
  margin: 2px;
  font-size: 14px;
}

.boton-eliminar {
  background-color: #8b2e2e;
}

.boton-eliminar:hover {
  background-color: #702424;
}
.formulario-material {
  background-color: white;
  padding: 20px;
  margin-bottom: 25px;
  border-radius: 6px;
}

.formulario-material input {
  margin-bottom: 12px;
}

.boton-cancelar {
  width: auto;
  margin-left: 10px;
  background-color: #777;
}
.mensaje-app {
  margin: 20px 40px 0;
  padding: 12px 16px;
  border-radius: 6px;
  font-weight: bold;
}

.mensaje-app.ok {
  background-color: #dfeee2;
  color: #24552d;
  border: 1px solid #9bc5a3;
}

.mensaje-app.error {
  background-color: #f7dddd;
  color: #8b2e2e;
  border: 1px solid #d9a2a2;
}
.mensaje-app {
  margin: 20px 40px 0;
  padding: 12px 16px;
  border-radius: 6px;
  font-weight: bold;
}

.mensaje-app.ok {
  background-color: #dfeee2;
  color: #24552d;
  border: 1px solid #9bc5a3;
}

.mensaje-app.error {
  background-color: #f7dddd;
  color: #8b2e2e;
  border: 1px solid #d9a2a2;
}
/* ========================= */
/* FONDO CON EMBLEMA INGENIEROS */
/* ========================= */

.pagina-principal {
  background-color: #f4f2f8;

  background-image:
    linear-gradient(
      rgba(244, 242, 248, 0.88),
      rgba(244, 242, 248, 0.88)
    ),
    url('/escudo-ingenieros.png');

  background-repeat: no-repeat;
  background-position: center center;
  background-size: cover, 300px auto;
  background-attachment: fixed;

  min-height: 100vh;

}
/* ========================= */
/* BOTONES MORADOS DEL INICIO */
/* ========================= */

.menu button {
  background-color: #6b247e;
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: bold;
  transition: background-color 0.2s ease;
}

.menu button:hover {
  background-color: #4e185e;
}
/* ========================= */
/* CABECERA MORADA */
/* ========================= */

.cabecera {
  background-color: #382057;
  color: white;
  border-bottom: 4px solid #8b5ca6;
}
/* ========================= */
/* TEXTOS EN MAYÚSCULAS */
/* ========================= */

h1,
h2,
h3,
label,
button,
th {
  text-transform: uppercase;
}
/* ========================= */
/* CABECERAS DE TABLAS MORADAS */
/* ========================= */

table thead th {
  background-color: #55216c !important;
  color: white;
  font-weight: bold;
  padding: 15px;
  text-align: left;
}
/* ========================= */
/* BOTONES MORADOS GENERALES */
/* ========================= */

.pagina-principal button:not(.boton-eliminar):not(.boton-salir) {
  background-color: #6b247e;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.pagina-principal button:not(.boton-eliminar):not(.boton-salir):hover {
  background-color: #4e185e;
}
/* ========================= */
/* FORMULARIOS MODERNOS */
/* ========================= */

.pagina-principal input,
.pagina-principal select,
.pagina-principal textarea {
  padding: 12px;
  border: 1px solid #c8b0d6;
  border-radius: 8px;
  background-color: rgba(255, 255, 255, 0.95);
  color: #382057;
  font-size: 16px;
}

.pagina-principal input:focus,
.pagina-principal select:focus,
.pagina-principal textarea:focus {
  outline: none;
  border-color: #6b247e;
  box-shadow: 0 0 0 3px rgba(107, 36, 126, 0.15);
}
/* TARJETAS DEL MENÚ PRINCIPAL */

.menu button {
  box-shadow: 0 6px 18px rgba(56, 32, 87, 0.16);
  transition: transform 0.2s ease,
              box-shadow 0.2s ease,
              background-color 0.2s ease;
}

.menu button:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 25px rgba(56, 32, 87, 0.25);
}
/* DISEÑO ADAPTABLE A TABLETS Y MÓVILES */

@media (max-width: 900px) {
  .menu {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .menu {
    grid-template-columns: 1fr;
  }

  .pagina-principal {
    padding: 15px;
  }

  .cabecera {
    flex-wrap: wrap;
    gap: 12px;
  }
}
/* PANEL DE ESTADÍSTICAS */

.panel-estadisticas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
  margin: 25px 0 35px;
}

.tarjeta-estadistica {
  background: rgba(255, 255, 255, 0.94);
  border-left: 6px solid #6b247e;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 5px 18px rgba(56, 32, 87, 0.15);
  text-align: center;
}

.tarjeta-estadistica h3 {
  color: #55216c;
  font-size: 16px;
  margin-bottom: 12px;
}

.tarjeta-estadistica p {
  color: #6b247e;
  font-size: 36px;
  font-weight: bold;
  margin: 0;
}
/* ESTADÍSTICAS COMPACTAS Y ALINEADAS */

.panel-estadisticas {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin: 15px 0 25px;
}

.tarjeta-estadistica {
  padding: 12px;
  border-radius: 10px;
}

.tarjeta-estadistica h3 {
  font-size: 13px;
  margin: 0 0 6px;
}

.tarjeta-estadistica p {
  font-size: 26px;
}

@media (max-width: 600px) {
  .panel-estadisticas {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* TARJETA DE VEHÍCULOS FUERA DE SERVICIO */

.tarjeta-estadistica.tarjeta-alerta {
  border-left: 6px solid #c62828;
}

.tarjeta-estadistica.tarjeta-alerta h3 {
  color: #a61b1b;
}

.tarjeta-estadistica.tarjeta-alerta p {
  color: #c62828;
}

</style>