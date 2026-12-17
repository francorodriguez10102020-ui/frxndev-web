'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

// =========================================================
// CONFIGURACIÓN INICIAL (Todo editable desde el panel Admin)
// =========================================================
const CONFIG_INICIAL = {
  marca: 'FRXNDEV',
  disponibilidad: 'Disponible para nuevos proyectos',
  heroTitulo: 'Diseño y desarrollo páginas web que venden por ti.',
  heroSubtitulo:
    'Soluciones web rápidas, minimalistas y adaptadas a celular. Elige el tipo de página que necesitas, revisa el precio estimado y escríbeme directo por WhatsApp.',
  botonHeroPrincipal: 'Ver planes y precios',
  botonHeroSecundario: 'Hablar por WhatsApp',
  whatsappNumero: '59177698640',
  instagramUsuario: 'twv.frxncx',
  tiktokUsuario: '',
  facebookUrl: '',
  colorAcento: '#10b981',
  // Controles navideños editables desde el Admin
  mostrarGorroNavidad: true,
  mostrarArbolNavidad: true,
  mostrarNieve: true,
  serviciosTitulo: 'Páginas que puedo crear',
  serviciosSubtitulo:
    'Selecciona la opción que más se acerque a lo que buscas para enviarte una cotización exacta por WhatsApp.',
  notaPrecios:
    'Los precios son estimados en Bolivianos (Bs) y pueden variar según funciones extra, dominio o requerimientos específicos.',
  footerTexto: 'Desarrollo Web & Soluciones Digitales.',
  servicios: [
    {
      id: 'srv-1',
      nombre: 'Landing Page / Presentación',
      precio: 'Bs 450 - 700',
      tiempo: '3 a 5 días',
      etiqueta: 'Rápida y directa',
      descripcion:
        'Ideal para mostrar tu negocio, servicio o marca personal en una sola página profesional con botones directos a tu WhatsApp y redes.',
      incluye: [
        'Diseño 100% adaptable a celular y PC',
        'Botones directos a WhatsApp e Instagram',
        'Sección de servicios, galería y contacto',
      ],
    },
    {
      id: 'srv-2',
      nombre: 'Catálogo Web con Pedidos',
      precio: 'Bs 800 - 1,200',
      tiempo: '5 a 10 días',
      etiqueta: 'Más pedido',
      descripcion:
        'Muestra todos tus productos por categorías con buscador y carrito de compras que envía el pedido listo a tu WhatsApp.',
      incluye: [
        'Categorías, precios, fotos y variantes',
        'Carrito con pedido automático a WhatsApp',
        'Panel fácil para actualizar productos',
      ],
    },
    {
      id: 'srv-3',
      nombre: 'Tienda Virtual / Sistema a Medida',
      precio: 'Desde Bs 1,300',
      tiempo: '10 a 20 días',
      etiqueta: 'Completo',
      descripcion:
        'E-commerce completo o sistema web personalizado (reservas, inventario, panel de administración con clave, temas editables y base de datos).',
      incluye: [
        'Panel de administrador privado con clave',
        'Base de datos en tiempo real',
        'Funciones personalizadas según tu negocio',
      ],
    },
  ],
};

