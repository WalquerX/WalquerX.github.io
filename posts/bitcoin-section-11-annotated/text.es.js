/* The Spanish words of the post's figures: quiz, symbol tooltips and interface. main.es.js loads this file.
   Same names and order as text.en.js. The topic keys in "t" stay in English (they are names, not words shown). */

/* Quiz and flashcards. a = index of the correct option. Keep options of similar length and vary the position of the correct one. */
export const QUESTIONS=[
{"t": "Principle", "q": "Un atacante con más poder de cómputo que los nodos honestos reescribe la cadena. ¿Qué puede hacer?", "o": ["Crear monedas nuevas de la nada", "Gastar monedas de direcciones ajenas", "Recuperar dinero que él mismo gastó hace poco", "Cambiar las reglas que hacen válido un bloque"], "a": 2, "x": "Los nodos honestos rechazan transacciones y bloques inválidos. Así que solo puede reemplazar una de sus propias transacciones recientes: un doble gasto."},
{"t": "Principle", "q": "¿Cómo modela el paper la carrera entre la cadena honesta y la del atacante?", "o": ["Cada bloque mueve la brecha en uno, arriba o abajo", "Cada bloque mueve la brecha una cantidad al azar", "La brecha cambia a una velocidad fija por hora", "La cadena con el siguiente bloque gana la carrera"], "a": 0, "x": "Es un paseo aleatorio binomial: un bloque honesto agranda la brecha en uno, un bloque del atacante la achica en uno."},
{"t": "Shape", "q": "Cuando p > q, ¿cómo cambia q<sub>z</sub> a medida que crece z?", "o": ["Cae en línea recta hasta llegar a cero", "Se queda cerca de 1 un rato y luego cae", "Cae rápido al principio y luego se aplana", "Cae por el mismo factor con cada bloque"], "a": 3, "x": "q<sub>z</sub> = (q/p)<sup>z</sup>. Cada bloque más lo multiplica por q/p. Es un decaimiento exponencial: una recta en escala logarítmica."},
{"t": "Shape", "q": "¿Cuánto vale q<sub>z</sub> cuando el atacante tiene el 50 % o más del poder de cómputo?", "o": ["1 para cualquier valor de z", "1/2 para cualquier valor de z", "(q/p)<sup>z</sup>, pero más despacio", "0 cuando z es lo bastante grande"], "a": 0, "x": "Si p ≤ q, nada aleja la brecha de él. Con tiempo ilimitado, alcanza la cadena con certeza. Esperar más no ayuda al receptor."},
{"t": "Shape", "q": "La tabla de P < 0.1 % pide z = 5 para q = 0.10, pero z = 340 para q = 0.45. ¿Qué forma muestra esto?", "o": ["z crece despacio y de forma pareja con q", "z crece cada vez más rápido al acercarse q a 0.5", "z crece en proporción al valor de q", "z vuelve a bajar cuando q pasa de 0.3"], "a": 1, "x": "Cuando q se acerca a 0.5, q/p se acerca a 1, así que cada bloque más reduce menos el riesgo. La z necesaria tiende a infinito cuando q tiende a 0.5."},
{"t": "Principle", "q": "¿Por qué el receptor le da al remitente una llave pública nueva poco antes de firmar?", "o": ["Para que el remitente no vea los fondos del receptor", "Para que el pago necesite menos confirmaciones", "Para que los nodos honestos identifiquen al remitente", "Para que el remitente no prepare una cadena de antemano"], "a": 3, "x": "Sin eso, el remitente podría minar una cadena secreta mucho tiempo, esperar a tener la suerte de ir bastante adelante, y solo entonces enviar el pago."},
{"t": "Principle", "q": "¿Por qué el avance del atacante puede modelarse con una distribución de Poisson?", "o": ["Minar no tiene memoria: cada intento es un intento nuevo al azar", "El atacante mina con un horario fijo y conocido", "Cada bloque tarda exactamente diez minutos", "Los nodos honestos ven y reportan su avance"], "a": 0, "x": "SHA-256 se comporta como una función aleatoria, así que cada intento de hash tiene la misma probabilidad diminuta, sin importar los intentos anteriores. Muchos intentos así dan un conteo de Poisson."},
{"t": "Principle", "q": "En esta página, q/p tiene tres lecturas. ¿Cuál NO es una lectura de q/p?", "o": ["Las probabilidades a favor del atacante para el siguiente bloque", "Su velocidad de minado dividida entre la velocidad honesta", "La fracción de todos los bloques que son bloques suyos", "Su probabilidad de recuperar alguna vez un bloque, si p > q"], "a": 2, "x": "La fracción de todos los bloques que son suyos es q, no q/p. Las probabilidades a favor, la razón de velocidades y la probabilidad de recuperar un bloque son todas q/p."},
{"t": "Notation", "q": "En q<sub>z</sub>, ¿qué te dice la z pequeña (el subíndice)?", "o": ["Que q está elevada a la potencia z", "Que q se multiplica por z bloques", "Que la probabilidad es para una brecha de z", "Que z es el número de bloques del atacante"], "a": 2, "x": "Un subíndice es una etiqueta, no una operación. q<sub>z</sub> es un número para cada brecha z. No lo confundas con q<sup>z</sup>."},
{"t": "Notation", "q": "¿Qué te pide hacer Σ con k = 0 abajo y z arriba?", "o": ["Sumar los términos para k = 0, 1, 2, … hasta z", "Multiplicar los términos para k = 0, 1, 2, … hasta z", "Sumar los términos para k = 1 hasta z − 1", "Calcular el promedio de k de 0 a z"], "a": 0, "x": "Σ significa sumar. El valor de abajo es donde empieza k, el de arriba es donde termina. Los dos extremos se incluyen."},
{"t": "Notation", "q": "¿Cuánto valen 3! y 0!?", "o": ["3! = 3 y 0! = 1", "3! = 6 y 0! = 0", "3! = 9 y 0! = 1", "3! = 6 y 0! = 1"], "a": 3, "x": "k! = 1 × 2 × … × k, así que 3! = 6. Por definición 0! = 1, y por eso el término de Poisson para k = 0 vale e<sup>−λ</sup>."},
{"t": "Notation", "q": "¿Qué significa P(alcanzar | k)?", "o": ["La probabilidad de alcanzar, dividida entre el número k", "La probabilidad de alcanzar, dado que tiene k bloques", "La probabilidad de k bloques, dado que alcanzó", "La probabilidad de alcanzar o de tener k bloques"], "a": 1, "x": "La barra | significa “dado que”. Es la probabilidad de alcanzar cuando ya sabemos que tiene k bloques."},
{"t": "Notation", "q": "En la deducción de la ecuación (1), x = q + p·x². ¿Qué representa x²?", "o": ["La probabilidad de perder dos bloques seguidos", "El cuadrado del poder de cómputo del atacante", "La probabilidad de cerrar una brecha de dos bloques", "La probabilidad de que ambos lados hallen un bloque"], "a": 2, "x": "Tras un bloque honesto la brecha es de dos. Debe cerrar un bloque (x) y luego otro más (x de nuevo), así que x · x."},
{"t": "Intuition", "q": "La parte del poder de cómputo del atacante se duplica, de 10 % a 20 %. ¿Qué pasa con sus probabilidades a favor q/p?", "o": ["Solo se duplican, de 1/9 a 2/9", "Más que se duplican, de 1/9 a 1/4", "Crecen un poco, de 1/9 a 1/8", "No cambian, porque p + q = 1"], "a": 1, "x": "p baja cuando q sube, así que q/(1 − q) crece más rápido que q. Cerca de q = 0.5 las probabilidades a favor tienden a 1, y por eso ahí el riesgo se dispara."},
{"t": "Intuition", "q": "El receptor espera el doble de bloques (z se duplica). ¿Qué pasa con λ?", "o": ["λ no cambia, porque q y p no cambian", "λ se reduce a la mitad, porque el atacante se atrasa", "λ también se duplica: crece en proporción a z", "λ se multiplica por cuatro, porque ambos lados minan"], "a": 2, "x": "λ = z · q/p. Esperar más le da más tiempo al atacante, así que su avance esperado crece con z. Aun así el riesgo baja, porque la brecha crece más rápido que su avance esperado."},
{"t": "Intuition", "q": "Cuando λ es menor que 1, ¿cuál es el número más probable de bloques que ha encontrado el atacante?", "o": ["Exactamente λ bloques, redondeado a un entero", "Un bloque, porque siempre encuentra alguno", "Todos los valores de k son casi igual de probables", "Cero: las probabilidades caen desde k = 0 hacia arriba"], "a": 3, "x": "Cada probabilidad de Poisson es la anterior por λ/k. Cuando λ < 1 ese factor siempre es menor que 1, así que k = 0 es el valor más probable y las probabilidades solo bajan."},
{"t": "Intuition", "q": "Con z = 0 (aún ningún bloque después de la transacción), ¿cuál es la probabilidad del atacante en este modelo?", "o": ["1, porque igual longitud cuenta como alcanzar", "q, su probabilidad de hallar el siguiente bloque", "q/p, sus probabilidades a favor para el siguiente", "0, porque su cadena secreta aún no empieza"], "a": 0, "x": "Con z = 0 la brecha ya es 0, y el modelo cuenta un empate como alcanzar. La tabla empieza en P = 1 para z = 0: un pago sin confirmaciones no da ninguna protección."},
{"t": "Principle", "q": "¿Por qué la ecuación (3) es distinta de poner k = λ en la ecuación (1)?", "o": ["Las probabilidades de Poisson no suman 1 en total", "La probabilidad promedio no es la probabilidad en la k promedio", "La ecuación (1) solo funciona cuando k es un entero", "La k real del atacante siempre es mucho mayor que λ"], "a": 1, "x": "La probabilidad de alcanzar crece muy rápido con k, así que las ventajas grandes y raras pesan mucho más. Para q = 0.1, z = 6, la suma es unas 30 veces el valor en k = λ."},
{"t": "Shape", "q": "En el ejemplo resuelto (q = 0.1, z = 6), ¿qué valores de k aportan más a la probabilidad del ataque?", "o": ["k = 0 a 2, porque son los más probables", "k = 7 o más, porque el éxito es seguro", "Todos los valores de k aportan casi lo mismo", "k = 4 a 6: improbables, pero ventajas fuertes"], "a": 3, "x": "Las k pequeñas y probables dejan una brecha demasiado grande para cerrarla. La mayor parte del total viene de ventajas raras cerca de z: el “golpe de suerte temprano”."},
{"t": "Principle", "q": "¿Por qué la ecuación (4) necesita solo z + 1 términos?", "o": ["Para k > z no puede fallar, así que esos términos son 0", "Para k > z la probabilidad de Poisson es exactamente 0", "El paper decide ignorar toda k mayor que z", "Para k > z el atacante simplemente abandona el ataque"], "a": 0, "x": "La ecuación (4) suma fracasos. Si ya va adelante, su probabilidad de fallar es 0. La cola infinita desaparece; sus probabilidades de Poisson siguen siendo mayores que 0."},
{"t": "Shape", "q": "En la tabla de q = 0.1, cada bloque más multiplica P por unos 0.27, no por q/p = 1/9. ¿Por qué?", "o": ["La tabla tiene errores de redondeo en valores pequeños", "Los nodos honestos se frenan un poco al crecer z", "Mientras el receptor espera, el atacante mina", "El receptor revisa menos bloques en cada paso"], "a": 2, "x": "Cada bloque más agranda la brecha en uno, pero en ese tiempo se espera que el atacante encuentre q/p bloques más (λ crece). Así que el riesgo baja más despacio que (q/p)<sup>z</sup>."},
{"t": "Principle", "q": "El paper fija el tiempo de z bloques honestos en su promedio. ¿Qué muestra un modelo completo?", "o": ["Las probabilidades del atacante son algo menores", "Las probabilidades del atacante son algo mayores", "Las probabilidades del atacante no cambian nada", "El atacante ya no puede alcanzar la cadena"], "a": 1, "x": "El tiempo también es aleatorio. En los casos lentos el atacante tiene más tiempo. Al incluirlo, su conteo es binomial negativo y sus probabilidades son algo mayores."}
];

