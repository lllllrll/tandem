# TANDEM NORTE - Paseos Inclusivos

## 📱 INSTRUCCIONES PARA PROBAR EN MÓVIL

### Opción 1: Servidor Local (Recomendado)

1. **Descarga estos 3 archivos:**
   - `tandem-norte-final.jsx`
   - `index-simple.html`
   - `README.md` (este archivo)

2. **Coloca todos los archivos en la misma carpeta**

3. **Inicia un servidor local:**
   
   **Con Python:**
   ```bash
   python -m http.server 8000
   ```
   
   **Con Node.js:**
   ```bash
   npx http-server -p 8000
   ```
   
   **Con PHP:**
   ```bash
   php -S localhost:8000
   ```

4. **Abre en tu computadora:** `http://localhost:8000/index-simple.html`

5. **Desde tu móvil:**
   - Asegúrate de estar en la misma red WiFi
   - Busca la IP de tu computadora (ej: 192.168.1.5)
   - Abre en el móvil: `http://192.168.1.5:8000/index-simple.html`

---

### Opción 2: GitHub Pages (Más Fácil)

1. **Crea un repositorio en GitHub**

2. **Sube los archivos:**
   - `tandem-norte-final.jsx`
   - `index-simple.html`
   - Renombra `index-simple.html` a `index.html`

3. **Activa GitHub Pages:**
   - Settings → Pages
   - Source: Deploy from a branch
   - Branch: main → Save

4. **Accede desde tu móvil:**
   - `https://tu-usuario.github.io/nombre-repo`

---

### Opción 3: CodePen (Más Rápido)

1. Ve a: https://codepen.io/pen/
2. Copia el contenido de `tandem-norte-final.jsx` en la sección JS
3. Agrega en Settings → JS:
   - React
   - React DOM
4. Agrega en Settings → CSS:
   - Tailwind CSS CDN
5. Click "Save"
6. Abre el link desde tu móvil

---

## 🎤 FUNCIONALIDADES

### Para Personas Guiadas:
✅ Navegación 100% por voz
✅ Entrada de texto con teclado
✅ Botones gigantes
✅ Compatible con lectores de pantalla
✅ Textos extra grandes

### Para Voluntarios:
✅ Ver solicitudes pendientes
✅ Aceptar paseos
✅ Seleccionar tándem disponible

---

## 🔧 SOLUCIÓN DE PROBLEMAS

### El micrófono no funciona:
- Asegúrate de dar permisos de micrófono al navegador
- Usa HTTPS (requerido para micrófono en móvil)
- Alternativa: Usa el teclado para escribir

### La voz no lee:
- Verifica que el volumen esté alto
- Presiona el botón "Voz Activada/Desactivada"
- Algunos navegadores bloquean audio automático

### No puedo ver bien:
- Todos los textos son extra grandes (3xl-7xl)
- Zoom del navegador al 100%
- Modo contraste alto en configuración del móvil

---

## 📊 ESTRUCTURA DE DATOS

### Zonas Disponibles:
- Capital
- Zona Norte (San Isidro Bajo, San Isidro Román Rosell, Vicente López)
- Zona Sur
- Zona Oeste

### Lugares Recomendados:
- Rosedal de Palermo
- Bosques de Palermo
- Costanera Norte
- Reserva Ecológica
- Quinta Los Ombúes

### Horarios:
- Mañana: 09:00, 10:00, 11:00
- Tarde: 14:00, 15:00, 16:00, 17:00, 18:00

### Tándems:
- 5 tándems disponibles
- Distribuidos por zonas
- Con ubicaciones específicas

---

## 🎯 FLUJO DE USO

### Guiado (Persona Ciega):
1. Entra a la app
2. Click "SOLICITAR PASEO" o Tab + Enter
3. Completa el formulario:
   - Escribe con teclado, O
   - Presiona micrófono y habla
4. Revisa el resumen
5. Click "CONFIRMAR Y ENVIAR"
6. Espera contacto del voluntario

### Voluntario:
1. Entra a la app
2. Click "SER VOLUNTARIO"
3. Ve solicitudes pendientes
4. Elige un tándem disponible
5. Click para aceptar
6. Contacta al participante

---

## 🌐 COMPATIBILIDAD

### Navegadores Móviles:
✅ Chrome Android (recomendado)
✅ Safari iOS
✅ Firefox Android
✅ Samsung Internet

### Lectores de Pantalla:
✅ TalkBack (Android)
✅ VoiceOver (iOS)
✅ NVDA (Windows)
✅ JAWS (Windows)

---

## 📞 SOPORTE

Si tenés problemas:
1. Verifica que estés en HTTPS (no HTTP)
2. Da permisos de micrófono
3. Prueba con otro navegador
4. Usa el teclado como alternativa

---

## 🔐 PRIVACIDAD

- No se guardan datos en servidores
- Todo funciona en el navegador
- No hay tracking
- No hay cookies

---

**Desarrollado para máxima accesibilidad** 🦾
**Buenos Aires, Argentina** 🇦🇷