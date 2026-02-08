import React, { useState, useEffect, useRef } from 'react';
import { Calendar, MapPin, Clock, Users, Bike, User, Heart, ChevronRight, Mic, Bell, X, Check, MessageCircle, Phone, Volume2, Pause, Play } from 'lucide-react';

const TandemNorteAccesible = () => {
  // ==================== ESTADOS ====================
  const [vistaActual, setVistaActual] = useState('inicio'); // inicio, guiado-form, voluntario-dashboard
  const [modoVoz, setModoVoz] = useState(false); // Control total por voz
  const [leyendoAutomatico, setLeyendoAutomatico] = useState(true);
  const [campoActual, setCampoActual] = useState(null);
  const [reconocimientoActivo, setReconocimientoActivo] = useState(false);
  
  // Formulario guiado - SE LLENA TODO POR VOZ O MANUAL
  const [formularioGuiado, setFormularioGuiado] = useState({
    nombre: '',
    telefono: '',
    fecha: '',
    horaInicio: '',
    horaFin: '',
    zona: '',
    localidad: '',
    lugar: '',
    comentarios: ''
  });

  // Solicitudes de paseo
  const [solicitudes, setSolicitudes] = useState([
    {
      id: 1,
      nombre: 'Ana Martínez',
      telefono: '11-5678-9012',
      fecha: '2025-02-10',
      horaInicio: '10:00',
      horaFin: '12:00',
      zona: 'Zona Norte',
      localidad: 'San Isidro Román Rosell',
      lugar: 'Quinta Los Ombúes',
      comentarios: 'Primera vez en tándem',
      estado: 'pendiente',
      voluntario: null,
      tandem: null,
      fechaCreacion: '2025-02-05T10:00:00'
    }
  ]);

  // Tándems disponibles
  const [tandems] = useState([
    { id: 1, nombre: 'Tándem 1', zona: 'Zona Norte', localidad: 'San Isidro Bajo', disponible: true, ubicacion: 'Av. Libertador 16500' },
    { id: 2, nombre: 'Tándem 2', zona: 'Zona Norte', localidad: 'San Isidro Román Rosell', disponible: true, ubicacion: 'Av. Centenario 2500' },
    { id: 3, nombre: 'Tándem 3', zona: 'Zona Norte', localidad: 'Vicente López', disponible: true, ubicacion: 'Av. Maipú 3200' },
    { id: 4, nombre: 'Tándem 4', zona: 'Capital', localidad: '', disponible: true, ubicacion: 'Palermo' },
    { id: 5, nombre: 'Tándem 5', zona: 'Zona Sur', localidad: '', disponible: true, ubicacion: 'Avellaneda' },
  ]);

  // Opciones
  const zonas = ['Capital', 'Zona Norte', 'Zona Sur', 'Zona Oeste'];
  const localidadesNorte = ['San Isidro Bajo', 'San Isidro Román Rosell', 'Vicente López'];
  const horarios = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
  const lugares = [
    'Rosedal de Palermo',
    'Bosques de Palermo', 
    'Costanera Norte',
    'Reserva Ecológica',
    'Quinta Los Ombúes'
  ];

  // Referencias
  const reconocimientoRef = useRef(null);
  const sintesisRef = useRef(window.speechSynthesis);

  // ==================== VOZ ====================
  const hablar = (texto, opciones = {}) => {
    if (!leyendoAutomatico && !opciones.forzar) return;
    
    sintesisRef.current.cancel();
    const utterance = new SpeechSynthesisUtterance(texto);
    utterance.lang = 'es-AR';
    utterance.rate = opciones.rapido ? 1.2 : 0.85;
    utterance.pitch = 1;
    utterance.volume = 1;
    
    if (opciones.onEnd) {
      utterance.onend = opciones.onEnd;
    }
    
    sintesisRef.current.speak(utterance);
  };

  const detenerVoz = () => {
    sintesisRef.current.cancel();
  };

  // ==================== RECONOCIMIENTO VOZ ====================
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      reconocimientoRef.current = new SpeechRecognition();
      reconocimientoRef.current.lang = 'es-AR';
      reconocimientoRef.current.continuous = false;
      reconocimientoRef.current.interimResults = false;
      
      reconocimientoRef.current.onresult = (event) => {
        const texto = event.results[0][0].transcript;
        procesarComandoVoz(texto);
      };
      
      reconocimientoRef.current.onend = () => {
        setReconocimientoActivo(false);
        if (modoVoz && campoActual) {
          // Continuar escuchando en modo voz
          setTimeout(() => iniciarReconocimiento(), 500);
        }
      };
      
      reconocimientoRef.current.onerror = (event) => {
        console.error('Error de reconocimiento:', event.error);
        setReconocimientoActivo(false);
        if (event.error === 'no-speech') {
          hablar('No te escuché. Presioná el micrófono de nuevo.', { forzar: true });
        }
      };
    }
  }, []);

  const iniciarReconocimiento = () => {
    if (reconocimientoRef.current && !reconocimientoActivo) {
      try {
        reconocimientoRef.current.start();
        setReconocimientoActivo(true);
        console.log('Reconocimiento iniciado');
      } catch (e) {
        console.error('Error al iniciar reconocimiento:', e);
        if (e.name === 'InvalidStateError') {
          // Ya está corriendo, detener y reiniciar
          reconocimientoRef.current.stop();
          setTimeout(() => {
            try {
              reconocimientoRef.current.start();
              setReconocimientoActivo(true);
            } catch (err) {
              console.error('Error al reintentar:', err);
              hablar('Error con el micrófono. Usá el teclado para escribir.', { forzar: true });
            }
          }, 100);
        } else {
          hablar('No se pudo activar el micrófono. Usá el teclado para escribir.', { forzar: true });
        }
      }
    }
  };

  const manejarCambioManual = (campo, valor) => {
    setFormularioGuiado(prev => ({ ...prev, [campo]: valor }));
    if (leyendoAutomatico) {
      hablar(`${campo}: ${valor}`, { rapido: true });
    }
  };

  const siguienteCampoManual = () => {
    avanzarCampo(campoActual);
  };

  const procesarComandoVoz = (texto) => {
    const textoLimpio = texto.toLowerCase().trim();
    
    console.log('Comando recibido:', texto);
    hablar(`Dijiste: ${texto}`, { rapido: true });

    // NAVEGACIÓN GLOBAL
    if (textoLimpio.includes('volver') || textoLimpio.includes('inicio')) {
      volverAlInicio();
      return;
    }

    if (textoLimpio.includes('ayuda')) {
      darAyuda();
      return;
    }

    if (textoLimpio.includes('repetir')) {
      leerCampoActual();
      return;
    }

    // NAVEGACIÓN INICIO
    if (vistaActual === 'inicio') {
      if (textoLimpio.includes('solicitar') || textoLimpio.includes('paseo') || textoLimpio.includes('guiado')) {
        iniciarSolicitudPaseo();
      } else if (textoLimpio.includes('voluntario')) {
        iniciarVoluntario();
      }
      return;
    }

    // LLENADO DE FORMULARIO
    if (vistaActual === 'guiado-form' && campoActual) {
      procesarRespuestaCampo(textoLimpio, texto);
    }
  };

  const procesarRespuestaCampo = (textoLimpio, textoOriginal) => {
    switch (campoActual) {
      case 'nombre':
        setFormularioGuiado(prev => ({ ...prev, nombre: textoOriginal }));
        hablar(`Perfecto. Tu nombre es ${textoOriginal}.`, { 
          onEnd: () => avanzarCampo('nombre')
        });
        break;

      case 'telefono':
        // Limpiar y formatear teléfono
        const telefono = textoOriginal.replace(/\D/g, '');
        if (telefono.length >= 10) {
          const telefonoFormateado = telefono.slice(0, 2) + '-' + telefono.slice(2, 6) + '-' + telefono.slice(6, 10);
          setFormularioGuiado(prev => ({ ...prev, telefono: telefonoFormateado }));
          hablar(`Tu teléfono es ${telefonoFormateado}.`, {
            onEnd: () => avanzarCampo('telefono')
          });
        } else {
          hablar('Por favor decí tu teléfono completo, con el 11 adelante.');
        }
        break;

      case 'zona':
        const zonaEncontrada = zonas.find(z => textoLimpio.includes(z.toLowerCase()));
        if (zonaEncontrada) {
          setFormularioGuiado(prev => ({ ...prev, zona: zonaEncontrada, localidad: '' }));
          if (zonaEncontrada === 'Zona Norte') {
            hablar(`Seleccionaste ${zonaEncontrada}. Ahora decime la localidad.`, {
              onEnd: () => setCampoActual('localidad')
            });
          } else {
            hablar(`Seleccionaste ${zonaEncontrada}.`, {
              onEnd: () => avanzarCampo('zona')
            });
          }
        } else {
          hablar('No entendí la zona. Podés elegir: Capital, Zona Norte, Zona Sur, o Zona Oeste.');
        }
        break;

      case 'localidad':
        const localidadEncontrada = localidadesNorte.find(l => 
          textoLimpio.includes(l.toLowerCase()) ||
          (textoLimpio.includes('san isidro bajo') && l === 'San Isidro Bajo') ||
          (textoLimpio.includes('román') && l === 'San Isidro Román Rosell') ||
          (textoLimpio.includes('vicente') && l === 'Vicente López')
        );
        if (localidadEncontrada) {
          setFormularioGuiado(prev => ({ ...prev, localidad: localidadEncontrada }));
          hablar(`Seleccionaste ${localidadEncontrada}.`, {
            onEnd: () => avanzarCampo('localidad')
          });
        } else {
          hablar('No entendí la localidad. Podés elegir: San Isidro Bajo, San Isidro Román Rosell, o Vicente López.');
        }
        break;

      case 'fecha':
        // Simplificado: aceptar "hoy", "mañana", o fecha específica
        if (textoLimpio.includes('hoy')) {
          const hoy = new Date().toISOString().split('T')[0];
          setFormularioGuiado(prev => ({ ...prev, fecha: hoy }));
          hablar('Anotado para hoy.', { onEnd: () => avanzarCampo('fecha') });
        } else if (textoLimpio.includes('mañana')) {
          const manana = new Date();
          manana.setDate(manana.getDate() + 1);
          const fechaManana = manana.toISOString().split('T')[0];
          setFormularioGuiado(prev => ({ ...prev, fecha: fechaManana }));
          hablar('Anotado para mañana.', { onEnd: () => avanzarCampo('fecha') });
        } else {
          hablar('Decí "hoy" o "mañana", o ingresá la fecha manualmente.');
        }
        break;

      case 'horaInicio':
        const horaInicioEncontrada = horarios.find(h => textoLimpio.includes(h.replace(':', '')));
        if (horaInicioEncontrada) {
          setFormularioGuiado(prev => ({ ...prev, horaInicio: horaInicioEncontrada }));
          hablar(`Hora de inicio: ${horaInicioEncontrada}.`, {
            onEnd: () => avanzarCampo('horaInicio')
          });
        } else {
          hablar('No entendí la hora. Decí un horario como "nueve", "diez", "once", "catorce", "quince", "dieciséis", "diecisiete", o "dieciocho".');
        }
        break;

      case 'horaFin':
        const horaFinEncontrada = horarios.find(h => textoLimpio.includes(h.replace(':', '')));
        if (horaFinEncontrada) {
          setFormularioGuiado(prev => ({ ...prev, horaFin: horaFinEncontrada }));
          hablar(`Hora de fin: ${horaFinEncontrada}.`, {
            onEnd: () => avanzarCampo('horaFin')
          });
        } else {
          hablar('No entendí la hora de fin.');
        }
        break;

      case 'lugar':
        const lugarEncontrado = lugares.find(l => textoLimpio.includes(l.toLowerCase()));
        if (lugarEncontrado) {
          setFormularioGuiado(prev => ({ ...prev, lugar: lugarEncontrado }));
          hablar(`Lugar: ${lugarEncontrado}.`, {
            onEnd: () => avanzarCampo('lugar')
          });
        } else {
          hablar('No encontré ese lugar. Decí Rosedal, Bosques de Palermo, Costanera, Reserva Ecológica, o Quinta Los Ombúes.');
        }
        break;

      case 'comentarios':
        setFormularioGuiado(prev => ({ 
          ...prev, 
          comentarios: prev.comentarios ? `${prev.comentarios} ${textoOriginal}` : textoOriginal 
        }));
        hablar('Comentario agregado. Decí "siguiente" para continuar, o seguí agregando comentarios.', { forzar: true });
        if (textoLimpio.includes('siguiente') || textoLimpio.includes('listo') || textoLimpio.includes('enviar')) {
          avanzarCampo('comentarios');
        }
        break;
    }
  };

  const avanzarCampo = (campoActualNombre) => {
    const secuencia = formularioGuiado.zona === 'Zona Norte'
      ? ['nombre', 'telefono', 'zona', 'localidad', 'fecha', 'horaInicio', 'horaFin', 'lugar', 'comentarios', 'confirmar']
      : ['nombre', 'telefono', 'zona', 'fecha', 'horaInicio', 'horaFin', 'lugar', 'comentarios', 'confirmar'];
    
    const indiceActual = secuencia.indexOf(campoActualNombre);
    const siguienteCampo = secuencia[indiceActual + 1];
    
    if (siguienteCampo === 'confirmar') {
      confirmarEnvio();
    } else {
      setCampoActual(siguienteCampo);
      leerCampo(siguienteCampo);
    }
  };

  const leerCampo = (campo) => {
    const mensajes = {
      nombre: 'Decime tu nombre completo.',
      telefono: 'Decime tu número de teléfono, incluyendo el once al principio.',
      zona: '¿En qué zona vivís? Podés elegir: Capital, Zona Norte, Zona Sur, o Zona Oeste.',
      localidad: '¿En qué localidad de Zona Norte vivís? San Isidro Bajo, San Isidro Román Rosell, o Vicente López.',
      fecha: '¿Para qué día querés el paseo? Podés decir "hoy" o "mañana".',
      horaInicio: '¿A qué hora querés empezar el paseo?',
      horaFin: '¿A qué hora querés terminar el paseo?',
      lugar: '¿Dónde te gustaría hacer el paseo? Rosedal, Bosques de Palermo, Costanera Norte, Reserva Ecológica, o Quinta Los Ombúes.',
      comentarios: 'Si querés agregar algún comentario o necesidad especial, decilo ahora. Cuando termines, decí "siguiente".'
    };
    
    hablar(mensajes[campo] || '', { forzar: true });
  };

  const leerCampoActual = () => {
    if (campoActual) {
      leerCampo(campoActual);
    }
  };

  const confirmarEnvio = () => {
    hablar('Perfecto. Voy a enviar tu solicitud de paseo. Tu nombre es ' + formularioGuiado.nombre + 
           ', para el ' + new Date(formularioGuiado.fecha).toLocaleDateString('es-AR') +
           ', de ' + formularioGuiado.horaInicio + ' a ' + formularioGuiado.horaFin +
           ', en ' + formularioGuiado.lugar + '. ¿Está todo bien? Decí "confirmar" para enviar o "corregir" para volver atrás.', 
           { forzar: true });
    setCampoActual('confirmacion-final');
  };

  // ==================== ACCIONES ====================
  const iniciarSolicitudPaseo = () => {
    setVistaActual('guiado-form');
    setModoVoz(true);
    setCampoActual('nombre');
    hablar('Perfecto. Vamos a solicitar tu paseo. Te voy a hacer unas preguntas. Respondé después del tono.', {
      forzar: true,
      onEnd: () => {
        setTimeout(() => {
          leerCampo('nombre');
          setTimeout(() => iniciarReconocimiento(), 1000);
        }, 500);
      }
    });
  };

  const iniciarVoluntario = () => {
    setVistaActual('voluntario-dashboard');
    hablar('Bienvenido voluntario. Mostrando solicitudes disponibles.', { forzar: true });
  };

  const volverAlInicio = () => {
    setVistaActual('inicio');
    setCampoActual(null);
    setModoVoz(false);
    setFormularioGuiado({
      nombre: '', telefono: '', fecha: '', horaInicio: '', horaFin: '',
      zona: '', localidad: '', lugar: '', comentarios: ''
    });
    hablar('Volviendo al inicio.', { forzar: true });
  };

  const darAyuda = () => {
    const mensajesAyuda = {
      inicio: 'Estás en la pantalla de inicio. Decí "solicitar paseo" para pedir un paseo, o "voluntario" para ver solicitudes.',
      'guiado-form': `Estás completando el formulario. Campo actual: ${campoActual}. Decí "repetir" para escuchar la pregunta de nuevo, "volver" para cancelar, o respondé la pregunta.`,
      'voluntario-dashboard': 'Estás viendo las solicitudes disponibles. Usa los botones para aceptar paseos.'
    };
    
    hablar(mensajesAyuda[vistaActual] || 'Ayuda no disponible.', { forzar: true });
  };

  const enviarSolicitud = () => {
    const nuevaSolicitud = {
      id: solicitudes.length + 1,
      ...formularioGuiado,
      estado: 'pendiente',
      voluntario: null,
      tandem: null,
      fechaCreacion: new Date().toISOString()
    };
    
    setSolicitudes([nuevaSolicitud, ...solicitudes]);
    
    // Alarma para voluntarios
    sonarAlarma();
    
    hablar('¡Solicitud enviada con éxito! Te vamos a contactar cuando un voluntario acepte tu paseo. Gracias por usar Tándem Norte.', {
      forzar: true,
      onEnd: () => {
        setTimeout(() => volverAlInicio(), 2000);
      }
    });
  };

  const sonarAlarma = () => {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 300, 600].forEach(delay => {
      setTimeout(() => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 800;
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.2);
      }, delay);
    });
  };

  const aceptarSolicitud = (solicitudId, tandemId) => {
    setSolicitudes(prev => prev.map(s => 
      s.id === solicitudId ? { ...s, estado: 'aceptada', tandem: tandemId, voluntario: 'Voluntario Actual' } : s
    ));
    hablar('Solicitud aceptada. Podés contactar al participante.', { forzar: true });
  };

  // ==================== EFECTOS ====================
  useEffect(() => {
    if (vistaActual === 'inicio') {
      hablar('Bienvenido a Tándem Norte Paseos Inclusivos. Decí "solicitar paseo" para pedir un paseo, o "voluntario" para ayudar. También podés usar los botones grandes en la pantalla.', { forzar: true });
    }
  }, [vistaActual]);

  // Manejar confirmación final
  useEffect(() => {
    if (campoActual === 'confirmacion-final' && reconocimientoActivo) {
      // Ya se está escuchando la confirmación
    }
  }, [campoActual, reconocimientoActivo]);

  useEffect(() => {
    if (campoActual === 'confirmacion-final') {
      const handleConfirmacion = (texto) => {
        if (texto.includes('confirmar') || texto.includes('sí') || texto.includes('si') || texto.includes('enviar')) {
          enviarSolicitud();
        } else if (texto.includes('corregir') || texto.includes('volver') || texto.includes('no')) {
          setCampoActual('nombre');
          hablar('Está bien, volvamos al principio.', { forzar: true, onEnd: () => leerCampo('nombre') });
        }
      };

      // Override temporal del procesador
      const originalProcesar = reconocimientoRef.current?.onresult;
      if (reconocimientoRef.current) {
        reconocimientoRef.current.onresult = (event) => {
          const texto = event.results[0][0].transcript.toLowerCase();
          handleConfirmacion(texto);
        };
      }

      return () => {
        if (reconocimientoRef.current) {
          reconocimientoRef.current.onresult = originalProcesar;
        }
      };
    }
  }, [campoActual]);

  // ==================== RENDER ====================
  
  // PANTALLA INICIO
  if (vistaActual === 'inicio') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-green-600 p-4 flex items-center justify-center">
        <div className="max-w-4xl w-full">
          {/* Header */}
          <div className="text-center mb-12">
            <Heart className="w-24 h-24 text-white mx-auto mb-6" />
            <h1 className="text-7xl font-bold text-white mb-4">TANDEM NORTE</h1>
            <p className="text-3xl text-white font-semibold">Paseos Inclusivos</p>
          </div>

          {/* Control de voz */}
          <div className="text-center mb-12">
            <button
              onClick={() => {
                setLeyendoAutomatico(!leyendoAutomatico);
                hablar(leyendoAutomatico ? 'Voz desactivada' : 'Voz activada', { forzar: true });
              }}
              className="bg-white text-blue-600 px-8 py-4 rounded-full font-bold text-xl shadow-lg hover:scale-105 transition mb-4"
            >
              {leyendoAutomatico ? <><Volume2 className="inline w-6 h-6 mr-2" /> Voz Activada</> : <><Volume2 className="inline w-6 h-6 mr-2" /> Voz Desactivada</>}
            </button>
            <p className="text-white text-lg">Podés navegar todo con tu voz o con botones grandes</p>
          </div>

          {/* Botones principales - ENORMES */}
          <div className="grid md:grid-cols-2 gap-8">
            <button
              onClick={iniciarSolicitudPaseo}
              onFocus={() => hablar('Solicitar un paseo')}
              className="bg-white rounded-3xl shadow-2xl p-12 hover:scale-105 transition-all transform"
              style={{ minHeight: '300px' }}
            >
              <User className="w-32 h-32 text-green-600 mx-auto mb-6" />
              <h2 className="text-5xl font-bold text-gray-800 mb-4">SOLICITAR PASEO</h2>
              <p className="text-2xl text-gray-600">Pedí tu paseo en tándem</p>
            </button>

            <button
              onClick={iniciarVoluntario}
              onFocus={() => hablar('Ser voluntario')}
              className="bg-white rounded-3xl shadow-2xl p-12 hover:scale-105 transition-all transform"
              style={{ minHeight: '300px' }}
            >
              <Heart className="w-32 h-32 text-blue-600 mx-auto mb-6" />
              <h2 className="text-5xl font-bold text-gray-800 mb-4">SER VOLUNTARIO</h2>
              <p className="text-2xl text-gray-600">Ayudá con un paseo</p>
            </button>
          </div>

          {/* Info */}
          <div className="mt-12 text-center space-y-4">
            <p className="text-white text-2xl">🎤 Presioná los botones o decí en voz alta tu elección</p>
            <p className="text-white text-xl">⌨️ También podés usar el teclado para escribir toda la información</p>
          </div>
        </div>
      </div>
    );
  }

  // FORMULARIO GUIADO - MODO VOZ + TECLADO
  if (vistaActual === 'guiado-form') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-600 to-blue-600 p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <button
              onClick={volverAlInicio}
              className="bg-white text-blue-600 px-8 py-4 rounded-lg font-bold text-2xl hover:scale-105 transition"
            >
              ← Volver
            </button>
            <button
              onClick={darAyuda}
              className="bg-yellow-400 text-gray-800 px-8 py-4 rounded-lg font-bold text-2xl hover:scale-105 transition"
            >
              ❓ Ayuda
            </button>
          </div>

          {/* Indicador de campo actual */}
          <div className="bg-white rounded-3xl shadow-2xl p-12 mb-8">
            <h2 className="text-5xl font-bold text-gray-800 mb-8 text-center">
              {campoActual === 'nombre' && 'Tu Nombre'}
              {campoActual === 'telefono' && 'Tu Teléfono'}
              {campoActual === 'zona' && 'Tu Zona'}
              {campoActual === 'localidad' && 'Tu Localidad'}
              {campoActual === 'fecha' && 'Fecha del Paseo'}
              {campoActual === 'horaInicio' && 'Hora de Inicio'}
              {campoActual === 'horaFin' && 'Hora de Fin'}
              {campoActual === 'lugar' && 'Lugar del Paseo'}
              {campoActual === 'comentarios' && 'Comentarios'}
              {campoActual === 'confirmacion-final' && 'Confirmar Envío'}
            </h2>

            {/* Input manual + botón de voz */}
            <div className="mb-8">
              {campoActual === 'nombre' && (
                <input
                  type="text"
                  value={formularioGuiado.nombre}
                  onChange={(e) => manejarCambioManual('nombre', e.target.value)}
                  placeholder="Escribí o decí tu nombre"
                  className="w-full px-6 py-6 text-3xl border-4 border-gray-300 rounded-2xl focus:border-blue-500 focus:outline-none"
                  aria-label="Tu nombre"
                  autoFocus
                />
              )}

              {campoActual === 'telefono' && (
                <input
                  type="tel"
                  value={formularioGuiado.telefono}
                  onChange={(e) => manejarCambioManual('telefono', e.target.value)}
                  placeholder="Escribí o decí tu teléfono (ej: 11-1234-5678)"
                  className="w-full px-6 py-6 text-3xl border-4 border-gray-300 rounded-2xl focus:border-blue-500 focus:outline-none"
                  aria-label="Tu teléfono"
                  autoFocus
                />
              )}

              {campoActual === 'zona' && (
                <select
                  value={formularioGuiado.zona}
                  onChange={(e) => manejarCambioManual('zona', e.target.value)}
                  className="w-full px-6 py-6 text-3xl border-4 border-gray-300 rounded-2xl focus:border-blue-500 focus:outline-none"
                  aria-label="Tu zona"
                  autoFocus
                >
                  <option value="">Seleccioná tu zona</option>
                  {zonas.map(z => <option key={z} value={z}>{z}</option>)}
                </select>
              )}

              {campoActual === 'localidad' && (
                <select
                  value={formularioGuiado.localidad}
                  onChange={(e) => manejarCambioManual('localidad', e.target.value)}
                  className="w-full px-6 py-6 text-3xl border-4 border-gray-300 rounded-2xl focus:border-blue-500 focus:outline-none"
                  aria-label="Tu localidad"
                  autoFocus
                >
                  <option value="">Seleccioná tu localidad</option>
                  {localidadesNorte.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              )}

              {campoActual === 'fecha' && (
                <input
                  type="date"
                  value={formularioGuiado.fecha}
                  onChange={(e) => manejarCambioManual('fecha', e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-6 py-6 text-3xl border-4 border-gray-300 rounded-2xl focus:border-blue-500 focus:outline-none"
                  aria-label="Fecha del paseo"
                  autoFocus
                />
              )}

              {campoActual === 'horaInicio' && (
                <select
                  value={formularioGuiado.horaInicio}
                  onChange={(e) => manejarCambioManual('horaInicio', e.target.value)}
                  className="w-full px-6 py-6 text-3xl border-4 border-gray-300 rounded-2xl focus:border-blue-500 focus:outline-none"
                  aria-label="Hora de inicio"
                  autoFocus
                >
                  <option value="">Seleccioná hora de inicio</option>
                  {horarios.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              )}

              {campoActual === 'horaFin' && (
                <select
                  value={formularioGuiado.horaFin}
                  onChange={(e) => manejarCambioManual('horaFin', e.target.value)}
                  className="w-full px-6 py-6 text-3xl border-4 border-gray-300 rounded-2xl focus:border-blue-500 focus:outline-none"
                  aria-label="Hora de fin"
                  autoFocus
                >
                  <option value="">Seleccioná hora de fin</option>
                  {horarios.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              )}

              {campoActual === 'lugar' && (
                <select
                  value={formularioGuiado.lugar}
                  onChange={(e) => manejarCambioManual('lugar', e.target.value)}
                  className="w-full px-6 py-6 text-3xl border-4 border-gray-300 rounded-2xl focus:border-blue-500 focus:outline-none"
                  aria-label="Lugar del paseo"
                  autoFocus
                >
                  <option value="">Seleccioná el lugar</option>
                  {lugares.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              )}

              {campoActual === 'comentarios' && (
                <textarea
                  value={formularioGuiado.comentarios}
                  onChange={(e) => manejarCambioManual('comentarios', e.target.value)}
                  placeholder="Escribí o decí tus comentarios"
                  rows="4"
                  className="w-full px-6 py-6 text-3xl border-4 border-gray-300 rounded-2xl focus:border-blue-500 focus:outline-none"
                  aria-label="Comentarios"
                  autoFocus
                />
              )}

              {campoActual === 'confirmacion-final' && (
                <div className="bg-blue-50 rounded-2xl p-8">
                  <h3 className="text-3xl font-bold text-gray-800 mb-6">Resumen de tu solicitud:</h3>
                  <div className="space-y-3 text-2xl">
                    <p><strong>Nombre:</strong> {formularioGuiado.nombre}</p>
                    <p><strong>Teléfono:</strong> {formularioGuiado.telefono}</p>
                    <p><strong>Fecha:</strong> {new Date(formularioGuiado.fecha).toLocaleDateString('es-AR')}</p>
                    <p><strong>Horario:</strong> {formularioGuiado.horaInicio} - {formularioGuiado.horaFin}</p>
                    <p><strong>Lugar:</strong> {formularioGuiado.lugar}</p>
                    <p><strong>Zona:</strong> {formularioGuiado.zona} {formularioGuiado.localidad && `- ${formularioGuiado.localidad}`}</p>
                    {formularioGuiado.comentarios && <p><strong>Comentarios:</strong> {formularioGuiado.comentarios}</p>}
                  </div>
                  <div className="mt-8 flex gap-4">
                    <button
                      onClick={enviarSolicitud}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white px-8 py-6 rounded-2xl font-bold text-3xl"
                    >
                      ✓ CONFIRMAR Y ENVIAR
                    </button>
                    <button
                      onClick={() => {
                        setCampoActual('nombre');
                        hablar('Volviendo al principio para corregir.', { forzar: true });
                      }}
                      className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white px-8 py-6 rounded-2xl font-bold text-3xl"
                    >
                      ✏️ CORREGIR
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Controles de voz y siguiente */}
            {campoActual !== 'confirmacion-final' && (
              <div className="space-y-6">
                {/* Botón micrófono */}
                <button
                  onClick={() => {
                    if (reconocimientoActivo) {
                      reconocimientoRef.current?.stop();
                      setReconocimientoActivo(false);
                    } else {
                      leerCampoActual();
                      setTimeout(() => iniciarReconocimiento(), 1500);
                    }
                  }}
                  className={`w-full ${reconocimientoActivo ? 'bg-red-600 animate-pulse' : 'bg-blue-600 hover:bg-blue-700'} text-white rounded-3xl py-12 shadow-2xl transition-all`}
                >
                  <Mic className="w-24 h-24 mx-auto mb-4" />
                  <p className="text-3xl font-bold">
                    {reconocimientoActivo ? '🎤 ESCUCHANDO...' : '🎤 USAR MICRÓFONO'}
                  </p>
                </button>

                {/* Botón siguiente */}
                <button
                  onClick={siguienteCampoManual}
                  className="w-full bg-green-600 hover:bg-green-700 text-white rounded-3xl py-8 shadow-xl font-bold text-3xl transition-all"
                >
                  SIGUIENTE →
                </button>
              </div>
            )}
          </div>

          {/* Resumen lateral de datos ingresados */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h3 className="text-3xl font-bold text-gray-800 mb-6">📋 Datos ingresados:</h3>
            <div className="grid md:grid-cols-2 gap-4 text-xl">
              <p className={formularioGuiado.nombre ? 'text-green-700 font-semibold' : 'text-gray-400'}>
                <strong>Nombre:</strong> {formularioGuiado.nombre || '(pendiente)'}
              </p>
              <p className={formularioGuiado.telefono ? 'text-green-700 font-semibold' : 'text-gray-400'}>
                <strong>Teléfono:</strong> {formularioGuiado.telefono || '(pendiente)'}
              </p>
              <p className={formularioGuiado.zona ? 'text-green-700 font-semibold' : 'text-gray-400'}>
                <strong>Zona:</strong> {formularioGuiado.zona || '(pendiente)'}
              </p>
              <p className={formularioGuiado.localidad || formularioGuiado.zona !== 'Zona Norte' ? 'text-green-700 font-semibold' : 'text-gray-400'}>
                <strong>Localidad:</strong> {formularioGuiado.localidad || (formularioGuiado.zona !== 'Zona Norte' ? 'N/A' : '(pendiente)')}
              </p>
              <p className={formularioGuiado.fecha ? 'text-green-700 font-semibold' : 'text-gray-400'}>
                <strong>Fecha:</strong> {formularioGuiado.fecha ? new Date(formularioGuiado.fecha).toLocaleDateString('es-AR') : '(pendiente)'}
              </p>
              <p className={formularioGuiado.horaInicio && formularioGuiado.horaFin ? 'text-green-700 font-semibold' : 'text-gray-400'}>
                <strong>Horario:</strong> {formularioGuiado.horaInicio && formularioGuiado.horaFin ? `${formularioGuiado.horaInicio} - ${formularioGuiado.horaFin}` : '(pendiente)'}
              </p>
              <p className={formularioGuiado.lugar ? 'text-green-700 font-semibold md:col-span-2' : 'text-gray-400 md:col-span-2'}>
                <strong>Lugar:</strong> {formularioGuiado.lugar || '(pendiente)'}
              </p>
              <p className={formularioGuiado.comentarios ? 'text-green-700 font-semibold md:col-span-2' : 'text-gray-400 md:col-span-2'}>
                <strong>Comentarios:</strong> {formularioGuiado.comentarios || '(opcional)'}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // DASHBOARD VOLUNTARIO
  if (vistaActual === 'voluntario-dashboard') {
    const solicitudesPendientes = solicitudes.filter(s => s.estado === 'pendiente');
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800">Panel Voluntario</h1>
            <button
              onClick={volverAlInicio}
              className="bg-red-500 text-white px-6 py-3 rounded-lg font-bold text-xl"
            >
              Salir
            </button>
          </div>

          {/* Solicitudes */}
          <div className="space-y-6">
            {solicitudesPendientes.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <p className="text-3xl text-gray-600">No hay solicitudes pendientes</p>
              </div>
            ) : (
              solicitudesPendientes.map(sol => (
                <div key={sol.id} className="bg-white rounded-2xl shadow-xl p-8">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-3xl font-bold text-gray-800 mb-4">{sol.nombre}</h3>
                      <div className="space-y-2 text-xl">
                        <p><Phone className="inline w-5 h-5 mr-2" /><strong>Tel:</strong> {sol.telefono}</p>
                        <p><Calendar className="inline w-5 h-5 mr-2" /><strong>Fecha:</strong> {new Date(sol.fecha).toLocaleDateString('es-AR')}</p>
                        <p><Clock className="inline w-5 h-5 mr-2" /><strong>Horario:</strong> {sol.horaInicio} - {sol.horaFin}</p>
                        <p><MapPin className="inline w-5 h-5 mr-2" /><strong>Lugar:</strong> {sol.lugar}</p>
                        <p><MapPin className="inline w-5 h-5 mr-2" /><strong>Zona:</strong> {sol.zona} {sol.localidad && `- ${sol.localidad}`}</p>
                      </div>
                      {sol.comentarios && (
                        <div className="mt-4 bg-blue-50 p-4 rounded-lg">
                          <p className="text-lg"><strong>Comentarios:</strong> {sol.comentarios}</p>
                        </div>
                      )}
                    </div>

                    <div>
                      <h4 className="text-xl font-bold text-gray-700 mb-4">Tándems disponibles en la zona:</h4>
                      <div className="space-y-3">
                        {tandems
                          .filter(t => t.disponible && t.zona === sol.zona && (!sol.localidad || t.localidad === sol.localidad))
                          .map(tandem => (
                            <button
                              key={tandem.id}
                              onClick={() => aceptarSolicitud(sol.id, tandem.nombre)}
                              className="w-full bg-green-600 hover:bg-green-700 text-white px-6 py-4 rounded-lg font-bold text-lg text-left"
                            >
                              <Bike className="inline w-6 h-6 mr-2" />
                              {tandem.nombre} - {tandem.ubicacion}
                            </button>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default TandemNorteAccesible;