/* Symbol tooltips (figures/symbols.js). Key = the symbol's name in the text; label = how it shows in the tooltip.
   p, q, qz: the paper's own definitions. z, k, λ: the "where" lines of equations (2) and (3). */
export const SYMBOLS={
  p:{label:'<i>p</i>',def:'probabilidad de que un nodo honesto encuentre el siguiente bloque'},
  q:{label:'<i>q</i>',def:'probabilidad de que el atacante encuentre el siguiente bloque'},
  qz:{label:'<i>q<sub>z</sub></i>',def:'probabilidad de que el atacante alcance alguna vez la cadena desde <i>z</i> bloques atrás'},
  z:{label:'<i>z</i>',def:'el número de bloques añadidos después de la transacción'},
  k:{label:'<i>k</i>',def:'el número de bloques que el atacante puede haber encontrado hasta ahora'},
  lambda:{label:'&lambda;',def:'el número de bloques que se espera que el atacante haya encontrado mientras el receptor espera (ecuación 2: &lambda; = <i>z</i>&middot;<i>q</i>/<i>p</i>)'}
};

/* Interface words of the figures. */
export const UI={
  copy:'Copiar',copied:'Copiado',copyFail:'Selecciona y copia',
  colourOn:'Colorear esta ecuación y explicarla',colourOff:'Mostrar la ecuación sin colores',
  adj:{less:'Disminuir',more:'Aumentar',reset:'Volver al valor del paper'},
  graph:{
    scaleTip:lin=>`Haz clic para cambiar a la escala ${lin?'logarítmica':'lineal'}`,
    xAxis:'<tspan font-style="italic">z</tspan>: bloques que espera el receptor',
    yAxis:'<tspan font-style="italic">P</tspan>: probabilidad de que el atacante alcance',
    scale:lin=>`escala ${lin?'lineal':'logarítmica'}`,
    line:(q,pct)=>`<tspan font-style="italic">q</tspan> = ${q} · ${pct} %`,
    paperDots:'los valores del paper (haz clic en uno para encontrar su fila)'
  },
  check:{
    tags:{All:'Todas',Principle:'Principio',Shape:'Forma del resultado',Intuition:'Intuición',Notation:'Notación'},
    review:n=>`Por repasar (${n})`,
    position:(i,n)=>`${i} de ${n}`,
    empty:'Nada por repasar.',
    emptyHint:'Las preguntas que falles en el cuestionario, o que marques con “No” en una tarjeta, se guardan aquí para tu próxima visita.',
    score:(s,n)=>`Puntaje: ${s} de ${n}`,
    allCorrect:'Todas correctas.',
    missed:'Vuelve a las notas de las que fallaste y luego inténtalo de nuevo. Se guardan en “Por repasar” para tu próxima visita.',
    again:'Intentar de nuevo',scoreNow:s=>`Puntaje ${s}`,next:'Siguiente pregunta',seeScore:'Ver tu puntaje',
    knew:'¿La sabías?',yes:'Sí',no:'No, repasarla después',
    prev:'Anterior',show:'Mostrar respuesta',hide:'Ocultar respuesta',fnext:'Siguiente',
    correct:'Correcto.',wrong:'Esa no es.'
  }
};
