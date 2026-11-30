import fs from 'fs';
import path from 'path';
import { ExamenData, RespuestaExamenAlumno } from './recursos';

const PRIMARY_EXAMENES_FILE = path.join(process.cwd(), 'data', 'examenes.json');
const TMP_EXAMENES_FILE = path.join('/tmp', 'examenes.json');

const PRIMARY_RESPUESTAS_FILE = path.join(process.cwd(), 'data', 'examenes_respuestas.json');
const TMP_RESPUESTAS_FILE = path.join('/tmp', 'examenes_respuestas.json');

const DEFAULT_EXAMENES: ExamenData[] = [
  {
    id: 'exam-001',
    recursoId: 'rec-exam-001',
    titulo: 'Examen Parcial: Cálculo de Costos y Prorrateo de Inventarios',
    descripcion: 'Evaluación oficial en formato Google Forms con clave sobre registro de inventarios perpetuos, PEPS y cálculo de costos de producción.',
    semestre: '3°',
    grupo: '3APGA',
    materia: 'SUB. 2 ASISTE EN EL CÁLCULO DE COSTOS',
    docenteNombre: 'NORMAN ROY CÁRDENAS OSUNA',
    docenteEmail: 'normanroy.cardenas@cecytebc.edu.mx',
    fechaCreacion: '2026-11-20T10:00:00Z',
    googleFormUrl: 'https://docs.google.com/forms/d/e/1FAIpQLScCEC_EXAMPLE/viewform',
    googleSheetUrl: 'https://docs.google.com/spreadsheets/d/1CEC_EXAMPLE_SHEET/edit',
    totalPreguntas: 5,
    respuestasCount: 3,
    preguntas: [
      {
        id: 'p-1',
        numero: 1,
        texto: '¿Cuál es el objetivo principal del sistema de inventarios perpetuos en una empresa manufacturera?',
        opciones: [
          { inciso: 'A', texto: 'Contar físicamente la mercancía únicamente al final del año fiscal.' },
          { inciso: 'B', texto: 'Conocer en cualquier momento el valor de las existencias y el costo de lo vendido en tiempo real.' },
          { inciso: 'C', texto: 'Reducir el pago de impuestos estatales mediante deducciones no comprobadas.' },
          { inciso: 'D', texto: 'Eliminar el registro de mermas y desperdicios de almacén.' }
        ],
        respuestaCorrecta: 'B',
        puntos: 2,
        explicacion: 'El sistema de inventarios perpetuos permite mantener un saldo continuo y actualizado de existencias y costo de ventas.'
      },
      {
        id: 'p-2',
        numero: 2,
        texto: 'En el método PEPS (Primeras Entradas, Primeras Salidas), las mercancías que se venden se valúan a:',
        opciones: [
          { inciso: 'A', texto: 'Los precios de adquisición más recientes en el mercado.' },
          { inciso: 'B', texto: 'El promedio ponderado de todas las compras del mes.' },
          { inciso: 'C', texto: 'Los precios de las primeras compras efectuadas que aún están en existencia.' },
          { inciso: 'D', texto: 'El precio de reposición cotizado por el proveedor.' }
        ],
        respuestaCorrecta: 'C',
        puntos: 2,
        explicacion: 'Bajo el método PEPS, las primeras unidades compradas son las primeras en venderse contablemente.'
      },
      {
        id: 'p-3',
        numero: 3,
        texto: '¿Qué cuenta contable se acredita cuando se registra una salida de materia prima del almacén a producción?',
        opciones: [
          { inciso: 'A', texto: 'Almacén de Materias Primas' },
          { inciso: 'B', texto: 'Producción en Proceso' },
          { inciso: 'C', texto: 'Costo de Ventas' },
          { inciso: 'D', texto: 'Proveedores Nacionales' }
        ],
        respuestaCorrecta: 'A',
        puntos: 2,
        explicacion: 'Se carga a Producción en Proceso y se acredita a Almacén de Materias Primas por la disminución del activo.'
      },
      {
        id: 'p-4',
        numero: 4,
        texto: 'El prorrateo primario de costos indirectos de fabricación consiste en:',
        opciones: [
          { inciso: 'A', texto: 'Distribuir los costos de los departamentos de servicio a los departamentos productivos.' },
          { inciso: 'B', texto: 'Asignar los costos indirectos generales entre todos los centros de costos o departamentos.' },
          { inciso: 'C', texto: 'Aplicar el margen de utilidad esperado sobre el precio de lista al cliente.' },
          { inciso: 'D', texto: 'Calcular los sueldos y salarios directos del personal obrero.' }
        ],
        respuestaCorrecta: 'B',
        puntos: 2,
        explicacion: 'El prorrateo primario distribuye los cargos indirectos del periodo entre todos los departamentos productivos y de servicio.'
      },
      {
        id: 'p-5',
        numero: 5,
        texto: 'Si el inventario inicial es de $50,000, las compras netas son de $120,000 y el inventario final es de $40,000, ¿cuál es el costo de ventas?',
        opciones: [
          { inciso: 'A', texto: '$110,000' },
          { inciso: 'B', texto: '$120,000' },
          { inciso: 'C', texto: '$130,000' },
          { inciso: 'D', texto: '$140,000' }
        ],
        respuestaCorrecta: 'C',
        puntos: 2,
        explicacion: 'Costo de ventas = Inventario Inicial ($50,000) + Compras ($120,000) - Inventario Final ($40,000) = $130,000.'
      }
    ]
  },
  {
    id: 'exam-002',
    recursoId: 'rec-exam-002',
    titulo: 'Examen Parcial I: Pensamiento Matemático y Ecuaciones Lineales',
    descripcion: 'Cuestionario de opción múltiple Google Forms sobre resolución de ecuaciones de primer grado y sistemas 2x2.',
    semestre: '1°',
    grupo: '1A',
    materia: 'PENSAMIENTO MATEMÁTICO',
    docenteNombre: 'MARCOS MENDOZA',
    docenteEmail: 'docente.marcos@cecytebc.edu.mx',
    fechaCreacion: '2026-11-20T11:00:00Z',
    googleFormUrl: 'https://docs.google.com/forms/d/e/1FAIpQLScCEC_MATH_1A/viewform',
    googleSheetUrl: 'https://docs.google.com/spreadsheets/d/1CEC_MATH_SHEET_1A/edit',
    totalPreguntas: 5,
    respuestasCount: 0,
    preguntas: [
      {
        id: 'pm-1',
        numero: 1,
        texto: '¿Cuál es la solución de la ecuación lineal 3x + 12 = 33?',
        opciones: [
          { inciso: 'A', texto: 'x = 5' },
          { inciso: 'B', texto: 'x = 7' },
          { inciso: 'C', texto: 'x = 9' },
          { inciso: 'D', texto: 'x = 11' }
        ],
        respuestaCorrecta: 'B',
        puntos: 2,
        explicacion: '3x = 33 - 12 => 3x = 21 => x = 7.'
      },
      {
        id: 'pm-2',
        numero: 2,
        texto: 'En la ecuación de la recta y = mx + b, la letra "m" representa:',
        opciones: [
          { inciso: 'A', texto: 'La ordenada al origen.' },
          { inciso: 'B', texto: 'El punto de corte con el eje X.' },
          { inciso: 'C', texto: 'La pendiente o razón de cambio.' },
          { inciso: 'D', texto: 'El área bajo la curva.' }
        ],
        respuestaCorrecta: 'C',
        puntos: 2,
        explicacion: 'La pendiente m indica la inclinación y la razón de cambio entre delta y / delta x.'
      },
      {
        id: 'pm-3',
        numero: 3,
        texto: 'Si dos rectas tienen exactamente la misma pendiente y distinta ordenada al origen, su sistema de ecuaciones:',
        opciones: [
          { inciso: 'A', texto: 'Tiene solución única.' },
          { inciso: 'B', texto: 'Tiene infinitas soluciones.' },
          { inciso: 'C', texto: 'No tiene solución (rectas paralelas).' },
          { inciso: 'D', texto: 'Es perpendicular.' }
        ],
        respuestaCorrecta: 'C',
        puntos: 2,
        explicacion: 'Dos rectas con igual pendiente y distinta ordenada son paralelas y nunca se intersectan.'
      },
      {
        id: 'pm-4',
        numero: 4,
        texto: 'Resuelve el sistema: x + y = 10,  x - y = 4. ¿Cuál es el valor de x?',
        opciones: [
          { inciso: 'A', texto: 'x = 6' },
          { inciso: 'B', texto: 'x = 7' },
          { inciso: 'C', texto: 'x = 8' },
          { inciso: 'D', texto: 'x = 3' }
        ],
        respuestaCorrecta: 'B',
        puntos: 2,
        explicacion: 'Sumando ambas ecuaciones: 2x = 14 => x = 7 (e y = 3).'
      },
      {
        id: 'pm-5',
        numero: 5,
        texto: 'El costo de producción de "n" piezas está dado por C(n) = 25n + 500. ¿Cuál es el costo fijo?',
        opciones: [
          { inciso: 'A', texto: '$25' },
          { inciso: 'B', texto: '$500' },
          { inciso: 'C', texto: '$525' },
          { inciso: 'D', texto: '$0' }
        ],
        respuestaCorrecta: 'B',
        puntos: 2,
        explicacion: 'El término independiente $500 representa el costo fijo que no depende de la cantidad producida n.'
      }
    ]
  },
  {
    id: 'exam-003',
    recursoId: 'rec-exam-003',
    titulo: 'Evaluación Parcial: Ensayo Argumentativo y Comprensión Crítica',
    descripcion: 'Examen de opción múltiple con Google Forms sobre estructura discursiva, tesis y conectores argumentativos.',
    semestre: '3°',
    grupo: '3BPGA',
    materia: 'LENGUA Y COMUNICACIÓN',
    docenteNombre: 'MARIANA GÓMEZ',
    docenteEmail: 'profesora.mariana@cecytebc.edu.mx',
    fechaCreacion: '2026-11-20T12:00:00Z',
    googleFormUrl: 'https://docs.google.com/forms/d/e/1FAIpQLScCEC_LENGUA_3B/viewform',
    googleSheetUrl: 'https://docs.google.com/spreadsheets/d/1CEC_LENGUA_SHEET_3B/edit',
    totalPreguntas: 5,
    respuestasCount: 0,
    preguntas: [
      {
        id: 'lyc-1',
        numero: 1,
        texto: '¿Cuál es la función primordial de la tesis en un texto argumentativo?',
        opciones: [
          { inciso: 'A', texto: 'Presentar un resumen cronológico de hechos sin emitir opiniones.' },
          { inciso: 'B', texto: 'Exponer la postura o afirmación central que el autor defenderá con argumentos.' },
          { inciso: 'C', texto: 'Proporcionar el listado de referencias bibliográficas en formato APA.' },
          { inciso: 'D', texto: 'Definir el glosario de términos técnicos.' }
        ],
        respuestaCorrecta: 'B',
        puntos: 2,
        explicacion: 'La tesis es la proposición central que guía todo el ensayo y se sustenta con evidencias.'
      },
      {
        id: 'lyc-2',
        numero: 2,
        texto: '¿Cuál de los siguientes conectores tiene una función de contraste u oposición?',
        opciones: [
          { inciso: 'A', texto: 'Por consiguiente' },
          { inciso: 'B', texto: 'Asimismo' },
          { inciso: 'C', texto: 'No obstante' },
          { inciso: 'D', texto: 'Además' }
        ],
        respuestaCorrecta: 'C',
        puntos: 2,
        explicacion: '"No obstante" introduce una objeción o contraste respecto a la idea anterior.'
      },
      {
        id: 'lyc-3',
        numero: 3,
        texto: 'El argumento de autoridad se caracteriza por:',
        opciones: [
          { inciso: 'A', texto: 'Apelar a los sentimientos o emociones del lector.' },
          { inciso: 'B', texto: 'Citar testimonios de expertos, investigadores o instituciones reconocidas.' },
          { inciso: 'C', texto: 'Basarse en la opinión de la mayoría popular.' },
          { inciso: 'D', texto: 'Descalificar personalmente al oponente.' }
        ],
        respuestaCorrecta: 'B',
        puntos: 2,
        explicacion: 'El argumento de autoridad se fundamenta en el prestigio o saber de un especialista.'
      },
      {
        id: 'lyc-4',
        numero: 4,
        texto: 'En la conclusión de un ensayo argumentativo, se debe evitar:',
        opciones: [
          { inciso: 'A', texto: 'Reiterar la postura defendida en la tesis.' },
          { inciso: 'B', texto: 'Introducir argumentos completamente nuevos que no fueron analizados en el desarrollo.' },
          { inciso: 'C', texto: 'Sintetizar las ideas principales.' },
          { inciso: 'D', texto: 'Formular una reflexión final o llamado a la acción.' }
        ],
        respuestaCorrecta: 'B',
        puntos: 2,
        explicacion: 'La conclusión debe cerrar y sintetizar; no debe incorporar temas o argumentos no discutidos previamente.'
      },
      {
        id: 'lyc-5',
        numero: 5,
        texto: 'La falacia ad hominem consiste en:',
        opciones: [
          { inciso: 'A', texto: 'Atacar a la persona que defiende un argumento en lugar de refutar sus razones.' },
          { inciso: 'B', texto: 'Generalizar a partir de una muestra insuficiente.' },
          { inciso: 'C', texto: 'Establecer una falsa relación de causa y efecto.' },
          { inciso: 'D', texto: 'Presentar dos alternativas como las únicas posibles.' }
        ],
        respuestaCorrecta: 'A',
        puntos: 2,
        explicacion: 'Ad hominem desvía la atención atacando al individuo y no el argumento en sí.'
      }
    ]
  },
  {
    id: 'exam-004',
    recursoId: 'rec-exam-004',
    titulo: 'Examen Institucional: Cultura Digital y Seguridad en la Red',
    descripcion: 'Evaluación general para todos los semestres y grupos sobre huella digital, ciberseguridad y uso ético de la IA.',
    semestre: 'TODOS',
    grupo: 'TODOS',
    materia: 'CULTURA DIGITAL',
    docenteNombre: 'MARCOS MENDOZA',
    docenteEmail: 'docente.marcos@cecytebc.edu.mx',
    fechaCreacion: '2026-11-20T13:00:00Z',
    googleFormUrl: 'https://docs.google.com/forms/d/e/1FAIpQLScCEC_DIGITAL_TODOS/viewform',
    googleSheetUrl: 'https://docs.google.com/spreadsheets/d/1CEC_DIGITAL_SHEET/edit',
    totalPreguntas: 5,
    respuestasCount: 0,
    preguntas: [
      {
        id: 'cd-1',
        numero: 1,
        texto: '¿Qué es la autenticación de dos factores (2FA)?',
        opciones: [
          { inciso: 'A', texto: 'Tener dos contraseñas iguales en diferentes cuentas.' },
          { inciso: 'B', texto: 'Un método de seguridad que requiere dos formas distintas de verificación para acceder a una cuenta.' },
          { inciso: 'C', texto: 'Un antivirus que revisa el disco dos veces al día.' },
          { inciso: 'D', texto: 'Conectarse a dos redes Wi-Fi al mismo tiempo.' }
        ],
        respuestaCorrecta: 'B',
        puntos: 2,
        explicacion: 'El 2FA combina algo que sabes (contraseña) con algo que tienes (código SMS/app autenticadora).'
      },
      {
        id: 'cd-2',
        numero: 2,
        texto: 'El ataque de "Phishing" consiste en:',
        opciones: [
          { inciso: 'A', texto: 'Robar hardware físico del laboratorio escolar.' },
          { inciso: 'B', texto: 'Suplantar la identidad de una entidad legítima para engañar al usuario y robar sus credenciales.' },
          { inciso: 'C', texto: 'Saturar una página web con visitas automatizadas.' },
          { inciso: 'D', texto: 'Instalar programas sin licencia comercial.' }
        ],
        respuestaCorrecta: 'B',
        puntos: 2,
        explicacion: 'El phishing engaña al usuario mediante correos o páginas falsas para obtener contraseñas bancarias o institucionales.'
      },
      {
        id: 'cd-3',
        numero: 3,
        texto: 'La huella digital activa de un usuario en internet se compone de:',
        opciones: [
          { inciso: 'A', texto: 'La dirección IP asignada por el proveedor exclusivamente.' },
          { inciso: 'B', texto: 'La información y publicaciones que el usuario comparte deliberadamente en la red.' },
          { inciso: 'C', texto: 'Las cookies que se guardan en modo incógnito.' },
          { inciso: 'D', texto: 'El número de serie de su tarjeta madre.' }
        ],
        respuestaCorrecta: 'B',
        puntos: 2,
        explicacion: 'La huella digital activa son los datos y contenidos que publicamos o enviamos voluntariamente.'
      },
      {
        id: 'cd-4',
        numero: 4,
        texto: 'Al utilizar herramientas de Inteligencia Artificial para trabajos académicos, la práctica ética consiste en:',
        opciones: [
          { inciso: 'A', texto: 'Copiar y pegar textualmente el texto generado presentándolo como propio.' },
          { inciso: 'B', texto: 'Usarla como apoyo para lluvia de ideas y análisis crítico, citando su uso debidamente y verificando las fuentes.' },
          { inciso: 'C', texto: 'Ocultar su empleo mediante parafraseo mecánico.' },
          { inciso: 'D', texto: 'Prohibir cualquier consulta tecnológica.' }
        ],
        respuestaCorrecta: 'B',
        puntos: 2,
        explicacion: 'La integridad académica exige verificar la veracidad de la información y transparentar el apoyo de herramientas de IA.'
      },
      {
        id: 'cd-5',
        numero: 5,
        texto: '¿Qué protocolo de red garantiza que la comunicación entre tu navegador y el servidor escolar viaja cifrada?',
        opciones: [
          { inciso: 'A', texto: 'HTTP' },
          { inciso: 'B', texto: 'FTP' },
          { inciso: 'C', texto: 'HTTPS (con TLS/SSL)' },
          { inciso: 'D', texto: 'Telnet' }
        ],
        respuestaCorrecta: 'C',
        puntos: 2,
        explicacion: 'HTTPS encripta el canal de comunicación protegiendo datos sensibles contra intercepciones.'
      }
    ]
  },
  {
    id: 'exam-005',
    recursoId: 'rec-exam-005',
    titulo: 'Examen Parcial: Pensamiento Matemático III - Funciones y Geometría Analítica',
    descripcion: 'Evaluación oficial de opción múltiple Google Forms sobre funciones algebraicas, ecuaciones de la recta, parábola y cónicas para 3° Semestre Grupo 3APGA.',
    semestre: '3°',
    grupo: '3APGA',
    materia: 'PENSAMIENTO MATEMÁTICO',
    docenteNombre: 'JOSÉ ALFREDO RUÍZ CUEVAS',
    docenteEmail: 'jose.ruiz@cecytebc.edu.mx',
    fechaCreacion: '2026-11-20T14:00:00Z',
    googleFormUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSc_PENSAMIENTO_MAT_3APGA/viewform',
    googleSheetUrl: 'https://docs.google.com/spreadsheets/d/1_SHEET_PENSAMIENTO_MAT_3APGA/edit',
    totalPreguntas: 5,
    respuestasCount: 0,
    preguntas: [
      {
        id: 'jar-1',
        numero: 1,
        texto: '¿Cuál es la pendiente de la recta que pasa por los puntos A(2, 5) y B(6, 13)?',
        opciones: [
          { inciso: 'A', texto: 'm = 1' },
          { inciso: 'B', texto: 'm = 2' },
          { inciso: 'C', texto: 'm = 3' },
          { inciso: 'D', texto: 'm = 4' }
        ],
        respuestaCorrecta: 'B',
        puntos: 2,
        explicacion: 'm = (y2 - y1) / (x2 - x1) = (13 - 5) / (6 - 2) = 8 / 4 = 2.'
      },
      {
        id: 'jar-2',
        numero: 2,
        texto: '¿Cuál es el dominio de la función f(x) = √(x - 4)?',
        opciones: [
          { inciso: 'A', texto: 'Todos los números reales.' },
          { inciso: 'B', texto: '[4, ∞)' },
          { inciso: 'C', texto: '(-∞, 4]' },
          { inciso: 'D', texto: '(0, ∞)' }
        ],
        respuestaCorrecta: 'B',
        puntos: 2,
        explicacion: 'El radicando debe ser mayor o igual a cero: x - 4 >= 0 => x >= 4, es decir, [4, ∞).'
      },
      {
        id: 'jar-3',
        numero: 3,
        texto: 'La ecuación general de una circunferencia con centro en el origen C(0, 0) y radio r = 5 es:',
        opciones: [
          { inciso: 'A', texto: 'x² + y² = 5' },
          { inciso: 'B', texto: 'x² + y² = 10' },
          { inciso: 'C', texto: 'x² + y² = 25' },
          { inciso: 'D', texto: '(x - 5)² + (y - 5)² = 0' }
        ],
        respuestaCorrecta: 'C',
        puntos: 2,
        explicacion: 'Ecuación canónica: x² + y² = r² => x² + y² = 5² = 25.'
      },
      {
        id: 'jar-4',
        numero: 4,
        texto: 'Dos rectas en el plano cartesiano son perpendiculares si y solo si el producto de sus pendientes es igual a:',
        opciones: [
          { inciso: 'A', texto: '0' },
          { inciso: 'B', texto: '1' },
          { inciso: 'C', texto: '-1' },
          { inciso: 'D', texto: 'Infinito' }
        ],
        respuestaCorrecta: 'C',
        puntos: 2,
        explicacion: 'm1 * m2 = -1 (o m2 = -1/m1) es la condición de perpendicularidad entre dos rectas.'
      },
      {
        id: 'jar-5',
        numero: 5,
        texto: 'El vértice de la parábola cuya ecuación es y = (x - 3)² + 2 se ubica en el punto:',
        opciones: [
          { inciso: 'A', texto: 'V(3, 2)' },
          { inciso: 'B', texto: 'V(-3, 2)' },
          { inciso: 'C', texto: 'V(3, -2)' },
          { inciso: 'D', texto: 'V(0, 2)' }
        ],
        respuestaCorrecta: 'A',
        puntos: 2,
        explicacion: 'La forma canónica y = a(x - h)² + k tiene vértice en (h, k) = (3, 2).'
      }
    ]
  }
];

