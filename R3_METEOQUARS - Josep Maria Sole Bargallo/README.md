# METEOQUARS – Extensió Firefox

METEOQUARS és una extensió per a Firefox que combina un rellotge creatiu realitzat amb p5.js amb informació meteorològica en temps real a través de l’API pública d’Open-Meteo. L’extensió mostra l’estat del temps actual, la previsió de 48 hores i un conjunt d'icones animades que s’adapten a les condicions atmosfèriques. També gestiona la persistència de la localització introduïda per l’usuari mitjançant `localStorage`.

---

## 🌤️ Característiques principals

- Rellotge creatiu integrat, basat en el projecte previ en p5.js  
- Consulta meteorològica en temps real (Open-Meteo, sense API key)
- Previsió meteorològica de 48 hores
- Icones GIF animades per a cada estat del temps
- Colors de fons dinàmics segons les condicions atmosfèriques
- Guardat automàtic de la localització via `localStorage`
- Interfície creada totalment amb DOM + CSS injectat

---

## 🔧 Instal·lació (Mode desenvolupament a Firefox)

1. Obre **Firefox**
2. Escriu a la barra d’adreces:  about:debugging#/runtime/this-firefox
3. Prem **“Load Temporary Add-on…”**
4. Selecciona el fitxer **manifest.json** dins la carpeta del projecte
5. L’extensió es carregarà automàticament i apareixerà a la part superior del navegador

---

## 📁 Estructura del projecte
meteoquars-extension/
│ manifest.json
│ content-script.js
│ clock.js
│ p5.min.js
│ README.md
│ LICENSE
└── icons/
sol.gif
nuvol.gif
sol-nuvol.gif
pluja.gif
tempesta.gif


---

## 🧰 Tecnologies utilitzades

- **JavaScript ES6**  
- **WebExtensions API (Manifest V3)**  
- **p5.js** per al rellotge creatiu  
- **Open-Meteo API**  
- **DOM + CSS injectat**  
- **localStorage** per persistència  

---

## 📄 Llicència

Aquest projecte s’ha publicat sota la llicència MIT.  
Consulta el fitxer `LICENSE` per més informació.

---

## 👤 Autor

Josep Maria Solé Bargalló. Projecte desenvolupat per a ús acadèmic i experimental. UOC 2025-2026 
Es pot reutilitzar i modificar lliurement sempre que se’n mantingui l’autoria original segons la llicència MIT.

