// Temas de las prácticas académicas del CV. El código es un ejemplo ilustrativo.
// "columnas" y "filas" forman la tabla del resultado; "mensaje" es la respuesta de SQL Server.
window.PRACTICAS = [
  {
    tema: "Consultas SQL",
    explica: "Pido los datos que necesito: aquí, mis habilidades que tienen un nivel definido.",
    codigo: "SELECT nombre, nivel\nFROM Habilidades\nWHERE nivel IS NOT NULL;",
    columnas: ["nombre", "nivel"],
    filas: [["Excel", "Intermedio a avanzado"], ["Power BI", "Básico"], ["Automatización de procesos", "Básico"], ["SAP", "Conceptos"]],
  },
  {
    tema: "JOINs con varias tablas",
    explica: "Uno dos tablas para responder una sola pregunta: quién estudió qué.",
    codigo: "SELECT i.nombre, f.estudio, f.estado\nFROM Ingeniero AS i\nINNER JOIN Formacion AS f\n  ON f.id_ingeniero = i.id\nWHERE f.estado = 'Egresado';",
    columnas: ["nombre", "estudio", "estado"],
    filas: [["Elian Perez", "Ing. de Sistemas y Computación", "Egresado"]],
  },
  {
    tema: "Filtrado y ordenamiento",
    explica: "Dejo solo las filas que interesan y las pongo en orden alfabético.",
    codigo: "SELECT nombre, nivel\nFROM Habilidades\nWHERE nivel = 'Básico'\nORDER BY nombre ASC;",
    columnas: ["nombre", "nivel"],
    filas: [["Automatización de procesos", "Básico"], ["Power BI", "Básico"]],
  },
  {
    tema: "Insertar, actualizar y eliminar",
    explica: "Agrego un registro, lo corrijo y, si ya no hace falta, lo elimino.",
    codigo: "INSERT INTO Notas (id, texto)\nVALUES (1, 'Pendiente');\n\nUPDATE Notas\nSET texto = 'Revisado'\nWHERE id = 1;\n\nDELETE FROM Notas\nWHERE id = 1;",
    mensaje: ["(1 fila afectada)", "(1 fila afectada)", "(1 fila afectada)"],
  },
  {
    tema: "Creación de tablas",
    explica: "Defino qué se guarda y de qué tipo es cada dato. Después puedo modificar la tabla.",
    codigo: "CREATE TABLE Habilidades (\n  id INT PRIMARY KEY,\n  id_ingeniero INT NOT NULL,\n  nombre VARCHAR(80) NOT NULL\n);\n\nALTER TABLE Habilidades\nADD nivel VARCHAR(40);",
    mensaje: ["Los comandos se han completado correctamente."],
  },
  {
    tema: "Modelado y relaciones",
    explica: "Conecto las tablas para que cada habilidad pertenezca a un ingeniero que existe, como en el diagrama de arriba.",
    codigo: "ALTER TABLE Habilidades\nADD FOREIGN KEY (id_ingeniero)\nREFERENCES Ingeniero (id);",
    mensaje: ["Los comandos se han completado correctamente."],
  },
  {
    tema: "Administración básica",
    explica: "Creo la base de datos y la dejo lista para trabajar en ella.",
    codigo: "CREATE DATABASE Portafolio;\nGO\n\nUSE Portafolio;",
    mensaje: ["Los comandos se han completado correctamente."],
  },
];
