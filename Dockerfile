FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html estilos.css datos.js quimica.js resolver.js banco.js dibujo.js editor.js app.js sw.js manifest.json /usr/share/nginx/html/
COPY icons /usr/share/nginx/html/icons
COPY fonts /usr/share/nginx/html/fonts
EXPOSE 80