const DEFAULT_RESPUESTAS: RespuestaExamenAlumno[] = [
  {
    id: 'resp-001',
    examenId: 'exam-001',
    recursoId: 'rec-exam-001',
    alumnoMatricula: '24402080280001',
    alumnoNombre: 'CARLOS ALBERTO MARTÍNEZ RÍOS',
    alumnoGrupo: '3APGA',
    alumnoSemestre: '3°',
    respuestas: {
      'p-1': 'B',
      'p-2': 'C',
      'p-3': 'A',
      'p-4': 'B',
      'p-5': 'C'
    },
    aciertos: 5,
    totalPreguntas: 5,
    calificacion: 10,
    porcentaje: 100,
    fecha: '2026-11-21',
    hora: '11:15:30',
    tiempoSegundos: 420
  },
  {
    id: 'resp-002',
    examenId: 'exam-001',
    recursoId: 'rec-exam-001',
    alumnoMatricula: '24402080280002',
    alumnoNombre: 'MARÍA FERNANDA SÁNCHEZ LÓPEZ',
    alumnoGrupo: '3APGA',
    alumnoSemestre: '3°',
    respuestas: {
      'p-1': 'B',
      'p-2': 'C',
      'p-3': 'B',
      'p-4': 'B',
      'p-5': 'C'
    },
    aciertos: 4,
    totalPreguntas: 5,
    calificacion: 8,
    porcentaje: 80,
    fecha: '2026-11-21',
    hora: '11:32:10',
    tiempoSegundos: 580
  },
  {
    id: 'resp-003',
    examenId: 'exam-001',
    recursoId: 'rec-exam-001',
    alumnoMatricula: '24402080280003',
    alumnoNombre: 'JORGE LUIS GUTIÉRREZ HERNÁNDEZ',
    alumnoGrupo: '3APGA',
    alumnoSemestre: '3°',
    respuestas: {
      'p-1': 'B',
      'p-2': 'A',
      'p-3': 'A',
      'p-4': 'B',
      'p-5': 'C'
    },
    aciertos: 4,
    totalPreguntas: 5,
    calificacion: 8,
    porcentaje: 80,
    fecha: '2026-11-21',
    hora: '12:05:44',
    tiempoSegundos: 630
  }
];