// Copos de nieve con posiciones, tamaños y duraciones variadas
const COPOS_NIEVE = [
  { id: 1, left: '4%', size: 4, duration: 9, delay: 0, drift: 16 },
  { id: 2, left: '10%', size: 3, duration: 12, delay: 2.5, drift: -14 },
  { id: 3, left: '16%', size: 5, duration: 10, delay: 1.2, drift: 20 },
  { id: 4, left: '22%', size: 3, duration: 13, delay: 4, drift: -18 },
  { id: 5, left: '28%', size: 4, duration: 9.5, delay: 0.7, drift: 12 },
  { id: 6, left: '34%', size: 6, duration: 14, delay: 3.1, drift: -22 },
  { id: 7, left: '40%', size: 3, duration: 11, delay: 1.8, drift: 15 },
  { id: 8, left: '46%', size: 4, duration: 10.5, delay: 5, drift: -12 },
  { id: 9, left: '52%', size: 5, duration: 12.5, delay: 0.4, drift: 18 },
  { id: 10, left: '58%', size: 3, duration: 9.8, delay: 3.6, drift: -16 },
  { id: 11, left: '64%', size: 4, duration: 13.5, delay: 2.1, drift: 14 },
  { id: 12, left: '70%', size: 5, duration: 11.2, delay: 4.5, drift: -20 },
  { id: 13, left: '76%', size: 3, duration: 10.2, delay: 1.5, drift: 10 },
  { id: 14, left: '82%', size: 6, duration: 14.2, delay: 2.9, drift: -18 },
  { id: 15, left: '88%', size: 4, duration: 9.6, delay: 0.9, drift: 16 },
  { id: 16, left: '94%', size: 3, duration: 12.2, delay: 3.8, drift: -14 },
  { id: 17, left: '13%', size: 4, duration: 11.8, delay: 6, drift: 12 },
  { id: 18, left: '49%', size: 3, duration: 10.8, delay: 5.5, drift: -15 },
  { id: 19, left: '67%', size: 4, duration: 12.8, delay: 6.5, drift: 18 },
  { id: 20, left: '85%', size: 5, duration: 11.4, delay: 4.8, drift: -12 },
];

// Cambia tu PIN privado aquí
const PIN_ADMIN = '2026';

