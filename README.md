# User Panel

Panel de usuario base en Next.js para `anuncia`.

## Desarrollo

```bash
npm install
npm run dev
```

## Build para despliegue local en WAMP

```bash
npm run build:deploy
```

Ese comando genera la salida estatica con base `/anuncia/panel/usuario` y la copia en `../../panel/usuario`.

## Build para produccion

```bash
npm run build:deploy:prod
```

Ese comando genera la salida estatica con base `/panel/usuario` y la copia en `../../panel/usuario`.

## Ruta final

En WAMP local:

`/anuncia/panel/usuario/`

En produccion, si el dominio apunta a la raiz del proyecto:

`/panel/usuario/`

## Deploy

Sube solo el contenido generado en `panel/usuario/`. El build tambien genera un `.htaccess` dentro de esa carpeta para que Apache sirva correctamente las rutas internas del panel y cachee los assets estaticos.