function getWritablePath(primary: string, tmp: string): string {
  try {
    const dir = path.dirname(primary);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.accessSync(dir, fs.constants.W_OK);
    return primary;
  } catch {
    return tmp;
  }
}

export function readExamenes(): ExamenData[] {
  const tryRead = (filePath: string): ExamenData[] | null => {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf-8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return null;
  };

  const primary = tryRead(PRIMARY_EXAMENES_FILE);
  if (primary && primary.length > 0) return primary;

  const tmp = tryRead(TMP_EXAMENES_FILE);
  if (tmp && tmp.length > 0) return tmp;

  return DEFAULT_EXAMENES;
}

export function writeExamenes(data: ExamenData[]) {
  const target = getWritablePath(PRIMARY_EXAMENES_FILE, TMP_EXAMENES_FILE);
  const serialized = JSON.stringify(data, null, 2);
  try {
    const dir = path.dirname(target);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(target, serialized, 'utf-8');
  } catch {
    try {
      fs.writeFileSync(TMP_EXAMENES_FILE, serialized, 'utf-8');
    } catch (e) {
      console.error('Error escribiendo examenes en /tmp:', e);
    }
  }
}

export function getExamenById(id: string): ExamenData | null {
  const list = readExamenes();
  return list.find(e => e.id === id || e.recursoId === id) || null;
}

