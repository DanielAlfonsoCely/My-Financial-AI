# Estado del proyecto

Actualizar al cerrar cada tarea: qué se hizo, en qué rama/PR y qué quedó pendiente. Lo más nuevo arriba.

## Bloques

| Bloque | Contenido | Estado | Rama / PR |
|---|---|---|---|
| B | Auditoría (15 puntos de `plan.md` B), migración v3, tests, lint y CI | ✅ Hecho, falta probar en el A34 | en `main` (PR #3) |
| C | Cuentas reales con grupos, vista general/agrupada, activos/pasivos, transferencias (migración v4) | ✅ Hecho, falta probar en el A34 | en `main` (PR #4) |
| A | Identidad (solo piel): acento lila/azul, Figtree + Bricolage, sin componentes nativos, sin hora en movimientos, Apariencia | ✅ Hecho (con tema oscuro) salvo logo y nombre (esperan a Daniel); falta probar en el A34 | `bloque-a-identidad` (sale de `bloque-d-inversiones`, subida, sin PR) |
| D | Inversiones: operaciones, precios gratis, gráfico (migración v5) | ✅ Hecho, con el importador de XTB (en `arreglos-prueba-a34`); falta probar en el A34 | `bloque-d-inversiones` (subida, sin PR) |
| E | Botón de datos de prueba (solo `__DEV__`) | ✅ Con cuentas e inversiones | `bloque-d-inversiones` |
| — | Arreglos de la primera prueba en el A34 (10 puntos), migración v6, importador de XTB, TRM oficial | ✅ Hecho, falta probar en el A34 | `arreglos-prueba-a34` (sale de `bloque-a-identidad`, sin subir, sin PR) |

## Pendiente de Daniel

- Confirmar el nombre "Cauce" y el logo (o elegir otro): con eso se regeneran el ícono y el splash y se cambia
  el nombre en `app.json`, Configuración y la pantalla de bloqueo.
- **Arreglos de la prueba en el A34** (rama `arreglos-prueba-a34`, exportar un respaldo JSON antes: migración v6):
  - Crear una cuenta y cuadrar saldo: el número sale con puntos de miles; en una cuenta en USD, "300,00".
  - Cuadrar saldo escribiendo el valor y tocando solo **Guardar** (sin Listo): debe quedar aplicado.
  - Un gasto mayor que el saldo de una cuenta (no tarjeta): "Saldo insuficiente", no se guarda. Igual por voz.
  - Guardar un gasto sin cuenta: pregunta "¿De dónde salió la plata?" con "Guardar sin cuenta" / "Elegir cuenta".
  - Voz: "en Nequi tengo 50 mil" cuadra el saldo; "ingresé 300 dólares a XTB" queda en 300,00 USD.
  - Editar un grupo: el emoji no acepta letras; elegir un color y verlo en la vista agrupada.
  - Inversiones → botón de descarga → elegir el Excel de xStation. Si XTB ya tenía compras anotadas a mano o el
    depósito de 1.200.000 USD de la prueba de voz, **borrarlos antes** (la pantalla avisa si ve un depósito parecido
    y si las posiciones no cuadran con XTB).
  - Al lado del valor en pesos debe decir "TRM $3.316,70" (la oficial), no 3.302.
- **Notificaciones (Fase 3):** mandar ejemplos reales de notificaciones y SMS de Davivienda, Nu, Nequi y Wallet.
- **Bloque A en el A34:**
  - Letra Figtree en todo y cifras grandes en Bricolage; nada en Nunito.
  - Configuración → Apariencia: cambiar Lila ↔ Azul y ver que botones, micrófono, chat, voz y calendario cambian
    al instante. El rojo de gasto no cambia.
  - Hoja de movimiento: tocar la fecha abre el calendario propio (Hoy, Ayer, puntos en días con movimientos, no deja
    días futuros). Al editar uno, "Más información" muestra registrado y origen.
  - Registrar una compra en XTB: el calendario pide también la hora (24 h).
  - Borrar algo (movimiento, categoría, etiqueta, cuenta): sale la confirmación propia, no la de Android.
  - Interruptores de Configuración, Seguridad y Presupuestos: el propio, lila.
  - Con letra grande del sistema: botones de las confirmaciones y el calendario.
  - **Tema oscuro:** Apariencia → Oscuro, y luego Sistema cambiando el modo del celular con la app abierta.
    Recorrer inicio, panel de cuentas, hoja de movimiento, calendario, voz, chat, Configuración, inversiones y la
    bienvenida: que nada quede blanco ni con texto ilegible. El bloqueo con PIN sigue al celular, no a Apariencia.
    En oscuro las barras de categorías y cuentas son de un tono profundo con la cifra en el pastel de la
    categoría (no bloques claros), el texto no debe "brillar", y las hojas y menús se ven un paso más claros
    que el fondo.
- **Bloque D en el A34** (exportar un respaldo JSON antes):
  - Poblar datos de prueba y abrir XTB desde el panel de cuentas: valor, Hoy, Total, los cinco rangos del gráfico.
  - Deslizar hacia abajo para actualizar; ponerlo en modo avión y ver que queda el último precio.
  - Registrar una compra buscando un símbolo; registrar una venta; intentar vender de más (debe negarse).
  - Mirar que "Tu dinero hoy" incluya XTB en pesos y diga la TRM usada.
  - Los arreglos: presupuesto desde la barra del inicio en una categoría que no elegiste en la bienvenida, que
    Presupuestos liste todas, y los colores de la vista agrupada.
- Abrir los PR de `arreglos-presupuestos-cuentas` → `main` y `bloque-d-inversiones` encima.
- Probar en el A34: deslizar entre paneles, huella, cursor del monto, espacio del teclado, voz con clave real.
- **Bloque B en el A34** (exportar un respaldo JSON antes):
  - Abrir la rama en Expo Go: debe entrar directo al inicio, con los mismos movimientos, categorías y colores.
  - Configuración → "Ver la bienvenida otra vez": todo sale marcado con su color; guardar no cambia nada; cerrar la
    app a mitad no obliga a repetirla.
  - Guardar un gasto que cruce el umbral de un presupuesto (alertas activadas): sale el aviso después del de guardado.
  - Con PIN: la app se ve tapada en recientes y no deja capturar; apagar "Ocultar en recientes" lo revierte.
  - Movimiento con repetición: crear, cambiar el monto, pasarlo a "Una vez".
- **Bloque C en el A34** (exportar un respaldo JSON antes; la migración v4 reconstruye la tabla de movimientos):
  - Abrir la rama en Expo Go: mismos movimientos y totales que antes, todos "sin cuenta".
  - Configuración → Desarrollo → "Poblar con datos de prueba". Revisar el panel de cuentas en General y Agrupada,
    el cupo de la tarjeta y que las transferencias no sumen en gastos del inicio.
  - Crear una transferencia, invertir origen y destino, editarla y borrarla; mirar que los saldos cuadren.
  - "Cuadrar saldo" en una cuenta. Crear, mover y eliminar un grupo.
  - Por texto: "retiré 80 mil de Davivienda", "pagué la tarjeta con Davivienda 300 mil", "taxi 12 mil con Nequi".
  - Con letra grande del sistema: el segmento Gasto / Ingreso / Transferir puede quedar apretado junto a los botones.
  - "Borrar datos de prueba" y confirmar que todo vuelve a como estaba.

## Bitácora

- **2026-11-19:** APK de prueba generado desde `arreglos-prueba-a34` (943814b) con EAS Build, perfil `preview`
  (`eas.json`), proyecto `@danielcely23/my-financial-ai`, keystore remoto en Expo.

### 2026-11-15 · Arreglos de la primera prueba en el A34, rama `arreglos-prueba-a34`

Los 10 puntos que mandó Daniel:

1. **Montos con puntos de miles** al crear una cuenta, en el cupo y en "Cuadrar saldo": usan `AmountInput`, que ahora
   recibe `currency`. En pesos mantiene el cursor; en USD se llena como caja registradora (3,0,0,0,0 → 300,00) y
   muestra el código. La hoja de movimiento usa la moneda de la cuenta elegida (antes 300 USD se veía como 30.000).
2. **Cuadrar saldo por voz:** Gemini tiene un `kind: "balance"` ("en Nu tengo 850 mil") que llama a
   `setAccountBalance`; no crea movimientos. Privacidad: el monto que dice el usuario viaja en su audio, pero la app
   sigue sin mandar ningún saldo guardado. Sin clave de Gemini, una frase de saldo no se lee como gasto.
3. **Sin saldo negativo:** `assertNoOverdraft` en `insertTransaction`, `changeTransaction` y `writeTrade`
   (`InsufficientFundsError`: "Saldo insuficiente en Nu: tiene $X y faltan $Y"). Aplica a todo menos la tarjeta.
   Solo se niega lo que empeora un saldo: una cuenta que ya estaba en negativo puede recibir plata. Las copias de
   recurrentes, el respaldo, los datos de prueba (`allowOverdraft`) y el reporte de XTB no se revisan. Cuadrar
   saldo no acepta negativos (se quitó el botón "−"). Por voz, lo que no alcanza va como aviso y el resto se guarda.
4. **Recordatorio de cuenta:** al guardar un gasto o ingreso nuevo (o recién dictado) sin cuenta, una confirmación
   ofrece "Guardar sin cuenta" o "Elegir cuenta". No se agregó "N/A": guardar sin cuenta ya es eso. En el resumen de
   voz, un aviso lista lo que quedó sin cuenta; con un solo movimiento, el aviso va en el toast.
5. **Emoji del grupo y de la cuenta:** `lastEmoji()` (`lib/text.ts`) solo deja el último emoji (familias, banderas y
   tonos de piel incluidos); las letras se ignoran.
6. **Importador de XTB** con el reporte real de Daniel (anonimizado en `src/import/__fixtures__/xtb-report.xlsx`):
   - `src/import/xlsx.ts`: lector mínimo de .xlsx con `fflate` (JS puro, funciona en Expo Go).
   - `src/import/xtb.ts`: "Cash Operations" → cada `OPEN BUY x(/total) @ p` es una compra (`CLOSE BUY` una venta),
     con el `ID` de XTB como `source_ref`; las compras parciales quedan como lotes. Lo demás (depósito, dividendo,
     retención, intereses) mueve el saldo libre por `opening_balance`, como cuadrar saldo, y sus ids se guardan en
     el ajuste `xtb_cash_refs:<cuenta>`; no son gasto ni ingreso. Lo cancelado se salta (y la fila original de esa
     posición). "Open Positions" sirve para comprobar: si no cuadra, el toast dice en qué símbolo.
   - Pantalla `app/xtb-import.tsx` (botón de descarga en Inversiones): muestra qué entra, el saldo libre antes y
     después, y avisa si ya hay un depósito parecido anotado a mano. Con el reporte de Daniel quedan sus 7
     posiciones y $2,26 USD libres, igual que el "Total" de XTB.
   - El reporte de ejemplo no traía ninguna orden cancelada; la regla está probada con una hoja armada a mano.
7. **Voz y dólares:** Gemini tenía "monto en pesos colombianos" fijo y convertía. Ahora devuelve `currency` y el
   monto tal cual; si la moneda no coincide con la cuenta, no se guarda y lo explica. El parser local nunca lee
   "dólares" (se lo deja a Gemini). En Inversiones, al lado del valor en pesos se ve la tasa y su fuente.
8. **Guardar en una cuenta aplica lo escrito en "Cuadrar saldo"** aunque no se haya tocado "Listo".
9. **TRM:** la app usaba `COP=X` de Yahoo, que es el dólar de mercado del momento (3.302,49 el 14 nov), no la TRM.
   Ahora USD→COP sale de la TRM oficial de la Superfinanciera en datos.gov.co (dataset `32sa-8pi3`, sin clave; la
   misma que publica el Banco de la República: 3.316,70 vigente del 14 al 17 nov). Yahoo queda de respaldo y la
   pantalla dice "dólar … (precio de mercado)". Se guarda con el día de hoy mientras está vigente. También se
   trae aunque no haya posiciones, si hay una cuenta en otra moneda. La fuente va en el ajuste `fx_source_USDCOP`.
10. **Color del grupo:** migración **v6** (`account_groups.color`, null = automático por posición), respaldo
    formato 5, selector con "Auto" en la pantalla del grupo.

Verificación: tsc, lint (0 errores), 256 tests. `expo-doctor` 19/20: falla solo la consulta a React Native
Directory por una respuesta inesperada del servidor. Sin probar en el celular. Dependencia nueva: `fflate` (JS).

### 2026-11-14 · Tema oscuro según las guías oficiales, rama `bloque-a-identidad`

Daniel pidió investigar a fondo las buenas prácticas de claro/oscuro. Fuentes leídas (oficiales):
[Material Design · Dark theme](https://m2.material.io/design/color/dark-theme.html),
[Material 3 · Color roles](https://m3.material.io/styles/color/roles), el código de referencia de Material 3
(`material-color-utilities`, `color_spec_2025.ts`) y [Apple HIG · Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode).

Lo que dicen y cómo quedó:
- **Fondo gris oscuro, no negro** (Material: `#121212`, blanco sobre él ≥ 15,8:1). Fondo `#131218` (un toque lila).
- **Más arriba = más claro** (Material: velo blanco 5 % a 1 dp … 12 % a 8 dp; Apple: fondo "elevated" en hojas y
  popovers). Tokens nuevos: `sheet` (+3 %, hojas), `surface` (+5 %, tarjetas), `elevated` (+12 %, menús y avisos).
  `chip`, `border` y `handle` en oscuro son blanco translúcido (8 %, 12 %, 24 %) para verse bien en cualquier capa.
- **Texto sin blanco puro:** 87 % / 60 % / 38 % de blanco (alto, medio, deshabilitado): `#E1DEE8`, `#A19DAD`, `#6C6977`.
- **Colores desaturados:** gasto e ingreso = el color claro con 40 % de blanco encima, como Material saca su rojo de
  error oscuro (`#B00020` → `#CF6679`): gasto `#DA889C`, ingreso `#79B2A4`.
- **Nada de colores claros en superficies grandes** (Material: "emiten demasiado brillo"). En oscuro cada categoría
  es un contenedor profundo de su mismo tono con el pastel como color del texto, igual que los *containers* de
  Material 3 (relleno ≈ tono 30, texto ≈ tono 90): `categoryTone()` / `useTheme().tone(color)` → `{ fill, on,
  onMuted }`. En claro sigue el pastel con tinta oscura. En la BD se sigue guardando el pastel.
- **Color de la app:** el pastel lila/azul se queda igual en oscuro (Material 3 usa el tono 80 como *primary* en
  oscuro) con tinta oscura encima, solo en cosas pequeñas. Se quitó el apagado del 16 % de la versión anterior.
- **Contraste:** Apple pide mínimo 4,5:1 y 7:1 para texto pequeño con colores propios. `theme.test.ts` lo comprueba:
  texto ≥ 7, secundario, gasto, ingreso y color de la app ≥ 4,5 en todas las capas; cifra sobre cada categoría ≥ 7.
- Apple recomienda **no** tener un selector de tema propio en la app; se deja porque Daniel lo pidió, con "Sistema"
  por defecto.

### 2026-11-14 · Ajustes del tema oscuro, rama `bloque-a-identidad`

- Daniel: en oscuro no se leían las cifras de las gráficas y la letra clara "brillaba mucho".
- Cifras y % dentro de las barras de categorías y de cuentas: ahora en `ink` / `inkMuted` (antes `text`, que en
  oscuro es claro y desaparecía sobre el pastel).
- Paleta oscura con las prácticas usuales (Material dark theme, Apple HIG): texto principal ≈ 87 % de blanco
  (`#E1DEE8`), secundario ≈ 60 %, nunca blanco puro, para evitar el halo; gasto e ingreso menos saturados.
- Pasteles de categorías y cuentas, y el color de la app, un 16 % más apagados en oscuro (`dimForDark`, expuesto como
  `useTheme().pastel(color)`): mismo tono, menos brillo. En la BD se sigue guardando el pastel original.
- Test nuevo `src/lib/__tests__/theme.test.ts`: contraste WCAG del texto oscuro (≥ 7 principal, ≥ 4,5 secundario,
  gasto e ingreso) y de `ink` sobre cada pastel en los dos temas.

### 2026-11-14 · Tema oscuro, rama `bloque-a-identidad`

Verificación: `tsc` limpio, lint sin errores (69 avisos), 221 tests en verde y el bundle de Android compila.
`expo-doctor` 19/20: falló solo la consulta en línea a React Native Directory ("unexpected server response"); las
dependencias no cambiaron desde el 20/20 de la mañana. **No se probó en el celular.**

- **Paleta oscura** (`darkColors` en `src/theme.ts`) y variantes oscuras de `accentSoft` / `accentDeep`. El pastel
  del color de la app es el mismo en los dos temas.
- **`ThemeProvider`** (reemplaza a `AccentProvider`): setting `theme` (`system` por defecto, `light`, `dark`) y
  `accent`. Con "Sistema" sigue al celular en vivo (`useColorScheme`, `userInterfaceStyle: automatic` en `app.json`).
- **Todos los estilos** pasaron a `makeStyles((colors) => ({ ... }))` + `useStyles()`, y los colores en JSX a
  `useTheme().colors`. Ya no existe un `colors` estático.
- Colores nuevos: `ink` (Tinta, igual en los dos temas) para texto sobre el color de la app y sobre pastel, y
  `onText` para lo que va encima de un relleno `text`, gasto o ingreso.
- La pantalla de voz guarda su degradado del tema claro en los dos temas, para que el texto blanco se lea.
- La barra de estado cambia con el tema. **Apariencia:** Sistema / Claro / Oscuro activos.

Queda: el bloqueo con PIN se pinta antes de abrir la base, así que sigue al celular y no a lo elegido en
Apariencia. El splash y el ícono siguen claros.

### 2026-11-14 · Bloque A (identidad), rama `bloque-a-identidad`

Sale de `bloque-d-inversiones`. Verificación: `tsc` limpio, lint sin errores (69 avisos, los mismos de antes),
221 tests en verde, `expo-doctor` 20/20 y el bundle de Android compila. **No se probó en el celular.**

Qué quedó:
- **Tokens** de `plan.md` A1 en `src/theme.ts`: neutros nuevos, gasto en rojo propio (`#C2395A`), ingreso
  `#1F7F68`, radios más grandes. `colors.accent` ya no existe: el color de la app sale de `useAccent()`.
- **Color de la app elegible** (lila por defecto o azul, setting `accent`) con `AccentProvider`; se repinta al
  momento. La pantalla de bloqueo queda en lila (está fuera de la base de datos).
- **Fuentes:** Figtree (interfaz) y Bricolage Grotesque (cifras y títulos, clave `extrabold`). Se quitó Nunito.
- **Nada nativo a la vista:** `confirm()` / `notice()` (`src/lib/confirm.ts` + `ConfirmHost`) en vez de los 24
  `Alert.alert` (los de error pasaron a `showToast`); `Toggle` en vez de `Switch`; `DateSheet` (sobre `MonthGrid`,
  la cuadrícula que ahora comparte con `RangeSheet`) en vez del selector de Android, con hora para las órdenes del
  bróker. Se quitó `@react-native-community/datetimepicker` de `package.json` y `app.json`.
- **Gasto vs marca:** lo que era coral de gasto pasó a `expense`; micrófono, chat, voz, umbral, ✓ de presupuesto y
  botones principales al color de la app con texto Tinta. Degradado de voz `[accentDeep, accent]`, bienvenida
  `[accentSoft, accent]`. Etiquetas en `accentSoft` + `accentDeep`. Grises sueltos a tokens. Sin sombra en los
  botones redondos.
- **"Más información"** en la hoja de movimiento al editar: hora de registro (`created_at`) y origen. Los
  movimientos siguen sin hora; las órdenes del bróker sí la tienen.
- **Mejoras de IA:** ✕ visible por fila.
- **Apariencia** (Configuración → Más): tema (solo Claro por ahora) y color Lila / Azul, con la paleta de categorías.
- `listActiveDays` en el repo para los puntos del calendario. Parches de Expo alineados (expo 58.0.25, expo-sqlite
  58.0.17).

Falta del bloque:
- **Logo, ícono, splash y nombre**: esperan a que Daniel confirme "Cauce".
- **Tema oscuro** y "Sistema": deshabilitados en Apariencia.
- Limpiar los avisos de lint del React Compiler pantalla por pantalla (deuda del bloque B).
- Las demás pantallas conservan su geometría: solo cambiaron fuente, colores, radios y botones. Comparar con el
  mockup en el celular y ajustar lo que se vea raro.

### 2026-11-11 · Bloque D (inversiones), rama `bloque-d-inversiones`

Sale de `arreglos-presupuestos-cuentas`. Verificación: `tsc` limpio, lint sin errores (69 avisos), 217 tests en verde,
`expo-doctor` 20/20 y el bundle de Android compila. Además se corrió una vez la cadena real contra Yahoo desde el PC
(cotizaciones, 129 días de histórico, TRM, intradía y búsqueda). **No se probó en el celular.**

Qué quedó:
- **Migración v5:** `instruments`, `trades`, `quotes`, `price_history`, `fx_rates`. Probada desde v1 y desde v4 con datos.
- **Operaciones:** compra y venta a mano con símbolo (búsqueda en Yahoo), cantidad, precio, comisión y día y hora de
  la orden. Lotes FIFO, ganancia realizada, y no deja vender ni borrar lo que rompa una venta posterior.
- **Precios gratis:** Yahoo sin clave; Finnhub y Twelve Data como respaldo opcional con clave propia (pantalla
  Precios). Refresco al abrir, al deslizar hacia abajo, cada 15 min y al volver a la app. Sin red queda el último precio.
- **Pantalla Inversiones:** valor (efectivo + posiciones), ≈ en pesos, Hoy y Total, gráfico Día / Semana / Mes / Año /
  Todo, posiciones, saldo libre y lista de operaciones.
- **Panel de cuentas:** el bróker vale efectivo + posiciones, entra en "Tu dinero hoy" con la TRM guardada, muestra
  la TRM usada y al tocarlo abre Inversiones.
- **Respaldo formato 4** con instrumentos y operaciones (los precios no viajan). Formatos 1 a 3 siguen entrando.
- **Datos de prueba:** VOO, NVDA (vendida en parte), MSFT y KO en XTB, y el botón "Actualizar precios ahora".
- Dependencias de Expo alineadas otra vez con el SDK 58 (salieron parches nuevos el 11 nov); `react-native-svg` nuevo.

Falta del bloque:
- **Importador de XTB** (`app/import-xtb.tsx` y su parser): bloqueado hasta tener un reporte real de xStation.
  `importTrades` ya existe y no duplica por `source_ref`; solo falta leer el archivo.

Decisiones y diferencias frente a `plan.md` D:
- `trades` guarda `gross_minor` (cantidad × precio ya redondeado) para que el saldo libre se sume en SQL sin decimales.
- El valor del bróker **incluye el saldo libre**; el gráfico dibuja solo las posiciones (como dice el plan).
- Día y Semana se piden en vivo y no se guardan; sin conexión esos dos rangos no dibujan.
- La fecha de la orden usa todavía el selector nativo de Android (día y luego hora); el bloque A lo reemplaza.

Deuda que queda anotada:
- **Un instrumento debe cotizar en la moneda de la cuenta** (USD en XTB). Acciones europeas en euros no se pueden
  registrar todavía.
- **Finnhub y Twelve Data no se probaron contra el servicio real** (no hay clave): están escritos según su
  documentación y probados con respuestas de esa forma.
- En Yahoo la búsqueda no dice la moneda; se confirma con la cotización al elegir. Sin red se puede escribir el
  símbolo "tal cual" y queda en la moneda de la cuenta.
- El gráfico no descuenta depósitos: un salto en la línea puede ser una compra, no una ganancia.
- La TRM es la de Yahoo (`COP=X`), no la oficial del Banco de la República; se guarda una por día.
- "Cuadrar saldo" en el bróker ajusta el saldo libre.

### 2026-11-10 · Ramas subidas
- Daniel le dio el permiso `workflow` al token: subieron el commit del CI de `bloque-b-auditoria` y la rama
  `bloque-c-cuentas` completa.

### 2026-11-10 · Bloque C (cuentas y transferencias), rama `bloque-c-cuentas`

Se hizo antes que el A a pedido de Daniel, con la piel actual. Verificación: `tsc` limpio, lint sin errores
(64 avisos), 176 tests en verde, `expo-doctor` 20/20 y el bundle de Android compila. **No se probó en el celular.**

Qué quedó:
- **Migración v4:** `account_groups`, `accounts`, `transactions` reconstruida (`kind='transfer'`, `account_id`,
  `to_account_id`, `to_amount` y sus `CHECK`), `recurring.account_id`, grupo fijo Inversiones y la tabla `dev_seed`.
  Probada desde v1, v2 y v3 con datos; un enlace a una categoría inexistente no detiene la actualización.
- **Datos:** saldos calculados (nunca guardados), tarjeta como deuda, transferencia en una sola fila, entre monedas
  con `to_amount`, grupos (crear, renombrar, ordenar, eliminar sin borrar cuentas), archivar cuenta.
- **Panel de cuentas real:** "Tu dinero hoy", Disponible / Invertido / Deuda en vertical, General / Agrupada,
  Activos y Pasivos, cupo con %, "Transferir". Se borró `mockAccounts.ts`.
- **Hoja de movimiento:** segmento Transferir (origen, destino, invertir, saldo resultante), cuenta en gastos e
  ingresos recordando la última, la cuenta como chip en cada fila.
- **Voz y texto:** retiros, pasar entre cuentas propias y pago de tarjeta se reconocen en el celular
  (`accountMatcher.ts`); con Gemini van solo nombres y tipo de las cuentas. El chat no recibe nada de cuentas.
- **Respaldo formato 3** con cuentas y grupos (los formatos 1 y 2 siguen entrando), CSV con columnas de cuenta,
  búsqueda del inicio también por nombre de cuenta.
- **Datos de prueba (E):** Configuración → Desarrollo (solo `__DEV__`): 8 cuentas, ~250 movimientos de 6 meses,
  transferencias, 3 presupuestos, 4 recurrentes, 5 reglas, listas Trabajo y Viaje. Borrar deja la base igual que antes.

Decisiones y diferencias frente a `plan.md` C:
- **"Cuadrar saldo" ajusta el saldo inicial**, no crea un movimiento: un ajuste como gasto o ingreso ensuciaría los
  totales de una lista, y no hay un cuarto tipo de movimiento. No queda historial del ajuste.
- **Tocar una cuenta abre su detalle** (saldo, datos, últimos 30 movimientos) en vez de filtrar el inicio: las
  cuentas son globales y el inicio es por lista.
- **Archivar** una cuenta en vez de borrarla: sus movimientos siguen mostrando su nombre.
- Una transferencia que no se pudo entender por voz/texto **no se guarda como gasto**: se avisa.
- Mandarle plata a otra persona ("le transferí 50 mil a mi mamá") sigue siendo un gasto.

Deuda que queda anotada:
- **Otras monedas:** una cuenta en USD se muestra aparte y no entra en "Tu dinero hoy" (falta la TRM, bloque D). Sus
  montos se escriben en centavos y un gasto en esa cuenta usa el campo de monto pensado para pesos.
- La cuenta `broker` muestra solo su efectivo; el chip "Automático" ya está, el valor real llega con el bloque D.
- **Eliminar una lista** borra (lógicamente) sus movimientos, así que cambia los saldos de las cuentas que usaban.
- Una transferencia pertenece a la lista que estaba abierta al crearla y se ve en el día de esa lista.
- Editar una transferencia cuya cuenta fue archivada no deja guardar (sí borrar).
- Sin parser de "con qué pagué" cuando dos cuentas comparten palabra ("Cuenta Nu" y "Tarjeta Nu" con solo "nu").
- "Actualizar precios ahora" de la hoja Desarrollo es del bloque D.
- Colores y componentes: todo con la piel actual y `Alert.alert`; el bloque A lo re-pinta junto con lo demás.

### 2026-11-10 · Bloque B (auditoría), rama `bloque-b-auditoria`

Verificación: `tsc` limpio, lint sin errores (59 avisos, ver abajo), 119 tests en verde, `expo-doctor` 20/20, y el
bundle de Android compila (`expo export`). **No se probó en el celular.**

| # | Cómo quedó |
|---|---|
| 1 | Migración **v3**: con algún movimiento en la base, `onboarding_done='true'` (también repara un `'false'` atascado). |
| 2 | La bienvenida conserva color y selección de lo que el usuario ya tiene (repetición, categorías con movimientos, editadas o creadas). Solo las semilla intactas de un primer arranque salen sin marcar. Lógica en `repo.ts loadCategoryChoices`. |
| 3 | Cola única de escrituras (`enqueueWrite` / `writeTx`) sobre la conexión principal. No se usó `withExclusiveTransactionAsync` en el repo: abre otra conexión donde no rigen las claves foráneas. El importador de respaldo sí la conserva, dentro de la cola. |
| 4 | `saveTransaction`: movimiento + recurrente + etiquetas en una transacción y un solo aviso. |
| 5 | `useQuery` devuelve `error` y `reload`; `LoadError` con "Reintentar" en inicio, categorías, etiquetas, recurrentes, Mejoras de IA y presupuestos. |
| 6 | `useToday`: el inicio se vuelve a pintar al cambiar el día (al volver a la app o a medianoche). |
| 7 | Aviso de presupuesto al guardar (manual y voz) cuando el gasto cruza el umbral o el 100 % (`budgetAlertFor`, `lib/budgetAlert.ts`). |
| 8 | `allowBackup` se queda en `true` + `wal_checkpoint(TRUNCATE)` al ir a segundo plano. `expo-screen-capture` (viene en Expo Go) con interruptor "Ocultar en recientes", activo por defecto con PIN. |
| 9 | PIN guardado ilegible: no rompe ni desbloquea; se borra solo tras confirmar con el bloqueo del celular. |
| 10 | CSV: `'` delante de celdas que empiezan por `= + - @`. |
| 11 | Los totales solo suman pesos (`sumRange`, `usePeriodData`). |
| 12 | `notifyDataChanged` agrupa los avisos del mismo tick. |
| 13 | "Ver la bienvenida otra vez" usa `?replay=1` y no toca el ajuste. |
| 14 | `jest-expo` con 119 tests (migraciones desde v1 y v2 con datos, repo, parser, categorizador, respaldo, seguridad, librerías), ESLint y workflow de CI. |
| 15 | README al día. Rama subida **sin** el último commit (el workflow de CI): GitHub rechaza el push porque el token del PC no tiene el permiso `workflow`. Los PR y la etiqueta quedan para Daniel (no hay `gh`). |

Deuda que queda anotada:
- **Lint:** 54 avisos de reglas del React Compiler (`react-hooks/refs`, `set-state-in-effect`, `purity`) en pantallas
  que ya existían, bajadas a aviso en `eslint.config.js`. No se tocaron porque cambian comportamiento de UI sin probar
  en el celular; limpiar pantalla por pantalla (buen momento: bloque A).
- B5: si falla una recarga posterior (no la primera), la pantalla sigue mostrando los datos anteriores sin aviso.
- Los `Alert.alert` y `Switch` nuevos o existentes se cambian en el bloque A.
- `npm audit` reporta 31 vulnerabilidades (30 moderadas, 1 baja) en dependencias de desarrollo/transitivas; sin revisar.

Otros cambios del día:
- `.claude/` entra al repo sin las capturas de MonAi (quedan en `.gitignore`, solo en el PC de Daniel).
- Se borró la copia duplicada `~/Documents/.claude/`.
- Numeración de migraciones: B = v3, C = v4, D = v5. Orden de bloques: B → A → C → D.
- Dependencias alineadas con el SDK 58 (`expo install --fix`): expo-router, expo-linking, expo-sharing,
  expo-splash-screen, react-native-safe-area-context.

### 2026-11-10
- Auditoría de `rediseno-v2-seguridad` @ `9fba0d7` (tsc limpio). Casi todo lo de la revisión del 31-oct ya estaba
  corregido; quedan 15 puntos nuevos o abiertos (`plan.md` B).
- Identidad propia, cuentas con grupos, inversiones y datos de prueba diseñados (mockup en `design/mockup/`).
- Carpeta `.kiro/` migrada a `.claude/`.
