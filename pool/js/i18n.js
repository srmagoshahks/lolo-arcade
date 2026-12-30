/* Lolo Pool — Textos en español (window.Pool.I18n) */
(function () {
  'use strict';
  var Pool = (window.Pool = window.Pool || {});

  var LANGUAGES = [
    { code: 'es', name: 'Español', short: 'ES', htmlLang: 'es', ogLocale: 'es_AR', sub: 'Español' }
  ];

  var currentLang = 'es';

  function normalize() { return 'es'; }
  function detectBrowser() { return 'es'; }

  /* ================================ Idioma Español ================================ */
  var PACK = {
    meta: {
      title: 'Lolo Pool · Billar Bola 8 de Lolo sobre ruedas',
      description: 'Jugá al pool bola 8 desde PC o celular con la estética de Lolo sobre ruedas. 2 jugadores local, contra la computadora en 4 niveles y 12 retos.',
      ogTitle: 'Lolo Pool · Billar Bola 8 de Lolo sobre ruedas',
      ogDesc: 'Física realista, mesa gris con paño celeste y logo de Lolo sobre ruedas. 2 jugadores local y contra la computadora.'
    },
    ui: {
      'canvas.label': 'Mesa de billar Lolo Pool',

      'menu.eyebrow': 'LOLO SOBRE RUEDAS · 2 JUGADORES Y VS COMPUTADORA',
      'menu.titleHtml': '<span>LOLO</span> POOL',
      'menu.titleEn': 'B I L L A R \u00a0 B O L A \u00a0 8',
      'menu.taglineHtml': '¡Elegí 2 jugadores para jugar hermano contra hermano,<br>o desafiá a la computadora en 4 niveles!',
      'menu.solo': 'Vs Computadora',
      'menu.soloSub': 'Enfrentá a la PC en 4 niveles',
      'menu.pvp': '2 Jugadores',
      'menu.pvpSub': 'Turnos locales en el mismo dispositivo',
      'menu.online': 'Duelo Online',
      'menu.onlineSub': 'Jugá con amigos usando un código de sala',
      'menu.levels': 'Modo Reto',
      'menu.levelsSub': 'Superá 12 mesas y ganá monedas y tacos',
      'menu.shop': 'Tienda',
      'menu.help': 'Controles',
      'menu.fullscreen': 'Pantalla completa',
      'menu.walletCuePrefix': 'Taco · ',
      'menu.showcaseCurrent': 'Taco equipado',
      'menu.changeCue': 'Cambiar taco',
      'menu.recordLabel': 'Récord personal',
      'menu.recordInit': 'Sin partidas aún',
      'menu.recordText': 'Superados {cleared}/{total} · {wins}V {losses}D',
      'menu.foot': '© Lolo sobre ruedas · Lolo Pool',
      'menu.statPower': 'Fuerza',
      'menu.statSpin': 'Efecto',
      'menu.statAim': 'Guía',

      'diff.kicker': 'PARTIDA INDIVIDUAL',
      'diff.title': 'Elegí la dificultad',
      'diff.sub': 'Cuanto más alto el nivel, más precisa es la computadora.',
      'diff.easy.badge': 'FÁCIL',
      'diff.easy.name': 'Novato de Sala',
      'diff.easy.desc': 'Comete fallos; ideal para practicar',
      'diff.normal.badge': 'NORMAL',
      'diff.normal.name': 'Sparring Pro',
      'diff.normal.desc': 'Tiro firme; aprovecha bolas claras',
      'diff.hard.badge': 'MAESTRO',
      'diff.hard.name': 'Maestro Bola 8',
      'diff.hard.desc': 'Calcula posición y encadena troneras',
      'diff.legend.badge': 'LEYENDA',
      'diff.legend.name': 'Leyenda del Taco',
      'diff.legend.desc': 'Bandas, defensas y mesas limpias',
      'diff.back': 'Volver',
      'diff.start': 'Jugar',

      'online.eyebrow': 'ONLINE · MULTIJUGADOR',
      'online.title': 'Duelo Online',
      'online.sub': 'Creá una sala y compartí el código de 4 dígitos con un amigo.',
      'online.create': 'Crear sala',
      'online.or': 'O',
      'online.codePlaceholder': 'Código de 4 dígitos',
      'online.join': 'Unirse',
      'online.roomLabel': 'CÓDIGO DE SALA',
      'online.copy': 'Copiar código',
      'online.waitOpp': 'Esperando al rival…',
      'online.backMenu': 'Menú principal',
      'online.status.missing': 'Módulo de red no cargado',
      'online.status.disconnected': 'Desconectado',
      'online.status.connected': 'Conectado al servidor',
      'online.status.inRoom': 'Conectado · Sala {code}',
      'online.status.creating': 'Creando sala…',
      'online.status.createTimeout': 'Tiempo agotado al crear sala',
      'online.status.connectFailServer': 'Error de conexión al servidor',
      'online.status.badCode': 'Ingresá un código de 4 dígitos',
      'online.status.selfJoin': 'No podés unirte a tu propia sala',
      'online.status.joining': 'Uniéndose a la sala…',
      'online.status.noRoom': 'Sala inexistente o expirada',
      'online.status.roomFull': 'Sala llena',
      'online.status.joinTimeout': 'Tiempo de espera agotado',
      'online.status.connectFail': 'Error de conexión',
      'online.copiedToast': 'Código copiado: {code}',
      'online.copyFallbackToast': 'Código de sala: {code}',
      'online.reconnectingToast': 'Partida activa detectada, reconectando a {code}…',
      'online.rejoinEnded': 'La partida anterior terminó.',
      'online.rejoinExpired': 'La sala anterior expiró.',
      'online.rejoinFailed': 'Error al reconectar. Creá o unite a una sala.',
      'online.versionMismatch': 'Versión incompatible. Recargá la página.',
      'online.rematchToast': '¡Revancha iniciada!',
      'online.firstYou': '¡Tu saque! Apuntá y tirá.',
      'online.firstOpp': 'Saca el rival — esperá tu turno.',
      'online.connLostRejoin': 'Conexión perdida, recuperando…',
      'online.sessionReplaced': 'Partida reanudada en otra pestaña',
      'online.forceResumedToast': 'El rival reanudó la partida',
      'online.rematchSentToast': 'Revancha solicitada · Esperando al rival',
      'online.rematchWaitingHtml': 'Esperando al rival…<br><span id="rematch-countdown">Se cerrará en <b>03:00</b> si no responde</span>',
      'online.rematchWaitingShort': 'Esperando al rival…',
      'online.rematchOppAsk': '¡El rival quiere revancha!',
      'online.rematchAgree': 'Aceptar revancha',
      'online.rematchCancelled': 'El rival canceló la revancha',
      'online.roomClosedRecreate': 'Sala cerrada. Creá una nueva.',
      'online.roomClosedNoScore': 'Sala cerrada — partida anulada',
      'online.oppReconnected': 'Rival reconectado — partida en curso',
      'online.syncedSuffix': ' · Mesa sincronizada',
      'online.roomInvalidNoScore': 'Sala expirada — partida anulada',
      'online.oppPlacedCue': 'El rival colocó la bola blanca',
      'online.groupAssigned': '{who} juega {group}',
      'online.restartBlocked': 'No se puede reiniciar online. Continuá o salí.',
      'online.oppLeftTitle': 'El rival abandonó la sala',
      'online.oppLeftMsg': 'Tu rival salió de la sala y no es posible jugar la revancha.',
      'online.oppLeftConfirm': 'OK, Menú principal',
      'online.roomDisconnMenu': 'Sala desconectada. Volvé al menú.',

      'common.back': 'Volver',
      'common.cancel': 'Cancelar',
      'common.buy': 'Comprar',
      'common.you': 'Vos',
      'common.me': 'Yo',
      'common.opp': 'Rival',
      'common.aiShort': 'PC',
      'common.p1': 'Jugador 1',
      'common.p2': 'Jugador 2',
      'common.p1Short': 'J1',
      'common.p2Short': 'J2',
      'common.aiName': 'PC · {tier}',

      'levels.kicker': 'RETOS',
      'levels.title': 'Modo Reto',
      'levels.lead': 'Doce mesas armadas especialmente. Embocá las bolas objetivo en pocos tiros para ganar estrellas, monedas y tacos.',
      'levels.index': 'NIVEL {num}',
      'levels.unlockPrev': 'Superá el nivel anterior',
      'levels.cleared': 'Completado',
      'levels.notFound': 'Nivel no encontrado',

      'shop.kickerCues': 'COLECCIÓN',
      'shop.titleCues': 'Tienda de Tacos',
      'shop.leadCues': 'Ganá monedas en partidas y retos. Conseguí estrellas para desbloquear tacos mejores.',
      'shop.kickerEmotes': 'REACCIONES',
      'shop.titleEmotes': 'Gestos y Objetos',
      'shop.leadEmotes': 'Reacciones animadas y objetos divertidos para las partidas.',
      'shop.tabsLabel': 'Categorías',
      'shop.tabCues': 'Tacos',
      'shop.tabEmotes': 'Gestos',
      'shop.owned': 'En tu poder',
      'shop.equippedTag': 'Equipado',
      'shop.equippedBtn': 'Equipado',
      'shop.equipBtn': 'Equipar',
      'shop.lockedBtn': 'Bloqueado',
      'shop.noCoinsBtn': 'Sin monedas',
      'shop.buyBtn': 'Comprar',
      'shop.unlockedBtn': 'Desbloqueado',
      'shop.buyUnlockBtn': 'Desbloquear',
      'shop.defaultUnlocked': 'Gratis inicial',
      'shop.coinsUnit': '{n} monedas',
      'shop.starsUnlock': '{n}★ desbloq.',
      'shop.needStars': 'Requiere {n}★',
      'shop.starterCue': 'Taco inicial',
      'shop.rewardTag': 'Gratis al pasar «{name}»',
      'shop.shapeTag': 'Especial · {shape}',
      'shop.shape.rod': 'Caña',
      'shop.shape.pistol': 'Rifle',
      'shop.shape.wand': 'Varita',
      'shop.shape.golf': 'Putter',
      'shop.shape.dragon': 'Dragón',
      'shop.tier.starter': 'INICIAL',
      'shop.tier.novice': 'NOVATO',
      'shop.tier.advanced': 'PRO',
      'shop.tier.featured': 'ESPECIAL',
      'shop.tier.collector': 'ÉLITE',
      'shop.tier.legend': 'LEYENDA',
      'shop.tier.free': 'GRATIS',
      'shop.tier.interactive': 'LANZABLE',
      'shop.tier.rare': 'RARO',
      'shop.tier.supreme': 'MÍTICO',
      'shop.emoteKindThrow': 'Lanzamiento',
      'shop.emoteKindBubble': 'Burbuja',
      'shop.confirmCancelLabel': 'Cancelar compra',
      'shop.confirmBuyCue': 'Confirmar compra',
      'shop.confirmBuyEmote': 'Desbloquear gesto',
      'shop.confirmCostLabel': 'Costo',
      'shop.confirmCoinsLabel': 'monedas',
      'shop.confirmNoteCue': 'Se equipa tras comprar',
      'shop.confirmNoteCueStars': 'Se equipa al comprar · {n}★ cumplidas',
      'shop.confirmNoteEmote': 'Desbloqueo permanente',
      'shop.confirmNow': 'Saldo actual',
      'shop.confirmLeft': 'Saldo final',
      'shop.confirmOk': 'Confirmar',

      'help.kicker': 'GUÍA',
      'help.title': 'Cómo jugar',
      'help.c1.t': 'Apuntar y regla',
      'help.c1.p': 'Mové el mouse o arrastrá en la mesa para apuntar. Usá <strong>−0.5° / −0.05° / +0.05° / +0.5°</strong> o deslizá la regla inferior. Con teclado <kbd>←</kbd> <kbd>→</kbd> ajustás 0.02° (<kbd>Shift</kbd> para 0.004°).',
      'help.c2.t': 'Fuerza y tiro',
      'help.c2.p': 'PC: mantené clic izquierdo para cargar y <strong>soltá</strong> para tirar. Celular: mantené «TIRAR» o <strong>deslizá hacia abajo</strong> en la barra de fuerza y soltá.',
      'help.c3.t': 'Efecto (Spin)',
      'help.c3.p': 'Tocá el ícono de bola blanca, clic derecho o <kbd>S</kbd>. La mira se bloquea al abrir (<kbd>L</kbd> desbloquea). Incluye 11 puntos predefinidos y ajuste libre del punto rojo.',
      'help.c4.t': 'Reglas · Bola 8',
      'help.c4.p': 'En el saque debe entrar una bola o tocar banda 4 bolas distintas. La bola 8 al saque se repone. La primera bola legal define Lisas (1–7) o Rayadas (9–15). Limpiá tu grupo y embocá la 8 para ganar.',
      'help.c5.t': 'Bola en mano',
      'help.c5.p': 'Embolsar la blanca, no tocar bola o golpear primero bola ajena es falta. En falta de saque podés repetir saque o colocar tras la línea; en otras faltas, donde quieras.',
      'help.c6.t': 'Atajos',
      'help.c6.p': '<kbd>G</kbd> Guía · <kbd>S</kbd> Efecto · <kbd>L</kbd> Bloquear · <kbd>Space</kbd> Tirar · <kbd>M</kbd> Sonido · <kbd>Esc</kbd> Pausa · <kbd>F</kbd> Pantalla completa.',
      'help.c7.t': 'Celular y táctil',
      'help.c7.p': 'Se recomienda jugar en horizontal para ver mejor la mesa. Arrastrá en la mesa para apuntar, afiná con la regla inferior y tocá la bola blanca para dar efecto.',
      'help.c8.t': 'Uso del efecto',
      'help.c8.p': 'El efecto corrido avanza tras el choque; el retroceso vuelve hacia atrás. El efecto lateral cambia el rebote en banda para preparar el siguiente tiro.',
      'help.c9.t': 'Tacos especiales',
      'help.c9.p': 'La Caña, Rifle, Varita, Putter y Taco Dragón ofrecen distintos valores de fuerza, efecto y guía para adaptarse a tu estilo.',
      'help.credit': 'Lolo Pool · Ambientación de Lolo sobre ruedas. Muestras de audio: Directory.Audio (Creative Commons).',

      'pause.kicker': 'PAUSA',
      'pause.title': 'Pausa',
      'pause.sub': 'Partida en pausa. Tomate un segundo y seguí.',
      'pause.notice': 'En partidas online la pausa dura máx. 3 min y el rival puede reanudar.',
      'pause.resume': 'Continuar',
      'pause.renderLabel': 'Gráficos',
      'pause.render3d': '3D',
      'pause.render2d': '2D Clásico',
      'pause.tiltLabel': 'Vista',
      'pause.tilt0': 'Cenital 0°',
      'pause.tilt10': '3D 10°',
      'pause.motionLabel': 'Cámara',
      'pause.motionOn': 'Dinámica',
      'pause.motionOff': 'Fija',
      'pause.restart': 'Reiniciar',
      'pause.quit': 'Menú principal',
      'pause.btn3dDisabledTitle': 'WebGL no disponible o contexto perdido',
      'pause.btn3dTitle': 'Cambiar a vista 3D',
      'pause.perf.lowFpsFallback': 'FPS bajos detectados; se cambió a 2D Clásico para mayor fluidez.',
      'pause.perf.contextLost': 'Contexto gráfico perdido; cambiado a 2D Clásico.',
      'pause.perf.webglUnsupported': 'WebGL no compatible aquí; usando 2D Clásico.',
      'pause.perf.lite': 'Modo 3D ligero activo para mantener fluidez.',

      'exit.kicker': 'CONFIRMAR SALIDA',
      'exit.title': '¿Salir de la partida?',
      'exit.sub': 'Se detectó retroceso. Quedate para seguir jugando o volvé al menú principal.',
      'exit.stayLabel': 'Seguir jugando',
      'exit.stay': 'Seguir jugando',
      'exit.menu': 'Menú principal',
      'exit.leave': 'Salir de la página',

      'hud.guideTitle': 'Guía (G)',
      'hud.guideAria': 'Alternar guía',
      'hud.soundTitle': 'Sonido (M)',
      'hud.soundAria': 'Alternar sonido',
      'hud.fsTitle': 'Pantalla completa (F)',
      'hud.fsExitTitle': 'Salir pantalla completa (F)',
      'hud.fsAria': 'Pantalla completa',
      'hud.pauseTitle': 'Pausa (Esc)',
      'hud.pauseAria': 'Pausa',
      'hud.chatTitle': 'Chat y gestos (C)',
      'hud.chatAria': 'Abrir chat',
      'hud.levelLabel': 'NIVEL',
      'hud.spinTitle': 'Efecto (S)',
      'hud.spinAria': 'Efecto de bola',
      'hud.spinLabel': 'Efecto',
      'hud.powerLabel': 'FZA',
      'hud.powerHintTouch': 'Deslizá ↓ Soltá',
      'hud.powerHintDesk': 'Mantené · Soltá',
      'hud.powerHintChargingTouch': 'Soltá para tirar',
      'hud.powerHintChargingDesk': 'Soltá para tirar',
      'hud.shotBtn': 'Tirar',
      'hud.shotTitle': 'Tirar (soltar tras cargar)',
      'hud.touchShootAria': 'Mantené para cargar, soltá para tirar',
      'hud.touchShootStrong': 'TIRAR',
      'hud.touchShootSub': 'Mantené · Soltá',
      'hud.currentCue': 'Taco',
      'hud.cueStats': '{role} · FZA {power} · EFC {spin}',
      'hud.angleGroupAria': 'Ajuste de ángulo',
      'hud.angleLabel': 'Ángulo',
      'hud.angleReadoutAria': 'Ángulo de tiro actual',
      'hud.angleStepL2': 'Girar izquierda 0.5°',
      'hud.angleStepL2Title': 'Izq 0.5°',
      'hud.angleStepL1': 'Girar izquierda 0.05°',
      'hud.angleStepL1Title': 'Izq 0.05°',
      'hud.angleStepR1': 'Girar derecha 0.05°',
      'hud.angleStepR1Title': 'Der 0.05°',
      'hud.angleStepR2': 'Girar derecha 0.5°',
      'hud.angleStepR2Title': 'Der 0.5°',
      'hud.coinsTitle': 'Monedas ganadas en partidas y retos (usalas en la tienda)',
      'hud.groupPending': 'Mesa abierta',
      'hud.groupPendingShort': 'Abierta',
      'hud.groupSolid': 'Lisas · 1–7',
      'hud.groupStripe': 'Rayadas · 9–15',
      'hud.groupSolidShort': 'Lisas (1–7)',
      'hud.groupStripeShort': 'Rayadas (9–15)',
      'hud.groupEight': 'Objetivo · Bola 8',
      'hud.groupLevel': 'Metas {rem}/{total}',
      'hud.openPottedLabel': 'Metidas',
      'hud.openPottedCounts': 'Lisas {solid} · Rayadas {stripe}',
      'hud.levelShotsTouch': '{left} tiros',
      'hud.levelShotsDesk': 'Quedan {left} tiros · Metas {rem}/{total} · Par {par}',
      'hud.levelGoalFallback': 'Embocá {total} bolas objetivo',
      'hud.turnOver': 'Fin',
      'hud.turnPaused': 'Pausado',
      'hud.turnAiThinking': 'PC pensando',
      'hud.turnLevel': 'Reto',
      'hud.turnPvp': 'Turno {name}',
      'hud.turnAiWait': 'Pensando…',
      'hud.turnAi': 'Turno PC',
      'hud.turnYouShoot': 'Tirando…',
      'hud.turnYour': 'Tu turno',
      'hud.turnOppShoot': 'Tira rival',
      'hud.turnOpp': 'Turno rival',
      'hud.turnShooting': 'En curso…',
      'hud.turnOppBall': 'Rival coloca',
      'hud.turnOppCharge': 'Rival carga',
      'hud.turnOppAim': 'Rival apunta',
      'hud.turnFoulFree': 'Falta · Bola en mano',
      'hud.turnFoulYourFree': 'Falta · Tu bola',
      'hud.turnFoulOppFree': 'Falta · Bola rival',
      'hud.turnLevelContinue': 'Seguir reto',
      'hud.turnBreak': 'Saque',
      'hud.turnAiLong': 'Turno de la PC',
      'hud.timerLabel': 'Tiempo',
      'hud.timerUnit': 's',
      'hud.breakEightMsg': 'Bola 8 al saque (repuesta):',
      'hud.breakFoulMsg': 'Falta de saque:',
      'hud.rebreakBtn': 'Repetir saque',
      'hud.continueShotBtn': 'Seguir jugando',
      'hud.kitchenFreeBtn': 'Tras la línea',

      'pauseMask.title': 'Rival en pausa',
      'pauseMask.sub': 'Tu rival pausó la partida. Podés esperar o reanudar.',
      'pauseMask.countdownHtml': 'Desconexión automática en <b>{time}</b>',
      'pauseMask.resumeBtn': 'Reanudar',
      'reconnectMask.title': 'Reconectando…',
      'reconnectMask.sub': 'Partida pausada esperando al rival…',
      'reconnectMask.unit': 's para victoria por abandono',

      'spin.title': 'Efecto de bola',
      'spin.closeAria': 'Cerrar',
      'spin.noSpin': 'Sin efecto',
      'spin.center': 'Centro',
      'spin.left': 'Izquierdo',
      'spin.right': 'Derecho',
      'spin.high': 'Corrido',
      'spin.midHigh': 'Semi-corr.',
      'spin.low': 'Retroceso',
      'spin.midLow': 'Semi-ret.',
      'spin.hintDesk': 'Mira bloqueada · L desbloquea · Space tira',
      'spin.hintTouch': 'Cerrá para apuntar · Mantené botón o barra para tirar',
      'spin.presetsAria': 'Preajustes de efecto',

      'chat.aria': 'Chat en vivo',
      'chat.title': 'Chat y gestos',
      'chat.coinsTitle': 'Tu saldo de monedas',
      'chat.muteTitle': 'Silenciar mensajes y gestos del rival',
      'chat.muteOff': 'Silenciar: No',
      'chat.muteOn': 'Silenciado',
      'chat.closeAria': 'Cerrar chat',
      'chat.inputPlaceholder': 'Decí algo (máx. 40 caracteres)...',
      'chat.send': 'Enviar',
      'chat.unlockCancel': 'Cancelar',
      'chat.unlockConfirm': 'Comprar',
      'chat.unlockEnough': '«{name}» cuesta {price} monedas',
      'chat.unlockShort': 'Faltan {diff} monedas para «{name}»',
      'chat.emptyHistory': 'Sin mensajes aún — ¡mandá un saludo o gesto!',
      'chat.whoMe': 'Yo:',
      'chat.whoOpp': 'Rival:',
      'chat.kindThrow': 'Lanza',
      'chat.mutedToast': 'Chat y gestos del rival silenciados',
      'chat.unmutedToast': 'Chat del rival visible de nuevo',
      'chat.tooFast': 'Enviás demasiado rápido, esperá un momento',
      'chat.throwCooldown': 'Objeto lanzable en enfriamiento',

      'hint.over': 'Partida terminada',
      'hint.paused': 'Partida en pausa',
      'hint.shooting': 'Bolas en movimiento…',
      'hint.dragging': 'Moviendo bola blanca · Soltá para colocar',
      'hint.oppBallInHand': 'El rival está colocando la blanca…',
      'hint.oppCharging': 'El rival está cargando fuerza… ({pct}%)',
      'hint.oppAiming': 'El rival está apuntando…',
      'hint.oppTurn': 'Turno del rival — esperá su tiro',
      'hint.levelBihTouch': 'Bola en mano · Arrastrá la blanca en la mesa',
      'hint.levelBihDesk': 'Bola en mano · Elegí posición y hacé clic',
      'hint.reAdjustTouch': 'Blanca colocada · Arrastrala si querés ajustar o apuntá',
      'hint.reAdjustDesk': 'Blanca colocada · Arrastrala para ajustar o apuntá',
      'hint.bihTouch': 'Falta · Bola en mano: arrastrá la blanca a la mesa',
      'hint.bihDesk': 'Falta · Bola en mano: hacé clic o arrastrá en la mesa',
      'hint.aiBih': 'La PC está colocando la bola blanca…',
      'hint.aiThink': 'La PC está calculando ángulo y posición…',
      'hint.aiAim': 'La PC está apuntando…',
      'hint.levelAim': 'Quedan {shots} tiros · {action}',
      'hint.levelActionTouch': 'Arrastrá para apuntar · Mantené TIRAR',
      'hint.levelActionDesk': 'Mové el mouse para apuntar y mantené clic',
      'hint.defaultTouch': 'Arrastrá para apuntar · Mantené TIRAR · Soltá',
      'hint.defaultDesk': 'Apuntá con el mouse · Mantené clic y soltá · ←→ Afiná',
      'hint.aimLockedTouch': 'Cerrá para apuntar · Mantené botón o barra',
      'hint.aimLockedDesk': 'Mira bloqueada · L desbloquea · Space tira',
      'hint.aimUnlockedTouch': 'Arrastrá en la mesa para apuntar · Mantené TIRAR',
      'hint.aimUnlockedDesk': 'Apuntá con el mouse · Mantené clic izquierdo y soltá',
      'hint.portrait': 'Mesa vertical · Deslizá la barra derecha abajo y soltá',

      'toast.saveError': 'No se pudo guardar el progreso',
      'toast.perfLite': 'FPS bajos — cambiado a calidad 3D ligera',
      'toast.perfContextLost': 'Contexto WebGL perdido — cambiado a 2D Clásico',
      'toast.perfLowFps': 'Cambiado a 2D Clásico para mantener fluidez',
      'toast.ballInHand': 'Bola en mano · Arrastrá la blanca y soltá',
      'toast.soundOn': 'Sonido activado',
      'toast.soundOff': 'Sonido silenciado',
      'toast.noWebgl': 'Sin WebGL — usando 2D Clásico',
      'toast.already3d': 'Ya estás en vista 3D',
      'toast.already2d': 'Ya estás en vista 2D Clásico',
      'toast.switched3d': 'Cambiado a vista 3D',
      'toast.switched2d': 'Cambiado a 2D Clásico',
      'toast.tiltOn': 'Inclinación 3D de 10° activada',
      'toast.tiltOff': 'Vista cenital 0° restaurada',
      'toast.camMotionOn': 'Cámara dinámica activada (se fija al apuntar)',
      'toast.camMotionOff': 'Cámara fija activada',
      'toast.breakContinue': 'Continuando tras el saque',
      'toast.kitchenHint': 'Colocá la blanca detrás de la línea de saque',
      'toast.aimLockOn': 'Mira bloqueada al ajustar efecto',
      'toast.aimLockOff': 'Mira desbloqueada',
      'toast.levelNoSpin': 'Efecto desactivado en este nivel',
      'toast.levelNoSpinInfo': 'Nivel de efecto fijo — control bloqueado',
      'toast.portraitEntered': 'Modo vertical activo; en horizontal se ve mucho mejor',

      'boot.renderFail': 'Error al iniciar gráficos\n{msg}\nRecargá la página o usá Chrome / Edge.',
      'boot.gameFail': 'Error al iniciar el juego\n{msg}\nRecargá la página e intentá de nuevo.',

      'result.kickerWin': 'PARTIDA TERMINADA',
      'result.kickerLose': 'PARTIDA TERMINADA',
      'result.onlineWinTitle': '¡Victoria!',
      'result.onlineLoseTitle': 'Derrota',
      'result.pvpWinTitle': '¡Gana {name}!',
      'result.aiWinTitle': '¡Ganaste!',
      'result.aiLoseTitle': 'Derrota',
      'result.onlineWinTail': ' · ¡Gran partida!',
      'result.onlineLoseTail': ' · ¿Vamos por la revancha?',
      'result.aiWinTail': ' · ¡Excelente jugada!',
      'result.aiLoseTail': ' · La PC aprovechó su ocasión',
      'result.pvpTail': ' · Una partida muy pareja',
      'result.statShots': 'Tiros totales',
      'result.statFouls': 'Faltas',
      'result.statTime': 'Tiempo',
      'result.coinsGain': 'Monedas ganadas',
      'result.coinsLoss': 'Monedas restadas',
      'result.rematch': 'Revancha',
      'result.backMenu': 'Menú',
      'result.levelWinKicker': 'NIVEL SUPERADO',
      'result.levelLoseKicker': 'RETO FALLIDO',
      'result.levelWinTitle': '¡Nivel superado!',
      'result.levelLoseTitle': 'Reto fallido',
      'result.levelWinSub': 'Completado en {shots} tiros · Par {par}',
      'result.levelLoseSub': '{reason} · Quedan {rem} objetivo(s)',
      'result.levelTimeoutReason': 'Sin tiros restantes',
      'result.statUsedShots': 'Tiros usados',
      'result.statPar': 'Par',
      'result.statMaxShots': 'Límite tiros',
      'result.levelFirstCoins': 'Bono primer pase',
      'result.levelRepeatCoins': 'Recompensa',
      'result.levelFailCoins': 'Penalización',
      'result.nextLevel': 'Siguiente',
      'result.retry': 'Reintentar',
      'result.menuShort': 'Menú',
      'result.cueRewardNote': 'Taco de recompensa · {name} añadido',
      'result.cueCompNote': 'Taco ya obtenido · {coins} monedas devueltas',
      'result.cueUnlockNote': 'Nuevo taco en Tienda · {name} ({stars}★)',

      'game.buyNeedStars': 'Necesitás {n}★ para desbloquear este taco',
      'game.buyNeedCoins': 'Faltan {n} monedas',
      'game.buyCueOwned': 'Ya tenés este taco',
      'game.buyCueDone': 'Comprado y equipado · {name}',
      'game.equipCueDone': 'Equipado · {name}',
      'game.buyEmoteNeedCoins': 'Faltan {n} monedas',
      'game.buyEmoteOwned': 'Gesto ya desbloqueado',
      'game.buyEmoteDone': 'Gesto desbloqueado · {name}',
      'game.breakStart': 'Saque · Apuntá y cargá fuerza para tirar',
      'game.levelFreeBallTip': 'Bola en mano · Tocá la mesa para colocar · {tip}',
      'game.levelDefaultTip': 'Embocá todas las bolas objetivo',
      'game.kitchenRuleToast': 'Falta de saque · Colocá la blanca detrás de la línea',
      'game.cuePlaced': 'Blanca colocada · Podés arrastrarla antes de tirar',
      'game.cueDropped': 'Blanca lista · Arrastrala de nuevo si lo necesitás',
      'game.breakEightReset': 'Bola 8 al saque · Repuesta — seguí o repetí saque',
      'game.foulScratch': 'Blanca embocada (falta)',
      'game.foulNoHit': 'Tiro fallado sin contacto',
      'game.foulWrongNotEight': 'Tocaste otra bola antes de la 8',
      'game.foulWrongGroup': 'Tocaste bola del grupo rival primero',
      'game.foulHitEightOpen': 'Tocaste la bola 8 en mesa abierta',
      'game.foulBreakRule': 'Falta de saque · 1 bola metida o 4 a banda ({n})',
      'game.foulBreakToast': 'Falta · {reason} · {who} {suffix}',
      'game.foulBreakSuffixAI': 'coloca tras la línea',
      'game.foulBreakSuffixHuman': 'elige repetir o tras la línea',
      'game.foulNormalToast': 'Falta · {reason} · {who} bola en mano',
      'game.breakPotContinue': 'Bola en saque · Mesa abierta · Tirá otra vez',
      'game.potContinue': 'Embocadas × {n} · Seguí tirando',
      'game.missWrong': 'No entró bola propia',
      'game.missNone': 'Sin embocar',
      'game.turnSwitchToast': '{miss} · Turno de {who}',
      'game.rebreakChosen': 'Saque reiniciado',
      'game.levelBlockerToast': 'Bola rayada embocada · Nivel fallido',
      'game.levelScratchReset': 'Falta · Objetivo repuesto — colocá la blanca',
      'game.levelScratch': 'Falta · Bola en mano',
      'game.levelPotToast': 'Objetivo × {n} · Quedan {left} tiros',
      'game.levelMissToast': 'Fallo · Quedan {left} tiros',
      'game.levelNoGuide': 'Guía desactivada en este nivel',
      'game.turnTimeout': 'Tiempo agotado · Cambio de turno',

      'canvas.kitchenHint': 'Colocá tras la línea',
      'net.connFail': 'Error de conexión',
      'net.connLost': 'Conexión interrumpida',
      'net.reportDefault': 'Contenido inapropiado'
    },
    spin: {
      points: {
        '0,0':       { name: 'Centro',    desc: 'Centro: sin rotación inicial; frena en seco en tiros cortos a ~90°.' },
        '0,0.35':    { name: 'Semi-cor.', desc: 'Semi-corrido: avance suave y gran control para preparar la siguiente bola.' },
        '0,0.7':     { name: 'Corrido',   desc: 'Corrido: fuerte rotación hacia adelante tras el impacto (<90°).' },
        '0,-0.35':   { name: 'Semi-ret.', desc: 'Semi-retroceso: ligero retroceso o frenado tras tocar la bola objetivo.' },
        '0,-0.7':    { name: 'Retroceso', desc: 'Retroceso: fuerte giro inverso que vuelve hacia atrás para evitar obstáculos.' },
        '-0.7,0':    { name: 'Izq.',      desc: 'Efecto izquierdo: desvía el rebote hacia la izquierda al tocar banda.' },
        '0.7,0':     { name: 'Der.',      desc: 'Efecto derecho: desvía el rebote hacia la derecha al tocar banda.' },
        '-0.5,0.5':  { name: 'Corr-Izq',  desc: 'Corrido + Izquierdo: avanza y luego quiebra a la izquierda en banda.' },
        '0.5,0.5':   { name: 'Corr-Der',  desc: 'Corrido + Derecho: avanza y abre ángulo a la derecha cruzando la mesa.' },
        '-0.5,-0.5': { name: 'Ret-Izq',   desc: 'Retroceso + Izquierdo: retrocede y toma ángulo izquierdo tras la banda.' },
        '0.5,-0.5':  { name: 'Ret-Der',   desc: 'Retroceso + Derecho: retrocede y abre hacia la derecha en multibanda.' }
      },
      customCompound: '{vert} + {side}: {follow}, luego desvía a la {dir} en banda.',
      customVert: '{vert}: la blanca {follow} tras el choque.',
      customSide: '{side}: modifica el ángulo de rebote en banda.',
      customCenter: 'Centro: rodada natural tras el impacto.',
      followFwd: 'avanza',
      followBack: 'retrocede',
      followFwdVerb: 'avanza',
      followBackVerb: 'retrocede',
      dirLeft: 'izquierda',
      dirRight: 'derecha'
    },
    cues: {
      oak:      { name: 'Roble Clásico',     role: 'Equilibrado',   en: 'ROBLE CLÁSICO',     desc: 'Taco inicial equilibrado en fuerza, efecto y guía para empezar a dominar la mesa.' },
      maple:    { name: 'Cazador de Arce',   role: 'Potencia',      en: 'CAZADOR DE ARCE',   desc: 'Flecha de arce ligera: +10% velocidad de tiro, ideal para saques y tiros largos.' },
      carbon:   { name: 'Filo de Carbono',   role: 'Efecto',        en: 'FILO DE CARBONO',   desc: 'Fibra de carbono de baja deflexión: +20% efecto para corridos y retrocesos.' },
      rosewood: { name: 'Palosanto Clásico', role: 'Control',       en: 'PALOSANTO CLÁSICO', desc: 'Madera noble con guía extendida y gran estabilidad posicional.' },
      gold:     { name: 'Campeón Dorado',    role: 'Versátil',      en: 'CAMPEÓN DORADO',    desc: 'Edición campeón: alto rendimiento en potencia, efecto y guía sin puntos débiles.' },
      rod:      { name: 'Caña de Precisión', role: 'Largo alcance', en: 'CAÑA DE PRECISIÓN', desc: 'Taco caña: guía máxima para cortes finos lejanos, potencia y efecto moderados.' },
      pistol:   { name: 'Rifle Veredicto',   role: 'Explosivo',     en: 'RIFLE VEREDICTO',   desc: 'Diseño táctico de máxima pegada para saques potentes, menor efecto.' },
      wand:     { name: 'Varita Estelar',    role: 'Efecto Pro',    en: 'VARITA ESTELAR',    desc: 'Varita arcana con efecto máximo de 130 y guía larga para colocación extrema.' },
      golf:     { name: 'Putter Verde',      role: 'Precisión',     en: 'PUTTER VERDE',      desc: 'Híbrido putter con la mayor asistencia de guía y embocadura en tronera.' },
      dragon:   { name: 'Dragón Soberano',   role: 'Legendario',    en: 'DRAGÓN SOBERANO',   desc: 'Taco mítico negro y oro con dragón plateado: líder absoluto en todos los atributos.' }
    },
    emotes: {
      like:     { name: 'Bravo',    caption: '¡Brutal!',      desc: 'Aplausos brillantes para celebrar una gran jugada.' },
      sad:      { name: 'Ups',      caption: '¡Oh no…!',      desc: 'Lágrimas divertidas cuando un tiro sale mal.' },
      tsundere: { name: 'Bah',      caption: 'Te dejo una',   desc: 'Resoplido confiado para provocar con humor.' },
      taunt:    { name: 'Sonrisa',  caption: '¿Eso es todo?', desc: 'Destello dorado desafiante para subir la tensión.' },
      flower:   { name: 'Rosa',     caption: '¡Buen tiro!',   desc: 'Lanza una rosa hacia tu rival con lluvia de pétalos.' },
      egg:      { name: 'Huevo',    caption: '¡Toma eso!',    desc: 'Impacta con un huevo que salpica al rival.' },
      tomato:   { name: 'Tomate',   caption: '¿Resbalón?',    desc: 'Tomate giratorio explosivo para bromas en partida.' },
      crown:    { name: 'Corona',   caption: '¡Magistral!',   desc: 'Corona dorada con confeti festivo para el campeón.' }
    },
    levels: {
      l1:  { name: 'Primer Tiro',     tip: 'Embocá solo la bola lisa objetivo sin tocar la rayada con la blanca.', goal: 'Embocá 1 bola objetivo', rulesSummary: 'Guía ON · Efecto OFF', rulesNote: 'Solo bolas lisas; embocar una rayada falla el reto.' },
      l2:  { name: 'Paso Estrecho',   tip: 'Una bola rayada cierra el carril: tirá recto y limpio.', goal: 'Embocá 1 bola objetivo', rulesSummary: 'Guía ON · Efecto OFF', rulesNote: 'Solo bolas lisas; embocar una rayada falla el reto.' },
      l3:  { name: 'Corte Inicial',   tip: 'Visualizá la bola fantasma y guiá el corte hacia la tronera.', goal: 'Embocá 1 bola objetivo', rulesSummary: 'Guía ON · Efecto OFF', rulesNote: 'Solo bolas lisas; embocar una rayada falla el reto.' },
      l4:  { name: 'Doble Objetivo',  tip: 'Controlá dónde frena la blanca tras la primera bola sin tocar la rayada.', goal: 'Embocá 2 bolas objetivo', rulesSummary: 'Guía ON · Efecto ON', rulesNote: 'Solo bolas lisas; embocar una rayada falla el reto.' },
      l5:  { name: 'Obstáculos',      tip: 'Las esquinas están bloqueadas: apuntá al centro con precisión.', goal: 'Embocá 2 bolas objetivo', rulesSummary: 'Guía ON · Efecto ON', rulesNote: 'Solo bolas lisas; embocar una rayada falla el reto.' },
      l6:  { name: 'Corte Fino',      tip: 'Ángulo más fino: apuntá delgado y mantené el pulso firme.', goal: 'Embocá 2 bolas objetivo', rulesSummary: 'Guía ON · Efecto ON', rulesNote: 'Solo bolas lisas; embocar una rayada falla el reto.' },
      l7:  { name: 'Tres Bolas',      tip: 'Tres objetivos en distintos ángulos: empezá por el tiro más seguro.', goal: 'Embocá 3 bolas objetivo', rulesSummary: 'Guía ON · Efecto ON', rulesNote: 'Solo bolas lisas; embocar una rayada falla el reto.' },
      l8:  { name: 'Tráfico Denso',   tip: 'Mesa congestionada: priorizá tiros directos y cuidá la blanca.', goal: 'Embocá 3 bolas objetivo', rulesSummary: 'Guía ON · Efecto ON', rulesNote: 'Solo bolas lisas; embocar una rayada falla el reto.' },
      l9:  { name: 'Mesa Larga',      tip: '¡Sin línea guía! Confiá en tu ojo y ejecutá un golpe recto.', goal: 'Embocá 3 bolas objetivo', rulesSummary: 'Guía OFF · Efecto ON', rulesNote: 'Solo bolas lisas; embocar una rayada falla el reto.' },
      l10: { name: 'Combinación',     tip: 'Usá corrido o retroceso para dejar la blanca cerca de la siguiente bola.', goal: 'Embocá 4 bolas objetivo', rulesSummary: 'Guía OFF · Efecto ON', rulesNote: 'Solo bolas lisas; embocar una rayada falla el reto.' },
      l11: { name: 'Cuatro Bolas',    tip: 'Cuatro objetivos y cuatro obstáculos: planeá siempre un tiro por delante.', goal: 'Embocá 4 bolas objetivo', rulesSummary: 'Guía OFF · Efecto ON', rulesNote: 'Solo bolas lisas; embocar una rayada falla el reto.' },
      l12: { name: 'Serie Final',     tip: 'Gran final: limpiá las cuatro lisas sin perturbar las rayadas.', goal: 'Embocá 4 bolas objetivo', rulesSummary: 'Guía OFF · Efecto ON', rulesNote: 'Solo bolas lisas (las rayadas pierden el reto). Sin reglas de grupos ni bola 8.' }
    },
    reasons: {
      '清台后打进黑八': 'Grupo limpio y bola 8 embocada',
      '对手击打黑八时母球落袋': 'El rival cometió falta en la bola 8',
      '黑八提前落袋': 'Bola 8 embocada antes de tiempo',
      '对手重连超时，判负': 'Rival no reconectó a tiempo (abandono)',
      '对手退出房间，判负': 'El rival salió de la sala (abandono)',
      '暂停超时，判暂停方弃权': 'Tiempo de pausa agotado — derrota por abandono',
      '对方未同意再来一局，房间已断开': 'Revancha rechazada — sala cerrada',
      '再来一局等待超时': 'Tiempo de espera de revancha agotado',
      '房间等待超时，请重新建房': 'Sala expirada — creá una nueva',
      '对方已离开房间，无法再来一局': 'El rival abandonó la sala',
      '花色干扰球进袋': 'Bola rayada embocada'
    },
    errors: {
      BAD_JSON: 'Formato de mensaje inválido',
      BAD_CODE: 'El código debe tener 4 dígitos',
      SELF_JOIN: 'No podés unirte a tu propia sala',
      NO_ROOM: 'Sala no encontrada o expirada',
      VERSION_MISMATCH: 'Versión distinta — recargá el juego',
      ROOM_FULL: 'La sala está llena',
      BAD_SEAT: 'Código de asiento inválido',
      NOT_PLAYING: 'La partida no está activa',
      NOT_YOUR_TURN: 'Aún no es tu turno',
      BAD_VERSION: 'Mesa actualizada — sincronizando',
      BAD_SHOT: 'Parámetros de tiro inválidos',
      BUSY: 'Resolviendo el tiro anterior',
      TOO_FAST: 'Tiro demasiado rápido',
      BAD_STATE: 'Acción no permitida ahora',
      EMPTY_CHAT: 'El mensaje no puede estar vacío',
      CHAT_TOO_FAST: 'Escribís muy rápido — esperá un momento',
      CHAT_BLOCKED: 'Mensaje bloqueado por contenido',
      CHAT_AUTH_REQUIRED: 'Verificando sesión — reintentá',
      CHAT_CHECK_FAILED: 'Servicio de moderación ocupado',
      REPORT_TOO_FAST: 'Demasiados reportes — esperá un momento',
      BAD_EMOTE: 'Gesto inválido',
      EMOTE_TOO_FAST: 'Esperá un momento antes de enviar otro',
      WS_ERROR: 'Error de conexión'
    }
  };

  /* ================================ API ================================ */
  function fmt(str, params) {
    if (!params || typeof str !== 'string') return str;
    return str.replace(/\{(\w+)\}/g, function (_, k) {
      return Object.prototype.hasOwnProperty.call(params, k) && params[k] != null ? String(params[k]) : '';
    });
  }

  function t(key, params, fallback) {
    var v = PACK.ui && Object.prototype.hasOwnProperty.call(PACK.ui, key) ? PACK.ui[key] : null;
    if (v == null) v = fallback != null ? fallback : key;
    return fmt(v, params);
  }

  function getLangMeta() {
    return LANGUAGES[0];
  }

  function init() {
    currentLang = 'es';
    return currentLang;
  }

  function setLang() {
    currentLang = 'es';
    return currentLang;
  }

  function cue(cueObj) {
    if (!cueObj) return null;
    var d = PACK.cues && PACK.cues[cueObj.id];
    var tierKeyMap = {
      oak: 'shop.tier.starter',
      maple: 'shop.tier.novice',
      carbon: 'shop.tier.advanced',
      rosewood: 'shop.tier.advanced',
      rod: 'shop.tier.featured',
      pistol: 'shop.tier.featured',
      gold: 'shop.tier.collector',
      wand: 'shop.tier.collector',
      golf: 'shop.tier.legend',
      dragon: 'shop.tier.legend'
    };
    var tier = t(tierKeyMap[cueObj.id] || (cueObj.starsRequired ? 'shop.tier.advanced' : 'shop.tier.starter'));
    var shapeName = cueObj.shape ? t('shop.shape.' + cueObj.shape, null, '') : '';
    return {
      name: (d && d.name) || cueObj.name || '',
      role: (d && d.role) || cueObj.role || '',
      desc: (d && d.desc) || cueObj.desc || '',
      en: (d && d.en) || cueObj.en || '',
      tier: tier,
      shapeName: shapeName
    };
  }

  function emote(emObj) {
    if (!emObj) return null;
    var d = PACK.emotes && PACK.emotes[emObj.id];
    var tierKeyMap = {
      like: 'shop.tier.free',
      sad: 'shop.tier.free',
      tsundere: 'shop.tier.starter',
      taunt: 'shop.tier.starter',
      flower: 'shop.tier.interactive',
      egg: 'shop.tier.interactive',
      tomato: 'shop.tier.rare',
      crown: 'shop.tier.supreme'
    };
    return {
      name: (d && d.name) || emObj.name || '',
      caption: (d && d.caption) || emObj.caption || '',
      desc: (d && d.desc) || emObj.desc || '',
      tier: t(tierKeyMap[emObj.id] || 'shop.tier.interactive', null, emObj.tier || ''),
      en: emObj.en || ''
    };
  }

  function level(lvObj) {
    if (!lvObj) return null;
    var d = PACK.levels && PACK.levels[lvObj.id];
    return {
      name: (d && d.name) || lvObj.name || '',
      subtitle: lvObj.subtitle || '',
      tip: (d && d.tip) || lvObj.tip || '',
      goalLabel: (d && d.goal) || (lvObj.goal && lvObj.goal.label) || '',
      rulesSummary: (d && d.rulesSummary) || (lvObj.rules && lvObj.rules.summary) || '',
      rulesNote: (d && d.rulesNote) || (lvObj.rules && lvObj.rules.note) || ''
    };
  }

  var SPIN_KEYS = [
    { key: '0,0',        x: 0,    y: 0 },
    { key: '0,0.35',     x: 0,    y: 0.35 },
    { key: '0,0.7',      x: 0,    y: 0.7 },
    { key: '0,-0.35',    x: 0,    y: -0.35 },
    { key: '0,-0.7',     x: 0,    y: -0.7 },
    { key: '-0.7,0',     x: -0.7, y: 0 },
    { key: '0.7,0',      x: 0.7,  y: 0 },
    { key: '-0.5,0.5',   x: -0.5, y: 0.5 },
    { key: '0.5,0.5',    x: 0.5,  y: 0.5 },
    { key: '-0.5,-0.5',  x: -0.5, y: -0.5 },
    { key: '0.5,-0.5',   x: 0.5,  y: -0.5 }
  ];

  function spinPoint(x, y) {
    var s = PACK.spin;
    for (var i = 0; i < SPIN_KEYS.length; i++) {
      var sp = SPIN_KEYS[i];
      if (Math.abs(x - sp.x) < 0.08 && Math.abs(y - sp.y) < 0.08) {
        var tr = s && s.points && s.points[sp.key];
        return tr ? { name: tr.name, desc: tr.desc, x: sp.x, y: sp.y, key: sp.key } : null;
      }
    }
    return null;
  }

  function spinDesc(x, y) {
    var hit = spinPoint(x, y);
    if (hit) return hit.desc;
    var s = PACK.spin;
    var side = x > 0.25 ? t('spin.right') : x < -0.25 ? t('spin.left') : '';
    var strong = Math.abs(y) > 0.55;
    var vert = y > 0.25 ? (strong ? t('spin.high') : t('spin.midHigh')) : y < -0.25 ? (strong ? t('spin.low') : t('spin.midLow')) : '';
    if (vert && side) {
      return fmt(s.customCompound, {
        vert: vert,
        side: side,
        follow: y > 0 ? s.followFwd : s.followBack,
        dir: x > 0 ? s.dirRight : s.dirLeft
      });
    }
    if (vert) {
      return fmt(s.customVert, {
        vert: vert,
        follow: y > 0 ? s.followFwdVerb : s.followBackVerb
      });
    }
    if (side) return fmt(s.customSide, { side: side });
    return s.customCenter;
  }

  function spinAxis(x, y) {
    var xLabel = t('spin.center');
    if (x > 0.16) xLabel = t('spin.right');
    else if (x < -0.16) xLabel = t('spin.left');
    var yLabel = t('spin.noSpin');
    if (y > 0.45) yLabel = t('spin.high');
    else if (y > 0.16) yLabel = t('spin.midHigh');
    else if (y < -0.45) yLabel = t('spin.low');
    else if (y < -0.16) yLabel = t('spin.midLow');
    return { xLabel: xLabel, yLabel: yLabel };
  }

  function reason(raw) {
    if (!raw) return '';
    var map = PACK.reasons || {};
    if (Object.prototype.hasOwnProperty.call(map, raw)) return map[raw];
    return raw;
  }

  function serverError(code, fallback) {
    var errs = PACK.errors || {};
    if (code && Object.prototype.hasOwnProperty.call(errs, code)) return errs[code];
    return reason(fallback) || fallback || '';
  }

  function applyDOM(root) {
    if (typeof document === 'undefined') return;
    var scope = root || document;
    document.documentElement.lang = 'es';
    if (PACK.meta) {
      if (PACK.meta.title) document.title = PACK.meta.title;
      var md = document.querySelector('meta[name="description"]');
      if (md && PACK.meta.description) md.setAttribute('content', PACK.meta.description);
      var ogt = document.querySelector('meta[property="og:title"]');
      if (ogt && PACK.meta.ogTitle) ogt.setAttribute('content', PACK.meta.ogTitle);
      var ogd = document.querySelector('meta[property="og:description"]');
      if (ogd && PACK.meta.ogDesc) ogd.setAttribute('content', PACK.meta.ogDesc);
      var ogl = document.querySelector('meta[property="og:locale"]');
      if (ogl) ogl.setAttribute('content', 'es_AR');
    }

    var textEls = scope.querySelectorAll('[data-i18n]');
    for (var i = 0; i < textEls.length; i++) {
      var el = textEls[i];
      var key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    }

    var htmlEls = scope.querySelectorAll('[data-i18n-html]');
    for (var j = 0; j < htmlEls.length; j++) {
      var hEl = htmlEls[j];
      var hKey = hEl.getAttribute('data-i18n-html');
      if (hKey) hEl.innerHTML = t(hKey);
    }

    var attrEls = scope.querySelectorAll('[data-i18n-attr]');
    for (var k = 0; k < attrEls.length; k++) {
      var aEl = attrEls[k];
      var spec = aEl.getAttribute('data-i18n-attr');
      if (!spec) continue;
      var parts = spec.split(',');
      for (var m = 0; m < parts.length; m++) {
        var pair = parts[m].split(':');
        if (pair.length !== 2) continue;
        var attrName = pair[0].trim();
        var attrKey = pair[1].trim();
        if (attrName && attrKey) aEl.setAttribute(attrName, t(attrKey));
      }
    }
  }

  Pool.I18n = {
    LANGUAGES: LANGUAGES,
    PACKS: { es: PACK },
    normalize: normalize,
    detectBrowser: detectBrowser,
    init: init,
    getLang: function () { return 'es'; },
    setLang: setLang,
    getLangMeta: getLangMeta,
    isCJK: function () { return false; },
    t: t,
    fmt: fmt,
    cue: cue,
    emote: emote,
    level: level,
    spinPoint: spinPoint,
    spinDesc: spinDesc,
    spinAxis: spinAxis,
    reason: reason,
    serverError: serverError,
    applyDOM: applyDOM
  };
})();
