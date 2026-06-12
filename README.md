# CuSMS

Aplicación web minimalista para enviar SMS a números de Cuba usando la API de [ZDSMS](https://zdsms.cu) (ZonaDigital).

## Resumen del proyecto

La web hace una sola cosa: pide un **número de teléfono cubano** y un **mensaje**, y lo envía por SMS.

**Cómo funciona:**

- **Frontend (React + Vite):** un formulario con el número y el mensaje. Valida el número en tiempo real y controla los límites de caracteres del SMS mientras escribes.
- **Backend (función serverless de Vercel, `api/send.js`):** recibe la petición del frontend, vuelve a validar los datos y llama a `POST https://zdsms.cu/api/v1/message/send` con la API key. La key vive **solo en las variables de entorno del servidor** y nunca llega al navegador.

**Límites de consumo (caracteres por SMS en Cuba):**

| Codificación | Cuándo aplica | Límite |
|---|---|---|
| Estándar (GSM) | Solo letras/símbolos del alfabeto estándar | 160 caracteres |
| Unicode (UCS-2) | El mensaje incluye tildes, "ñ" o emojis | 70 caracteres |

La app detecta automáticamente la codificación: el contador cambia de `x/160` a `x/70` en cuanto escribes una tilde, una "ñ" o un emoji, y recorta el texto si excede el límite vigente. La misma validación se repite en el servidor antes de llamar a la API.

**Formato del número:** acepta `5XXXXXXX`, `+53 5XXXXXXX` o `535XXXXXXX` (con o sin espacios/guiones) y lo normaliza a `53XXXXXXXX`, que es el formato que espera ZDSMS.

## Estructura

```
├── api/
│   └── send.js          # Función serverless: proxy hacia la API de ZDSMS
├── src/
│   ├── App.jsx          # Formulario, contador y envío
│   ├── smsLimits.js     # Lógica de límites (160/70) y formato del número
│   ├── main.jsx
│   ├── App.css
│   └── index.css
├── index.html
├── .env.example
└── package.json
```

## Requisitos

- Node.js 18 o superior
- Una cuenta en [zdsms.cu](https://zdsms.cu) con su API key

## Desarrollo local

```bash
npm install
cp .env.example .env   # y pon tu API key real en ZDSMS_API_KEY
npx vercel dev         # levanta frontend + función serverless juntos
```

> `npm run dev` solo levanta el frontend de Vite; para probar el envío real necesitas `vercel dev`, que también ejecuta `api/send.js`.

## Despliegue en Vercel

### Opción A: desde el dashboard (recomendada)

1. Sube el repositorio a GitHub.
2. Entra a [vercel.com](https://vercel.com) → **Add New → Project** e importa el repo.
3. Vercel detecta Vite automáticamente; no cambies nada del build (`npm run build`, salida `dist`).
4. En **Settings → Environment Variables** agrega:
   - **Name:** `ZDSMS_API_KEY`
   - **Value:** tu API key de ZDSMS
   - **Environments:** Production (y Preview si quieres probar en PRs)
5. Pulsa **Deploy**. Listo: la web queda en `https://<tu-proyecto>.vercel.app`.

### Opción B: con la CLI

```bash
npm i -g vercel
vercel login
vercel env add ZDSMS_API_KEY production
vercel --prod
```

> **Importante:** si cambias la variable de entorno después de desplegar, haz un *redeploy* para que tome efecto.

## Seguridad

- La API key **nunca** se incluye en el bundle del frontend: solo la lee la función serverless desde `process.env.ZDSMS_API_KEY`.
- El archivo `.env` está en `.gitignore`; no lo subas al repositorio.