export default function Home() {
  const [config, setConfig] = useState(CONFIG_INICIAL);
  const [cargado, setCargado] = useState(false);

  // Estados del Panel Admin
  const [modalPinAbierto, setModalPinAbierto] = useState(false);
  const [pinIngresado, setPinIngresado] = useState('');
  const [errorPin, setErrorPin] = useState('');
  const [panelAbierto, setPanelAbierto] = useState(false);
  const [copiadoIg, setCopiadoIg] = useState(false);
  const [guardadoOk, setGuardadoOk] = useState(false);

  // Cargar cambios guardados desde Supabase
  useEffect(() => {
    const cargarConfig = async () => {
      try {
        const { data, error } = await supabase
          .from('site_config')
          .select('data')
          .eq('id', 1)
          .single();

        if (!error && data?.data && Object.keys(data.data).length > 0) {
          setConfig({ ...CONFIG_INICIAL, ...data.data });
        }
      } catch (e) {
        console.error('Error cargando configuración:', e);
      } finally {
        setCargado(true);
      }
    };

    cargarConfig();
  }, []);

  const guardarCambios = async () => {
  try {
    const { error } = await supabase
      .from('site_config')
      .update({
        data: config,
      })
      .eq('id', 1);

    if (error) {
      console.error('Error guardando en Supabase:', error);
      alert('No se pudo guardar en la nube: ' + error.message);
      return;
    }

    setGuardadoOk(true);
    setTimeout(() => setGuardadoOk(false), 2000);
  } catch (e) {
    console.error('Error guardando cambios:', e);
    alert('Error inesperado al guardar.');
  }
};

const restaurarFabrica = async () => {
  if (confirm('¿Seguro que quieres restaurar todos los textos y precios originales?')) {
    setConfig(CONFIG_INICIAL);
    const { error } = await supabase
      .from('site_config')
      .update({
        data: {},
      })
      .eq('id', 1);

    if (error) {
      console.error('Error restaurando en Supabase:', error);
      alert('No se pudo restaurar en la nube: ' + error.message);
    }
  }
};
  const abrirAccesoAdmin = () => {
    setErrorPin('');
    setPinIngresado('');
    setModalPinAbierto(true);
  };

  const verificarPin = (e) => {
    e.preventDefault();
    if (pinIngresado === PIN_ADMIN) {
      setModalPinAbierto(false);
      setPanelAbierto(true);
      setErrorPin('');
    } else {
      setErrorPin('PIN incorrecto');
    }
  };

  const crearLinkWhatsApp = (mensaje) =>
    `https://wa.me/${config.whatsappNumero}?text=${encodeURIComponent(mensaje)}`;

  const linkWhatsAppGeneral = crearLinkWhatsApp(
    `Buenas! Acabo de ver tu página de ${config.marca} y quería consultar cómo trabajas para hacer una web para mi negocio.`
  );

  const linkInstagram = `https://instagram.com/${config.instagramUsuario.replace('@', '')}`;

  const copiarInstagram = () => {
    navigator.clipboard.writeText(`@${config.instagramUsuario.replace('@', '')}`);
    setCopiadoIg(true);
    setTimeout(() => setCopiadoIg(false), 2000);
  };

  // Funciones para editar servicios
  const actualizarServicio = (index, campo, valor) => {
    const copia = [...config.servicios];
    copia[index] = { ...copia[index], [campo]: valor };
    setConfig({ ...config, servicios: copia });
  };

  const actualizarIncluye = (index, textoLineas) => {
    const copia = [...config.servicios];
    copia[index] = {
      ...copia[index],
      incluye: textoLineas.split('\n').filter((l) => l.trim() !== ''),
    };
    setConfig({ ...config, servicios: copia });
  };

  const agregarServicio = () => {
    const nuevo = {
      id: `srv-${Date.now()}`,
      nombre: 'Nuevo tipo de página',
      precio: 'Bs 500',
      tiempo: '5 días',
      etiqueta: 'Nuevo',
      descripcion: 'Describe brevemente qué incluye esta página y para quién es ideal.',
      incluye: ['Diseño adaptable a celular', 'Botón a WhatsApp'],
    };
    setConfig({ ...config, servicios: [...config.servicios, nuevo] });
  };

  const eliminarServicio = (index) => {
    const copia = config.servicios.filter((_, i) => i !== index);
    setConfig({ ...config, servicios: copia });
  };

  if (!cargado) return null;

  return (
    <div className="min-h-screen bg-[#050505] text-neutral-100 antialiased selection:bg-white selection:text-black">
      {/* Animaciones para las lucecitas del árbol y copos de nieve */}
      <style jsx>{`
        @keyframes parpadeo1 {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.25; transform: scale(0.85); }
        }
        @keyframes parpadeo2 {
          0%, 100% { opacity: 0.25; transform: scale(0.85); }
          50% { opacity: 1; transform: scale(1); }
        }
        @keyframes caerNieve {
          0% {
            transform: translate3d(0, -12vh, 0);
            opacity: 0;
          }
          15% {
            opacity: 0.75;
          }
          85% {
            opacity: 0.75;
          }
          100% {
            transform: translate3d(var(--drift, 14px), 108vh, 0);
            opacity: 0;
          }
        }
        .luz-1 { animation: parpadeo1 1.4s ease-in-out infinite; }
        .luz-2 { animation: parpadeo2 1.7s ease-in-out infinite; }
        .luz-3 { animation: parpadeo1 2.1s ease-in-out infinite; }
        .copo-nieve {
          position: fixed;
          top: 0;
          border-radius: 9999px;
          background: #ffffff;
          box-shadow: 0 0 6px rgba(255, 255, 255, 0.45);
          pointer-events: none;
          z-index: 25;
          animation-name: caerNieve;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
      `}</style>

      {/* Copos de nieve cayendo */}
      {config.mostrarNieve && (
        <div className="pointer-events-none fixed inset-0 z-25 overflow-hidden" aria-hidden="true">
          {COPOS_NIEVE.map((copo) => (
            <span
              key={copo.id}
              className="copo-nieve"
              style={{
                left: copo.left,
                width: `${copo.size}px`,
                height: `${copo.size}px`,
                animationDuration: `${copo.duration}s`,
                animationDelay: `${copo.delay}s`,
                '--drift': `${copo.drift}px`,
              }}
            />
          ))}
        </div>
      )}

      {/* Navegación minimalista */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050505]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#" className="relative flex items-center gap-2.5 text-sm font-bold tracking-[0.2em]">
            {/* Gorrito de Navidad justo arriba de la marca */}
            {config.mostrarGorroNavidad && (
              <svg
                viewBox="0 0 64 48"
                className="pointer-events-none absolute -top-4 left-1.5 h-6 w-7 -rotate-12 drop-shadow-md"
                aria-hidden="true"
              >
                <path
                  d="M8 34 C12 10, 34 4, 52 22 C44 26, 36 28, 34 34 Z"
                  fill="#ef4444"
                />
                <circle cx="53" cy="24" r="5" fill="#ffffff" />
                <rect x="6" y="31" width="32" height="8" rx="4" fill="#ffffff" />
              </svg>
            )}

            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: config.colorAcento,
                boxShadow: `0 0 12px ${config.colorAcento}`,
              }}
            />
            {config.marca}
          </a>

          <div className="flex items-center gap-4">
            <a
              href="#servicios"
              className="hidden text-xs font-medium tracking-wider text-neutral-400 uppercase transition hover:text-white sm:inline"
            >
              Servicios
            </a>
            <a
              href="#redes"
              className="hidden text-xs font-medium tracking-wider text-neutral-400 uppercase transition hover:text-white sm:inline"
            >
              Redes
            </a>
            <a
              href={linkWhatsAppGeneral}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full px-4 py-2 text-xs font-semibold text-black transition hover:opacity-90 active:scale-95"
              style={{ backgroundColor: config.colorAcento }}
            >
              WhatsApp
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        {/* Hero / Portada estilo estudio */}
        <section className="py-24 md:py-32">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs text-neutral-300">
            <span
              className="h-1.5 w-1.5 animate-pulse rounded-full"
              style={{ backgroundColor: config.colorAcento }}
            />
            {config.disponibilidad}
          </div>

          <h1 className="mt-8 max-w-4xl text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl">
            {config.heroTitulo}
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-neutral-400 sm:text-lg">
            {config.heroSubtitulo}
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="#servicios"
              className="rounded-full px-7 py-3.5 text-sm font-semibold text-black transition hover:opacity-90 active:scale-95"
              style={{ backgroundColor: config.colorAcento }}
            >
              {config.botonHeroPrincipal}
            </a>
            <a
              href={linkWhatsAppGeneral}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-white/15 bg-white/[0.02] px-7 py-3.5 text-sm font-medium text-white transition hover:border-white/40 hover:bg-white/[0.06] active:scale-95"
            >
              {config.botonHeroSecundario}
            </a>
          </div>
        </section>

        {/* Catálogo de páginas y precios estimados */}
        <section id="servicios" className="border-t border-white/10 py-20">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                {config.serviciosTitulo}
              </h2>
              <p className="mt-3 max-w-xl text-sm text-neutral-400 sm:text-base">
                {config.serviciosSubtitulo}
              </p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {config.servicios.map((srv) => {
              const mensajeServicio = `Buenas! Vi tu página de ${config.marca} y me llamó la atención la opción de *${srv.nombre}* (${srv.precio}).\n\nQuería saber más detalles de cómo trabajas y cuánto demoraría aprox para mi negocio.`;

              return (
                <article
                  key={srv.id}
                  className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0b0b0b] p-7 transition duration-300 hover:border-white/30"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="rounded-full border border-white/10 px-3 py-1 text-[11px] font-medium"
                        style={{ color: config.colorAcento }}
                      >
                        {srv.etiqueta}
                      </span>
                      <span className="text-[11px] text-neutral-500">{srv.tiempo}</span>
                    </div>

                    <h3 className="mt-5 text-xl font-semibold tracking-tight">
                      {srv.nombre}
                    </h3>

                    <div className="mt-3 text-2xl font-bold tracking-tight text-white">
                      {srv.precio}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                      {srv.descripcion}
                    </p>

                    <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-xs text-neutral-300">
                      {srv.incluye.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span
                            className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: config.colorAcento }}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href={crearLinkWhatsApp(mensajeServicio)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-8 block w-full rounded-xl py-3 text-center text-xs font-semibold tracking-wider text-black uppercase transition hover:opacity-90 active:scale-[0.98]"
                    style={{ backgroundColor: config.colorAcento }}
                  >
                    Seleccionar y pedir por WhatsApp
                  </a>
                </article>
              );
            })}
          </div>

          <p className="mt-8 text-xs text-neutral-500">{config.notaPrecios}</p>
        </section>

        {/* Redes y Contacto al final */}
        <section id="redes" className="border-t border-white/10 py-20">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Mis redes y contacto directo
              </h2>
              <p className="mt-2 text-sm text-neutral-400">
                Escríbeme por donde te quede más cómodo y armamos tu página.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={linkWhatsAppGeneral}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full px-6 py-3 text-xs font-semibold text-black transition hover:opacity-90 active:scale-95"
                style={{ backgroundColor: config.colorAcento }}
              >
                WhatsApp: +{config.whatsappNumero}
              </a>

              <a
                href={linkInstagram}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-xs font-semibold text-white transition hover:border-white/40 hover:bg-white/[0.08]"
              >
                Instagram @{config.instagramUsuario.replace('@', '')}
              </a>

              <button
                type="button"
                onClick={copiarInstagram}
                className="rounded-full border border-white/10 px-4 py-3 text-xs text-neutral-400 transition hover:text-white"
              >
                {copiadoIg ? '¡Copiado!' : 'Copiar IG'}
              </button>

              {config.tiktokUsuario && (
                <a
                  href={`https://tiktok.com/@${config.tiktokUsuario.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-xs font-semibold text-white transition hover:border-white/40"
                >
                  TikTok @{config.tiktokUsuario.replace('@', '')}
                </a>
              )}

              {config.facebookUrl && (
                <a
                  href={config.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-xs font-semibold text-white transition hover:border-white/40"
                >
                  Facebook
                </a>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer con botón discreto de acceso Admin */}
      <footer className="border-t border-white/10 py-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-xs text-neutral-500">
          <span>
            © {new Date().getFullYear()} {config.marca} — {config.footerTexto}
          </span>
          <button
            type="button"
            onClick={abrirAccesoAdmin}
            className="text-neutral-700 transition hover:text-neutral-400"
            title="Panel de edición privado"
          >
            Admin
          </button>
        </div>
      </footer>

      {/* Árbol de Navidad con luces parpadeantes en la esquina inferior derecha */}
      {config.mostrarArbolNavidad && (
        <div
          className="pointer-events-none fixed right-5 bottom-5 z-30 select-none"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 120 150"
            className="h-28 w-24 drop-shadow-[0_0_18px_rgba(16,185,129,0.25)] sm:h-32 sm:w-28"
          >
            <polygon
              points="60,8 64,19 76,19 66,26 70,37 60,30 50,37 54,26 44,19 56,19"
              fill="#facc15"
              className="luz-1"
            />
            <rect x="51" y="122" width="18" height="18" rx="2" fill="#78350f" />
            <polygon points="60,26 30,65 90,65" fill="#065f46" />
            <polygon points="60,48 22,95 98,95" fill="#047857" />
            <polygon points="60,72 14,124 106,124" fill="#059669" />

            <circle cx="52" cy="54" r="3.5" fill="#ef4444" className="luz-1" />
            <circle cx="69" cy="57" r="3.5" fill="#facc15" className="luz-2" />
            <circle cx="43" cy="80" r="3.5" fill="#38bdf8" className="luz-3" />
            <circle cx="60" cy="76" r="3.5" fill="#f472b6" className="luz-1" />
            <circle cx="77" cy="83" r="3.5" fill="#facc15" className="luz-2" />
            <circle cx="32" cy="112" r="3.5" fill="#facc15" className="luz-3" />
            <circle cx="50" cy="108" r="3.5" fill="#ef4444" className="luz-2" />
            <circle cx="68" cy="113" r="3.5" fill="#38bdf8" className="luz-1" />
            <circle cx="88" cy="110" r="3.5" fill="#f472b6" className="luz-3" />
          </svg>
        </div>
      )}

      {/* Modal de PIN privado */}
      {modalPinAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={verificarPin}
            className="w-full max-w-xs rounded-2xl border border-white/15 bg-[#111] p-6"
          >
            <h3 className="text-lg font-semibold">Acceso privado</h3>
            <p className="mt-1 text-xs text-neutral-400">
              Ingresa tu PIN para editar la página.
            </p>
            <input
              type="password"
              value={pinIngresado}
              onChange={(e) => setPinIngresado(e.target.value)}
              placeholder="PIN"
              autoFocus
              className="mt-4 w-full rounded-xl border border-white/15 bg-black px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
            {errorPin && <p className="mt-2 text-xs text-red-400">{errorPin}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalPinAbierto(false)}
                className="rounded-lg px-4 py-2 text-xs text-neutral-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg px-4 py-2 text-xs font-semibold text-black"
                style={{ backgroundColor: config.colorAcento }}
              >
                Entrar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Panel lateral de edición 100% completo */}
      {panelAbierto && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-lg flex-col border-l border-white/15 bg-[#0e0e0e]">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div>
                <h2 className="text-base font-semibold">Panel Editor — {config.marca}</h2>
                <p className="text-[11px] text-neutral-400">
                  Edita cualquier texto, color, precio, red social o decoración.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPanelAbierto(false)}
                className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-neutral-300 hover:bg-white/10"
              >
                Cerrar
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-6 text-xs">
              {/* Decoración Navideña */}
              <div className="space-y-3 rounded-xl border border-white/10 bg-black/40 p-4">
                <h3 className="font-semibold tracking-wider text-neutral-200 uppercase">
                  Decoración Navideña
                </h3>
                <label className="flex cursor-pointer items-center justify-between">
                  <span className="text-neutral-300">Copitos de nieve cayendo</span>
                  <input
                    type="checkbox"
                    checked={config.mostrarNieve}
                    onChange={(e) =>
                      setConfig({ ...config, mostrarNieve: e.target.checked })
                    }
                    className="h-4 w-4 accent-emerald-500"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between">
                  <span className="text-neutral-300">Gorrito de Navidad sobre {config.marca}</span>
                  <input
                    type="checkbox"
                    checked={config.mostrarGorroNavidad}
                    onChange={(e) =>
                      setConfig({ ...config, mostrarGorroNavidad: e.target.checked })
                    }
                    className="h-4 w-4 accent-emerald-500"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between">
                  <span className="text-neutral-300">Árbol con luces en la esquina</span>
                  <input
                    type="checkbox"
                    checked={config.mostrarArbolNavidad}
                    onChange={(e) =>
                      setConfig({ ...config, mostrarArbolNavidad: e.target.checked })
                    }
                    className="h-4 w-4 accent-emerald-500"
                  />
                </label>
              </div>

              {/* Marca y Estilo */}
              <div className="space-y-3">
                <h3 className="font-semibold tracking-wider text-neutral-200 uppercase">
                  Marca y Estilo
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-neutral-400">Nombre de marca</label>
                    <input
                      value={config.marca}
                      onChange={(e) => setConfig({ ...config, marca: e.target.value })}
                      className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-neutral-400">Color de acento</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={config.colorAcento}
                        onChange={(e) =>
                          setConfig({ ...config, colorAcento: e.target.value })
                        }
                        className="h-9 w-12 cursor-pointer rounded border border-white/15 bg-black"
                      />
                      <input
                        value={config.colorAcento}
                        onChange={(e) =>
                          setConfig({ ...config, colorAcento: e.target.value })
                        }
                        className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-white"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-neutral-400">Texto disponibilidad</label>
                  <input
                    value={config.disponibilidad}
                    onChange={(e) =>
                      setConfig({ ...config, disponibilidad: e.target.value })
                    }
                    className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-white"
                  />
                </div>
              </div>

              {/* Portada (Hero) */}
              <div className="space-y-3 border-t border-white/10 pt-5">
                <h3 className="font-semibold tracking-wider text-neutral-200 uppercase">
                  Portada Principal
                </h3>
                <div>
                  <label className="mb-1 block text-neutral-400">Título principal</label>
                  <input
                    value={config.heroTitulo}
                    onChange={(e) => setConfig({ ...config, heroTitulo: e.target.value })}
                    className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-neutral-400">Subtítulo</label>
                  <textarea
                    rows={3}
                    value={config.heroSubtitulo}
                    onChange={(e) =>
                      setConfig({ ...config, heroSubtitulo: e.target.value })
                    }
                    className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-white"
                  />
                </div>
              </div>

              {/* Redes y Contacto */}
              <div className="space-y-3 border-t border-white/10 pt-5">
                <h3 className="font-semibold tracking-wider text-neutral-200 uppercase">
                  Contacto y Redes
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-neutral-400">WhatsApp (sin +)</label>
                    <input
                      value={config.whatsappNumero}
                      onChange={(e) =>
                        setConfig({ ...config, whatsappNumero: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-neutral-400">Instagram (sin @)</label>
                    <input
                      value={config.instagramUsuario}
                      onChange={(e) =>
                        setConfig({ ...config, instagramUsuario: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-neutral-400">
                      TikTok (opcional, sin @)
                    </label>
                    <input
                      value={config.tiktokUsuario}
                      onChange={(e) =>
                        setConfig({ ...config, tiktokUsuario: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-neutral-400">
                      Facebook URL (opcional)
                    </label>
                    <input
                      value={config.facebookUrl}
                      onChange={(e) =>
                        setConfig({ ...config, facebookUrl: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Servicios / Páginas y Precios */}
              <div className="space-y-4 border-t border-white/10 pt-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold tracking-wider text-neutral-200 uppercase">
                    Páginas y Precios ({config.servicios.length})
                  </h3>
                  <button
                    type="button"
                    onClick={agregarServicio}
                    className="rounded-lg border border-white/20 px-3 py-1.5 text-[11px] font-medium hover:bg-white/10"
                  >
                    + Agregar página
                  </button>
                </div>

                {config.servicios.map((srv, idx) => (
                  <div
                    key={srv.id}
                    className="space-y-2.5 rounded-xl border border-white/10 bg-black/50 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-neutral-300">
                        Opción #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => eliminarServicio(idx)}
                        className="text-[11px] text-red-400 hover:underline"
                      >
                        Eliminar
                      </button>
                    </div>
                    <input
                      value={srv.nombre}
                      onChange={(e) => actualizarServicio(idx, 'nombre', e.target.value)}
                      placeholder="Nombre del tipo de página"
                      className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-white"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        value={srv.precio}
                        onChange={(e) => actualizarServicio(idx, 'precio', e.target.value)}
                        placeholder="Precio"
                        className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-white"
                      />
                      <input
                        value={srv.tiempo}
                        onChange={(e) => actualizarServicio(idx, 'tiempo', e.target.value)}
                        placeholder="Tiempo"
                        className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-white"
                      />
                      <input
                        value={srv.etiqueta}
                        onChange={(e) =>
                          actualizarServicio(idx, 'etiqueta', e.target.value)
                        }
                        placeholder="Etiqueta"
                        className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-white"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={srv.descripcion}
                      onChange={(e) =>
                        actualizarServicio(idx, 'descripcion', e.target.value)
                      }
                      placeholder="Pequeña descripción"
                      className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-white"
                    />
                    <div>
                      <label className="mb-1 block text-[10px] text-neutral-500">
                        Qué incluye (una línea por punto)
                      </label>
                      <textarea
                        rows={3}
                        value={srv.incluye.join('\n')}
                        onChange={(e) => actualizarIncluye(idx, e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 px-6 py-4">
              <button
                type="button"
                onClick={restaurarFabrica}
                className="text-xs text-neutral-500 hover:text-red-400"
              >
                Restaurar original
              </button>
              <button
                type="button"
                onClick={guardarCambios}
                className="rounded-xl px-6 py-2.5 text-xs font-semibold text-black transition hover:opacity-90"
                style={{ backgroundColor: config.colorAcento }}
              >
                {guardadoOk ? '¡Guardado!' : 'Guardar cambios'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}