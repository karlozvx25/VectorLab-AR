import type { Lesson } from "../types";

export const lesson: Lesson = {
  id: "unidad1-01",
  unit: 1,
  topic: "1.1",
  title:
    "Definición de un vector en el plano y en el espacio y su interpretación geométrica",
  subtitle: "Todo empieza con una pregunta sencilla: ¿cuánto, y hacia dónde?",
  steps: [
    {
      id: "paso-0",
      title: "¿Por qué necesitamos vectores?",
      paragraphs: [
        "Imagina que le dices a alguien: «camina 3 kilómetros». ¿Le diste la información completa? No, ¿verdad? Faltó lo más importante: hacia dónde. Tres kilómetros al norte no te dejan en el mismo lugar que tres kilómetros al este.",
        "Aquí está la idea que cambia todo: hay cantidades que se explican con un solo número (la temperatura: 25 °C y listo), y otras que necesitan un número y una dirección a la vez (la velocidad, una fuerza, un desplazamiento).",
        "A las primeras les llamamos escalares. A las segundas, vectores. En el fondo, un vector responde a una pregunta muy concreta: «¿cuánto, y hacia dónde?».",
        "Sin prisa por memorizar nada. Solo quédate con esa pregunta, porque toda esta unidad va de responderla cada vez mejor.",
      ],
      why:
        "Porque la física y la ingeniería están llenas de situaciones donde el número no alcanza. Un avión no solo vuela a 800 km/h: vuela a 800 km/h hacia el noreste. Si ignoras la dirección, no puedes ni aterrizarlo ni predecir dónde estará en una hora.",
      example:
        "El viento es el ejemplo perfecto. El pronóstico no dice «viento de 30 km/h» y ya; dice «30 km/h desde el sureste». Ese «desde el sureste» es lo que convierte un simple número en un vector.",
      viz: "none",
      calculator: { mode: "vector", vector: [2, 3, 1], scalarToggle: true },
      check: {
        question:
          "¿Cuál de estas cantidades necesita, además de un número, una dirección para quedar completamente descrita?",
        options: [
          "La temperatura de una habitación",
          "La velocidad de un automóvil",
          "El precio de un café",
        ],
        correct: 1,
        hint:
          "Piensa qué pasa si solo dices el número. ¿Cuál de estas sigue incompleta sin un «hacia dónde»?",
        success:
          "¡Exacto! La velocidad es número y dirección a la vez: justo la firma de un vector.",
        retry:
          "Casi. Recuerda la pregunta clave: ¿cuál de estas no queda completa con un solo número?",
      },
    },
    {
      id: "paso-1",
      title: "Definición de vector",
      paragraphs: [
        "Ya tienes la intuición. Ahora pongámosle nombre a sus piezas. Un vector es una cantidad que tiene tres cosas a la vez: magnitud, dirección y sentido.",
        "La magnitud es el «cuánto»: qué tan grande es. La dirección es la línea sobre la que actúa: horizontal, vertical, a 45 grados... El sentido es «hacia qué lado» de esa línea: derecha o izquierda, arriba o abajo.",
        "Es una distinción fina, pero vale oro: dirección y sentido no son lo mismo. Una carretera tiene una dirección (norte-sur), pero tú puedes ir en dos sentidos (hacia el norte o hacia el sur).",
        "No te preocupes si al principio sientes que magnitud y dirección se parecen. Es normal. Las separaremos con ejemplos en los próximos pasos.",
      ],
      why:
        "Porque hablar con precisión te ahorra malentendidos. En un plano de obra, decir «empuja con 200 N hacia la pared» no es lo mismo que «empuja con 200 N lejos de la pared». Misma magnitud, misma dirección, sentidos opuestos... y resultados opuestos.",
      example:
        "Empujar un mueble. La magnitud es cuánta fuerza haces. La dirección es la línea sobre el piso por la que empujas. El sentido es si lo empujas hacia la ventana o hacia la puerta. Cambia el sentido y el mueble termina en otro lugar.",
      viz: "vector3d",
      vizParams: { vector: [2, 3, 1] },
      calculator: { mode: "vector", vector: [2, 3, 1] },
      check: {
        question:
          "Dos flechas apuntan sobre la misma línea recta, pero en lados opuestos. ¿En qué se diferencian?",
        options: [
          "En la magnitud",
          "En el sentido",
          "En nada, son el mismo vector",
        ],
        correct: 1,
        hint:
          "La línea sobre la que están es la dirección. ¿Qué cambia cuando apuntan a lados opuestos de esa misma línea?",
        success: "¡Eso es! Misma dirección, sentidos opuestos: son vectores distintos.",
        retry:
          "Buena intuición, pero recuerda: la dirección es la línea, y el sentido es hacia qué lado de la línea apunta la flecha.",
      },
    },
    {
      id: "paso-2",
      title: "La flecha: representación geométrica",
      paragraphs: [
        "Dibujar un vector es más fácil de lo que crees: es una flecha. Pero no una flecha decorativa: es un segmento dirigido, con un punto donde empieza y un punto donde termina.",
        "El punto inicial es donde «nace» el vector. El punto final es donde «apunta». La longitud de la flecha te dice la magnitud, y la forma en que se inclina te dice la dirección.",
        "Y la punta, la puntita de la flecha, es la que te grita el sentido. Por eso decimos que una flecha comunica las tres cosas de un vistazo: cuánto, hacia dónde y en qué sentido.",
      ],
      why:
        "Porque en ingeniería un buen dibujo vale más que mil palabras. Si puedes ver el vector, puedes compararlo, sumarlo, descomponerlo y detectar errores antes de hacer una sola cuenta. La flecha es tu herramienta de visualización número uno.",
      example:
        "Un mapa con una flecha de viento. La flecha no solo te dice que hay viento: su tamaño te dice si es brisa o vendaval, y su orientación te dice de dónde sopla. Todo, sin escribir ni un número.",
      viz: "vector3d",
      vizParams: { vector: [2, 3, 1] },
      calculator: { mode: "vector", vector: [2, 3, 1] },
      check: {
        question:
          "En una flecha que representa un vector, ¿qué información nos da la punta de la flecha?",
        options: ["La magnitud", "El sentido", "El punto inicial"],
        correct: 1,
        hint:
          "La longitud habla de la magnitud y la inclinación de la dirección. ¿Qué papel juega específicamente la punta?",
        success: "¡Exacto! La punta de la flecha señala el sentido: hacia dónde va el vector.",
        retry:
          "Casi — piensa en la punta como la que «señala». ¿Qué es lo que señala exactamente?",
      },
    },
    {
      id: "paso-3",
      title: "Componentes: los números del vector",
      paragraphs: [
        "Una flecha es hermosa para ver, pero las computadoras y las fórmulas hablan otro idioma: números. Aquí entran las componentes, que son los números que esconden la información de la flecha.",
        "La idea es simple: cuánto avanza el vector en cada eje. En el eje x, en el eje y, y (en el espacio) en el eje z. Juntos, esos números describen el vector por completo.",
        "Por ejemplo, un vector con componentes (2, 3, 1) avanza 2 unidades en x, 3 en y y 1 en z. ¿Ves? La geometría se volvió algo que puedes sumar, restar y meter a una calculadora.",
        "En el plano (2D) bastan dos números: (x, y). En el espacio (3D) necesitas tres: (x, y, z). Misma lógica, un número más por cada dimensión.",
      ],
      why:
        "Porque traducir la flecha a números es lo que hace posible el cálculo. Una vez que tienes las componentes, sumar fuerzas o calcular trayectorias se vuelve aritmética: ya no dependes de dibujar con precisión.",
      example:
        "Piensa en un dron: para ir de un punto a otro, la computadora no dibuja flechas, calcula componentes. «Avanza 2 metros al este, 3 al norte, 1 hacia arriba». Tres números y el dron sabe exactamente a dónde ir.",
      viz: "vector3d",
      vizParams: { vector: [2, 3, 1], showComponents: true },
      calculator: { mode: "vector", vector: [2, 3, 1], showComponents: true },
      check: {
        question:
          "Si un vector tiene componentes (2, 3, 1), ¿cuánto avanza en el eje z?",
        options: ["2 unidades", "3 unidades", "1 unidad"],
        correct: 2,
        hint:
          "El orden es siempre (x, y, z). El último número es el de la profundidad.",
        success: "¡Exacto! El tercer número es la componente en z: 1 unidad.",
        retry:
          "Casi. Recuerda el orden: primero x, luego y, y al final z. ¿Cuál es el último número?",
      },
    },
    {
      id: "paso-4",
      title: "Del plano al espacio",
      paragraphs: [
        "Hasta hace un momento hablábamos del plano: una hoja de papel con dos ejes, x y y. Suficiente para un mapa, un plano de arquitectura o un tablero de ajedrez.",
        "Pero el mundo real no es una hoja de papel. Es tridimensional: tiene arriba y abajo, adelante y atrás. Por eso agregamos un tercer eje, el eje z, que le da profundidad al dibujo.",
        "Del plano (R²) pasamos al espacio (R³). No es un salto misterioso: solo es un número más en cada vector. En lugar de (x, y) escribimos (x, y, z).",
        "Y tiene todo el sentido: la ingeniería casi nunca ocurre en un papel. Un puente, un edificio, un avión, un robot... todos viven en tres dimensiones.",
      ],
      why:
        "Porque casi todo lo que vas a modelar como ingeniero o ingeniera es tridimensional. Si te quedas en el plano, puedes resolver muchos problemas, pero te faltará la pieza que hace que un modelo describa la realidad: la profundidad.",
      example:
        "Un edificio. En el plano ves su planta: largo y ancho, dos números. Pero para construirlo necesitas la altura: el tercer número. Esa altura es, literalmente, la componente en z.",
      viz: "vector3d",
      vizParams: { vector: [2, 3, 2] },
      calculator: { mode: "vector", vector: [2, 3, 2], showComponents: true },
      check: {
        question:
          "¿Cuántas componentes necesita un vector para describir una posición en el espacio tridimensional?",
        options: ["Dos: (x, y)", "Tres: (x, y, z)", "Una: solo la magnitud"],
        correct: 1,
        hint:
          "El plano necesita dos ejes. ¿Cuántos ejes necesitas cuando agregas la profundidad?",
        success: "¡Eso es! Tres ejes, tres componentes: (x, y, z).",
        retry:
          "Buena intuición, pero recuerda: el espacio agrega un eje más al plano. ¿Cuántos son en total?",
      },
    },
    {
      id: "paso-5",
      title: "La magnitud (norma)",
      paragraphs: [
        "Ya sabes que un vector tiene magnitud (el «cuánto») y componentes (los números en cada eje). Falta el puente entre ambas: ¿cómo calculo la magnitud a partir de los números?",
        "La respuesta es una fórmula que ya conoces, aunque no lo sepas: la norma del vector, ‖v‖ = √(x² + y² + z²).",
        "¿Te suena? Es el teorema de Pitágoras. En el plano, la hipotenusa de un triángulo de lados x y y mide √(x² + y²). Agregar la tercera dimensión solo suma un término más: z².",
        "Así que la norma no es magia: es Pitágoras generalizado a 3D. Mide qué tan larga es la flecha, sin importar hacia dónde apunte.",
      ],
      why:
        "Porque la magnitud es lo que conecta tu vector con el mundo físico: qué tan rápido, qué tan fuerte, qué tan lejos. Y poder calcularla desde las componentes es lo que te permite, por ejemplo, saber si una fuerza supera un límite de seguridad.",
      example:
        "Un vector (2, 3, 2) tiene magnitud √(4 + 9 + 4) = √17. En la vida real: si la fuerza resultante sobre un cable es √17 toneladas, sabes exactamente si el cable resiste o no.",
      viz: "vector3d",
      vizParams: { vector: [2, 3, 2], showNorm: true },
      calculator: { mode: "vector", vector: [2, 3, 2], showNorm: true },
      check: {
        question: "¿Cuál es la magnitud del vector (2, 3, 2)?",
        options: ["√17", "7", "√12"],
        correct: 0,
        hint:
          "Eleva cada componente al cuadrado y suma: 2² + 3² + 2². ¿Cuál es la raíz de esa suma?",
        success: "¡Exacto! √(2² + 3² + 2²) = √17. Pitágoras en 3D.",
        retry:
          "Casi — recuerda: suma los cuadrados de las tres componentes antes de sacar la raíz. 2² + 3² + 2² no da 7.",
      },
    },
  ],
};
