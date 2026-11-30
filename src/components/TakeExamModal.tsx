'use client';

import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  FileSpreadsheet, CheckCircle2, AlertCircle, X, Check, 
  ExternalLink, Clock, ArrowRight, ShieldCheck, User, RefreshCw, 
  Award, Sparkles, BookOpen, ChevronRight, HelpCircle, FileText,
  KeyRound, Eye, EyeOff
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { ExamenData, PreguntaExamen } from '@/lib/recursos';

interface DesglosePreguntaResultado {
  id: string;
  numero: number;
  texto: string;
  opciones: { inciso: string; texto: string }[];
  respuestaAlumno: string | null;
  textoAlumno: string;
  respuestaCorrecta: string;
  textoCorrecto: string;
  esCorrecta: boolean;
  puntos: number;
  puntosPosibles: number;
  explicacion?: string;
}

interface ResultadoExamenCompleto {
  alumnoMatricula: string;
  alumnoNombre: string;
  aciertos: number;
  totalPreguntas: number;
  calificacion: number;
  porcentaje: number;
  aprobado: boolean;
  fecha: string;
  hora: string;
  desglosePreguntas?: DesglosePreguntaResultado[];
}

interface TakeExamModalProps {
  examenId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onCompleted?: (resultado: any) => void;
  onFinished?: () => void;
  onOpenSheet?: () => void;
  examenTitulo?: string;
  semestre?: string;
  grupo?: string;
  materia?: string;
  isReviewMode?: boolean;
}

