/* Peily's Fuente de Soda · datos que se editan a mano. Fuentes y dudas en ../investigacion.md */
window.PEILYS_CONFIG = {
  // Número que recibe los pedidos. POR AHORA es el de Jerson (para probar).
  // Peily's publica dos números distintos: 966 713 147 (Facebook) y 977 189 373 (Google Maps).
  // Cuando el dueño confirme cuál recibe pedidos: ponerlo aquí (con 51 delante) y en "telefono".
  whatsapp: "51906080756",
  telefono: null, // ej. "966 713 147" — se muestra solo cuando esté confirmado
  // true = arma el mensaje pero no abre WhatsApp (para pruebas).
  demo: false,
  // Horario publicado en la bio de Instagram, la bio de TikTok y Google Maps (todos los días).
  horario: "Todos los días de 4:00 p. m. a 11:00 p. m.",
  abre: 16, cierra: 23, // horas en Lima (UTC-5)
  direccion: "Av. 2 de Mayo 127, Huacho",
  referencia: "A unos pasos de la plazuela 2 de Mayo",
  mapa: "https://maps.app.goo.gl/AuG7NH953dv1bN886",
  mapaEmbed: "https://maps.google.com/maps?q=-11.1080288,-77.6123933&z=17&output=embed",
  redes: {
    instagram: "https://www.instagram.com/peilysfuentedesoda/",
    tiktok: "https://www.tiktok.com/@peilysfuentedesoda",
    facebook: "https://www.facebook.com/profile.php?id=61566610186211"
  },
  // Botón "Soy el dueño, quiero esta web" y crédito del pie: WhatsApp de Jerson.
  // mostrar: false oculta ambos cuando el dueño ya contrató.
  vendedor: { nombre: "Jerson", whatsapp: "51906080756", plan: "$35.90 al mes", webUrl: "https://peilyshuacho.roxanjer.com/", mostrar: true }
};
