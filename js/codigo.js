const Menu = document.querySelector("#menu");
const Router = document.querySelector("#ruteo");
const Home = document.querySelector("#pantalla-home");
const Registro = document.querySelector("#pantalla-registro");
const Login = document.querySelector("#pantalla-login");
const URL_Base = "https://movielist.develotion.com/";
const NAV = document.querySelector("ion-nav");
const loading = document.createElement("ion-loading");
const VerMisPeliculas = document.querySelector("#pantalla-VerMisPeliculas");
const AgregarPeliculas = document.querySelector("#pantalla-agregar-peliculas");
const VerEstadisticas = document.querySelector("#pantalla-verEstadisticas");
const MapasUsuarios = document.querySelector("#pantallaMapasUsuarios");

Inicio();

function Inicio() {
  ArmarMenu();
  Eventos();

  function Eventos() {
    Router.addEventListener("ionRouteDidChange", Navegar);
    document.querySelector("#btnLogin").addEventListener("click", LeerDatosLogin);
    document.querySelector("#btnRegistro")
      .addEventListener("click", LeerDatosRegistro);
      document.querySelector("#btnAgregarPelicula").addEventListener("click", AgregarPeliculasRegistro);
  }
}

function ArmarHome() {
  let haytoken = localStorage.getItem("token");
  let contenedor = document.querySelector("#home-contenido");
  let html = "";
  console.log(`Token de usuario = ${haytoken}`);
  if (haytoken) {
    html = `
      <ion-card>
        <ion-card-header>
          <ion-card-title>Bienvenido de nuevo</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <p>Ya estás logueado, usa el menú para navegar.</p>
        </ion-card-content>
      </ion-card>
    `;
  } else {
    html = `
      <ion-grid>
        <ion-row>
          <ion-col>
            <ion-card>
              <ion-card-header>
                <ion-card-title>Registro</ion-card-title>
              </ion-card-header>
              <ion-card-content>
                <ion-button expand="block" href="/registro" color="secondary">
                  Crear cuenta
                </ion-button>
              </ion-card-content>
            </ion-card>
          </ion-col>

          <ion-col>
            <ion-card>
              <ion-card-header>
                <ion-card-title>Login</ion-card-title>
              </ion-card-header>
              <ion-card-content>
                <ion-button expand="block" href="/login" color="primary">
                  Ingresar
                </ion-button>
              </ion-card-content>
            </ion-card>
          </ion-col>
        </ion-row>
      </ion-grid>
    `;
  }

  contenedor.innerHTML = html;
}