export default function TakeExamModal({
  examenId,
  isOpen,
  onClose,
  onCompleted,
  onFinished,
  onOpenSheet,
  examenTitulo,
  semestre: defaultSemestre,
  grupo: defaultGrupo,
  materia: defaultMateria,
  isReviewMode = false
}: TakeExamModalProps) {
  const { user } = useAuth();

  const isStaff = user?.role === 'docente' || user?.role === 'administrador' || user?.isSuperAdmin || user?.email === 'admin@admin.com';
  const canReview = isReviewMode || isStaff;

  const [loading, setLoading] = useState(true);
  const [exam, setExam] = useState<ExamenData | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [showKeys, setShowKeys] = useState(canReview);
  
  // Student Information (Google Form fields)
  const [matricula, setMatricula] = useState('');
  const [nombre, setNombre] = useState('');
  const [semestre, setSemestre] = useState(defaultSemestre || '');
  const [grupo, setGrupo] = useState(defaultGrupo || '');

  // Answers State: preguntaId -> inciso (A, B, C, D)
  const [respuestas, setRespuestas] = useState<Record<string, string>>({});
  const [focusedQuestionId, setFocusedQuestionId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Results State (Immediate Grading in Google Forms style)
  const [resultado, setResultado] = useState<ResultadoExamenCompleto | null>(null);
  const [showingScoreBreakdown, setShowingScoreBreakdown] = useState(true);

  // Load Exam (Con clave si es maestro/admin en revisión, sin clave para alumnos)
  useEffect(() => {
    if (!isOpen || !examenId) {
      setExam(null);
      setResultado(null);
      setRespuestas({});
      return;
    }

    setShowKeys(canReview);

    // Pre-fill student info if logged in
    if (user) {
      if (user.matricula) setMatricula(user.matricula);
      if (user.name) setNombre(user.name);
      if (user.grado) setSemestre(user.grado);
      if (user.grupo) setGrupo(user.grupo);
    }

    const fetchExam = async () => {
      setLoading(true);
      setErrorMessage('');
      try {
        // includeClave: true solo si es docente o administrador para su revisión
        const res = await fetch(`/api/examenes?id=${encodeURIComponent(examenId)}&includeClave=${canReview ? 'true' : 'false'}`);
        const data = await res.json();
        if (!data.success || !data.examen) {
          throw new Error(data.error || 'No se pudo cargar el examen.');
        }
        setExam(data.examen);
        if (!semestre && data.examen.semestre) setSemestre(data.examen.semestre);
        if (!grupo && data.examen.grupo) setGrupo(data.examen.grupo);
      } catch (err: any) {
        setErrorMessage(err.message || 'Error al cargar el examen.');
      } finally {
        setLoading(false);
      }
    };

    fetchExam();
  }, [isOpen, examenId, user, canReview]);

  if (!isOpen) return null;

  const handleSelectOption = (preguntaId: string, inciso: string) => {
    if (resultado) return; // Ya calificado
    setRespuestas(prev => ({
      ...prev,
      [preguntaId]: inciso
    }));
    setFocusedQuestionId(preguntaId);
  };

  const handleClearForm = () => {
    if (resultado) return;
    if (confirm('¿Estás seguro de que deseas borrar todas tus respuestas seleccionadas?')) {
      setRespuestas({});
    }
  };

  const answeredCount = Object.keys(respuestas).length;
  const totalQuestions = exam?.preguntas?.length || 0;
  const isAllAnswered = totalQuestions > 0 && answeredCount === totalQuestions;

  // Submit Exam & Receive Immediate Score
  const handleSubmitExam = async () => {
    setErrorMessage('');
    if (!matricula.trim()) {
      setErrorMessage('Por favor ingresa tu número de matrícula escolar antes de enviar.');
      return;
    }

    if (!nombre.trim()) {
      setErrorMessage('Por favor ingresa tu nombre completo antes de enviar.');
      return;
    }

    if (!isAllAnswered) {
      const missingCount = totalQuestions - answeredCount;
      if (!confirm(`Aún tienes ${missingCount} pregunta(s) sin responder. ¿Deseas enviar el formulario y calificarlo de todos modos?`)) {
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const payload = {
        examenId: exam?.id,
        alumnoMatricula: (matricula || '').trim(),
        alumnoNombre: (nombre || '').trim(),
        alumnoGrupo: (grupo || '').trim() || exam?.grupo || 'TODOS',
        alumnoSemestre: (semestre || '').trim() || exam?.semestre || '1°',
        respuestas
      };

      const res = await fetch('/api/examenes/respuestas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Error al registrar y calificar tu examen.');
      }

      setResultado(data.resultado);
      setShowingScoreBreakdown(true);

      // Disparar confetti de celebración si aprueba (>= 6.0)
      if (data.resultado && data.resultado.calificacion >= 6) {
        try {
          confetti({
            particleCount: 90,
            spread: 80,
            origin: { y: 0.5 }
          });
        } catch {}
      }

      if (onCompleted) {
        onCompleted(data.resultado);
      }
      if (onFinished) {
        onFinished();
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al enviar las respuestas del examen.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      {/* Contenedor Principal con Estilo Oficial de Google Forms (Fondo Lavanda / Púrpura Institucional) */}
      <div className="relative w-full max-w-3xl bg-[#f0ebf8] text-gray-900 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col border border-purple-200">
        
        {/* Barra Superior Decorativa Oficial de Google Forms (#673ab7) */}
        <div className="h-3 w-full bg-[#673ab7] shrink-0" />

        {/* Barra de Controles / Cerrar */}
        <div className="flex items-center justify-between px-5 py-2.5 bg-white border-b border-gray-200 shrink-0">
          <div className="flex items-center space-x-2.5">
            {/* Ícono de Google Forms Oficial */}
            <div className="w-8 h-8 rounded-lg bg-[#673ab7] flex items-center justify-center text-white shadow-sm">
              <FileSpreadsheet size={18} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-[#673ab7] uppercase tracking-wider">
                  Formularios de Google
                </span>
                <span className="text-[10px] bg-purple-100 text-purple-800 font-semibold px-2 py-0.2 rounded-full border border-purple-200">
                  CECYTE BC
                </span>
              </div>
              <h2 className="text-xs sm:text-sm font-semibold text-gray-800 truncate max-w-xs sm:max-w-md">
                {exam?.titulo || examenTitulo || 'Cuestionario Autocalificable'}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
            title="Cerrar formulario"
          >
            <X size={20} />
          </button>
        </div>

        {/* Mensaje de Error Si Ocurre */}
        {errorMessage && (
          <div className="mx-4 sm:mx-6 mt-3 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start space-x-2.5 text-xs text-red-700 shrink-0">
            <AlertCircle size={16} className="text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{errorMessage}</div>
          </div>
        )}

        {/* Loading Spinner */}
        {loading && (
          <div className="py-24 text-center space-y-3">
            <RefreshCw size={34} className="animate-spin text-[#673ab7] mx-auto" />
            <p className="text-xs font-semibold text-gray-600">Cargando cuestionario de Google Forms...</p>
          </div>
        )}

        {/* Contenido Principal con Tarjetas Flotantes de Google Forms */}
        {!loading && exam && (
          <div className="overflow-y-auto px-3 sm:px-6 py-4 space-y-4 flex-1">

            {/* ======================================================== */}
            {/* PANTALLA DE RESULTADOS Y CALIFICACIÓN INMEDIATA ESTILO GOOGLE FORMS */}
            {/* ======================================================== */}
            {resultado ? (
              <div className="space-y-4 animate-fade-in">
                
                {/* Tarjeta de Confirmación de Envío Google Forms */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden border-t-8 border-t-[#673ab7] p-6 space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                      <CheckCircle2 size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Se ha registrado tu respuesta.</h3>
                      <p className="text-xs text-gray-600 mt-0.5">
                        Tu examen ha sido calificado al instante y guardado en la hoja de cálculo del maestro.
                      </p>
                    </div>
                  </div>

                  {/* Botón Ver Puntuación */}
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowingScoreBreakdown(!showingScoreBreakdown)}
                      className="px-5 py-2.5 rounded-lg bg-[#673ab7] hover:bg-[#5b32a3] text-white font-bold text-xs shadow-md hover:shadow-lg transition-all flex items-center space-x-2 cursor-pointer"
                    >
                      <Award size={16} />
                      <span>{showingScoreBreakdown ? 'Ocultar desglose' : 'Ver puntuación detallada'}</span>
                    </button>

                    {onOpenSheet && isStaff && (
                      <button
                        type="button"
                        onClick={onOpenSheet}
                        className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition-colors flex items-center space-x-1.5 cursor-pointer"
                      >
                        <FileSpreadsheet size={15} />
                        <span>Ver Hoja Google Sheets</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2.5 rounded-lg border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold text-xs cursor-pointer transition-colors"
                    >
                      Cerrar examen
                    </button>
                  </div>
                </div>

                {/* Tarjeta de Calificación Total Inmediata */}
                {showingScoreBreakdown && (
                  <>
                    <div className={`rounded-xl shadow-sm border p-6 text-center space-y-3 transition-all ${
                      resultado.aprobado
                        ? 'bg-gradient-to-br from-emerald-50 via-white to-emerald-50/30 border-emerald-300'
                        : 'bg-gradient-to-br from-amber-50 via-white to-amber-50/30 border-amber-300'
                    }`}>
                      <div className="flex items-center justify-center space-x-2">
                        <span className={`text-xs font-black uppercase px-3 py-1 rounded-full border ${
                          resultado.aprobado
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-amber-100 text-amber-800 border-amber-300'
                        }`}>
                          {resultado.aprobado ? '🎉 ¡Examen Aprobado!' : '📚 Requiere Repaso'}
                        </span>
                      </div>

                      <div>
                        <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                          Puntuación Total Obtenida
                        </div>
                        <div className="text-4xl sm:text-5xl font-black text-gray-900 mt-1">
                          {resultado.calificacion} <span className="text-xl sm:text-2xl font-bold text-gray-400">/ 10</span>
                        </div>
                        <p className="text-xs text-gray-600 mt-2">
                          Obtuviste <strong>{resultado.aciertos} de {resultado.totalPreguntas} aciertos</strong> ({resultado.porcentaje}%)
                        </p>
                      </div>

                      <div className="p-3 rounded-lg bg-white border border-gray-200 text-xs text-gray-700 max-w-lg mx-auto flex items-center justify-center gap-2">
                        <span className="text-emerald-600 font-bold">✓</span>
                        <span>
                          Registrado para <strong>{resultado.alumnoNombre}</strong> ({resultado.alumnoMatricula}) en la Hoja de Google Sheets del Docente <strong>{exam.docenteNombre}</strong>.
                        </span>
                      </div>
                    </div>

                    {/* Desglose Reactivo por Reactivo (Estilo Google Forms Quiz) */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between px-1">
                        <h4 className="text-xs font-bold uppercase text-gray-500 tracking-wider">
                          Revisión de Reactivos (Puntos y Retroalimentación)
                        </h4>
                        <span className="text-xs font-bold text-gray-600">
                          {resultado.aciertos} de {resultado.totalPreguntas} correctas
                        </span>
                      </div>

                      {resultado.desglosePreguntas && resultado.desglosePreguntas.map((dp) => (
                        <div 
                          key={dp.id}
                          className={`bg-white rounded-xl shadow-sm border p-5 space-y-3 ${
                            dp.esCorrecta
                              ? 'border-emerald-300 border-l-4 border-l-emerald-500'
                              : 'border-red-300 border-l-4 border-l-red-500'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start space-x-2.5">
                              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                                dp.esCorrecta
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-red-100 text-red-700'
                              }`}>
                                {dp.numero}
                              </span>
                              <h5 className="text-xs sm:text-sm font-semibold text-gray-900 leading-snug">
                                {dp.texto}
                              </h5>
                            </div>

                            {/* Puntos de Google Forms */}
                            <span className={`text-xs font-bold px-2 py-0.5 rounded shrink-0 ${
                              dp.esCorrecta
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}>
                              {dp.esCorrecta ? '✓ 1/1 punto' : '✗ 0/1 punto'}
                            </span>
                          </div>

                          {/* Opciones */}
                          <div className="space-y-1.5 pl-8 text-xs">
                            {dp.opciones.map(opt => {
                              const wasSelected = dp.respuestaAlumno === opt.inciso;
                              const isCorrect = dp.respuestaCorrecta === opt.inciso;

                              let optBg = 'bg-gray-50 border-gray-200 text-gray-700';
                              if (wasSelected && isCorrect) {
                                optBg = 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold';
                              } else if (wasSelected && !isCorrect) {
                                optBg = 'bg-red-50 border-red-300 text-red-800 line-through';
                              } else if (isCorrect) {
                                optBg = 'bg-emerald-50/60 border-emerald-200 text-emerald-800 font-semibold';
                              }

                              return (
                                <div 
                                  key={opt.inciso}
                                  className={`p-2.5 rounded-lg border flex items-center space-x-2.5 ${optBg}`}
                                >
                                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                                    wasSelected
                                      ? isCorrect
                                        ? 'bg-emerald-600 text-white border-emerald-600'
                                        : 'bg-red-600 text-white border-red-600'
                                      : isCorrect
                                      ? 'bg-emerald-200 text-emerald-800 border-emerald-400'
                                      : 'bg-white text-gray-600 border-gray-300'
                                  }`}>
                                    {opt.inciso}
                                  </span>
                                  <span className="flex-1">{opt.texto}</span>
                                  {wasSelected && (
                                    <span className="text-[10px] font-bold uppercase tracking-wider">
                                      (Tu respuesta)
                                    </span>
                                  )}
                                  {isCorrect && !wasSelected && (
                                    <span className="text-[10px] font-bold uppercase text-emerald-700 tracking-wider">
                                      (Respuesta correcta)
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {/* Retroalimentación o Explicación */}
                          {(!dp.esCorrecta || dp.explicacion) && (
                            <div className="mt-2 p-3 rounded-lg bg-gray-50 border border-gray-200 text-xs space-y-1 pl-8">
                              {!dp.esCorrecta && (
                                <div className="text-gray-800 font-medium">
                                  <strong>Respuesta correcta:</strong> {dp.respuestaCorrecta}) {dp.textoCorrecto}
                                </div>
                              )}
                              {dp.explicacion && (
                                <div className="text-gray-600 text-[11px]">
                                  <strong>Explicación:</strong> {dp.explicacion}
                                </div>
                              )}
                            </div>
                          )}

                        </div>
                      ))}
                    </div>

                    {/* Botón Finalizar */}
                    <div className="pt-2 pb-4 text-center">
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-8 py-3 rounded-xl bg-[#673ab7] hover:bg-[#5b32a3] text-white font-extrabold text-xs shadow-lg shadow-purple-500/20 cursor-pointer"
                      >
                        Aceptar y Salir de la Evaluación
                      </button>
                    </div>
                  </>
                )}

              </div>
            ) : (
              /* ======================================================== */
              /* FORMULARIO DE CONTESTACIÓN (VISTA GOOGLE FORMS) */
              /* ======================================================== */
              <>
                {/* Banner de Revisión para Docente y Dirección */}
                {canReview && (
                  <div className="p-4 rounded-xl bg-gradient-to-r from-purple-800 via-indigo-800 to-purple-900 text-white border border-purple-400/40 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-400 text-black flex items-center justify-center font-black shadow shrink-0">
                        <ShieldCheck size={22} />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] bg-amber-400/20 text-amber-300 font-extrabold uppercase px-2 py-0.2 rounded border border-amber-400/40">
                            Modo Revisión: Docente y Administrador
                          </span>
                          <span className="text-[10px] text-purple-200">Google Forms Oficial</span>
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold text-white mt-0.5">
                          {showKeys ? 'Visualizando con Claves Oficiales y Puntuación' : 'Modo Prueba de Alumno (Claves Ocultas)'}
                        </h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setShowKeys(!showKeys)}
                        className="px-3.5 py-2 rounded-lg bg-white/20 hover:bg-white/30 text-white font-bold text-xs transition-colors cursor-pointer flex items-center space-x-1.5"
                      >
                        {showKeys ? (
                          <>
                            <EyeOff size={14} />
                            <span>Ocultar Claves (Vista Alumno)</span>
                          </>
                        ) : (
                          <>
                            <KeyRound size={14} />
                            <span>Mostrar Claves de Respuestas</span>
                          </>
                        )}
                      </button>

                      {onOpenSheet && (
                        <button
                          type="button"
                          onClick={onOpenSheet}
                          className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition-colors flex items-center space-x-1.5 cursor-pointer"
                        >
                          <FileSpreadsheet size={14} />
                          <span>Hoja Google Sheets</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* 1. Tarjeta de Encabezado de Google Forms */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden border-t-8 border-t-[#673ab7] p-5 sm:p-7 space-y-3">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-normal text-gray-900 tracking-tight">
                      {exam.titulo}
                    </h1>
                    {exam.descripcion && (
                      <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed whitespace-pre-line">
                        {exam.descripcion}
                      </p>
                    )}
                  </div>

                  {/* Metadatos Escolares */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100 text-xs text-gray-600">
                    <span className="font-semibold text-gray-800">
                      Profesor: <span className="text-[#673ab7]">{exam.docenteNombre}</span>
                    </span>
                    <span>•</span>
                    <span className="bg-purple-50 text-purple-800 font-bold px-2 py-0.5 rounded border border-purple-200">
                      {exam.semestre} • Grupo {exam.grupo}
                    </span>
                    <span>•</span>
                    <span className="font-medium text-gray-700">
                      {exam.materia}
                    </span>
                  </div>

                  {/* Enlace opcional a Google Forms oficial */}
                  {exam.googleFormUrl && (
                    <div className="p-3 rounded-lg bg-purple-50 border border-purple-200 flex items-center justify-between text-xs text-purple-900">
                      <div className="flex items-center space-x-2">
                        <ExternalLink size={14} className="text-[#673ab7] shrink-0" />
                        <span>Este examen también está disponible en la plataforma oficial de Google Forms.</span>
                      </div>
                      <a
                        href={exam.googleFormUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 rounded bg-[#673ab7] hover:bg-[#5b32a3] text-white font-bold text-[11px] shrink-0 transition-colors"
                      >
                        Abrir Google Form
                      </a>
                    </div>
                  )}

                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="text-red-600 font-medium">
                      * Indica que la pregunta es obligatoria
                    </span>
                    <span className="text-gray-500 font-mono text-[11px]">
                      {answeredCount} de {totalQuestions} respondidas
                    </span>
                  </div>
                </div>

                {/* 2. Tarjeta de Identificación del Alumno (Estilo Google Forms) */}
                <div className={`bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-6 space-y-4 transition-all ${
                  focusedQuestionId === 'identificacion' ? 'border-l-4 border-l-[#673ab7]' : ''
                }`}
                onClick={() => setFocusedQuestionId('identificacion')}
                >
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-900 flex items-center gap-1">
                      <span>Nombre Completo del Alumno</span>
                      <span className="text-red-600">*</span>
                    </label>
                    <p className="text-[11px] text-gray-500">
                      Escribe tu nombre completo iniciando por apellidos o como aparece en la lista escolar.
                    </p>
                    <input
                      type="text"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Tu respuesta"
                      className="w-full sm:w-3/4 pt-2 pb-1 border-b border-gray-300 focus:border-[#673ab7] focus:border-b-2 outline-none text-sm text-gray-900 transition-colors bg-transparent placeholder-gray-400 font-sans"
                    />
                  </div>

                  <div className="space-y-1 pt-2">
                    <label className="text-sm font-medium text-gray-900 flex items-center gap-1">
                      <span>Número de Matrícula Escolar (14 dígitos)</span>
                      <span className="text-red-600">*</span>
                    </label>
                    <p className="text-[11px] text-gray-500">
                      Ingresa tu matrícula oficial de CECYTE BC (ej: 24402080280001).
                    </p>
                    <input
                      type="text"
                      value={matricula}
                      onChange={(e) => setMatricula(e.target.value)}
                      placeholder="Tu respuesta"
                      className="w-full sm:w-1/2 pt-2 pb-1 border-b border-gray-300 focus:border-[#673ab7] focus:border-b-2 outline-none text-sm text-gray-900 font-mono transition-colors bg-transparent placeholder-gray-400"
                    />
                  </div>
                </div>

                {/* 3. Tarjetas Individuales de Preguntas de Google Forms */}
                {exam.preguntas.map((q, idx) => {
                  const selectedOpt = respuestas[q.id];
                  const isFocused = focusedQuestionId === q.id;

                  return (
                    <div 
                      key={q.id || idx}
                      onClick={() => setFocusedQuestionId(q.id)}
                      className={`bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-6 space-y-4 transition-all ${
                        isFocused 
                          ? 'border-l-4 border-l-[#673ab7] shadow-md' 
                          : 'hover:border-gray-300'
                      }`}
                    >
                      {/* Título de la Pregunta y Badge de Clave en Modo Revisión */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <h3 className="text-sm sm:text-base font-normal text-gray-900 leading-snug">
                          <span className="font-medium mr-1.5">{idx + 1}.</span>
                          <span>{q.texto}</span>
                          <span className="text-red-600 ml-1 font-bold">*</span>
                        </h3>
                        <div className="flex items-center gap-2 shrink-0">
                          {showKeys && q.respuestaCorrecta && (
                            <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                              <Check size={13} className="text-emerald-700" />
                              <span>Clave: {q.respuestaCorrecta}</span>
                            </span>
                          )}
                          <span className="text-[11px] font-mono text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                            {q.puntos || 1} {q.puntos === 1 ? 'punto' : 'puntos'}
                          </span>
                        </div>
                      </div>

                      {/* Opciones con Radio Buttons Idénticos a Google Forms */}
                      <div className="space-y-2.5 pt-1">
                        {q.opciones.map((opt) => {
                          const isSelected = selectedOpt === opt.inciso;
                          const isCorrectKey = showKeys && q.respuestaCorrecta === opt.inciso;

                          let optionStyles = 'hover:bg-gray-50 border border-transparent';
                          if (isSelected) {
                            optionStyles = 'bg-purple-50/60 border border-purple-200';
                          }
                          if (isCorrectKey) {
                            optionStyles = 'bg-emerald-50/80 border border-emerald-300 text-emerald-950 font-medium';
                          }

                          return (
                            <label
                              key={opt.inciso}
                              onClick={() => handleSelectOption(q.id, opt.inciso)}
                              className={`flex items-center space-x-3 p-2.5 rounded-lg cursor-pointer transition-colors ${optionStyles}`}
                            >
                              {/* Círculo Radio Button de Google Forms */}
                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                                isCorrectKey
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                  : isSelected 
                                  ? 'border-[#673ab7]' 
                                  : 'border-gray-500'
                              }`}>
                                {isCorrectKey ? (
                                  <Check size={12} className="text-white" />
                                ) : isSelected ? (
                                  <div className="w-2.5 h-2.5 rounded-full bg-[#673ab7]" />
                                ) : null}
                              </div>

                              <span className="text-xs sm:text-sm text-gray-800 select-none flex-1">
                                <span className={`mr-1.5 ${isCorrectKey ? 'font-bold text-emerald-800' : 'font-semibold text-gray-700'}`}>
                                  {opt.inciso})
                                </span>
                                {opt.texto}
                              </span>

                              {isCorrectKey && (
                                <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider bg-emerald-100/80 px-2 py-0.5 rounded">
                                  Respuesta Correcta ✓
                                </span>
                              )}
                            </label>
                          );
                        })}
                      </div>

                      {/* Explicación en Modo Revisión */}
                      {showKeys && q.explicacion && (
                        <div className="mt-2 p-3 rounded-lg bg-emerald-50/60 border border-emerald-200 text-xs text-emerald-900 space-y-0.5">
                          <span className="font-bold flex items-center gap-1 text-emerald-800">
                            💡 Justificación / Retroalimentación:
                          </span>
                          <p className="text-[11px] text-emerald-800 leading-relaxed">{q.explicacion}</p>
                        </div>
                      )}

                      {/* Indicador de reactivo respondido en modo prueba */}
                      {selectedOpt && (
                        <div className="pt-1 flex justify-end">
                          <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                            <Check size={12} /> Marcada ({selectedOpt})
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* 4. Barra Inferior de Envío (Botón Enviar de Google Forms) */}
                <div className="pt-2 pb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center space-x-3 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={handleSubmitExam}
                      disabled={isSubmitting}
                      className="w-full sm:w-auto px-8 py-2.5 rounded-lg bg-[#673ab7] hover:bg-[#5b32a3] text-white font-medium text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <>
                          <RefreshCw size={15} className="animate-spin" />
                          <span>Calificando y registrando...</span>
                        </>
                      ) : (
                        <>
                          <span>Enviar</span>
                          <ArrowRight size={15} />
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleClearForm}
                      disabled={isSubmitting || answeredCount === 0}
                      className="text-xs text-[#673ab7] hover:underline font-medium cursor-pointer px-3 py-2 disabled:opacity-30 disabled:no-underline"
                    >
                      Borrar formulario
                    </button>
                  </div>

                  <p className="text-[11px] text-gray-500 text-center sm:text-right">
                    Nunca envíes contraseñas a través de Formularios de Google.
                  </p>
                </div>

                {/* Pie de página institucional */}
                <div className="text-center text-[11px] text-gray-500 pb-2 space-y-1">
                  <p>Este contenido ha sido creado por el docente y no está respaldado por Google.</p>
                  <p className="font-medium text-gray-600">Formularios de Google • CECYTE BC Plantel Urbivillas</p>
                </div>
              </>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