export function saveExamen(examen: ExamenData): ExamenData {
  const list = readExamenes();
  const idx = list.findIndex(e => e.id === examen.id);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...examen };
  } else {
    list.unshift(examen);
  }
  writeExamenes(list);
  return examen;
}

export function deleteExamen(id: string): boolean {
  const list = readExamenes();
  const filtered = list.filter(e => e.id !== id && e.recursoId !== id);
  writeExamenes(filtered);
  return filtered.length < list.length;
}

export function readRespuestas(): RespuestaExamenAlumno[] {
  const tryRead = (filePath: string): RespuestaExamenAlumno[] | null => {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf-8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return null;
  };

  const primary = tryRead(PRIMARY_RESPUESTAS_FILE);
  if (primary && primary.length > 0) return primary;

  const tmp = tryRead(TMP_RESPUESTAS_FILE);
  if (tmp && tmp.length > 0) return tmp;

  return DEFAULT_RESPUESTAS;
}

export function writeRespuestas(data: RespuestaExamenAlumno[]) {
  const target = getWritablePath(PRIMARY_RESPUESTAS_FILE, TMP_RESPUESTAS_FILE);
  const serialized = JSON.stringify(data, null, 2);
  try {
    const dir = path.dirname(target);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(target, serialized, 'utf-8');
  } catch {
    try {
      fs.writeFileSync(TMP_RESPUESTAS_FILE, serialized, 'utf-8');
    } catch (e) {
      console.error('Error escribiendo respuestas de examen en /tmp:', e);
    }
  }
}

export function getRespuestasByExamen(examenId: string): RespuestaExamenAlumno[] {
  const all = readRespuestas();
  return all.filter(r => r.examenId === examenId || r.recursoId === examenId);
}

export function saveRespuestaAlumno(respuesta: RespuestaExamenAlumno): RespuestaExamenAlumno {
  const all = readRespuestas();
  // Si el alumno ya contestó este examen, actualizar su calificación
  const idx = all.findIndex(r => 
    (r.examenId === respuesta.examenId || r.recursoId === respuesta.recursoId) &&
    r.alumnoMatricula.toLowerCase() === respuesta.alumnoMatricula.toLowerCase()
  );

  if (idx >= 0) {
    all[idx] = { ...all[idx], ...respuesta };
  } else {
    all.unshift(respuesta);
  }

  writeRespuestas(all);

  // Actualizar contador en el examen
  const examenes = readExamenes();
  const examIdx = examenes.findIndex(e => e.id === respuesta.examenId || e.recursoId === respuesta.recursoId);
  if (examIdx >= 0) {
    const totalRespuestas = all.filter(r => r.examenId === examenes[examIdx].id).length;
    examenes[examIdx].respuestasCount = totalRespuestas;
    writeExamenes(examenes);
  }

  return respuesta;
}