async function LeerDatosLogin() {
  let usuario = document.querySelector("#txtLoginUsuario").value;
  let password = document.querySelector("#txtLoginContrasena").value;

  if (usuario === "" || password === "") {
    Alertar(
      "Error",
      "Datos incompletos",
      "Debes ingresar usuario y contraseña",
    );
    return;
  }

  let ObjLogin = { usuario, password };

  let response = await fetch(`${URL_Base}login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(ObjLogin),
  });

  if (response.status == 200) {
    let data = await response.json();
    localStorage.setItem("token", data.token.trim());
    localStorage.setItem("idUsuario", data.idUsuario);
    localStorage.setItem("habilitarAgregar", "true");

    ArmarMenu();
    NAV.push("page-home");
    ArmarHome();
  } else {
    let error = await response.json();
    Alertar("Error", "Error en el login de usuario", error.mensaje);
  }
}

function ArmarMenu() {
  let haytoken = localStorage.getItem("token");
  let html = `<ion-item href="/" id="btn-home">Home</ion-item>`;
  if (haytoken) {
    html += `<ion-item onclick="CerrarSesion()">Logout</ion-item>`;
    html += `<ion-item href="/ver-mis-peliculas" id="btn-ver-mis-peliculas">Ver mis peliculas</ion-item>`;
    html += `<ion-item href="/verEstadisticas" id="btn-ver-estadisticas">Ver Estadísticas</ion-item>`;
    html += `<ion-item href="/Mapas" id="btn-ver-mapas">Ver Mapas</ion-item>`;
    if (localStorage.getItem("habilitarAgregar") === "true") {
      html += `<ion-item href="/agregar-peliculas" id="btn-agregar-peliculas">Agregar peliculas</ion-item>`;
    }
  } else {
    html += `<ion-item href="/registro" id="btn-registro">Registro</ion-item>`;
    html += `<ion-item href="/login" id="btn-login">Login</ion-item>`;
  }
  document.querySelector("#menu-opciones").innerHTML = html;
}

function CerrarSesion() {
  localStorage.clear();
  ArmarMenu();
  Menu.close();
  NAV.push("page-home");
  ArmarHome();
}

function Navegar(evt) {
  let ruta = evt.detail.to;
  OcultarPantallas();

  if (ruta == "/") {
    Home.style.display = "block";
    ArmarHome();
  } else if (ruta == "/registro") {
    Registro.style.display = "block";
    paisesDisponibles();
  } else if (ruta == "/login") {
    Login.style.display = "block";
  } else if (ruta == "/ver-mis-peliculas") {
    VerMisPeliculas.style.display = "block";
    MostrarPeliculas();
  } else if (ruta == "/verEstadisticas") {
    VerEstadisticas.style.display = "block";
  } else if (ruta == "/Mapas") {
    MapasUsuarios.style.display = "block";
    CargarMapa();
  } else if (ruta == "/agregar-peliculas") {
    ObtenerCategorias();
    if (localStorage.getItem("habilitarAgregar") === "true") {
      AgregarPeliculas.style.display = "block";
    }
  }

  Menu.close();
}

function CargarMapa() {
  setTimeout(function () {
    CrearMapa();
  }, 500);
}

var map = null;
function CrearMapa() {
  if (map != null) {
    map.remove();
    document.getElementById("map").innerHTML = "";
  }

  map = L.map("map").setView([-34.89480439153896, -56.167349062197914], 4);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap",
  }).addTo(map);
}

// continuar salir a buscar los usuarios por pais y ponerle los pines

function OcultarPantallas() {
  Home.style.display = "none";
  Registro.style.display = "none";
  Login.style.display = "none";
  VerMisPeliculas.style.display = "none";
  AgregarPeliculas.style.display = "none";
  VerEstadisticas.style.display = "none";
  MapasUsuarios.style.display = "none";
}

async function paisesDisponibles() {
  let html = "";
  Loading("Cargando registro");
  let response = await fetch(`${URL_Base}paises`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  let paises = await response.json();
  if (paises.codigo == 200) {
    let slc = "";
    for (let pais of paises.paises) {
      slc += `<ion-select-option value="${pais.id}">${pais.nombre}</ion-select-option>`;
    }
    document.querySelector("#slcPais").innerHTML = slc;
  }
  apagarLoading();
}

async function LeerDatosRegistro() {
  let usuario = document.querySelector("#txtRegistroUsuario").value;
  let password = document.querySelector("#txtRegistroContrasena").value;
  let idPais = document.querySelector("#slcPais").value;

  if (usuario === "" || password === "" || idPais === "") {
    Alertar(
      "Error",
      "Datos incompletos",
      "Debes ingresar usuario, contraseña y país",
    );
    return;
  }

  let ObjRegistro = { usuario, password, idPais };
  Loading("Registrando Usuario");
  let response = await fetch(`${URL_Base}usuarios`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(ObjRegistro),
  });

  if (response.status === 200) {
    let data = await response.json();
    localStorage.setItem("token", data.token);
    ArmarMenu();
    NAV.push("page-home");
    ArmarHome();
  } else {
    let error = await response.json();
    Alertar("Error", "Error en el registro de usuario", error.mensaje);
  }
  apagarLoading();
}

async function Loading(texto) {
  loading.cssClass = "my-custom-class";
  loading.message = texto;
  document.body.appendChild(loading);
  loading.present();
}
async function apagarLoading() {
  loading.dismiss();
}

async function Alertar(titulo, subtitulo, mensaje) {
  const alert = document.createElement("ion-alert");
  alert.cssClass = "my-custom-class";
  alert.header = titulo;
  alert.subHeader = subtitulo;
  alert.message = mensaje;
  alert.buttons = ["OK"];
  document.body.appendChild(alert);
  alert.present();
}

async function Notificacion(mensaje) {
  const toast = document.createElement("ion-toast");
  toast.message = mensaje;
}

async function ObtenerMisPeliculas() {
  let token = localStorage.getItem("token");

  Loading("Obteniendo peliculas");

  let response = await fetch(`${URL_Base}peliculas`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  let peliculas = await response.json();
  console.log(peliculas.codigo);

  if (peliculas.codigo == 200) {
    apagarLoading();
    return peliculas.peliculas;
  } else if (peliculas.codigo == 401) {
    apagarLoading();
    Alertar(
      "Error",
      "No autorizado",
      "vencio el token, por favor logueate nuevamente",
    );
    CerrarSesion();
  }

  apagarLoading();
}

async function ObtenerCategorias() {
  let token = localStorage.getItem("token");

  Loading("Obteniendo categorias");

  let response = await fetch(`${URL_Base}categorias`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  let categorias = await response.json();
  console.log(categorias.codigo);

  if (categorias.codigo == 200) {
    apagarLoading();
    html = "";
    for (let categoria of categorias.categorias) {
      html += `<ion-select-option value="${categoria.id}">${categoria.nombre}</ion-select-option>`;
    }
    document.querySelector("#slcCategoria").innerHTML = html;
    return categorias.categorias;
  } else if (categorias.codigo == 401) {
    apagarLoading();
    Alertar(
      "Error",
      "No autorizado",
      "vencio el token, por favor logueate nuevamente",
    );
    CerrarSesion();
  }

  apagarLoading();
}

async function MostrarPeliculas() {
  var peliculas = await ObtenerMisPeliculas();
  console.log(peliculas);

  var token = localStorage.getItem("token");

  var html = "";
  var response = await fetch(URL_Base + "categorias", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
  });

  var categorias = await response.json();

  if (categorias.codigo == 200) {
    html += "<ion-list>";

    for (let i = 0; i < peliculas.length; i++) {
      var pelicula = peliculas[i];
      var categoriaEncontrada = null;

      for (let j = 0; j < categorias.categorias.length; j++) {
        if (categorias.categorias[j].id == pelicula.idCategoria) {
          categoriaEncontrada = categorias.categorias[j];
          break;
        }
      }

      var emoji = "❓";
      if (categoriaEncontrada != null) {
        emoji = categoriaEncontrada.emoji;
      }

      html +=
        "<ion-item-sliding>" +
        "<ion-item>" +
        "<ion-label>" +
        pelicula.nombre +
        " " +
        emoji +
        "</ion-label>" +
        "</ion-item>" +
        '<ion-item-options side="end">' +
        '<ion-item-option id="btnEliminarPelicula' +
        pelicula.id +
        '" color="danger">Delete</ion-item-option>' +
        "</ion-item-options>" +
        "</ion-item-sliding>";
    }

    html += "</ion-list>";
  }

  document.querySelector("#peliculas-lista").innerHTML = html;

  for (var k = 0; k < peliculas.length; k++) {
    var peliculaActual = peliculas[k];
    var btn = document.querySelector(
      "#btnEliminarPelicula" + peliculaActual.id,
    );

    if (btn) {
      btn.addEventListener("click", function () {
        var id = this.id.replace("btnEliminarPelicula", "");
        EliminarPelicula(id);
      });
    }
  }

  async function EliminarPelicula(idPelicula) {
    console.log("ID a eliminar:", idPelicula);

    var token = localStorage.getItem("token");

    var response = await fetch(URL_Base + "peliculas/" + idPelicula, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
    });

    if (response.ok) {
      MostrarPeliculas();
    } else {
      console.error("Error al eliminar");
    }
  }
  
  
  
  
  
  

  }
    
  async function AgregarPeliculasRegistro() {
    var nombre = document.querySelector("#txtNombrePelicula").value;
    var idCategoria = document.querySelector("#slcCategoria").value;
    var fecha = document.querySelector("#dtFechaVista").value;
    var token = localStorage.getItem("token");

    console.log("Token actual:", token);

    if (nombre === "" || idCategoria === "") {
      Alertar(
        "Error",
        "Datos incompletos",
        "Debes ingresar el nombre de la película y seleccionar una categoría",
      );
      return;
    }

    var ObjPelicula = {
      idCategoria: idCategoria,
      nombre: nombre,
      fecha: fecha,
    };
    console.log("Registrando película:", ObjPelicula);

    var response = await fetch(URL_Base + "peliculas", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify(ObjPelicula),
    });

    console.log("Status de la respuesta:", response.status);

    var resultado = await response.json();
    console.log("Resultado del registro:", resultado);

    if (response.ok && resultado.codigo === 200) {
      Notificacion("Película registrada correctamente");
      MostrarPeliculas();
    } else {
      Alertar(
        "Error",
        "No se pudo registrar la película",
        resultado.mensaje || "Intenta nuevamente",
      );
    }
}
