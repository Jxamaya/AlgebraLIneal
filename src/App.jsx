import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  BookOpen,
  Search,
  Moon,
  Sun,
  AlertTriangle,
  FileText,
  ChevronRight,
  ChevronLeft,
  Trash2,
  RotateCcw,
  X,
  Info,
  StickyNote,
  Copy,
  Check,
  ArrowUpDown,
  Presentation,
  NotebookPen,
  LayoutList,
  Rows3,
  Calculator
} from 'lucide-react';
// ============================================================================
// 1. RENDERIZADO MATEMÁTICO SEGURO CON KATEX
// ============================================================================
const MathText = ({ text, className = '' }) => {
  const [katexReady, setKatexReady] = useState(
    typeof window !== 'undefined' && Boolean(window.katex)
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.katex) {
      setKatexReady(true);
      return;
    }

    if (!document.getElementById('katex-css')) {
      const link = document.createElement('link');
      link.id = 'katex-css';
      link.rel = 'stylesheet';
      link.href = 'https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css';
      document.head.appendChild(link);
    }

    let script = document.getElementById('katex-js');
    if (!script) {
      script = document.createElement('script');
      script.id = 'katex-js';
      script.src = 'https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js';
      script.async = true;
      script.onload = () => setKatexReady(true);
      document.head.appendChild(script);
    } else {
      const timer = setInterval(() => {
        if (window.katex) {
          setKatexReady(true);
          clearInterval(timer);
        }
      }, 150);
      return () => clearInterval(timer);
    }
  }, []);

  if (!text) return null;

  const parts = String(text).split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith('$$') && part.endsWith('$$')) {
          const expr = part.slice(2, -2);
          if (katexReady && window.katex) {
            try {
              const html = window.katex.renderToString(expr, {
                displayMode: true,
                throwOnError: false
              });
              return (
                <span
                  key={idx}
                  className="block my-2 overflow-x-auto"
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              );
            } catch {
              return (
                <code key={idx} className="block my-1 font-mono text-xs">
                  {expr}
                </code>
              );
            }
          }
          return (
            <code key={idx} className="block my-1 font-mono text-xs">
              {expr}
            </code>
          );
        }

        if (part.startsWith('$') && part.endsWith('$')) {
          const expr = part.slice(1, -1);
          if (katexReady && window.katex) {
            try {
              const html = window.katex.renderToString(expr, {
                displayMode: false,
                throwOnError: false
              });
              return (
                <span
                  key={idx}
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              );
            } catch {
              return (
                <code key={idx} className="font-mono text-xs">
                  {expr}
                </code>
              );
            }
          }
          return (
            <code key={idx} className="font-mono text-xs">
              {expr}
            </code>
          );
        }

        return <span key={idx}>{part}</span>;
      })}
    </span>
  );
};

// ============================================================================
// 2. ERROR BOUNDARY PARA PROTEGER LA VISTA PREVIA
// ============================================================================
class SafeErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMsg: error?.message || 'Error inesperado de renderizado'
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 text-slate-800">
          <div className="max-w-md w-full bg-white border border-rose-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="w-6 h-6" />
              <h2 className="font-bold text-lg">Se detectó un problema visual</h2>
            </div>
            <p className="text-sm text-slate-600">{this.state.errorMsg}</p>
            <button
              onClick={() => this.setState({ hasError: false, errorMsg: '' })}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              Reintentar
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// 3. BASE DE CONOCIMIENTOS FIDELIGNA (AL 1.pdf - AL 5.pdf)
// ============================================================================
const CATEGORIES = [
  { id: 'ALL', label: 'Todos los temas', short: 'Todos' },
  { id: 'A', label: 'A. Sistemas de ecuaciones lineales', short: 'Sistemas' },
  { id: 'B', label: 'B. Aritmética de matrices', short: 'Matrices' },
  { id: 'C', label: 'C. Determinantes', short: 'Determinantes' },
  { id: 'D', label: 'D. Espacios vectoriales', short: 'Espacios' },
  { id: 'E', label: 'E. Bases, dimensión y rango', short: 'Bases y Rango' },
  { id: 'F', label: 'F. Producto interior y ortogonalidad', short: 'Ortogonalidad' },
  { id: 'G', label: 'G. Transformaciones y formas bilineales', short: 'Transformaciones' }
];

const KNOWLEDGE_BASE = [
  // --- A. SISTEMAS DE ECUACIONES LINEALES (AL 1.pdf) ---
  {
    id: 'def-clasificacion-sel',
    number: 'Clasificación (Sistemas)',
    title: 'Clasificación de los sistemas de ecuaciones lineales',
    type: 'Teorema',
    category: 'A',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 6-7 (Diap. 4-5/86)',
    statement:
      'Los sistemas de ecuaciones lineales no homogéneos ($A\\vec{x}=\\vec{b}$ con $\\vec{b}\\neq\\vec{0}$) o tienen solución única, o no tienen solución, o tienen infinidad de soluciones. Los sistemas homogéneos ($A\\vec{x}=\\vec{0}$) siempre tienen solución.',
    simpleExplanation:
      'Un sistema igualado a cero ($A\\vec{x}=\\vec{0}$) nunca es inconsistente: al menos tiene la solución donde todas las variables valen cero. En cambio, un sistema igualado a constantes distintas de cero puede no tener solución.',
    hypotheses: ['Sistema de $m$ ecuaciones lineales con $n$ incógnitas.'],
    conclusion: 'Permite anticipar el comportamiento de las soluciones antes de resolver.',
    whenToUse: 'Al analizar la consistencia de un sistema lineal.',
    example:
      'El sistema $2x + 3y = 0$, $x - y = 0$ es homogéneo, por lo que $x=0, y=0$ siempre es solución.',
    commonErrors: 'Pensar que un sistema homogéneo puede no tener solución.',
    relatedIds: ['teo-1-1', 'def-notacion-sel', 'def-ops-renglon'],
    tags: ['teorema 1.2', 'sistema', 'homogeneo', 'no homogeneo', 'solucion', 'consistente']
  },
  {
    id: 'teo-1-1',
    number: 'Teorema 1.1',
    title: 'Sistemas homogéneos con más incógnitas que ecuaciones',
    type: 'Teorema',
    category: 'A',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 9 (Diap. 6/86)',
    statement:
      'Un sistema de ecuaciones lineales homogéneo con más incógnitas que ecuaciones ($n > m$) tiene infinidad de soluciones.',
    simpleExplanation:
      'Si tienes un sistema igualado a cero y hay más variables que ecuaciones, siempre habrá variables libres y, por lo tanto, infinitas soluciones.',
    hypotheses: [
      'El sistema es homogéneo ($A\\vec{x} = \\vec{0}$).',
      'El número de incógnitas $n$ es estrictamente mayor que el número de ecuaciones $m$ ($n > m$).'
    ],
    conclusion: 'El sistema posee soluciones no triviales (infinidad de soluciones).',
    whenToUse: 'Cuando deseas probar rápidamente que un sistema homogéneo tiene infinitas soluciones sin reducir toda la matriz.',
    example:
      'Para $x + 2y - z = 0$ y $3x - y + 4z = 0$, hay $m=2$ ecuaciones y $n=3$ incógnitas ($3 > 2$), por lo que tiene infinidad de soluciones.',
    commonErrors: 'Aplicarlo a sistemas no homogéneos ($A\\vec{x}=\\vec{b}$ con $\\vec{b}\\neq \\vec{0}$), los cuales pueden ser inconsistentes aunque $n > m$.',
    relatedIds: ['def-clasificacion-sel', 'teo-2-8'],
    tags: ['teorema 1.1', 'homogeneo', 'incognitas', 'infinitas soluciones']
  },
  {
    id: 'def-notacion-sel',
    number: 'Definición (Notación SEL)',
    title: 'Forma tradicional, matriz aumentada y forma compacta',
    type: 'Definición',
    category: 'A',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 9-13 (Diap. 6-7/86)',
    statement:
      'Un sistema de ecuaciones lineales se puede representar de tres formas: tradicional ($\\sum_{j=1}^n a_{ij}x_j = b_i$), matriz aumentada $[A \\mid b]$ y forma compacta $A\\vec{x} = \\vec{b}$.',
    simpleExplanation:
      'Es escribir el mismo sistema de ecuaciones de manera abreviada como una tabla de números (matriz aumentada) o como un producto de matriz por vector columna ($A\\vec{x}=\\vec{b}$).',
    hypotheses: ['Sistema de $m$ ecuaciones lineales con $n$ incógnitas $x_1,\\dots,x_n$.'],
    conclusion: 'Permite aplicar álgebra matricial y operaciones por renglones al sistema.',
    whenToUse: 'Al pasar un sistema de ecuaciones a forma matricial para resolverlo con Gauss-Jordan.',
    example:
      'El sistema $x+2y=5, 3x-y=4$ se escribe en forma compacta como $\\begin{pmatrix} 1 & 2 \\\\ 3 & -1 \\end{pmatrix}\\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} 5 \\\\ 4 \\end{pmatrix}$.',
    commonErrors: 'Omitir los ceros en la matriz aumentada cuando falta alguna variable en una ecuación.',
    relatedIds: ['def-ops-renglon', 'teo-1-16'],
    tags: ['matriz aumentada', 'forma compacta', 'sistema lineal', 'ax=b']
  },
  {
    id: 'def-hechos-ab',
    number: 'Definición (Hechos A y B)',
    title: 'El principio de todo: manipulación algebraica de igualdades',
    type: 'Definición',
    category: 'A',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 14 (Diap. 8/86)',
    statement:
      'Hecho A: Si $a = b$ y $c \\in \\mathbb{R}$, entonces $ca = cb$. Hecho B: Si $a = b$ y $c = d$, entonces $a + c = b + d$.',
    simpleExplanation:
      'Son las dos reglas básicas de las igualdades que justifican multiplicar una ecuación por un número o sumar dos ecuaciones válidas para obtener otra igualdad verdadera.',
    hypotheses: ['Igualdades reales $a=b$, $c=d$ y escalar $c \\in \\mathbb{R}$.'],
    conclusion: 'Sustenta las operaciones elementales sobre ecuaciones y renglones.',
    whenToUse: 'Como fundamento lógico al combinar o escalar ecuaciones de un sistema.',
    example: 'Si $x+y=3$ y $2x-y=0$, sumando ambos lados se obtiene $3x=3$.',
    commonErrors: 'Multiplicar por cero al intentar despejar o reducir buscando equivalencia de sistemas.',
    relatedIds: ['def-ops-renglon'],
    tags: ['hecho a', 'hecho b', 'igualdades', 'principio']
  },
  {
    id: 'def-ops-renglon',
    number: 'Definición (Operaciones)',
    title: 'Operaciones elementales con los renglones',
    type: 'Definición',
    category: 'A',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 15 (Diap. 9/86)',
    statement:
      'Si $A$ es una matriz $m\\times n$ y $R_i, R_j$ son renglones de $A$: (1) $R_i \\to cR_i$ ($c \\neq 0$), (2) $R_i \\rightleftharpoons R_j$, (3) $R_i \\to R_i + cR_j$.',
    simpleExplanation:
      'Son las tres movidas permitidas en Gauss-Jordan para simplificar una matriz sin alterar las soluciones del sistema: escalar un renglón, intercambiar dos renglones o sumar un múltiplo de un renglón a otro.',
    hypotheses: ['Matriz $A$ de tamaño $m \\times n$ y escalar $c \\neq 0$ en el caso de escalamiento.'],
    conclusion: 'Genera una matriz equivalente por renglones con exactamente el mismo conjunto solución.',
    whenToUse: 'En cada paso de eliminación gaussiana o Gauss-Jordan.',
    example: 'Sustituir $R_2 \\to R_2 - 3R_1$ para crear un cero debajo del pivote de la primera columna.',
    commonErrors: 'Multiplicar un renglón por $c = 0$, lo cual destruye información de la ecuación.',
    relatedIds: ['def-mer', 'teo-1-13'],
    tags: ['renglones', 'gauss', 'jordan', 'operaciones elementales', 'pivote']
  },
  {
    id: 'def-mer',
    number: 'Definición (MER)',
    title: 'Matriz escalonada y matriz escalonada reducida',
    type: 'Definición',
    category: 'A',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 16-21 (Diap. 10-11/86)',
    statement:
      'Una matriz $R$ es escalonada reducida si: (1) renglones de ceros van abajo; (2) el primer elemento no nulo de cada renglón no nulo es $1$ (uno principal); (3) el uno principal de $r_i$ está a la izquierda del de $r_{i+1}$; (4) la columna de cada uno principal tiene ceros en todas sus demás entradas. Si cumple (1)-(3) es escalonada. Toda matriz es equivalente por renglones a una única matriz escalonada reducida.',
    simpleExplanation:
      'Es la forma más limpia de una matriz tras aplicar Gauss-Jordan: escalera de unos principales de izquierda a derecha, con ceros arriba y abajo de cada uno. Esta forma final es única para cada matriz.',
    hypotheses: ['Cualquier matriz $A$ de tamaño $m \\times n$.'],
    conclusion: 'Permite leer directamente la solución de un sistema o el rango de la matriz.',
    whenToUse: 'Al finalizar la reducción de Gauss-Jordan.',
    example:
      'La matriz identidad $I_3$ está en forma escalonada reducida.',
    commonErrors: 'Olvidar hacer ceros arriba de los unos principales cuando se pide la forma escalonada reducida.',
    relatedIds: ['def-ops-renglon', 'teo-1-4'],
    tags: ['escalonada', 'reducida', 'uno principal', 'gauss-jordan', 'unica']
  },

  // --- B. ARITMÉTICA DE MATRICES (AL 1.pdf) ---
  {
    id: 'def-matriz-traza',
    number: 'Definición (Matriz y Traza)',
    title: 'Tamaño, igualdad, traza, suma, escalar y producto de matrices',
    type: 'Definición',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 23-45 (Diap. 13-23/86)',
    statement:
      'Una matriz $m\\times n$ tiene $m$ renglones y $n$ columnas. Para cuadrada $n\\times n$, $\\operatorname{tr}(A) = \\sum_{i=1}^n a_{ii}$. Suma: $(A+B)_{ij} = A_{ij}+B_{ij}$ (mismo tamaño). Escalar: $(cA)_{ij} = cA_{ij}$. Producto de $A$ ($m\\times r$) y $B$ ($r\\times n$): $(AB)_{ij} = \\sum_{k=1}^r A_{ik}B_{kj}$, con tamaño $m\\times n$. También admite partición en renglones, columnas o bloques.',
    simpleExplanation:
      'Define cómo medir una matriz (renglones por columnas), sumar entrada por entrada, multiplicar por un número y multiplicar matrices (fila por columna, exigiendo que las columnas de la primera igualen a los renglones de la segunda).',
    hypotheses: ['Tamaños compatibles en suma y producto; matriz cuadrada para la traza.'],
    conclusion: 'Establece las operaciones fundamentales de la aritmética matricial.',
    whenToUse: 'Al operar matrices, calcular trazas o multiplicar por bloques.',
    example: 'Una matriz $2\\times 3$ por una $3\\times 4$ produce una matriz $2\\times 4$.',
    commonErrors: 'Multiplicar $AB$ cuando el número de columnas de $A$ no es igual al número de renglones de $B$.',
    relatedIds: ['teo-1-2', 'teo-1-3'],
    tags: ['matriz', 'traza', 'producto de matrices', 'suma', 'bloques']
  },
  {
    id: 'teo-1-2',
    number: 'Teorema 1.2',
    title: 'Reglas de la aritmética de matrices',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 33-42 (Diap. 20/86)',
    statement:
      'Para matrices de tamaños compatibles y escalares $\\alpha, \\beta$: $A+B=B+A$, $A+(B+C)=(A+B)+C$, $A(BC)=(AB)C$, $A(B+C)=AB+AC$, $(A+B)C=AC+BC$, $(\\alpha A)B=A(\\alpha B)=\\alpha AB$, $\\alpha(A+B)=\\alpha A+\\alpha B$, $(\\alpha+\\beta)A=\\alpha A+\\beta A$. Nota: $AB \\neq BA$ en general.',
    simpleExplanation:
      'Las matrices cumplen casi todas las reglas algebraicas habituales (asociativa, distributiva y conmutativa en suma), excepto que el orden al multiplicar SÍ importa ($AB$ no suele ser igual a $BA$).',
    hypotheses: ['Las dimensiones de $A, B, C$ permiten realizar las sumas y productos indicados.'],
    conclusion: 'Permite factorizar y reagrupar expresiones matriciales respetando el orden de multiplicación.',
    whenToUse: 'Al simplificar ecuaciones matriciales.',
    example: '$A(B + I) = AB + AI = AB + A$.',
    commonErrors: 'Asumir que $AB = BA$ o que $(A+B)^2 = A^2 + 2AB + B^2$.',
    relatedIds: ['teo-1-3', 'teo-1-9'],
    tags: ['teorema 1.2', 'aritmetica', 'producto', 'distributiva', 'conmutativa']
  },
  {
    id: 'teo-1-3',
    number: 'Teorema 1.3',
    title: 'Propiedades de las matrices cero y ley de cancelación',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 47-59 (Diap. 25-28/86)',
    statement:
      'Una matriz cero tiene todas sus entradas iguales a $0$. Para tamaños compatibles: $A + 0 = 0 + A = A$, $0A = 0$, $A0 = 0$, $A - A = 0$ y escalar $0 \\cdot A = 0$. Advertencia: en matrices NO se cumple la ley de cancelación ($AB = AC$ no implica $B=C$, y $AD=0$ puede ocurrir con $A\\neq 0$ y $D\\neq 0$).',
    simpleExplanation:
      'La matriz cero actúa como el cero al sumar y anula productos, pero ten cuidado: dos matrices no nulas pueden multiplicarse y dar cero, y no puedes cancelar matrices a la ligera.',
    hypotheses: ['Matrices cero y normales de tamaños compatibles con las operaciones.'],
    conclusion: 'Define el neutro aditivo y el elemento absorbente en operaciones matriciales.',
    whenToUse: 'Al simplificar sumas/restas o evitar falsas cancelaciones en ecuaciones matriciales.',
    example: 'Si $A = \\begin{pmatrix} 0 & -5 \\\\ 0 & 3 \\end{pmatrix}$ y $D = \\begin{pmatrix} 7 & -1 \\\\ 0 & 0 \\end{pmatrix}$, entonces $AD = 0$ sin que $A$ ni $D$ sean cero.',
    commonErrors: 'Cancelar $A$ en $AB = AC$ sin saber que $A$ es invertible.',
    relatedIds: ['teo-1-2', 'teo-1-15'],
    tags: ['teorema 1.3', 'matriz cero', 'cancelacion', 'ad=0']
  },
  {
    id: 'teo-1-4',
    number: 'Teorema 1.4',
    title: 'Relación entre matriz identidad y matriz escalonada reducida',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 61-64 (Diap. 30-31/86)',
    statement:
      'La matriz identidad $I_n$ es cuadrada con $1$ en la diagonal principal y $0$ fuera de ella ($AI_n = A$, $I_mA = A$). Sea $A$ una matriz cuadrada y sea $R$ su forma escalonada reducida. Entonces o $R$ tiene por lo menos un renglón de ceros o $R$ es la matriz identidad $I_n$.',
    simpleExplanation:
      'Si reduces por Gauss-Jordan una matriz cuadrada, solo pueden pasar dos cosas al final: o llegas a la matriz identidad $I_n$, o te aparece al menos un renglón lleno de ceros.',
    hypotheses: ['$A$ es una matriz cuadrada ($n \\times n$).'],
    conclusion: 'Si no hay renglones de ceros en $R$, entonces $R = I_n$ y $A$ es invertible.',
    whenToUse: 'Para determinar si una matriz cuadrada tiene inversa mediante Gauss-Jordan.',
    example:
      'Si al reducir una matriz $3\\times 3$ el último renglón queda $[0\\; 0\\; 0]$, ya sabemos que no llegará a $I_3$.',
    commonErrors: 'Aplicarlo a matrices rectangulares ($m \\neq n$).',
    relatedIds: ['def-mer', 'teo-1-15'],
    tags: ['teorema 1.4', 'identidad', 'escalonada reducida', 'cuadrada']
  },
  {
    id: 'teo-1-5',
    number: 'Teorema 1.5',
    title: 'Unicidad de la inversa de una matriz',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 66-73 (Diap. 33-35/86)',
    statement:
      'Si $A$ es cuadrada ($AB=I$ y $BA=I$ para alguna $B$), $A$ es invertible. Si $B$ y $C$ son inversas de $A$, entonces $C = B$. Por ello la inversa es única y se denota $A^{-1}$.',
    simpleExplanation:
      'Una matriz invertible tiene una y solo una matriz inversa; no existen dos inversas distintas para la misma matriz.',
    hypotheses: ['$A$ es cuadrada e invertible; $B$ y $C$ son inversas de $A$.'],
    conclusion: '$C = B$, justificando la notación única $A^{-1}$.',
    whenToUse: 'Para justificar la unicidad de $A^{-1}$ en demostraciones y despejes.',
    example: 'Si $BA = I$, multiplicando a la derecha por $C$ se obtiene $(BA)C = IC \\implies B(AC) = C \\implies B = C$.',
    commonErrors: 'Suponer que toda matriz cuadrada tiene inversa.',
    relatedIds: ['teo-1-6', 'teo-1-8'],
    tags: ['teorema 1.5', 'unicidad', 'inversa', 'no singular']
  },
  {
    id: 'teo-1-6',
    number: 'Teorema 1.6',
    title: 'Producto de inversas',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 74 (Diap. 36/86)',
    statement:
      'Si $A$ y $B$ son matrices invertibles del mismo tamaño, entonces $AB$ también es invertible y $(AB)^{-1} = B^{-1}A^{-1}$ (y en general $(A_1\\cdots A_k)^{-1} = A_k^{-1}\\cdots A_1^{-1}$).',
    simpleExplanation:
      'La inversa de un producto de matrices invertibles es el producto de sus inversas pero en orden invertido (como ponerse calcetines y zapatos: para deshacerlo, primero quitas los zapatos y luego los calcetines).',
    hypotheses: ['$A$ y $B$ son matrices cuadradas del mismo tamaño $n\\times n$.', 'Tanto $A$ como $B$ son invertibles.'],
    conclusion: '$AB$ es invertible y su inversa es $B^{-1}A^{-1}$.',
    whenToUse: 'Al despejar una matriz dentro de un producto o calcular la inversa de una factorización.',
    example: 'Si $X = AB$, entonces $X^{-1} = B^{-1}A^{-1}$.',
    commonErrors: 'Escribir $(AB)^{-1} = A^{-1}B^{-1}$ sin invertir el orden.',
    relatedIds: ['teo-1-7', 'teo-1-9', 'teo-1-12'],
    tags: ['teorema 1.6', 'inversa', 'producto', 'orden invertido']
  },
  {
    id: 'teo-1-7',
    number: 'Teorema 1.7',
    title: 'Recíproco sobre invertibilidad de un producto',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 75 (Diap. 37/86)',
    statement:
      'Sean $A$ y $B$ dos matrices cuadradas del mismo tamaño. Si $AB$ es invertible, entonces tanto $A$ como $B$ deben ser invertibles.',
    simpleExplanation:
      'Si el producto de dos matrices cuadradas tiene inversa, ninguna de las dos puede ser singular: ambas tienen que ser invertibles.',
    hypotheses: ['$A$ y $B$ son cuadradas $n\\times n$ y $AB$ es invertible.'],
    conclusion: '$A$ es invertible y $B$ es invertible.',
    whenToUse: 'Cuando sabes que un producto $AB$ es invertible y necesitas concluir que $A$ o $B$ lo son.',
    example: 'Si $(AB)$ tiene inversa, entonces $B$ es invertible y $A$ también es invertible.',
    commonErrors: 'Aplicarlo cuando $A$ y $B$ no son cuadradas.',
    relatedIds: ['teo-1-6', 'teo-1-8'],
    tags: ['teorema 1.7', 'producto invertible', 'reciproco']
  },
  {
    id: 'teo-1-8',
    number: 'Teorema 1.8',
    title: 'Inversa unilateral implica inversa bilateral en matrices cuadradas',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 76 (Diap. 38/86)',
    statement:
      'Sea $A$ una matriz cuadrada. Si $B$ es cuadrada del mismo tamaño tal que $AB = I$ (o bien $BA = I$), entonces $A$ es invertible y $B = A^{-1}$.',
    simpleExplanation:
      'En matrices cuadradas, basta comprobar que $AB = I$ por un lado para que automáticamente valga $BA = I$ por el otro y $B$ sea la inversa.',
    hypotheses: ['$A$ y $B$ son cuadradas del mismo tamaño y $AB=I$ (o $BA=I$).'],
    conclusion: '$A$ es invertible y $B = A^{-1}$.',
    whenToUse: 'Al verificar que una matriz candidata $B$ es en efecto $A^{-1}$ mediante una sola multiplicación.',
    example: 'Si $AB = I_3$ con $A, B \\in M_{3\\times 3}$, entonces $BA = I_3$ y $B = A^{-1}$.',
    commonErrors: 'Usar este resultado en matrices rectangulares no cuadradas.',
    relatedIds: ['teo-1-5', 'teo-1-14'],
    tags: ['teorema 1.8', 'inversa', 'ab=i', 'ba=i']
  },
  {
    id: 'teo-1-9',
    number: 'Teorema 1.9',
    title: 'Propiedades de la transpuesta',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 77-78 (Diap. 39-40/86)',
    statement:
      'La transpuesta intercambia renglones y columnas: $(A^T)_{ij} = A_{ji}$. Para tamaños compatibles y escalar $k$: (1) $(A^T)^T = A$, (2) $(A+B)^T = A^T + B^T$, (3) $(AB)^T = B^T A^T$, (4) $(kA)^T = kA^T$.',
    simpleExplanation:
      'La transpuesta de una suma es la suma de las transpuestas, pero la transpuesta de un producto invierte el orden de las matrices: $(AB)^T = B^T A^T$.',
    hypotheses: ['Los tamaños de $A$ y $B$ permiten las sumas o productos indicados.'],
    conclusion: 'Permite manipular expresiones con transpuestas en demostraciones.',
    whenToUse: 'Al verificar simetría de productos matriciales o trabajar con formas cuadráticas.',
    example: 'Para cualquier matriz $A$, $(A^T A)^T = A^T (A^T)^T = A^T A$, por lo que $A^T A$ siempre es simétrica.',
    commonErrors: 'Escribir $(AB)^T = A^T B^T$.',
    relatedIds: ['teo-1-6', 'teo-1-12', 'teo-1-19'],
    tags: ['teorema 1.9', 'transpuesta', 'producto']
  },
  {
    id: 'teo-1-10',
    number: 'Teorema 1.10 y 1.11',
    title: 'Leyes de exponentes para potencias e inversas de matrices',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 79-84 (Diap. 41-43/86)',
    statement:
      'Para $A$ cuadrada y enteros positivos $r, s$: $A^r A^s = A^{r+s}$ y $(A^r)^s = A^{rs}$. Si $A$ es invertible, $n\\in\\mathbb{N}$ y $k\\neq 0$: $(A^{-1})^{-1} = A$, $(A^n)^{-1} = (A^{-1})^n$ y $(kA)^{-1} = \\frac{1}{k}A^{-1}$.',
    simpleExplanation:
      'Las potencias de una misma matriz suman exponentes al multiplicarse, y la inversa de una potencia es la potencia de la inversa.',
    hypotheses: ['$A$ es cuadrada; invertible y $k\\neq 0$ para las propiedades con inversa.'],
    conclusion: 'Simplifica potencias e inversas de múltiplos escalares.',
    whenToUse: 'Al calcular potencias de matrices o despejar $(kA)^{-1}$.',
    example: '$(2A)^{-1} = \\frac{1}{2}A^{-1}$ cuando $A$ es invertible.',
    commonErrors: 'Escribir $(kA)^{-1} = kA^{-1}$ o $(AB)^n = A^n B^n$ cuando $AB \\neq BA$.',
    relatedIds: ['teo-1-6', 'teo-1-12'],
    tags: ['teorema 1.10', 'teorema 1.11', 'potencias', 'inversa', 'exponentes']
  },
  {
    id: 'teo-1-12',
    number: 'Teorema 1.12',
    title: 'Relación entre la inversa y la transpuesta',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 85-87 (Diap. 44/86)',
    statement:
      'Si $A$ es una matriz cuadrada e invertible, entonces $A^T$ también es invertible y $(A^T)^{-1} = (A^{-1})^T$.',
    simpleExplanation:
      'Si una matriz tiene inversa, su transpuesta también tiene inversa, y puedes intercambiar el orden en que aplicas la inversa y la transpuesta.',
    hypotheses: ['$A$ es cuadrada e invertible.'],
    conclusion: '$A^T$ es invertible y $(A^T)^{-1} = (A^{-1})^T$.',
    whenToUse: 'En demostraciones sobre matrices ortogonales y simétricas.',
    example: 'Si $A$ es simétrica ($A=A^T$) e invertible, $(A^{-1})^T = (A^T)^{-1} = A^{-1}$, así que $A^{-1}$ también es simétrica (Teorema 1.20).',
    commonErrors: 'Aplicarlo sin verificar primero que $A$ sea invertible.',
    relatedIds: ['teo-1-9', 'teo-1-20'],
    tags: ['teorema 1.12', 'inversa', 'transpuesta']
  },
  {
    id: 'teo-1-13',
    number: 'Teorema 1.13',
    title: 'Utilidad de las matrices elementales',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 89-90 (Diap. 46-47/86)',
    statement:
      'Una matriz elemental $E$ se obtiene aplicando una operación elemental por renglón a $I_m$. Sea $A$ de tamaño $m\\times n$; entonces $EA$ es la matriz que resulta de aplicar a $A$ esa misma operación elemental.',
    simpleExplanation:
      'Aplicar una operación elemental de renglón a una matriz $A$ equivale exactamente a multiplicarla por la izquierda por una matriz elemental $E$.',
    hypotheses: ['$A$ es de tamaño $m \\times n$ y $E$ es una matriz elemental de tamaño $m \\times m$.'],
    conclusion: '$EA$ realiza la operación por renglón sobre $A$.',
    whenToUse: 'Para expresar el método de Gauss-Jordan como un producto de matrices elementales.',
    example: 'Si $E$ intercambia los renglones 1 y 2 de $I_3$, entonces $EA$ intercambia los renglones 1 y 2 de $A$.',
    commonErrors: 'Multiplicar por la derecha ($AE$) esperando operaciones en renglones (multiplicar por la derecha opera en columnas).',
    relatedIds: ['def-ops-renglon', 'teo-1-14', 'teo-1-15'],
    tags: ['teorema 1.13', 'matriz elemental', 'operacion elemental']
  },
  {
    id: 'teo-1-14',
    number: 'Teorema 1.14',
    title: 'Invertibilidad de matrices elementales',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 91-92 (Diap. 48-49/86)',
    statement:
      'Toda matriz elemental es invertible y su inversa es también una matriz elemental (asociada a la operación inversa: $R_i \\to \\frac{1}{c}R_i$, $R_i \\rightleftharpoons R_j$, $R_i \\to R_i - cR_j$).',
    simpleExplanation:
      'Toda operación elemental tiene una operación inversa que la deshace (por ejemplo, sumar $cR_j$ se deshace restando $cR_j$), por lo que toda matriz elemental tiene inversa.',
    hypotheses: ['$E$ es una matriz elemental obtenida de $I_n$ mediante una sola operación elemental.'],
    conclusion: '$E$ es invertible y $E^{-1}$ es una matriz elemental.',
    whenToUse: 'Para demostrar el teorema de equivalencias de matrices invertibles.',
    example: 'La inversa de la matriz elemental correspondiente a $R_1 \\to 5R_1$ es la correspondiente a $R_1 \\to \\frac{1}{5}R_1$.',
    commonErrors: 'Confundir una matriz elemental con una matriz cualquiera.',
    relatedIds: ['teo-1-13', 'teo-1-15'],
    tags: ['teorema 1.14', 'matriz elemental', 'invertible']
  },
  {
    id: 'teo-1-15',
    number: 'Teorema 1.15 y 1.17',
    title: 'Equivalencias de matrices invertibles (Nacimiento y 1ª remasterización)',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 93-108 (Diap. 50-57/86)',
    statement:
      'Para una matriz cuadrada $A$ ($n\\times n$) son equivalentes: (1) $A$ es invertible; (2) $Ax=0$ solo tiene la solución trivial; (3) la forma escalonada reducida de $A$ es $I_n$; (4) $A$ es producto de matrices elementales; (5) $Ax=b$ es consistente para toda $b$ ($n\\times 1$); (6) $Ax=b$ tiene solución única para cada $b$ ($n\\times 1$).',
    simpleExplanation:
      'Conecta la invertibilidad de una matriz cuadrada con su reducción a la identidad $I_n$, su descomposición en matrices elementales y la solución única de sistemas.',
    hypotheses: ['$A$ es una matriz cuadrada $n \\times n$.'],
    conclusion: 'Todas las proposiciones (1)-(6) son verdaderas o todas son falsas.',
    whenToUse: 'Para justificar el método de Gauss-Jordan $[A \\mid I] \\sim [I \\mid A^{-1}]$ o la existencia/unicidad de soluciones.',
    example: 'Si al reducir $[A \\mid I_3]$ llegas a $[I_3 \\mid B]$, entonces $B = A^{-1}$.',
    commonErrors: 'Aplicarlo a matrices no cuadradas.',
    relatedIds: ['teo-1-4', 'teo-1-16', 'teo-2-34'],
    tags: ['teorema 1.15', 'teorema 1.17', 'equivalentes', 'gauss-jordan', 'solucion trivial']
  },
  {
    id: 'teo-1-16',
    number: 'Teorema 1.16',
    title: 'Solución garantizada a sistemas cuadrados',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 99-102 (Diap. 53-56/86)',
    statement:
      'Si $A$ es una matriz cuadrada e invertible de tamaño $n\\times n$ y $b$ es una matriz columna $n\\times 1$, entonces el sistema $Ax = b$ tiene solución única, a saber $x = A^{-1}b$.',
    simpleExplanation:
      'Cuando la matriz de coeficientes $A$ tiene inversa, el sistema tiene exactamente una solución y se obtiene multiplicando $A^{-1}$ por el vector $b$.',
    hypotheses: ['$A$ es cuadrada ($n\\times n$) e invertible ($\\det(A)\\neq 0$).', '$b$ es un vector columna $n\\times 1$.'],
    conclusion: 'El sistema $Ax=b$ tiene solución única $x = A^{-1}b$.',
    whenToUse: 'Cuando ya conoces $A^{-1}$ o resuelves varios sistemas con la misma matriz $A$ invertible.',
    example: 'Si $Ax = b_1$ y $Ax = b_2$ con $A$ invertible, basta calcular $x_1 = A^{-1}b_1$ y $x_2 = A^{-1}b_2$.',
    commonErrors: 'Escribir $x = bA^{-1}$ (inconsistente dimensionalmente).',
    relatedIds: ['teo-1-22', 'teo-1-24', 'teo-2-34'],
    tags: ['teorema 1.16', 'solucion unica', 'inversa', 'sistema cuadrado']
  },
  {
    id: 'def-diag-triang',
    number: 'Definición (Diagonales y Triangulares)',
    title: 'Matrices diagonales, potencias diagonales y triangulares',
    type: 'Definición',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 110-118 (Diap. 59-64/86)',
    statement:
      'Matriz diagonal: cuadrada con ceros fuera de la diagonal principal; si $D = \\operatorname{diag}(d_1,\\dots,d_n)$ y $k\\in\\mathbb{N}$, entonces $D^k = \\operatorname{diag}(d_1^k,\\dots,d_n^k)$. Triangular superior: $a_{ij}=0$ para $i>j$. Triangular inferior: $a_{ij}=0$ para $i<j$.',
    simpleExplanation:
      'En una matriz diagonal elevar a una potencia $k$ es simplemente elevar cada número de la diagonal a la $k$; en una triangular los ceros forman un triángulo arriba o abajo de la diagonal.',
    hypotheses: ['Matrices cuadradas $n \\times n$ y entero positivo $k$.'],
    conclusion: 'Simplifica multiplicaciones y potencias matriciales.',
    whenToUse: 'Al calcular potencias de matrices diagonales o identificar estructuras triangulares.',
    example: 'Si $D = \\begin{pmatrix} 2 & 0 \\\\ 0 & -3 \\end{pmatrix}$, entonces $D^3 = \\begin{pmatrix} 8 & 0 \\\\ 0 & -27 \\end{pmatrix}$.',
    commonErrors: 'Elevar a la potencia $k$ solo la diagonal de una matriz que NO es diagonal.',
    relatedIds: ['teo-1-18', 'teo-1-23'],
    tags: ['diagonal', 'triangular superior', 'triangular inferior', 'potencias']
  },
  {
    id: 'teo-1-18',
    number: 'Teorema 1.18',
    title: 'Propiedades de las matrices triangulares',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 119-122 (Diap. 65/86)',
    statement:
      '(1) La transpuesta de una triangular inferior es triangular superior y viceversa. (2) El producto de triangulares superiores (o inferiores) conserva su tipo. (3) Una matriz triangular es invertible si y sólo si todos los elementos de su diagonal principal son distintos de cero. (4) Su inversa conserva la misma forma triangular.',
    simpleExplanation:
      'En matrices triangulares (con ceros arriba o abajo de la diagonal), saber si tiene inversa es inmediato: basta revisar que ningún número de su diagonal principal sea cero.',
    hypotheses: ['$A$ es una matriz cuadrada triangular superior o triangular inferior.'],
    conclusion: '$A$ es invertible $\\iff a_{ii} \\neq 0$ para todo $i=1,\\dots,n$.',
    whenToUse: 'Al trabajar con matrices escalonadas cuadradas o factorizaciones triangulares.',
    example:
      'La matriz $\\begin{pmatrix} 2 & 5 \\\\ 0 & -3 \\end{pmatrix}$ es invertible porque su diagonal $(2, -3)$ no tiene ceros.',
    commonErrors: 'Aplicar el criterio de la diagonal a matrices que no son triangulares.',
    relatedIds: ['teo-1-23'],
    tags: ['teorema 1.18', 'triangular', 'diagonal', 'invertible']
  },
  {
    id: 'teo-1-19',
    number: 'Teorema 1.19',
    title: 'Propiedades de las matrices simétricas',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 123-126 (Diap. 66-67/86)',
    statement:
      'Una matriz cuadrada $A$ es simétrica si $A = A^T$. Si $A$ y $B$ son simétricas y $k$ es escalar: (1) $A^T$ es simétrica, (2) $A+B$ y $A-B$ son simétricas, (3) $kA$ es simétrica. Observación: $AA^T$ y $A^TA$ siempre son simétricas.',
    simpleExplanation:
      'Las matrices que son iguales a su transpuesta mantienen esa simetría al sumarlas, restarlas o multiplicarlas por un número. Sin embargo, el producto $AB$ de dos simétricas solo es simétrico si $AB = BA$.',
    hypotheses: ['$A$ y $B$ son matrices cuadradas simétricas del mismo tamaño.'],
    conclusion: 'Combinaciones lineales de matrices simétricas siguen siendo simétricas.',
    whenToUse: 'Al verificar si una matriz pertenece al subespacio de matrices simétricas.',
    example: 'Si $A$ y $B$ son simétricas, $3A - 2B$ también es simétrica.',
    commonErrors: 'Suponer que el producto $AB$ de dos matrices simétricas siempre es simétrico.',
    relatedIds: ['teo-1-9', 'teo-1-20'],
    tags: ['teorema 1.19', 'simetrica', 'transpuesta']
  },
  {
    id: 'teo-1-20',
    number: 'Teorema 1.20',
    title: 'Inversa de una matriz simétrica invertible',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 127-130 (Diap. 68-69/86)',
    statement:
      'Si $A$ es una matriz simétrica e invertible, entonces $A^{-1}$ también es simétrica ($(A^{-1})^T = (A^T)^{-1} = A^{-1}$).',
    simpleExplanation:
      'Si una matriz es simétrica y tiene inversa, su matriz inversa también resulta ser simétrica.',
    hypotheses: ['$A$ es cuadrada, simétrica ($A=A^T$) e invertible.'],
    conclusion: '$A^{-1}$ es simétrica.',
    whenToUse: 'Para concluir la simetría de $A^{-1}$ sin calcular directamente su transpuesta.',
    example: 'Si $A$ es simétrica e invertible, $(A^{-1})^T = (A^T)^{-1} = A^{-1}$.',
    commonErrors: 'Olvidar verificar que $A$ sea invertible antes de hablar de $A^{-1}$.',
    relatedIds: ['teo-1-12', 'teo-1-19'],
    tags: ['teorema 1.20', 'simetrica', 'inversa']
  },

  // --- C. DETERMINANTES (AL 1.pdf y AL 2.pdf) ---
  {
    id: 'def-cofactor-adjunta',
    number: 'Definición (Menor, Cofactor y Adjunta)',
    title: 'Menor, cofactor, desarrollo por cofactores y matriz adjunta',
    type: 'Definición',
    category: 'C',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 132-146 (Diap. 71-85/86)',
    statement:
      'Para $A$ de tamaño $n\\times n$, el menor $M_{ij}$ es $\\det$ de la submatriz $(n-1)\\times(n-1)$ sin renglón $i$ ni columna $j$; el cofactor es $C_{ij} = (-1)^{i+j}M_{ij}$. $\\det(A) = \\sum_{j=1}^n a_{ij}C_{ij} = \\sum_{i=1}^n a_{ij}C_{ij}$. La adjunta $\\operatorname{adj}(A)$ es la transpuesta de la matriz de cofactores. Hecho 1: usar renglón $i$ con cofactores de otro renglón da $0$.',
    simpleExplanation:
      'Permite calcular el determinante de matrices grandes reduciéndolas a determinantes de $2\\times 2$ con un patrón de signos $+, -, +...$ como tablero de ajedrez, y construir la adjunta para hallar inversas.',
    hypotheses: ['$A$ es una matriz cuadrada $n \\times n$.'],
    conclusion: 'Define el cálculo del determinante por cofactores y la matriz $\\operatorname{adj}(A)$.',
    whenToUse: 'Al calcular determinantes de $3\\times 3$ o superiores (eligiendo el renglón o columna con más ceros).',
    example: 'Para $\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$, $\\det(A) = ad - bc$.',
    commonErrors: 'Confundir matriz con determinante (la matriz es un arreglo; el determinante es un número real) u olvidar el signo $(-1)^{i+j}$.',
    relatedIds: ['teo-1-21', 'teo-1-22'],
    tags: ['menor', 'cofactor', 'adjunta', 'determinante', 'ajedrez']
  },
  {
    id: 'teo-1-21',
    number: 'Teorema 1.21',
    title: 'Primer teorema de determinantes (renglón o columna de ceros)',
    type: 'Teorema',
    category: 'C',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 140 (Diap. 79/86)',
    statement:
      'Si una matriz cuadrada $A$ tiene un renglón o una columna de ceros, entonces $\\det(A) = 0$.',
    simpleExplanation:
      'Si toda una fila o toda una columna de una matriz cuadrada está llena de ceros, su determinante vale automáticamente $0$ (y por tanto no tiene inversa).',
    hypotheses: ['$A$ es una matriz cuadrada $n \\times n$ con al menos un renglón o columna completamente nulo.'],
    conclusion: '$\\det(A) = 0$.',
    whenToUse: 'Para evaluar determinantes de forma inmediata sin expandir por cofactores.',
    example:
      '$\\det\\begin{pmatrix} 4 & 0 & 7 \\\\ -2 & 0 & 9 \\\\ 5 & 0 & 1 \\end{pmatrix} = 0$ porque la segunda columna es de ceros.',
    commonErrors: 'Calcular determinantes de matrices que no son cuadradas.',
    relatedIds: ['teo-1-28', 'teo-1-31'],
    tags: ['teorema 1.21', 'determinante', 'ceros', 'singular']
  },
  {
    id: 'teo-1-22',
    number: 'Teorema 1.22',
    title: 'Inversa de una matriz mediante su adjunta',
    type: 'Teorema',
    category: 'C',
    sourceFile: 'AL 1.pdf',
    sourcePage: 'Pág. 147 (Diap. 86/86)',
    statement:
      'Sea $A$ una matriz cuadrada. Si $\\det(A) \\neq 0$, entonces $A$ es invertible y $A^{-1} = \\frac{1}{\\det(A)}\\operatorname{adj}(A)$.',
    simpleExplanation:
      'Permite calcular la inversa de cualquier matriz cuadrada con determinante distinto de cero dividiendo su matriz adjunta (transpuesta de cofactores) entre su determinante.',
    hypotheses: ['$A$ es cuadrada ($n \\times n$).', '$\\det(A) \\neq 0$.'],
    conclusion: '$A$ es invertible y $A^{-1} = \\frac{1}{\\det(A)}\\operatorname{adj}(A)$.',
    whenToUse: 'Para hallar inversas de matrices $2\\times 2$ o $3\\times 3$ mediante determinantes y cofactores.',
    example: 'Para $A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$ con $ad-bc \\neq 0$, $A^{-1} = \\frac{1}{ad-bc}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$.',
    commonErrors: 'Olvidar transponer la matriz de cofactores al formar $\\operatorname{adj}(A)$.',
    relatedIds: ['teo-1-16', 'teo-1-31'],
    tags: ['teorema 1.22', 'adjunta', 'inversa', 'cofactores']
  },
  {
    id: 'teo-1-23',
    number: 'Teorema 1.23',
    title: 'Determinante de matrices triangulares y diagonales',
    type: 'Teorema',
    category: 'C',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 5 (Diap. 4/40)',
    statement:
      'Si $A$ es una matriz $n\\times n$ triangular (triangular superior, triangular inferior o diagonal), entonces su determinante es el producto de los elementos de su diagonal principal: $\\det(A) = a_{11}a_{22}\\cdots a_{nn}$.',
    simpleExplanation:
      'El determinante de cualquier matriz triangular o diagonal se calcula simplemente multiplicando los números de su diagonal principal.',
    hypotheses: ['$A$ es cuadrada y es triangular superior, triangular inferior o diagonal.'],
    conclusion: '$\\det(A) = \\prod_{i=1}^n a_{ii}$.',
    whenToUse: 'Después de llevar una matriz a forma escalonada usando operaciones elementales para hallar su determinante rápidamente.',
    example:
      '$\\det\\begin{pmatrix} 3 & 9 & -4 \\\\ 0 & -2 & 7 \\\\ 0 & 0 & 5 \\end{pmatrix} = (3)(-2)(5) = -30$.',
    commonErrors: 'Multiplicar la diagonal de una matriz que NO es triangular.',
    relatedIds: ['teo-1-18', 'teo-1-26'],
    tags: ['teorema 1.23', 'determinante', 'triangular', 'diagonal']
  },
  {
    id: 'teo-1-24',
    number: 'Teorema 1.24',
    title: 'Regla de Cramer',
    type: 'Teorema',
    category: 'C',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 6 (Diap. 5/40)',
    statement:
      'Si $Ax = b$ es un sistema de $n$ ecuaciones con $n$ incógnitas y $\\det(A) \\neq 0$, entonces el sistema tiene solución única dada por $x_j = \\frac{\\det(A_j)}{\\det(A)}$ para $j=1,\\dots,n$, donde $A_j$ se obtiene sustituyendo la $j$-ésima columna de $A$ por $b$.',
    simpleExplanation:
      'Permite hallar el valor de cada variable por separado usando cocientes de determinantes, siempre que el sistema sea cuadrado y $\\det(A) \\neq 0$.',
    hypotheses: ['$A$ es cuadrada ($n\\times n$).', '$\\det(A) \\neq 0$.'],
    conclusion: 'Solución única $x_j = \\det(A_j)/\\det(A)$.',
    whenToUse: 'Cuando necesitas hallar una sola incógnita específica en un sistema $2\\times 2$ o $3\\times 3$ sin resolver todo el sistema.',
    example: 'En un sistema $3\\times 3$, para hallar $x_2$, reemplazas la columna 2 de $A$ por $b$ y divides su determinante entre $\\det(A)$.',
    commonErrors: 'Intentar aplicar Cramer cuando $\\det(A) = 0$ o cuando el sistema no es cuadrado.',
    relatedIds: ['teo-1-16', 'teo-1-31'],
    tags: ['teorema 1.24', 'regla de cramer', 'cramer', 'determinante', 'solucion unica']
  },
  {
    id: 'teo-1-25',
    number: 'Teorema 1.25',
    title: 'Determinante de la matriz transpuesta',
    type: 'Teorema',
    category: 'C',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 8 (Diap. 7/40)',
    statement: 'Si $A$ es una matriz cuadrada, entonces $\\det(A) = \\det(A^T)$.',
    simpleExplanation:
      'Transponer una matriz cuadrada no cambia el valor de su determinante. Gracias a esto, toda propiedad de determinantes que vale para renglones también vale para columnas.',
    hypotheses: ['$A$ es una matriz cuadrada.'],
    conclusion: '$\\det(A) = \\det(A^T)$.',
    whenToUse: 'Para justificar que las operaciones elementales y reglas de cofactores aplican igual en columnas que en renglones.',
    example: 'Si $\\det(A) = 7$, entonces $\\det(A^T) = 7$.',
    commonErrors: 'Creer que $\\det(A^T) = -\\det(A)$.',
    relatedIds: ['teo-1-26', 'teo-1-28'],
    tags: ['teorema 1.25', 'determinante', 'transpuesta']
  },
  {
    id: 'teo-1-26',
    number: 'Teorema 1.26',
    title: 'Efecto de las operaciones elementales en el determinante',
    type: 'Teorema',
    category: 'C',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 9-11 (Diap. 8/40)',
    statement:
      'Sea $A$ cuadrada $n\\times n$: (1) Multiplicar un renglón (o columna) por $k$ multiplica el determinante por $k$: $\\det(B)=k\\det(A)$. (2) Intercambiar dos renglones (o columnas) cambia el signo: $\\det(B)=-\\det(A)$. (3) Sumar un múltiplo de un renglón a otro NO altera el determinante: $\\det(B)=\\det(A)$.',
    simpleExplanation:
      'Cuidado al calcular determinantes reduciendo por renglones: sumar un múltiplo de un renglón a otro deja el determinante intacto, intercambiar dos renglones le cambia el signo, y multiplicar un renglón por $k$ multiplica el determinante por $k$.',
    hypotheses: ['$A$ es una matriz cuadrada $n \\times n$.'],
    conclusion: 'Relaciona exactamente $\\det(B)$ con $\\det(A)$ tras cada operación elemental.',
    whenToUse: 'Al simplificar una matriz a forma triangular para calcular su determinante.',
    example: 'Si intercambias $R_1 \\rightleftharpoons R_2$, debes multiplicar por $-1$ para conservar el determinante original.',
    commonErrors: 'Pensar que intercambiar renglones deja igual el determinante, o que $\\det(kA) = k\\det(A)$ (en realidad $\\det(kA) = k^n\\det(A)$).',
    relatedIds: ['teo-1-23', 'teo-1-27', 'teo-1-29'],
    tags: ['teorema 1.26', 'determinante', 'operaciones elementales', 'intercambiar renglones', 'signo']
  },
  {
    id: 'teo-1-27',
    number: 'Teorema 1.27 y 1.30',
    title: 'Determinantes de matrices elementales y producto EB',
    type: 'Teorema',
    category: 'C',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 12-14, 20 (Diap. 9, 15/40)',
    statement:
      'Para matriz elemental $E$ de $n\\times n$: $\\det(E) = k$ si escala un renglón de $I_n$ por $k$; $\\det(E) = -1$ si intercambia dos renglones; $\\det(E) = 1$ si suma un múltiplo de un renglón a otro. Además (Teorema 1.30), $\\det(EB) = \\det(E)\\det(B)$.',
    simpleExplanation:
      'El determinante de una matriz elemental depende del tipo de operación aplicada a la identidad ($k$, $-1$ o $1$), y multiplicar por ella separa el determinante en $\\det(E)\\det(B)$.',
    hypotheses: ['$E$ es matriz elemental $n\\times n$ y $B$ es cuadrada $n\\times n$.'],
    conclusion: 'Determina $\\det(E)$ y $\\det(EB) = \\det(E)\\det(B)$.',
    whenToUse: 'En demostraciones sobre determinantes de productos y matrices invertibles.',
    example: 'Si $E$ suma $4R_1$ a $R_3$ en $I_3$, entonces $\\det(E) = 1$.',
    commonErrors: 'Olvidar que las matrices elementales se construyen a partir de $I_n$.',
    relatedIds: ['teo-1-26', 'teo-1-32'],
    tags: ['teorema 1.27', 'teorema 1.30', 'matriz elemental', 'det(eb)']
  },
  {
    id: 'teo-1-28',
    number: 'Teorema 1.28',
    title: 'Renglones o columnas proporcionales en determinantes',
    type: 'Teorema',
    category: 'C',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 15 (Diap. 10/40)',
    statement:
      'Si $A$ es una matriz cuadrada que tiene dos renglones o dos columnas proporcionales (en particular, iguales), entonces $\\det(A) = 0$.',
    simpleExplanation:
      'Si un renglón (o columna) es múltiplo exacto de otro, el determinante vale $0$ de inmediato.',
    hypotheses: ['$A$ es cuadrada y posee dos renglones o dos columnas proporcionales ($R_i = cR_j$).'],
    conclusion: '$\\det(A) = 0$.',
    whenToUse: 'Para detectar matrices no invertibles o determinantes nulos a simple vista.',
    example:
      '$\\det\\begin{pmatrix} 1 & 2 & 3 \\\\ 4 & 5 & 6 \\\\ 2 & 4 & 6 \\end{pmatrix} = 0$ porque $R_3 = 2R_1$.',
    commonErrors: 'Confundir proporcionalidad con que la suma de dos renglones sea igual.',
    relatedIds: ['teo-1-21', 'teo-1-31'],
    tags: ['teorema 1.28', 'proporcionales', 'determinante cero', 'renglones iguales']
  },
  {
    id: 'teo-1-29',
    number: 'Teorema 1.29',
    title: 'n-linealidad de los determinantes',
    type: 'Teorema',
    category: 'C',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 16-21 (Diap. 11-16/40)',
    statement:
      'Si $A, B, C$ son matrices cuadradas del mismo tamaño que difieren únicamente en el $r$-ésimo renglón, y el $r$-ésimo renglón de $C$ es la suma de los $r$-ésimos renglones de $A$ y $B$, entonces $\\det(C) = \\det(A) + \\det(B)$. Además, para $A$ de tamaño $n\\times n$, $\\det(kA) = k^n\\det(A)$. En general $\\det(A+B) \\neq \\det(A)+\\det(B)$.',
    simpleExplanation:
      'El determinante no es lineal sobre toda la matriz completa ($\\det(A+B) \\neq \\det(A)+\\det(B)$), sino renglón por renglón cuando todos los demás renglones permanecen fijos, y escalar toda la matriz por $k$ multiplica el determinante por $k^n$.',
    hypotheses: ['$A, B, C$ son cuadradas del mismo tamaño y coinciden en todos sus renglones excepto en uno.'],
    conclusion: '$\\det(C) = \\det(A) + \\det(B)$ y $\\det(kA) = k^n\\det(A)$.',
    whenToUse: 'Al descomponer determinantes con sumas en un solo renglón o al escalar una matriz entera.',
    example: 'Para $A$ de tamaño $3\\times 3$, $\\det(2A) = 2^3\\det(A) = 8\\det(A)$.',
    commonErrors: 'Escribir $\\det(A+B) = \\det(A) + \\det(B)$ o $\\det(kA) = k\\det(A)$.',
    relatedIds: ['teo-1-26'],
    tags: ['teorema 1.29', 'n-linealidad', 'determinante suma', 'kA']
  },
  {
    id: 'teo-1-31',
    number: 'Teorema 1.31',
    title: 'La joya de la corona: determinante e invertibilidad',
    type: 'Teorema',
    category: 'C',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 22 (Diap. 17/40)',
    statement:
      'Si $A$ es una matriz cuadrada, entonces $A$ es invertible si y sólo si $\\det(A) \\neq 0$.',
    simpleExplanation:
      'Es la prueba definitiva para saber si una matriz cuadrada tiene inversa: calcula su determinante; si da diferente de cero, sí tiene inversa; si da cero, no tiene.',
    hypotheses: ['$A$ es una matriz cuadrada ($n \\times n$).'],
    conclusion: '$A$ es invertible $\\iff \\det(A) \\neq 0$.',
    whenToUse: 'Siempre que debas decidir si una matriz cuadrada es invertible o si un sistema cuadrado tiene solución única.',
    example: 'Para $A = \\begin{pmatrix} 2 & 1 \\\\ 6 & 3 \\end{pmatrix}$, $\\det(A) = 6 - 6 = 0$, luego $A$ no es invertible.',
    commonErrors: 'Calcular el determinante de una matriz rectangular para verificar invertibilidad.',
    relatedIds: ['teo-1-32', 'teo-1-33', 'teo-1-34', 'teo-2-34'],
    tags: ['teorema 1.31', 'joya de la corona', 'det(a) != 0', 'invertible']
  },
  {
    id: 'teo-1-32',
    number: 'Teorema 1.32',
    title: 'Determinante de un producto de matrices',
    type: 'Teorema',
    category: 'C',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 23 (Diap. 18/40)',
    statement:
      'Si $A$ y $B$ son matrices cuadradas del mismo tamaño, entonces $\\det(AB) = \\det(A)\\det(B)$.',
    simpleExplanation:
      'El determinante del producto de dos matrices cuadradas es igual al producto de sus determinantes individuales.',
    hypotheses: ['$A$ y $B$ son matrices cuadradas del mismo tamaño $n \\times n$.'],
    conclusion: '$\\det(AB) = \\det(A)\\det(B)$.',
    whenToUse: 'Para hallar $\\det(AB)$ o $\\det(A^k) = [\\det(A)]^k$ sin multiplicar primero las matrices.',
    example: 'Si $\\det(A)=3$ y $\\det(B)=-4$, entonces $\\det(AB) = -12$ y $\\det(A^2) = 9$.',
    commonErrors: 'Aplicarlo cuando $A$ y $B$ son rectangulares (por ejemplo $2\\times 3$ y $3\\times 2$).',
    relatedIds: ['teo-1-31', 'teo-1-34'],
    tags: ['teorema 1.32', 'producto', 'determinante']
  },
  {
    id: 'teo-1-33',
    number: 'Teorema 1.33',
    title: 'Proposiciones equivalentes (Segunda remasterización)',
    type: 'Teorema',
    category: 'C',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 24-30 (Diap. 19/40)',
    statement:
      'Para una matriz cuadrada $A$ ($n\\times n$) son equivalentes: (1) $A$ es invertible; (2) $Ax=0$ solo tiene la solución trivial; (3) la forma escalonada reducida de $A$ es $I_n$; (4) $A$ es producto de matrices elementales; (5) $Ax=b$ es consistente para toda $b$; (6) $Ax=b$ tiene solución única para cada $b$; (7) $\\det(A) \\neq 0$.',
    simpleExplanation:
      'Añade $\\det(A) \\neq 0$ como séptima condición equivalente a las seis anteriores para matrices cuadradas.',
    hypotheses: ['$A$ es una matriz cuadrada $n \\times n$.'],
    conclusion: 'Las 7 proposiciones son equivalentes.',
    whenToUse: 'Para vincular determinantes con invertibilidad y sistemas lineales.',
    example: 'Si $\\det(A) \\neq 0$, entonces $Ax=0$ solo tiene la solución trivial y la MER de $A$ es $I_n$.',
    commonErrors: 'Aplicarlo a matrices rectangulares.',
    relatedIds: ['teo-1-15', 'teo-1-31', 'teo-2-34'],
    tags: ['teorema 1.33', 'segunda remasterizacion', 'det(a) != 0', 'equivalentes']
  },
  {
    id: 'teo-1-34',
    number: 'Teorema 1.34',
    title: 'Determinante de la matriz inversa',
    type: 'Teorema',
    category: 'C',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 31 (Diap. 20/40)',
    statement:
      'Si $A$ es una matriz cuadrada e invertible, entonces $\\det(A^{-1}) = \\frac{1}{\\det(A)}$.',
    simpleExplanation:
      'El determinante de la inversa es simplemente el recíproco numérico del determinante de la matriz original.',
    hypotheses: ['$A$ es cuadrada e invertible ($\\det(A) \\neq 0$).'],
    conclusion: '$\\det(A^{-1}) = \\frac{1}{\\det(A)}$.',
    whenToUse: 'Cuando conoces $\\det(A)$ y necesitas $\\det(A^{-1})$ sin invertir la matriz.',
    example: 'Si $\\det(A) = 5$, entonces $\\det(A^{-1}) = \\frac{1}{5}$.',
    commonErrors: 'Confundir $\\det(A^{-1})$ con $-\\det(A)$.',
    relatedIds: ['teo-1-31', 'teo-1-32'],
    tags: ['teorema 1.34', 'determinante', 'inversa']
  },

  // --- D. ESPACIOS VECTORIALES (AL 2.pdf) ---
  {
    id: 'def-espacio-vectorial',
    number: 'Definición (Axiomas)',
    title: 'Espacio vectorial y sus 10 axiomas',
    type: 'Definición',
    category: 'D',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 33-52 (Diap. 22-24/40)',
    statement:
      'Un conjunto no vacío $V$ con operaciones de suma $\\oplus$ y producto por escalar $\\odot$ sobre $\\mathbb{R}$ es un espacio vectorial si cumple los 10 axiomas: cerradura bajo suma, conmutatividad, asociatividad, existencia de vector cero, inverso aditivo, cerradura escalar, distributividades, asociatividad escalar y $1\\odot u = u$. Ejemplos clave: $\\mathbb{R}^n$, $M_{m\\times n}(\\mathbb{R})$, $F(-\\infty,\\infty)$, $P_n$ y $\\{0\\}$.',
    simpleExplanation:
      'Un espacio vectorial es cualquier colección de objetos (flechas, matrices, polinomios o funciones) que se pueden sumar entre sí y multiplicar por números reales respetando las 10 reglas básicas.',
    hypotheses: ['Conjunto $V$ no vacío con operaciones $\\oplus$ y $\\odot$ bien definidas.'],
    conclusion: 'Los elementos de $V$ se comportan como vectores y admiten todas las herramientas del Álgebra Lineal.',
    whenToUse: 'Cuando se definen operaciones no estándar y debes verificar si $V$ forma un espacio vectorial.',
    example: '$\\mathbb{R}^n$, $M_{m\\times n}(\\mathbb{R})$, $P_n$ y $C(-\\infty,\\infty)$ son espacios vectoriales.',
    commonErrors: 'No comprobar que el vector cero o la identidad escalar $1\\odot u = u$ se cumplan en operaciones modificadas.',
    relatedIds: ['teo-2-1', 'teo-2-2'],
    tags: ['axiomas', 'espacio vectorial', 'cerradura', 'vector cero', 'polinomios']
  },
  {
    id: 'teo-2-1',
    number: 'Teorema 2.1',
    title: 'Propiedades elementales de los vectores',
    type: 'Teorema',
    category: 'D',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 53-56 (Diap. 25/40)',
    statement:
      'Sea $V$ un espacio vectorial, $u \\in V$ y $k$ un escalar: (1) $0u = 0$; (2) $k0 = 0$; (3) $(-1)u = -u$; (4) Si $ku = 0$, entonces $k = 0$ o $u = 0$.',
    simpleExplanation:
      'En cualquier espacio vectorial, multiplicar por el escalar cero da el vector cero, multiplicar el vector cero da cero, multiplicar por $-1$ da el opuesto aditivo, y un producto escalar-vector solo es cero si el escalar o el vector es cero.',
    hypotheses: ['$V$ es espacio vectorial, $u \\in V$ y $k$ es escalar.'],
    conclusion: 'Establece identidades básicas deducidas de los 10 axiomas.',
    whenToUse: 'Al simplificar expresiones vectoriales en demostraciones.',
    example: 'Si $ku = 0$ y $u \\neq 0$, entonces necesariamente $k = 0$.',
    commonErrors: 'Tomar estas propiedades a la ligera sin notar que se deducen de los axiomas.',
    relatedIds: ['def-espacio-vectorial', 'teo-2-2'],
    tags: ['teorema 2.1', 'propiedades vectores', '0u=0', '(-1)u=-u']
  },
  {
    id: 'teo-2-2',
    number: 'Teorema 2.2',
    title: 'Prueba de subespacios vectoriales',
    type: 'Teorema',
    category: 'D',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 57-62 (Diap. 26-30/40)',
    statement:
      'Sea $V$ un espacio vectorial y $W$ un subconjunto no vacío de $V$. Entonces $W$ es un subespacio de $V$ si y sólo si: (1) Si $u\\in W$ y $v\\in W$, entonces $u+v\\in W$. (2) Si $u\\in W$ y $k\\in F$, entonces $ku\\in W$.',
    simpleExplanation:
      'Para probar que un subconjunto $W$ es un subespacio no hace falta verificar los 10 axiomas: basta verificar que no sea vacío (usualmente revisando que contenga al vector $0$) y que sea cerrado bajo suma y multiplicación por escalar.',
    hypotheses: ['$V$ es un espacio vectorial y $W \\subseteq V$ es no vacío.'],
    conclusion: '$W$ es un subespacio vectorial de $V$.',
    whenToUse: 'Para demostrar si un subconjunto de $\\mathbb{R}^n$, matrices o polinomios es un subespacio.',
    example: 'Las rectas y planos en $\\mathbb{R}^3$ que pasan por el origen $(0,0,0)$ son subespacios.',
    commonErrors: 'Olvidar verificar que $0 \\in W$ (si no contiene al origen, nunca es subespacio).',
    relatedIds: ['def-espacio-vectorial', 'teo-2-3', 'teo-2-4'],
    tags: ['teorema 2.2', 'subespacio', 'cerradura', 'prueba de subespacios']
  },
  {
    id: 'teo-2-3',
    number: 'Teorema 2.3',
    title: 'Espacio solución de un sistema homogéneo',
    type: 'Teorema',
    category: 'D',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 63 (Diap. 31/40)',
    statement:
      'Si $Ax = 0$ es un sistema homogéneo de $m$ ecuaciones con $n$ incógnitas, entonces el conjunto de todos los vectores solución es un subespacio de $\\mathbb{R}^n$ (llamado espacio nulo o kernel).',
    simpleExplanation:
      'Todas las soluciones de un sistema igualado a cero ($Ax=0$) siempre forman un subespacio vectorial.',
    hypotheses: ['Sistema homogéneo $Ax = 0$ con $A$ de tamaño $m \\times n$.'],
    conclusion: 'El conjunto solución es un subespacio de $\\mathbb{R}^n$.',
    whenToUse: 'Para justificar que el núcleo de una matriz o transformación lineal es un subespacio.',
    example: 'El plano $x + y - z = 0$ en $\\mathbb{R}^3$ es un subespacio porque es solución de $Ax=0$.',
    commonErrors: 'Creer que el conjunto solución de un sistema NO homogéneo $Ax = b$ ($b\\neq 0$) es un subespacio (no contiene al $0$).',
    relatedIds: ['teo-2-2', 'teo-2-20'],
    tags: ['teorema 2.3', 'espacio solucion', 'kernel', 'espacio nulo']
  },
  {
    id: 'teo-2-4',
    number: 'Teorema 2.4 y 2.5',
    title: 'Subespacio generado e igualdad entre espacios generados',
    type: 'Teorema',
    category: 'D',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 64-68 (Diap. 32-35/40)',
    statement:
      'El conjunto $W = \\mathcal{L}(S)$ de todas las combinaciones lineales $k_1v_1 + \\dots + k_rv_r$ es un subespacio de $V$ (Teorema 2.4). Además (Teorema 2.5), $\\mathcal{L}(S) = \\mathcal{L}(S\')$ si y sólo si todo vector de $S$ es combinación lineal de $S\'$ y todo vector de $S\'$ es combinación lineal de $S$.',
    simpleExplanation:
      'Todas las combinaciones lineales de un conjunto forman un subespacio, y dos conjuntos generan el mismo subespacio cuando cada vector de uno se puede escribir como combinación lineal del otro.',
    hypotheses: ['$S$ y $S\'$ son conjuntos de vectores en un espacio vectorial $V$.'],
    conclusion: '$\\mathcal{L}(S)$ es subespacio y caracteriza cuándo $\\mathcal{L}(S) = \\mathcal{L}(S\')$.',
    whenToUse: 'Para construir espacios generados o demostrar que dos conjuntos generan el mismo subespacio.',
    example: 'Dos vectores no paralelos en $\\mathbb{R}^3$ generan un plano que pasa por el origen.',
    commonErrors: 'Confundir el conjunto finito $S$ con su espacio generado infinito $\\mathcal{L}(S)$.',
    relatedIds: ['teo-2-2', 'teo-2-6'],
    tags: ['teorema 2.4', 'teorema 2.5', 'combinacion lineal', 'espacio generado', 'igualdad']
  },
  {
    id: 'teo-2-6',
    number: 'Teorema 2.6',
    title: 'Caracterización de dependencia e independencia lineal',
    type: 'Teorema',
    category: 'D',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 69-70 (Diap. 36-37/40)',
    statement:
      'Un conjunto $S$ con dos o más vectores es: (a) linealmente dependiente (l.d.) si y sólo si al menos uno de los vectores de $S$ se puede expresar como combinación lineal de los demás; (b) linealmente independiente (l.i.) si y sólo si ningún vector de $S$ es combinación lineal de los demás.',
    simpleExplanation:
      'Un conjunto de vectores es linealmente independiente cuando ninguno de ellos es "redundante" (es decir, ninguno se puede fabricar sumando múltiplos de los otros).',
    hypotheses: ['$S$ contiene dos o más vectores en un espacio vectorial $V$.'],
    conclusion: 'Caracteriza la redundancia vectorial dentro de un conjunto.',
    whenToUse: 'Al demostrar si un conjunto de vectores, polinomios o matrices es l.i. o l.d.',
    example: 'El conjunto $\\{(1,0), (0,1), (2,3)\\}$ es l.d. porque $(2,3) = 2(1,0) + 3(0,1)$.',
    commonErrors: 'Pensar que si un vector no es combinación de los demás, entonces ninguno lo es (debe verificarse el sistema $k_1v_1+\\dots+k_rv_r=0$).',
    relatedIds: ['teo-2-7', 'teo-2-8', 'teo-2-9'],
    tags: ['teorema 2.6', 'dependencia lineal', 'independencia lineal', 'combinacion']
  },
  {
    id: 'teo-2-7',
    number: 'Teorema 2.7',
    title: 'Criterios rápidos de dependencia lineal',
    type: 'Teorema',
    category: 'D',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 71 (Diap. 38/40)',
    statement:
      '(a) Todo conjunto finito de vectores que contiene al vector cero es linealmente dependiente. (b) Un conjunto de exactamente dos vectores es linealmente independiente si y sólo si ninguno es múltiplo escalar del otro.',
    simpleExplanation:
      'Si en tu lista de vectores aparece el vector cero, son automáticamente dependientes. Si solo tienes dos vectores, basta ver si uno es múltiplo del otro.',
    hypotheses: ['Conjunto finito $S$ en un espacio vectorial $V$.'],
    conclusion: 'Determina dependencia o independencia lineal sin plantear sistemas de ecuaciones.',
    whenToUse: 'Para descartar conjuntos con el vector cero o evaluar parejas de vectores.',
    example: '$S = \\{(1, 2, 3), (2, 4, 6)\\}$ es l.d. porque el segundo es $2$ veces el primero.',
    commonErrors: 'Aplicar el criterio de "ninguno es múltiplo del otro" a conjuntos de 3 o más vectores (falso: $(1,0), (0,1), (1,1)$ no son múltiplos entre sí, pero son l.d.).',
    relatedIds: ['teo-2-6', 'teo-2-8'],
    tags: ['teorema 2.7', 'vector cero', 'dos vectores', 'multiplo escalar']
  },
  {
    id: 'teo-2-8',
    number: 'Teorema 2.8',
    title: 'Más vectores que la dimensión de $\\mathbb{R}^n$',
    type: 'Teorema',
    category: 'D',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 72 (Diap. 39/40)',
    statement:
      'Sea $S = \\{v_1, v_2, \\dots, v_r\\}$ un conjunto de vectores en $\\mathbb{R}^n$. Si $r > n$, entonces $S$ es linealmente dependiente.',
    simpleExplanation:
      'En $\\mathbb{R}^n$ nunca puedes tener más de $n$ vectores independientes (por ejemplo, 4 vectores en $\\mathbb{R}^3$ siempre son dependientes).',
    hypotheses: ['$S \\subset \\mathbb{R}^n$ con $r$ vectores y $r > n$.'],
    conclusion: '$S$ es linealmente dependiente.',
    whenToUse: 'Al evaluar rápidamente conjuntos en $\\mathbb{R}^2, \\mathbb{R}^3, \\mathbb{R}^n$ con exceso de vectores.',
    example: 'Cualquier conjunto de $4$ vectores en $\\mathbb{R}^3$ es linealmente dependiente.',
    commonErrors: 'Creer que si $r \\le n$ entonces automáticamente son independientes (falso, deben verificarse).',
    relatedIds: ['teo-1-1', 'teo-2-11'],
    tags: ['teorema 2.8', 'dependiente', 'dimension', 'r > n']
  },
  {
    id: 'teo-2-9',
    number: 'Teorema 2.9',
    title: 'Criterio del Wronskiano para funciones',
    type: 'Teorema',
    category: 'D',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 73 (Diap. 40/40)',
    statement:
      'Si las funciones $f_1, f_2, \\dots, f_n$ tienen $(n-1)$ derivadas continuas en $(-\\infty,\\infty)$ y su Wronskiano $W(x)$ no es idénticamente cero en todo $(-\\infty,\\infty)$, entonces forman un conjunto linealmente independiente en $C^{(n-1)}(-\\infty,\\infty)$.',
    simpleExplanation:
      'Para saber si varias funciones son linealmente independientes, calcula el determinante formado por ellas y sus derivadas (Wronskiano); si no da cero en algún punto, son independientes.',
    hypotheses: ['$f_1,\\dots,f_n \\in C^{(n-1)}(-\\infty,\\infty)$ y $W(x) \\not\\equiv 0$.'],
    conclusion: 'Las funciones $f_1,\\dots,f_n$ son linealmente independientes.',
    whenToUse: 'Cuando trabajas en espacios vectoriales de funciones continuas y derivables.',
    example: 'Para $f_1(x)=e^x$ y $f_2(x)=e^{2x}$, $W(x) = e^{3x} \\neq 0$, luego son l.i.',
    commonErrors: 'Concluir que si $W(x) \\equiv 0$ entonces las funciones son obligatoriamente l.d. (el recíproco no siempre vale para funciones generales).',
    relatedIds: ['teo-2-6'],
    tags: ['teorema 2.9', 'wronskiano', 'funciones', 'independencia lineal']
  },

  // --- E. BASES, DIMENSIÓN Y RANGO (AL 3.pdf) ---
  {
    id: 'def-base-dimension',
    number: 'Definición (Base y Dim)',
    title: 'Base y dimensión de un espacio vectorial',
    type: 'Definición',
    category: 'E',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 5-13 (Diap. 4-12/67)',
    statement:
      'Un conjunto $S=\\{v_1,\\dots,v_n\\}$ en $V$ es una base de $V$ si: (a) $S$ es linealmente independiente, y (b) $S$ genera a $V$. La dimensión $\\dim(V)$ es el número de vectores en cualquier base de $V$ (con $\\dim(\\{0\\}) = 0$).',
    simpleExplanation:
      'Una base es el equipo mínimo y exacto de vectores necesarios para construir cualquier vector del espacio sin redundancias. El tamaño de ese equipo es la dimensión del espacio.',
    hypotheses: ['$V$ es un espacio vectorial de dimensión finita.'],
    conclusion: 'Define el sistema de coordenadas y el tamaño intrínseco $\\dim(V)$.',
    whenToUse: 'Al verificar si un conjunto de vectores sirve como sistema de referencia para $V$.',
    example: '$\\dim(\\mathbb{R}^n) = n$, $\\dim(P_n) = n+1$, $\\dim(M_{m\\times n}) = mn$.',
    commonErrors: 'Olvidar que $\\dim(P_2) = 3$ (porque la base estándar es $\\{1, x, x^2\\}$).',
    relatedIds: ['teo-2-10', 'teo-2-12', 'teo-2-14'],
    tags: ['base', 'dimension', 'base canonica', 'genera', 'independiente']
  },
  {
    id: 'teo-2-10',
    number: 'Teorema 2.10',
    title: 'Unicidad de la representación respecto a una base',
    type: 'Teorema',
    category: 'E',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 9 (Diap. 8/67)',
    statement:
      'Si $\\mathcal{B} = \\{v_1, v_2, \\dots, v_n\\}$ es una base para un espacio vectorial $V$, entonces cualquier vector $v \\in V$ se puede expresar en forma única como $v = c_1v_1 + c_2v_2 + \\dots + c_nv_n$.',
    simpleExplanation:
      'Fijada una base, cada vector tiene una única "dirección" o lista de coordenadas $[v]_{\\mathcal{B}}$; no hay dos formas distintas de combinar los vectores de la base para obtener el mismo vector.',
    hypotheses: ['$\\mathcal{B}$ es una base de $V$ y $v \\in V$.'],
    conclusion: 'Los escalares $(c_1,\\dots,c_n)$ son únicos.',
    whenToUse: 'Para definir la matriz de coordenadas $[v]_{\\mathcal{B}}$ y las matrices de cambio de base.',
    example: 'En $\\mathbb{R}^2$, el vector $(3,-2)$ tiene coordenadas únicas $(3,-2)$ respecto a la base canónica.',
    commonErrors: 'Intentar definir coordenadas únicas usando un conjunto generador que no sea linealmente independiente.',
    relatedIds: ['def-base-dimension', 'teo-2-17'],
    tags: ['teorema 2.10', 'unicidad', 'coordenadas', 'base']
  },
  {
    id: 'teo-2-11',
    number: 'Teorema 2.11 y 2.12',
    title: 'Criterio para ser base y unicidad de la dimensión',
    type: 'Teorema',
    category: 'E',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 11-12 (Diap. 10-11/67)',
    statement:
      'Si $\\{v_1,\\dots,v_n\\}$ es base de $V$: (1) más de $n$ vectores son l.d.; (2) menos de $n$ vectores no generan a $V$ (Teorema 2.11). Todas las bases de un espacio de dimensión finita tienen el mismo número de vectores (Teorema 2.12).',
    simpleExplanation:
      'Todas las bases de un mismo espacio tienen la misma cantidad de vectores; si pones más vectores se vuelven dependientes, y si pones menos no alcanzan a generar el espacio.',
    hypotheses: ['$V$ es espacio vectorial de dimensión finita con base de $n$ vectores.'],
    conclusion: 'La dimensión es única y fija límites de dependencia y generación.',
    whenToUse: 'Para descartar conjuntos generadores incompletos o conjuntos dependientes.',
    example: 'En $\\mathbb{R}^3$, dos vectores nunca generan todo $\\mathbb{R}^3$.',
    commonErrors: 'Creer que un espacio puede tener bases de distintos tamaños.',
    relatedIds: ['def-base-dimension', 'teo-2-14'],
    tags: ['teorema 2.11', 'teorema 2.12', 'unicidad dimension', 'genera']
  },
  {
    id: 'teo-2-13',
    number: 'Teorema 2.13, 2.15 y 2.16',
    title: 'Teorema más/menos, construcción de bases y subespacios',
    type: 'Teorema',
    category: 'E',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 14-17 (Diap. 13-16/67)',
    statement:
      'Teorema 2.13: agregar a un conjunto l.i. un vector fuera de $\\mathcal{L}(S)$ conserva independencia; quitar un vector que es combinación lineal de los demás conserva $\\mathcal{L}(S)$. Teorema 2.15: un conjunto generador puede reducirse a base y uno l.i. puede ampliarse a base. Teorema 2.16: si $W$ es subespacio de $V$ finito, $\\dim(W) \\le \\dim(V)$ y si son iguales, $W = V$.',
    simpleExplanation:
      'Permiten podar vectores redundantes o agregar vectores útiles para formar una base, y aseguran que un subespacio no puede tener mayor dimensión que el espacio completo (y si tiene la misma, es todo el espacio).',
    hypotheses: ['$V$ de dimensión finita y $W \\subseteq V$ subespacio.'],
    conclusion: 'Regula reducción, ampliación de bases y comparación de dimensiones.',
    whenToUse: 'Para completar o reducir conjuntos a una base y comparar subespacios.',
    example: 'Un subespacio de $\\mathbb{R}^3$ de dimensión $3$ es todo $\\mathbb{R}^3$.',
    commonErrors: 'Asumir $\\dim(W) < \\dim(V)$ estricta cuando pueden ser iguales.',
    relatedIds: ['def-base-dimension', 'teo-2-14'],
    tags: ['teorema 2.13', 'teorema 2.15', 'teorema 2.16', 'construccion base', 'subespacio']
  },
  {
    id: 'teo-2-14',
    number: 'Teorema 2.14',
    title: 'Teorema práctico para verificar bases',
    type: 'Teorema',
    category: 'E',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 15 (Diap. 14/67)',
    statement:
      'Si $V$ es un espacio vectorial de dimensión finita $n$ y $S$ es un conjunto con exactamente $n$ vectores, entonces $S$ es una base para $V$ si $S$ es linealmente independiente o si $S$ genera a $V$.',
    simpleExplanation:
      'Si ya sabes que tu espacio tiene dimensión $n$ y tienes exactamente $n$ vectores, no necesitas probar ambas condiciones de base: con demostrar solo una (que son l.i. o que generan), la otra se cumple automáticamente.',
    hypotheses: ['$\\dim(V) = n$.', '$S \\subset V$ tiene exactamente $n$ vectores.'],
    conclusion: '$S$ es l.i. $\\iff S$ genera a $V \\iff S$ es base de $V$.',
    whenToUse: 'Es el atajo más usado para demostrar que $n$ vectores en $\\mathbb{R}^n$ forman una base.',
    example: 'Tres vectores en $\\mathbb{R}^3$ cuya matriz tiene $\\det(A) \\neq 0$ son l.i. y, por el Teorema 2.14, forman automáticamente una base de $\\mathbb{R}^3$.',
    commonErrors: 'Aplicarlo cuando el número de vectores en $S$ es distinto de $\\dim(V)$.',
    relatedIds: ['def-base-dimension', 'teo-2-16', 'teo-2-34'],
    tags: ['teorema 2.14', 'base', 'teorema practico', 'dimension n']
  },
  {
    id: 'teo-2-17',
    number: 'Teorema 2.17',
    title: 'Matrices de transición o cambio de base',
    type: 'Teorema',
    category: 'E',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 19-26 (Diap. 18-23/67)',
    statement:
      'Si $P_{\\mathcal{B}_1\\to\\mathcal{B}_2} = [[v_1]_{\\mathcal{B}_2} \\mid \\dots \\mid [v_n]_{\\mathcal{B}_2}]$ es la matriz de transición de $\\mathcal{B}_1$ a $\\mathcal{B}_2$ y $Q_{\\mathcal{B}_2\\to\\mathcal{B}_1}$ es la de $\\mathcal{B}_2$ a $\\mathcal{B}_1$, entonces $[v]_{\\mathcal{B}_2} = P_{\\mathcal{B}_1\\to\\mathcal{B}_2}[v]_{\\mathcal{B}_1}$ y $P_{\\mathcal{B}_1\\to\\mathcal{B}_2}Q_{\\mathcal{B}_2\\to\\mathcal{B}_1} = I_n$.',
    simpleExplanation:
      'La matriz de cambio de base traduce las coordenadas de un vector de una base $\\mathcal{B}_1$ a otra base $\\mathcal{B}_2$, y siempre es invertible (su inversa hace el viaje de regreso).',
    hypotheses: ['$\\mathcal{B}_1$ y $\\mathcal{B}_2$ son bases de un espacio $V$ de dimensión finita $n$.'],
    conclusion: '$Q_{\\mathcal{B}_2\\to\\mathcal{B}_1} = (P_{\\mathcal{B}_1\\to\\mathcal{B}_2})^{-1}$.',
    whenToUse: 'Al cambiar el sistema de coordenadas de un vector entre dos bases distintas.',
    example: 'Se construye reduciendo $[\\mathcal{B}_2 \\mid \\mathcal{B}_1] \\sim [I_n \\mid P_{\\mathcal{B}_1\\to\\mathcal{B}_2}]$.',
    commonErrors: 'Invertir la dirección de la matriz de transición al multiplicar por $[v]_{\\mathcal{B}_1}$.',
    relatedIds: ['teo-2-10'],
    tags: ['teorema 2.17', 'cambio de base', 'matriz de transicion', 'coordenadas']
  },
  {
    id: 'teo-2-18',
    number: 'Teorema 2.18 y 2.19',
    title: 'Espacio columna, consistencia y solución general $x_0 + x_h$',
    type: 'Teorema',
    category: 'E',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 28-32 (Diap. 25-29/67)',
    statement:
      '$Ax=b$ es consistente si y sólo si $b$ está en el espacio columna de $A$ (Teorema 2.18). Si $x_0$ es solución particular de $Ax=b$ y $\\{v_1,\\dots,v_k\\}$ es base del espacio nulo de $A$, toda solución es $x = x_0 + c_1v_1 + \\dots + c_kv_k$ (Teorema 2.19).',
    simpleExplanation:
      'Un sistema tiene solución si $b$ es combinación lineal de las columnas de $A$, y su solución general se forma sumando una solución particular a cualquier vector del espacio nulo.',
    hypotheses: ['Sistema lineal $Ax = b$ consistente y base del espacio nulo de $A$.'],
    conclusion: 'Caracteriza la existencia y estructura completa de las soluciones de $Ax=b$.',
    whenToUse: 'Para escribir la solución general paramétrica de un sistema lineal.',
    example: '$x = x_0 + c_1v_1 + c_2v_2$.',
    commonErrors: 'Olvidar sumar la solución particular $x_0$ en sistemas no homogéneos.',
    relatedIds: ['teo-2-20', 'teo-2-23'],
    tags: ['teorema 2.18', 'teorema 2.19', 'espacio columna', 'espacio nulo', 'solucion general']
  },
  {
    id: 'teo-2-20',
    number: 'Teoremas 2.20, 2.21 y 2.22',
    title: 'Efecto de operaciones por renglón en espacios nulo, renglón y columna',
    type: 'Teorema',
    category: 'E',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 33-36 (Diap. 30-31/67)',
    statement:
      'Las operaciones elementales por renglón NO cambian el espacio nulo (Teorema 2.20) ni el espacio renglón (Teorema 2.21). Si $A$ y $B$ son equivalentes por renglones (Teorema 2.22), la independencia lineal y las bases formadas por columnas correspondientes se conservan entre $A$ y $B$.',
    simpleExplanation:
      'Reduciendo por renglones no cambias el espacio nulo ni el espacio renglón, y el patrón de independencia de las columnas se mantiene igual.',
    hypotheses: ['Matrices $A$ y $B$ equivalentes por renglones.'],
    conclusion: 'Conserva espacio nulo, espacio renglón y relaciones de independencia entre columnas.',
    whenToUse: 'Para justificar reducciones matriciales al estudiar espacios fundamentales.',
    example: 'Si las columnas 1 y 2 de $R$ son l.i., también lo son las columnas 1 y 2 de la matriz original $A$.',
    commonErrors: 'Creer que las operaciones por renglón conservan el espacio columna como conjunto (solo conservan las relaciones de independencia entre columnas).',
    relatedIds: ['teo-2-23', 'teo-2-24'],
    tags: ['teorema 2.20', 'teorema 2.21', 'teorema 2.22', 'espacio nulo', 'espacio renglon', 'espacio columna']
  },
  {
    id: 'teo-2-23',
    number: 'Teorema 2.23',
    title: 'Base para el espacio renglón y el espacio columna',
    type: 'Teorema',
    category: 'E',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 37 (Diap. 32/67)',
    statement:
      'Si una matriz $R$ está en forma escalonada, entonces los vectores renglón no nulos (con los $1$ principales) forman una base para el espacio renglón de $R$, y los vectores columna de la matriz original $A$ correspondientes a las columnas pivote forman una base para el espacio columna de $A$.',
    simpleExplanation:
      'Al escalonar una matriz $A$ hasta $R$: los renglones no nulos de $R$ son base del espacio renglón, mientras que las columnas originales de $A$ donde cayeron los pivotes son base del espacio columna.',
    hypotheses: ['$R$ es una forma escalonada obtenida de $A$ mediante operaciones elementales por renglón.'],
    conclusion: 'Proporciona bases explícitas para los espacios renglón y columna.',
    whenToUse: 'Cuando te piden hallar una base del espacio generado por un conjunto de vectores.',
    example: 'Si los pivotes de $R$ están en las columnas 1 y 3, entonces las columnas 1 y 3 de $A$ forman base del espacio columna de $A$.',
    commonErrors: 'Tomar las columnas pivote de $R$ en lugar de las columnas originales de $A$ (las operaciones de renglón cambian el espacio columna, Teorema 2.22).',
    relatedIds: ['teo-2-20', 'teo-2-24'],
    tags: ['teorema 2.23', 'base espacio renglon', 'base espacio columna', 'pivotes']
  },
  {
    id: 'teo-2-26',
    number: 'Teoremas 2.24, 2.25, 2.26 y 2.27',
    title: 'Rango, nulidad y Teorema de la Dimensión para matrices',
    type: 'Teorema',
    category: 'E',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 39-44 (Diap. 34-38/67)',
    statement:
      'El espacio renglón y el espacio columna tienen igual dimensión, llamada $\\operatorname{rango}(A)$ (Teorema 2.24); $\\dim(\\text{espacio nulo}(A)) = \\operatorname{nulidad}(A)$; $\\operatorname{rango}(A) = \\operatorname{rango}(A^T)$ (Teorema 2.25). Para $A$ de $m\\times n$: $\\operatorname{rango}(A) + \\operatorname{nulidad}(A) = n$ (Teorema 2.26), donde $\\operatorname{rango}(A)$ es el número de variables principales y $\\operatorname{nulidad}(A)$ el de parámetros de $Ax=0$ (Teorema 2.27).',
    simpleExplanation:
      'El número de columnas de una matriz se reparte exactamente entre las columnas con pivote (rango) y las variables libres o parámetros del sistema homogéneo (nulidad).',
    hypotheses: ['$A$ es una matriz de tamaño $m \\times n$.'],
    conclusion: '$\\operatorname{rango}(A) + \\operatorname{nulidad}(A) = n$.',
    whenToUse: 'Para calcular la dimensión del espacio nulo o el rango cuando ya conoces uno de los dos.',
    example: 'Si una matriz $4\\times 6$ tiene rango $4$, entonces su nulidad es $6 - 4 = 2$.',
    commonErrors: 'Igualar la suma al número de renglones $m$ en lugar del número de columnas $n$.',
    relatedIds: ['teo-2-23', 'teo-3-3'],
    tags: ['teorema 2.24', 'teorema 2.25', 'teorema 2.26', 'teorema 2.27', 'rango', 'nulidad', 'teorema de la dimension']
  },

  // --- F. PRODUCTO INTERIOR Y ORTOGONALIDAD (AL 3.pdf) ---
  {
    id: 'teo-2-28',
    number: 'Definición y Teorema 2.28',
    title: 'Producto interior, norma, distancia y propiedades algebraicas',
    type: 'Teorema',
    category: 'F',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 46-60 (Diap. 40-47/67)',
    statement:
      'Un producto interior real $\\langle u, v\\rangle$ satisface simetría, aditividad, homogeneidad escalar y positividad ($\\langle v,v\\rangle \\ge 0$, igual a $0$ ssi $v=0$). Norma: $\\|u\\| = \\langle u,u\\rangle^{1/2}$. Distancia: $d(u,v) = \\|u-v\\|$. Teorema 2.28: $\\langle 0,v\\rangle=0$, $\\langle u,v+w\\rangle=\\langle u,v\\rangle+\\langle u,w\\rangle$, $\\langle u,\\alpha v\\rangle=\\alpha\\langle u,v\\rangle$, y restas.',
    simpleExplanation:
      'Generaliza el producto punto a espacios con producto interior (como $\\mathbb{R}^n$, matrices con $\\operatorname{tr}(U^TV)$ o funciones con integral) y define longitud y distancia entre vectores.',
    hypotheses: ['$V$ es espacio vectorial real con producto interior y $\\alpha$ es escalar.'],
    conclusion: 'Permite operar con productos interiores, normas y distancias.',
    whenToUse: 'Al calcular longitudes, distancias o verificar axiomas de producto interior.',
    example: 'En $\\mathbb{R}^n$, el producto interior euclidiano es $u_1v_1 + \\dots + u_nv_n$.',
    commonErrors: 'Olvidar que el producto interior pondera o se define según el espacio dado.',
    relatedIds: ['teo-2-29', 'teo-2-30', 'teo-2-31'],
    tags: ['teorema 2.28', 'producto interior', 'norma', 'distancia', 'euclidiano']
  },
  {
    id: 'teo-2-29',
    number: 'Teorema 2.29, 2.30 y 2.31',
    title: 'Cauchy-Schwarz, propiedades de longitud y propiedades de distancia',
    type: 'Teorema',
    category: 'F',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 61-69 (Diap. 48-50/67)',
    statement:
      'Cauchy-Schwarz (Teorema 2.29): $|\\langle u,v\\rangle| \\le \\|u\\|\\|v\\|$. Longitud (Teorema 2.30): $\\|u\\|\\ge 0$, $\\|u\\|=0 \\iff u=0$, $\\|ku\\|=|k|\\|u\\|$, $\\|u+v\\|\\le \\|u\\|+\\|v\\|$. Distancia (Teorema 2.31): $d(u,v)\\ge 0$, $d(u,v)=0 \\iff u=v$, $d(u,v)=d(v,u)$ y desigualdad del triángulo.',
    simpleExplanation:
      'Establece las cotas y desigualdades fundamentales para longitudes y distancias: ninguna longitud es negativa, escalar por $k$ multiplica la norma por $|k|$, y la línea recta es el camino más corto.',
    hypotheses: ['$u, v, w$ en espacio vectorial real con producto interior y escalar $k$.'],
    conclusion: 'Garantiza las propiedades métricas de norma y distancia.',
    whenToUse: 'Para acotar normas, probar desigualdades o verificar propiedades de distancia.',
    example: '$\\|-3u\\| = |-3|\\|u\\| = 3\\|u\\|$.',
    commonErrors: 'Escribir $\\|ku\\| = k\\|u\\|$ sin valor absoluto $|k|$.',
    relatedIds: ['teo-2-28', 'teo-2-32'],
    tags: ['teorema 2.29', 'teorema 2.30', 'teorema 2.31', 'cauchy-schwarz', 'desigualdad triangulo']
  },
  {
    id: 'teo-2-32',
    number: 'Teoremas 2.32 y 2.33',
    title: 'Complementos ortogonales y relación con espacio nulo y renglón',
    type: 'Teorema',
    category: 'F',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 70-74 (Diap. 51-55/67)',
    statement:
      'Vectores son ortogonales si $\\langle u,v\\rangle = 0$. Para subespacio $W$ de dimensión finita (Teorema 2.32): $W^\\perp$ es subespacio, $W \\cap W^\\perp = \\{0\\}$ y $(W^\\perp)^\\perp = W$. Para $A$ de $m\\times n$ (Teorema 2.33): el espacio nulo y el espacio renglón de $A$ son complementos ortogonales en $\\mathbb{R}^n$, y $\\operatorname{Nul}(A^T)$ con $\\operatorname{Col}(A)$ en $\\mathbb{R}^m$.',
    simpleExplanation:
      'El conjunto $W^\\perp$ de todos los vectores perpendiculares a $W$ también forma un subespacio, y todo vector del espacio nulo de $A$ es perpendicular a cada renglón de $A$.',
    hypotheses: ['$W$ es subespacio de dimensión finita con producto interior; $A$ es de tamaño $m\\times n$.'],
    conclusion: 'Caracteriza $W^\\perp$ y la ortogonalidad entre espacios fundamentales de una matriz.',
    whenToUse: 'Al descomponer un espacio en subespacios ortogonales o relacionar soluciones de $Ax=0$ con los renglones de $A$.',
    example: 'En $\\mathbb{R}^3$, si $W$ es un plano por el origen, $W^\\perp$ es la recta normal perpendicular al plano.',
    commonErrors: 'Pensar que $W \\cup W^\\perp = V$ (en realidad todo vector es suma $w_1 + w_2$, pero la unión de dos subespacios no es todo $V$).',
    relatedIds: ['teo-2-38', 'teo-2-34'],
    tags: ['teorema 2.32', 'teorema 2.33', 'complemento ortogonal', 'ortogonal', 'espacio nulo']
  },
  {
    id: 'teo-2-34',
    number: 'Teorema 2.34',
    title: 'Proposiciones equivalentes (Tercera remasterización)',
    type: 'Teorema',
    category: 'F',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 75-93 (Diap. 56-57/67)',
    statement:
      'Si $A$ es una matriz $n\\times n$, son equivalentes: (1) $A$ es invertible; (2) $Ax=0$ solo tiene la solución trivial; (3) la forma escalonada reducida de $A$ es $I_n$; (4) $A$ es producto de matrices elementales; (5) $Ax=b$ es consistente para todo $b$; (6) $Ax=b$ tiene solución única para cada $b$; (7) $\\det(A)\\neq 0$; (8) $\\operatorname{Im}(T_A)=\\mathbb{R}^n$; (9) $T_A$ es uno a uno; (10-11) columnas y renglones de $A$ son l.i.; (12-14) columnas y renglones generan y forman base de $\\mathbb{R}^n$; (15) $\\operatorname{rango}(A)=n$; (16) $\\operatorname{nulidad}(A)=0$; (17-18) $N(A)^\\perp = \\mathbb{R}^n$ y $R(A)^\\perp = \\{0\\}$.',
    simpleExplanation:
      'Es el gran teorema unificador del curso: conecta casi todos los temas de Álgebra Lineal para matrices cuadradas. Si se cumple una sola de estas 18 afirmaciones, se cumplen todas automáticamente.',
    hypotheses: ['$A$ es una matriz cuadrada $n \\times n$.'],
    conclusion: 'Todas las 18 proposiciones son simultáneamente verdaderas o simultáneamente falsas.',
    whenToUse: 'Para conectar determinantes, sistemas, independencia lineal, rango, nulidad e invertibilidad en un solo paso.',
    example: 'Si compruebas que $\\operatorname{rango}(A) = n$ en una matriz cuadrada, sabes al instante que $\\det(A) \\neq 0$, que $A$ es invertible y que sus columnas forman base de $\\mathbb{R}^n$.',
    commonErrors: 'Intentar usar estas equivalencias en matrices rectangulares ($m \\neq n$).',
    relatedIds: ['teo-1-31', 'teo-2-14', 'teo-2-26'],
    tags: ['teorema 2.34', 'equivalentes', 'remasterizacion', 'invertible', 'rango', 'determinante']
  },
  {
    id: 'teo-2-35',
    number: 'Teoremas 2.35, 2.36 y 2.37',
    title: 'Bases ortonormales, fórmulas de coordenadas y ortogonalidad $\\implies$ l.i.',
    type: 'Teorema',
    category: 'F',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 95-98 (Diap. 59-62/67)',
    statement:
      'En una base ortonormal $S=\\{v_1,\\dots,v_n\\}$: $u = \\sum_{i=1}^n \\langle u,v_i\\rangle v_i$ (Teorema 2.35); norma, distancia y producto interior se calculan con las fórmulas euclidianas estándar en coordenadas de $S$ (Teorema 2.36). Todo conjunto ortogonal de vectores no nulos es linealmente independiente (Teorema 2.37).',
    simpleExplanation:
      'Las bases ortonormales simplifican enormemente los cálculos: las coordenadas salen directo con productos interiores y vectores perpendiculares no nulos siempre son independientes.',
    hypotheses: ['Conjunto ortogonal/ortonormal en espacio con producto interior.'],
    conclusion: 'Simplifica coordenadas, normas y garantiza independencia lineal.',
    whenToUse: 'Al trabajar con bases ortogonales u ortonormales.',
    example: 'Si $\\{u_1, u_2\\}$ es base ortonormal, $u = \\langle u, u_1\\rangle u_1 + \\langle u, u_2\\rangle u_2$.',
    commonErrors: 'Usar la fórmula de coordenadas simplificada con una base que no sea ortonormal.',
    relatedIds: ['teo-2-38', 'teo-2-40'],
    tags: ['teorema 2.35', 'teorema 2.36', 'teorema 2.37', 'base ortonormal', 'ortogonal']
  },
  {
    id: 'teo-2-38',
    number: 'Teoremas 2.38 y 2.39',
    title: 'Teorema de proyección ortogonal',
    type: 'Teorema',
    category: 'F',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 99-101 (Diap. 63-65/67)',
    statement:
      'Si $W$ es un subespacio de dimensión finita de $V$, todo $u\\in V$ se expresa de forma única como $u = w_1 + w_2$ con $w_1 = \\operatorname{proy}_W u \\in W$ y $w_2 = u - \\operatorname{proy}_W u \\in W^\\perp$. Si $\\{v_1,\\dots,v_r\\}$ es base ortogonal de $W$, entonces $\\operatorname{proy}_W u = \\sum_{i=1}^r \\frac{\\langle u, v_i\\rangle}{\\|v_i\\|^2}v_i$.',
    simpleExplanation:
      'Cualquier vector $u$ se puede descomponer en dos partes perpendiculares: su "sombra" sobre el subespacio $W$ y la parte perpendicular que sale de $W$.',
    hypotheses: ['$W$ es subespacio de dimensión finita y $\\{v_1,\\dots,v_r\\}$ es una base ortogonal (u ortonormal) de $W$.'],
    conclusion: 'Calcula exactamente la proyección ortogonal $\\operatorname{proy}_W u$.',
    whenToUse: 'Al proyectar vectores sobre rectas o planos, o como paso previo en Gram-Schmidt.',
    example: 'Si la base es ortonormal ($\\|v_i\\|=1$), la fórmula se simplifica a $\\sum \\langle u, v_i\\rangle v_i$.',
    commonErrors: 'Aplicar la fórmula de suma de proyecciones usando una base que NO sea ortogonal.',
    relatedIds: ['teo-2-32', 'teo-2-40'],
    tags: ['teorema 2.38', 'teorema 2.39', 'proyeccion ortogonal', 'sombra']
  },
  {
    id: 'teo-2-40',
    number: 'Teorema 2.40',
    title: 'Proceso de ortogonalización de Gram-Schmidt',
    type: 'Teorema',
    category: 'F',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 102-110 (Diap. 66-67/67)',
    statement:
      'Todo espacio diferente de cero de dimensión finita con producto interior tiene una base ortonormal. Dada una base $\\{v_1,\\dots,v_n\\}$, se construye $w_1 = v_1$, $w_k = v_k - \\sum_{j=1}^{k-1} \\frac{\\langle v_k, w_j\\rangle}{\\|w_j\\|^2}w_j$ y luego se normaliza $u_i = w_i / \\|w_i\\|$.',
    simpleExplanation:
      'Es una receta paso a paso para tomar cualquier base "inclinada" y convertirla en una base perfectamente perpendicular y con vectores de longitud 1 (ortonormal).',
    hypotheses: ['$\\mathcal{B}_1 = \\{v_1,\\dots,v_n\\}$ es una base de $V$.'],
    conclusion: 'Produce una base ortogonal $\\mathcal{B}_2 = \\{w_i\\}$ y una base ortonormal $\\mathcal{B}_3 = \\{u_i\\}$.',
    whenToUse: 'Cuando necesitas construir una base ortogonal u ortonormal a partir de vectores linealmente independientes.',
    example: 'Paso 1: $w_1 = v_1$. Paso 2: $w_2 = v_2 - \\frac{\\langle v_2, w_1\\rangle}{\\|w_1\\|^2}w_1$. Paso 3: dividir cada $w_i$ entre su norma $\\|w_i\\|$.',
    commonErrors: 'Proyectar $v_3$ sobre los vectores originales $v_1, v_2$ en lugar de proyectar sobre los ya ortogonalizados $w_1, w_2$.',
    relatedIds: ['teo-2-37', 'teo-2-38'],
    tags: ['teorema 2.40', 'gram-schmidt', 'ortonormal', 'ortogonalizacion']
  },

  // --- G. TRANSFORMACIONES LINEALES Y FORMAS BILINEALES (AL 4.pdf y AL 5.pdf) ---
  {
    id: 'def-trans-lineal',
    number: 'Definición y Teorema 3.1',
    title: 'Transformación lineal y propiedad del cero',
    type: 'Teorema',
    category: 'G',
    sourceFile: 'AL 4.pdf',
    sourcePage: 'Pág. 4-5 (Diap. 4-5/10)',
    statement:
      'Una función $T: V \\to W$ es transformación lineal si para todo $u,v \\in V$ y $c \\in \\mathbb{R}$: $T(u+v) = T(u) + T(v)$ y $T(cu) = cT(u)$. Si $T$ es lineal, entonces $T(0) = 0$.',
    simpleExplanation:
      'Una transformación lineal respeta la suma de vectores y el producto por escalares. Como consecuencia inmediata, siempre envía el vector cero del origen al vector cero del destino ($T(0)=0$).',
    hypotheses: ['$V$ y $W$ son espacios vectoriales y $T: V \\to W$ es una función.'],
    conclusion: 'Si $T(0) \\neq 0$, entonces $T$ NO es una transformación lineal.',
    whenToUse: 'Para demostrar si una función entre espacios vectoriales es lineal o descartarla rápidamente.',
    example: '$T(x,y) = (x+1, y)$ no es lineal porque $T(0,0) = (1,0) \\neq (0,0)$.',
    commonErrors: 'Creer que si $T(0) = 0$ entonces $T$ ya es lineal (falso: $T(x)=x^2$ cumple $T(0)=0$ pero no es lineal).',
    relatedIds: ['teo-3-2', 'teo-3-3'],
    tags: ['transformacion lineal', 'teorema 3.1', 'linealidad', 't(0)=0']
  },
  {
    id: 'teo-3-2',
    number: 'Teorema 3.2',
    title: 'Kernel (núcleo) e imagen de una transformación lineal',
    type: 'Teorema',
    category: 'G',
    sourceFile: 'AL 4.pdf',
    sourcePage: 'Pág. 6-7 (Diap. 6-7/10)',
    statement:
      'Sea $T: V \\to W$ una transformación lineal. Entonces: (a) $\\operatorname{Im}(T) = \\{w\\in W \\mid w = T(v)\\}$ es un subespacio de $W$; (b) $\\operatorname{Ker}(T) = \\{v\\in V \\mid T(v) = 0\\}$ es un subespacio de $V$.',
    simpleExplanation:
      'Los vectores que caen en cero al aplicar $T$ (el kernel) forman un subespacio en el espacio de salida, y todos los resultados posibles de $T$ (la imagen) forman un subespacio en el espacio de llegada.',
    hypotheses: ['$T: V \\to W$ es una transformación lineal.'],
    conclusion: '$\\operatorname{Ker}(T)$ es subespacio de $V$ e $\\operatorname{Im}(T)$ es subespacio de $W$.',
    whenToUse: 'Al analizar el núcleo y el recorrido de una transformación lineal.',
    example: 'Para $T_A(x) = Ax$, $\\operatorname{Ker}(T_A)$ coincide con el espacio nulo de $A$.',
    commonErrors: 'Confundir en qué espacio vive cada uno: $\\operatorname{Ker}(T) \\subseteq V$ e $\\operatorname{Im}(T) \\subseteq W$.',
    relatedIds: ['def-trans-lineal', 'teo-3-3'],
    tags: ['teorema 3.2', 'kernel', 'nucleo', 'imagen', 'subespacio']
  },
  {
    id: 'teo-3-3',
    number: 'Definición y Teorema 3.3',
    title: 'Teorema de las dimensiones e isomorfismos',
    type: 'Teorema',
    category: 'G',
    sourceFile: 'AL 4.pdf',
    sourcePage: 'Pág. 8-12 (Diap. 8-10/10)',
    statement:
      'Sea $T: V \\to W$ transformación lineal con $\\dim(V) = n$ y $\\dim(W) = m$. Rango $\\rho(T) = \\dim(\\operatorname{Im}(T))$ y nulidad $\\nu(T) = \\dim(\\operatorname{Ker}(T))$, cumpliendo $\\operatorname{rango}(T) + \\operatorname{nulidad}(T) = n$ (Teorema 3.3). $T$ es un isomorfismo si es inyectiva (uno a uno) y suprayectiva (sobre).',
    simpleExplanation:
      'La dimensión del espacio de salida $V$ se divide entre lo que sobrevive en la imagen (rango) y lo que se colapsa a cero en el núcleo (nulidad); si $T$ es uno a uno y sobre, es un isomorfismo.',
    hypotheses: ['$T: V \\to W$ es transformación lineal y $\\dim(V) = n$ es finita.'],
    conclusion: '$\\rho(T) + \\nu(T) = \\dim(V)$ y caracteriza cuándo $T$ es isomorfismo.',
    whenToUse: 'Para hallar la dimensión del núcleo o de la imagen, o verificar si $T$ es un isomorfismo.',
    example: 'Si $T: \\mathbb{R}^4 \\to \\mathbb{R}^3$ tiene $\\operatorname{nulidad}(T) = 1$, entonces $\\operatorname{rango}(T) = 4 - 1 = 3$ (es suprayectiva).',
    commonErrors: 'Sumar rango + nulidad igualándolo a $\\dim(W)$ en lugar de $\\dim(V)$.',
    relatedIds: ['teo-2-26', 'teo-3-2'],
    tags: ['teorema 3.3', 'rango', 'nulidad', 'isomorfismo', 'dimensiones']
  },
  {
    id: 'teo-4-1',
    number: 'Definición y Teorema 4.1',
    title: 'Formas cuadráticas y Teorema de los ejes principales',
    type: 'Teorema',
    category: 'G',
    sourceFile: 'AL 5.pdf',
    sourcePage: 'Pág. 4-6 (Diap. 4-6/6)',
    statement:
      'Una expresión cuadrática $ax^2 + bxy + cy^2 + dx + ey + f = 0$ se escribe como $X^TAX + [d\\; e]X + f = 0$ con $A = \\begin{pmatrix} a & b/2 \\\\ b/2 & c \\end{pmatrix}$. La rotación $X = PX\'$ elimina el término $xy$ si $P$ es ortogonal ($P^TAP = D$) con $\\det(P) = 1$, dando $\\lambda_1(x\')^2 + \\lambda_2(y\')^2 + [d\\; e]PX\' + f = 0$.',
    simpleExplanation:
      'Permite rotar los ejes coordenados mediante una matriz ortogonal de eigenvalores para eliminar el término mixto $xy$ de una cónica e identificar fácilmente si es una elipse, parábola o hipérbola.',
    hypotheses: ['$A$ es matriz simétrica asociada a la forma cuadrática.', '$P$ es ortogonal con $\\det(P)=1$ y $P^TAP = D$.'],
    conclusion: 'Elimina el término $xy$ transformando la ecuación a ejes principales.',
    whenToUse: 'Al rotar e identificar cónicas o diagonalizar formas cuadráticas.',
    example: 'En $5x^2 + 4xy + 2y^2 = 1$, la matriz simétrica asociada es $A = \\begin{pmatrix} 5 & 2 \\\\ 2 & 2 \\end{pmatrix}$.',
    commonErrors: 'Olvidar dividir entre $2$ el coeficiente $b$ del término $xy$ al construir la matriz simétrica $A$.',
    relatedIds: ['teo-1-19', 'teo-1-20'],
    tags: ['teorema 4.1', 'ejes principales', 'forma cuadratica', 'conica', 'matriz ortogonal']
  }
];

// ============================================================================
// 4. TEOREMAS QUE APARECEN EN EL CUADERNO DE CLASE PERO NO COMO FICHA EN LAS DIAPOSITIVAS
// ============================================================================
const CLASS_ONLY_ITEMS = [
  {
    id: 'clase-teo-1-1',
    insertAfter: 'def-hechos-ab',
    number: 'Sistema 2×2 (clase)',
    title: 'Sistema 2×2: el número $ad-bc$ decide el tipo de solución',
    type: 'Teorema',
    category: 'A',
    sourceFile: 'Cuaderno',
    sourcePage: 'Análisis cuantitativo (pág. 5-7 del cuaderno anterior)',
    statement:
      'Sea el sistema no homogéneo $ax + by = k_1$, $cx + dy = k_2$. Si $ad - bc \\neq 0$, el sistema tiene solución única $x = \\frac{dk_1 - bk_2}{ad - bc}$, $y = \\frac{ak_2 - ck_1}{ad - bc}$. Si $ad - bc = 0$ y $k_1d - k_2b \\neq 0$, no tiene solución (rectas paralelas). Si $ad - bc = 0$ y $k_1d - k_2b = 0$, tiene infinidad de soluciones (rectas coincidentes).',
    simpleExplanation:
      'Cada ecuación es una recta. Si las pendientes son distintas ($ad - bc \\neq 0$) se cortan en un solo punto; si son paralelas no se tocan; si son la misma recta comparten todos sus puntos.',
    hypotheses: ['Sistema de 2 ecuaciones lineales con 2 incógnitas.', 'Se usan los Hechos 1 y 2 (método de suma y resta).'],
    conclusion: 'El número $ad - bc$ (que después será $\\det(A)$) decide si hay solución única.',
    whenToUse: 'Para clasificar o resolver rápidamente un sistema $2\\times 2$.',
    example:
      'En $2x - 5y = 9$, $3x + 4y = 2$: $ad - bc = 8 + 15 = 23 \\neq 0$, así que tiene solución única.',
    commonErrors: 'Concluir “no tiene solución” solo porque $ad - bc = 0$ sin revisar $k_1d - k_2b$.',
    relatedIds: ['def-hechos-ab', 'def-clasificacion-sel', 'clase-teo-1-8', 'teo-1-24'],
    tags: ['teorema 1.1', 'sistema 2x2', 'ad-bc', 'rectas paralelas', 'solucion unica', 'suma y resta']
  },
  {
    id: 'clase-teo-1-3',
    insertAfter: 'def-mer',
    number: 'Equivalencia por renglones (clase)',
    title: 'Matrices equivalentes por renglones y transitividad',
    type: 'Teorema',
    category: 'A',
    sourceFile: 'Cuaderno',
    sourcePage: 'Después del Ej. 1.13 (pág. 11 del cuaderno)',
    statement:
      'Definición: dos matrices $A$ y $B$ del mismo tamaño son equivalentes por renglones ($A \\sim B$) si existe un número finito de operaciones elementales por renglón que las relacionen. Teorema: sean $A, B, C$ matrices del mismo tamaño; si $A \\sim B$ y $B \\sim C$, entonces $A \\sim C$.',
    simpleExplanation:
      'Si puedes llegar de $A$ a $B$ con operaciones de renglón, y de $B$ a $C$, entonces puedes llegar directamente de $A$ a $C$ juntando ambas cadenas de operaciones.',
    hypotheses: ['$A$, $B$ y $C$ son del mismo tamaño.', '$A \\sim B$ y $B \\sim C$.'],
    conclusion: '$A \\sim C$.',
    whenToUse: 'Para justificar que todos los pasos de Gauss-Jordan conservan el conjunto solución.',
    example: 'Si $A \\sim R$ (escalonada) y $R \\sim I$, entonces $A \\sim I$.',
    commonErrors: 'Hablar de equivalencia por renglones entre matrices de distinto tamaño.',
    relatedIds: ['def-ops-renglon', 'def-mer'],
    tags: ['teorema 1.3', 'equivalentes por renglones', 'transitividad', 'a~b']
  },
  {
    id: 'clase-teo-1-8',
    insertAfter: 'teo-1-5',
    number: 'Inversa 2×2 (clase)',
    title: 'Inversa de una matriz 2×2',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'Cuaderno',
    sourcePage: 'Pág. 31 del cuaderno',
    statement:
      'Si $A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$ y $|A| = ad - bc \\neq 0$, entonces $A$ es invertible y $A^{-1} = \\frac{1}{ad - bc}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$.',
    simpleExplanation:
      'Para invertir una $2\\times 2$: intercambia los elementos de la diagonal, cambia de signo los otros dos y divide todo entre $ad - bc$.',
    hypotheses: ['$A$ es $2\\times 2$.', '$ad - bc \\neq 0$.'],
    conclusion: '$A^{-1} = \\frac{1}{ad-bc}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$.',
    whenToUse: 'Siempre que necesites la inversa de una matriz $2\\times 2$.',
    example:
      'Para $A = \\begin{pmatrix} 8 & 5 \\\\ -11 & -7 \\end{pmatrix}$: $ad - bc = -56 + 55 = -1$, así $A^{-1} = \\begin{pmatrix} 7 & 5 \\\\ -11 & -8 \\end{pmatrix}$.',
    commonErrors: 'Cambiar de signo la diagonal principal en lugar de $b$ y $c$.',
    relatedIds: ['teo-1-5', 'teo-1-22', 'clase-teo-1-1'],
    tags: ['teorema 1.8', 'inversa 2x2', 'ad-bc', 'inversa']
  }
  ,
  {
    id: 'clase-teo-1-5',
    insertAfter: 'def-matriz-traza',
    number: 'Propiedades de la traza (clase)',
    title: 'Propiedades de la traza',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'Cuaderno',
    sourcePage: '30-SEP-26',
    statement:
      'Sean $A$ y $B$ matrices cuadradas del mismo tamaño y sea $k \\in \\mathbb{R}$. Entonces: (a) $\\operatorname{tr}(A+B) = \\operatorname{tr}(A) + \\operatorname{tr}(B)$; (b) $\\operatorname{tr}(kA) = k\\operatorname{tr}(A)$.',
    simpleExplanation:
      'La traza (suma de la diagonal) se reparte en sumas y saca los escalares, igual que una función lineal.',
    hypotheses: ['$A$ y $B$ cuadradas del mismo tamaño $n\\times n$.', '$k \\in \\mathbb{R}$.'],
    conclusion: 'La traza es lineal: $\\operatorname{tr}(A+B)=\\operatorname{tr}(A)+\\operatorname{tr}(B)$ y $\\operatorname{tr}(kA)=k\\operatorname{tr}(A)$.',
    whenToUse: 'Al calcular la traza de sumas o múltiplos de matrices sin construirlas.',
    example: 'Si $\\operatorname{tr}(A)=4$ y $\\operatorname{tr}(B)=-1$, entonces $\\operatorname{tr}(3A+B) = 12 - 1 = 11$.',
    commonErrors: 'Creer que $\\operatorname{tr}(AB) = \\operatorname{tr}(A)\\operatorname{tr}(B)$ (falso en general).',
    relatedIds: ['def-matriz-traza', 'teo-1-2'],
    tags: ['teorema 1.5', 'traza', 'tr(a+b)', 'tr(ka)']
  },
  {
    id: 'clase-teo-2-3',
    insertAfter: 'teo-1-19',
    number: 'AAᵀ y AᵀA simétricas (clase)',
    title: 'Los productos $AA^T$ y $A^TA$ son simétricos',
    type: 'Teorema',
    category: 'B',
    sourceFile: 'Cuaderno',
    sourcePage: '04-NOV-26',
    statement: 'Si $A$ es una matriz $m\\times n$, entonces $AA^T$ y $A^TA$ son simétricas.',
    simpleExplanation:
      'Multiplicar cualquier matriz (aunque sea rectangular) por su transpuesta, en cualquier orden, siempre da una matriz cuadrada simétrica.',
    hypotheses: ['$A$ es de tamaño $m\\times n$ (puede ser rectangular).'],
    conclusion: '$(AA^T)^T = AA^T$ (tamaño $m\\times m$) y $(A^TA)^T = A^TA$ (tamaño $n\\times n$).',
    whenToUse: 'Para justificar simetría sin calcular el producto.',
    example: 'Por el Teorema 1.12(c): $(AA^T)^T = (A^T)^T A^T = AA^T$.',
    commonErrors: 'Pensar que $AA^T = A^TA$: ni siquiera tienen el mismo tamaño si $m \\neq n$.',
    relatedIds: ['teo-1-9', 'teo-1-19'],
    tags: ['teorema 2.3', 'aat', 'ata', 'simetrica', 'transpuesta']
  },
  {
    id: 'clase-lu',
    insertAfter: 'teo-1-20',
    number: 'Factorización LU (clase)',
    title: 'Factorización LU',
    type: 'Definición',
    category: 'B',
    sourceFile: 'Cuaderno',
    sourcePage: '03-NOV-26',
    statement:
      'Si $A$ es $n\\times n$ y existen matrices elementales (sin intercambios de renglón) tales que $E_k\\cdots E_2E_1A = U$ con $U$ triangular superior, entonces $A = LU$ con $L = E_1^{-1}E_2^{-1}\\cdots E_k^{-1}$ triangular inferior.',
    simpleExplanation:
      'Se escalona $A$ guardando las operaciones; $U$ es la matriz escalonada y $L$ junta las operaciones inversas.',
    hypotheses: ['$A$ cuadrada que se puede escalonar sin intercambiar renglones.'],
    conclusion: '$A = LU$ con $L$ triangular inferior y $U$ triangular superior.',
    whenToUse: 'Cuando te piden factorizar $A$ o resolver varios sistemas con la misma $A$.',
    example: 'Comprobar siempre multiplicando $LU$ y verificando que da $A$.',
    commonErrors: 'Formar $L$ con las matrices elementales en lugar de sus inversas, o en el orden equivocado.',
    relatedIds: ['teo-1-13', 'teo-1-14', 'teo-1-18'],
    tags: ['factorizacion lu', 'lu', 'triangular inferior', 'triangular superior']
  },
  {
    id: 'clase-campos',
    insertAfter: 'teo-1-34',
    number: 'Campos (clase)',
    title: 'Campos de números',
    type: 'Definición',
    category: 'D',
    sourceFile: 'Cuaderno',
    sourcePage: '20-NOV-26',
    statement:
      'Un conjunto $F$ con dos operaciones binarias $+$ y $\\cdot$ es un campo si cumple los 11 axiomas: cerradura, conmutatividad, asociatividad y distributividad de ambas operaciones, existencia de $0$ y de inversos aditivos, existencia de $1 \\neq 0$ y de inversos multiplicativos para todo $a \\neq 0$. $\\mathbb{Q}$, $\\mathbb{R}$ y $\\mathbb{C}$ son campos.',
    simpleExplanation:
      'Un campo es un conjunto de “números” donde puedes sumar, restar, multiplicar y dividir (entre algo distinto de cero) sin salirte del conjunto.',
    hypotheses: ['Conjunto $F$ con dos operaciones binarias.'],
    conclusion: 'Los escalares de un espacio vectorial se toman de un campo $F$.',
    whenToUse: 'Al verificar si un conjunto con operaciones dadas es un campo (como en el E. 2.25).',
    example: '$\\mathbb{Z}$ no es campo: $2$ no tiene inverso multiplicativo en $\\mathbb{Z}$.',
    commonErrors: 'Olvidar verificar que exista el inverso multiplicativo de todo elemento distinto de cero.',
    relatedIds: ['def-espacio-vectorial'],
    tags: ['campo', 'campos de numeros', 'axiomas', 'q r c']
  },
  {
    id: 'clase-teo-2-21',
    insertAfter: 'teo-2-2',
    number: 'Subespacio cero (clase)',
    title: 'El espacio vectorial cero es subespacio de todo espacio vectorial',
    type: 'Teorema',
    category: 'D',
    sourceFile: 'Cuaderno',
    sourcePage: '25-NOV-26',
    statement:
      'Sea $V$ un espacio vectorial y $W = \\{\\vec{0}\\}$. Entonces $W$ es un subespacio de $V$. Subespacios importantes: en $\\mathbb{R}^2$: $\\{\\vec 0\\}$, rectas por el origen y $\\mathbb{R}^2$; en $\\mathbb{R}^3$: $\\{\\vec 0\\}$, rectas y planos por el origen y $\\mathbb{R}^3$.',
    simpleExplanation:
      'El conjunto que solo tiene al vector cero siempre es subespacio, porque $\\vec 0 + \\vec 0 = \\vec 0$ y $k\\vec 0 = \\vec 0$.',
    hypotheses: ['$V$ es un espacio vectorial.'],
    conclusion: '$\\{\\vec{0}\\}$ es subespacio de $V$ (por el Teorema 2.20).',
    whenToUse: 'Para listar los subespacios de $\\mathbb{R}^2$ o $\\mathbb{R}^3$.',
    example: 'Toda recta que pasa por el origen es subespacio de $\\mathbb{R}^2$ (E. 2.28).',
    commonErrors: 'Incluir rectas o planos que NO pasan por el origen.',
    relatedIds: ['teo-2-1', 'teo-2-2', 'teo-2-3'],
    tags: ['teorema 2.21', 'subespacio cero', 'rectas por el origen', 'planos por el origen']
  }
,
  {
    id: 'ax-campo',
    insertAfter: 'clase-campos',
    number: 'Axiomas de campo',
    title: 'Los 11 axiomas de un campo',
    type: 'Axioma',
    category: 'D',
    sourceFile: 'Cuaderno',
    sourcePage: '20-NOV-26',
    statement:
      'Sea $F$ un conjunto con dos operaciones, suma $+$ y producto $\\cdot$, y sean $a, b, c \\in F$. $F$ es un campo si se cumplen: (1) cerradura de la suma: $a + b \\in F$; (2) conmutatividad de la suma: $a + b = b + a$; (3) asociatividad de la suma: $a + (b + c) = (a + b) + c$; (4) neutro aditivo: existe $0 \\in F$ tal que $a + 0 = a$; (5) inverso aditivo: para cada $a$ existe $-a \\in F$ tal que $a + (-a) = 0$; (6) cerradura del producto: $a \\cdot b \\in F$; (7) conmutatividad del producto: $a \\cdot b = b \\cdot a$; (8) asociatividad del producto: $a \\cdot (b \\cdot c) = (a \\cdot b) \\cdot c$; (9) neutro multiplicativo: existe $1 \\in F$, $1 \\neq 0$, tal que $a \\cdot 1 = a$; (10) inverso multiplicativo: para cada $a \\neq 0$ existe $a^{-1} \\in F$ tal que $a \\cdot a^{-1} = 1$; (11) distributividad: $a \\cdot (b + c) = a \\cdot b + a \\cdot c$.',
    simpleExplanation:
      'Un campo es un conjunto de números donde puedes sumar, restar, multiplicar y dividir (entre algo distinto de cero) sin salirte del conjunto, con las reglas de siempre.',
    hypotheses: ['$F$ es un conjunto con dos operaciones binarias, suma y producto.'],
    conclusion: 'Si se cumplen los 11 axiomas, $F$ es un campo y sus elementos pueden usarse como escalares de un espacio vectorial.',
    whenToUse: 'Para verificar si un conjunto con operaciones dadas es un campo, o para justificar un paso algebraico con escalares.',
    example: '$\\mathbb{Q}$, $\\mathbb{R}$ y $\\mathbb{C}$ son campos. $\\mathbb{Z}$ no lo es: falla el axioma (10), porque $2$ no tiene inverso multiplicativo en $\\mathbb{Z}$.',
    commonErrors: 'Olvidar que el inverso multiplicativo solo se pide para elementos distintos de cero, o que debe cumplirse $1 \\neq 0$.',
    relatedIds: ['clase-campos', 'ax-espacio-vectorial', 'def-espacio-vectorial'],
    tags: ['axiomas', 'axiomas de campo', 'campo', 'neutro', 'inverso', 'distributiva', 'cerradura']
  },
  {
    id: 'ax-espacio-vectorial',
    insertAfter: 'def-espacio-vectorial',
    number: 'Axiomas de espacio vectorial',
    title: 'Los 10 axiomas de un espacio vectorial',
    type: 'Axioma',
    category: 'D',
    sourceFile: 'AL 2.pdf',
    sourcePage: 'Pág. 33-34 (Diap. 22-23/40)',
    statement:
      'Sean $V$ un conjunto de objetos y $F$ un campo, con dos operaciones: la suma de vectores $\\oplus : V \\times V \\to V$ y la multiplicación por escalar $\\odot : F \\times V \\to V$. Sean $\\vec{u}, \\vec{v}, \\vec{w} \\in V$ y $\\alpha, \\beta \\in F$. Entonces se cumple: (1) si $\\vec{u} \\in V$ y $\\vec{v} \\in V$, entonces $\\vec{u} \\oplus \\vec{v} \\in V$; (2) $\\vec{u} \\oplus \\vec{v} = \\vec{v} \\oplus \\vec{u}$; (3) $\\vec{u} \\oplus (\\vec{v} \\oplus \\vec{w}) = (\\vec{u} \\oplus \\vec{v}) \\oplus \\vec{w}$; (4) existe $\\vec{0} \\in V$ tal que $\\vec{0} \\oplus \\vec{u} = \\vec{u}$ para toda $\\vec{u} \\in V$; (5) para cada $\\vec{u} \\in V$ existe $-\\vec{u} \\in V$ tal que $\\vec{u} \\oplus (-\\vec{u}) = \\vec{0}$; (6) si $\\vec{u} \\in V$ y $\\alpha \\in F$, entonces $\\alpha \\odot \\vec{u} \\in V$; (7) $\\alpha \\odot (\\vec{u} \\oplus \\vec{v}) = \\alpha \\odot \\vec{u} \\oplus \\alpha \\odot \\vec{v}$; (8) $(\\alpha + \\beta) \\odot \\vec{u} = \\alpha \\odot \\vec{u} \\oplus \\beta \\odot \\vec{u}$; (9) $\\alpha \\odot (\\beta \\odot \\vec{u}) = (\\alpha \\cdot \\beta) \\odot \\vec{u}$; (10) $1 \\odot \\vec{u} = \\vec{u}$. Si el conjunto $V$ satisface estos diez axiomas, decimos que es un espacio vectorial y sus elementos se llaman vectores.',
    simpleExplanation:
      'Los axiomas (1) a (5) son reglas de la suma: no te sales de $V$, el orden no importa, existe el cero y existe el opuesto. Los axiomas (6) a (10) son reglas del producto por escalar: no te sales de $V$, se distribuye, se asocia y multiplicar por $1$ no cambia nada.',
    hypotheses: ['$V$ es un conjunto no vacío con una suma $\\oplus$ y un producto por escalar $\\odot$ definidos.', '$F$ es un campo (casi siempre $F = \\mathbb{R}$).'],
    conclusion: 'Si se cumplen los 10 axiomas, $V$ es un espacio vectorial; si falla uno solo, no lo es.',
    whenToUse: 'Cuando te dan operaciones “raras” (por ejemplo $k \\odot (x, y) = (0, ky)$) y te preguntan si $V$ es un espacio vectorial: revisa los 10 axiomas uno por uno.',
    example: 'En $\\mathbb{R}^2$ con $(x_1, y_1) \\oplus (x_2, y_2) = (x_1 + x_2, y_1 + y_2)$ y $k \\odot (x, y) = (0, ky)$ falla el axioma (10): $1 \\odot (3, 5) = (0, 5) \\neq (3, 5)$, así que no es espacio vectorial.',
    commonErrors: 'Revisar solo la cerradura y olvidar los axiomas (4), (5) y (10), que son los que más fallan con operaciones modificadas.',
    relatedIds: ['def-espacio-vectorial', 'teo-2-1', 'teo-2-2', 'ax-campo'],
    tags: ['axiomas', 'axiomas de espacio vectorial', '10 axiomas', 'espacio vectorial', 'cerradura', 'vector cero', 'inverso aditivo']
  },
  {
    id: 'ax-producto-interior',
    insertAfter: 'teo-2-26',
    number: 'Axiomas de producto interior',
    title: 'Los 4 axiomas de un producto interior',
    type: 'Axioma',
    category: 'F',
    sourceFile: 'AL 3.pdf',
    sourcePage: 'Pág. 46 (Diap. 40/67)',
    statement:
      'Un producto interior en un espacio vectorial real $V$ es una función que asocia un número real $\\langle \\vec{u}, \\vec{v} \\rangle$ con cada par de vectores $\\vec{u}, \\vec{v} \\in V$, de tal modo que para todos los vectores $\\vec{u}, \\vec{v}, \\vec{w} \\in V$ y todo escalar $k$ se cumple: (1) simetría: $\\langle \\vec{u}, \\vec{v} \\rangle = \\langle \\vec{v}, \\vec{u} \\rangle$; (2) aditividad: $\\langle \\vec{u} + \\vec{v}, \\vec{w} \\rangle = \\langle \\vec{u}, \\vec{w} \\rangle + \\langle \\vec{v}, \\vec{w} \\rangle$; (3) homogeneidad: $\\langle k\\vec{u}, \\vec{v} \\rangle = k\\langle \\vec{u}, \\vec{v} \\rangle$; (4) positividad: $\\langle \\vec{v}, \\vec{v} \\rangle \\geq 0$, y $\\langle \\vec{v}, \\vec{v} \\rangle = 0$ si y sólo si $\\vec{v} = \\vec{0}$. Un espacio vectorial real con producto interior se llama espacio real con producto interior.',
    simpleExplanation:
      'Un producto interior es una forma de “multiplicar” dos vectores para obtener un número, que se comporta como el producto punto: no importa el orden, se reparte en sumas, saca escalares y un vector consigo mismo nunca da negativo.',
    hypotheses: ['$V$ es un espacio vectorial real.', '$\\langle \\cdot, \\cdot \\rangle$ asigna un número real a cada par de vectores.'],
    conclusion: 'Si se cumplen los 4 axiomas, $\\langle \\cdot, \\cdot \\rangle$ es un producto interior y se pueden definir norma, distancia y ortogonalidad.',
    whenToUse: 'Para verificar si una fórmula como $\\langle \\vec{u}, \\vec{v} \\rangle = 3u_1v_1 + 2u_2v_2$ es un producto interior.',
    example: 'El producto interior euclidiano $\\langle \\vec{u}, \\vec{v} \\rangle = u_1v_1 + \\dots + u_nv_n$ cumple los 4 axiomas; también el ponderado $w_1u_1v_1 + \\dots + w_nu_nv_n$ con pesos $w_i > 0$.',
    commonErrors: 'Olvidar revisar la segunda parte del axioma (4): $\\langle \\vec{v}, \\vec{v} \\rangle = 0$ solo cuando $\\vec{v} = \\vec{0}$ (con un peso negativo o cero falla).',
    relatedIds: ['teo-2-28', 'teo-2-29', 'ax-espacio-vectorial'],
    tags: ['axiomas', 'axiomas de producto interior', 'producto interior', 'simetria', 'aditividad', 'homogeneidad', 'positividad']
  }
,
  {
    id: 'clase-bases-canonicas',
    insertAfter: 'def-base-dimension',
    number: 'Bases canónicas (clase)',
    title: 'Bases canónicas de algunos espacios vectoriales',
    type: 'Definición',
    category: 'E',
    sourceFile: 'Cuaderno',
    sourcePage: 'Pizarrón 08-DIC-26',
    statement:
      'Bases canónicas: (1) $V = \\mathbb{R}^2$: $\\mathcal{B} = \\{(1,0), (0,1)\\}$, $\\dim(\\mathbb{R}^2) = 2$; (2) $V = \\mathbb{R}^3$: $\\mathcal{B} = \\{(1,0,0), (0,1,0), (0,0,1)\\}$, $\\dim(\\mathbb{R}^3) = 3$; (3) $V = \\mathbb{R}^n$: $\\mathcal{B} = \\{(1,0,\\dots,0), (0,1,\\dots,0), \\dots, (0,0,\\dots,1)\\}$, $\\dim(\\mathbb{R}^n) = n$; (4) $V = M_{2\\times 2}(\\mathbb{R})$: $\\mathcal{B} = \\left\\{\\begin{pmatrix} 1 & 0 \\\\ 0 & 0 \\end{pmatrix}, \\begin{pmatrix} 0 & 1 \\\\ 0 & 0 \\end{pmatrix}, \\begin{pmatrix} 0 & 0 \\\\ 1 & 0 \\end{pmatrix}, \\begin{pmatrix} 0 & 0 \\\\ 0 & 1 \\end{pmatrix}\\right\\}$, $\\dim(M_{2\\times 2}) = 4$; (5) $V = P_2$: $\\mathcal{B} = \\{1, x, x^2\\}$, $\\dim(P_2) = 3$; (6) $V = P_n$: $\\mathcal{B} = \\{1, x, x^2, \\dots, x^n\\}$, $\\dim(P_n) = n + 1$. El espacio vectorial cero se define de dimensión igual a cero.',
    simpleExplanation:
      'Son las bases “más sencillas” de cada espacio: vectores con un solo $1$ y lo demás ceros, matrices con un solo $1$, o las potencias $1, x, x^2, \\dots$. Contarlas te da la dimensión.',
    hypotheses: ['Espacios vectoriales usuales: $\\mathbb{R}^n$, $M_{m\\times n}$ y $P_n$.'],
    conclusion: 'Permite conocer de inmediato la dimensión de los espacios más comunes.',
    whenToUse: 'Cuando necesitas la dimensión de un espacio para aplicar el teorema práctico de bases.',
    example: 'Como $\\dim(P_2) = 3$, tres polinomios l.i. de $P_2$ ya forman una base de $P_2$.',
    commonErrors: 'Decir que $\\dim(P_n) = n$: la base $\\{1, x, \\dots, x^n\\}$ tiene $n + 1$ elementos.',
    relatedIds: ['def-base-dimension', 'teo-2-14'],
    tags: ['bases canonicas', 'base canonica', 'dimension', 'dim(pn)', 'dim(rn)', 'm2x2']
  },
  {
    id: 'clase-coordenadas',
    insertAfter: 'clase-bases-canonicas',
    number: 'Coordenadas (clase)',
    title: 'Representación de un vector y matriz de coordenadas',
    type: 'Definición',
    category: 'E',
    sourceFile: 'Cuaderno',
    sourcePage: 'Pizarrón 08-DIC-26',
    statement:
      'Sea $V$ un espacio vectorial y sea $\\mathcal{B} = \\{\\vec{v}_1, \\vec{v}_2, \\dots, \\vec{v}_n\\}$ una base de $V$. Si $\\vec{v} \\in V$, entonces la representación del vector $\\vec{v}$ con respecto a la base $\\mathcal{B}$ es $\\vec{v} = \\alpha_1\\vec{v}_1 + \\alpha_2\\vec{v}_2 + \\dots + \\alpha_n\\vec{v}_n$. La matriz de coordenadas del vector $\\vec{v}$ con respecto a la base $\\mathcal{B}$ se denota $[\\vec{v}]_{\\mathcal{B}}$ y es $[\\vec{v}]_{\\mathcal{B}} = \\begin{pmatrix} \\alpha_1 \\\\ \\alpha_2 \\\\ \\vdots \\\\ \\alpha_n \\end{pmatrix}$.',
    simpleExplanation:
      'Las coordenadas de un vector en una base son los números que usas para “armarlo” con los vectores de esa base, escritos en una columna.',
    hypotheses: ['$\\mathcal{B}$ es una base de $V$ y $\\vec{v} \\in V$.'],
    conclusion: 'Cada vector queda descrito por su columna de coordenadas $[\\vec{v}]_{\\mathcal{B}}$.',
    whenToUse: 'Antes de hacer un cambio de base o al trabajar con polinomios y matrices como si fueran vectores de $\\mathbb{R}^n$.',
    example: 'En $P_2$ con $\\mathcal{B} = \\{1, x, x^2\\}$, el polinomio $3 - 2x + 5x^2$ tiene $[p]_{\\mathcal{B}} = \\begin{pmatrix} 3 \\\\ -2 \\\\ 5 \\end{pmatrix}$.',
    commonErrors: 'Cambiar el orden de los vectores de la base: el orden de $\\mathcal{B}$ decide el orden de las coordenadas.',
    relatedIds: ['teo-2-10', 'teo-2-17'],
    tags: ['coordenadas', 'matriz de coordenadas', 'representacion', '[v]_b', 'base']
  },
  {
    id: 'clase-espacios-fundamentales',
    insertAfter: 'teo-2-17',
    number: 'Espacios renglón, columna y nulo (clase)',
    title: 'Espacio renglón, espacio columna y espacio nulo de una matriz',
    type: 'Definición',
    category: 'E',
    sourceFile: 'Cuaderno',
    sourcePage: 'Pizarrón 06 y 08-DIC-26',
    statement:
      'Sea $A$ una matriz $m\\times n$ con renglones $\\vec{r}_1, \\dots, \\vec{r}_m$ y columnas $\\vec{c}_1, \\dots, \\vec{c}_n$. El espacio renglón de $A$ es $ER(A) = \\mathcal{L}\\{\\vec{r}_1, \\dots, \\vec{r}_m\\}$, subespacio de $\\mathbb{R}^n$. El espacio columna de $A$ es $EC(A) = \\{\\vec{c} \\in \\mathbb{R}^m \\mid \\vec{c} = \\alpha_1\\vec{c}_1 + \\dots + \\alpha_n\\vec{c}_n\\}$, subespacio de $\\mathbb{R}^m$. El espacio nulo de $A$ es $EN(A) = \\{\\vec{x} \\in \\mathbb{R}^n \\mid A\\vec{x} = \\vec{0}\\}$.',
    simpleExplanation:
      'El espacio renglón son todas las combinaciones de los renglones, el espacio columna todas las combinaciones de las columnas, y el espacio nulo todas las soluciones de $A\\vec{x} = \\vec{0}$.',
    hypotheses: ['$A$ es una matriz de tamaño $m\\times n$.'],
    conclusion: 'Son los tres espacios fundamentales de $A$; con Gauss-Jordan se obtienen una base y la dimensión de cada uno.',
    whenToUse: 'Cuando te piden describir $ER(A)$, $EC(A)$ o $EN(A)$, una base de cada uno y su dimensión.',
    example: 'Para $A = \\begin{pmatrix} -3 & 5 & -1 \\\\ 2 & -2 & 6 \\\\ -5 & 9 & 1 \\end{pmatrix}$ (E. 2.47): $\\dim(EC(A)) = 2$ y $EN(A)$ tiene base $\\{(-7, -4, 1)\\}$, así que $\\dim(EN(A)) = 1$.',
    commonErrors: 'Confundir dónde vive cada espacio: $ER(A)$ y $EN(A)$ están en $\\mathbb{R}^n$, pero $EC(A)$ está en $\\mathbb{R}^m$.',
    relatedIds: ['teo-2-18', 'teo-2-20', 'teo-2-23', 'teo-2-26'],
    tags: ['espacio renglon', 'espacio columna', 'espacio nulo', 'er(a)', 'ec(a)', 'en(a)', 'espacios fundamentales']
  },
  {
    id: 'clase-ortogonales',
    insertAfter: 'teo-2-29',
    number: 'Vectores ortogonales (clase)',
    title: 'Vectores ortogonales, base ortogonal y base ortonormal',
    type: 'Definición',
    category: 'F',
    sourceFile: 'Cuaderno',
    sourcePage: 'Pizarrón 09-DIC-26',
    statement:
      'Dos vectores $\\vec{u}$ y $\\vec{v}$ se dice que son ortogonales o perpendiculares si $\\langle \\vec{u}, \\vec{v} \\rangle = 0$. Una base cuyos vectores son ortogonales entre sí es una base ortogonal. Si además cada vector tiene norma $1$, la base es ortonormal.',
    simpleExplanation:
      'Dos vectores son perpendiculares cuando su producto interior da cero. Una base ortonormal tiene vectores perpendiculares entre sí y todos de longitud $1$.',
    hypotheses: ['$V$ es un espacio vectorial con producto interior.'],
    conclusion: 'Define cuándo una base es ortogonal u ortonormal.',
    whenToUse: 'Para revisar si una base es ortogonal u ortonormal, o como paso de Gram-Schmidt.',
    example: '$(1, 2)$ y $(-2, 1)$ son ortogonales en $\\mathbb{R}^2$ porque $(1)(-2) + (2)(1) = 0$.',
    commonErrors: 'Llamar ortonormal a una base que solo es ortogonal: falta dividir cada vector entre su norma.',
    relatedIds: ['ax-producto-interior', 'teo-2-35', 'teo-2-40'],
    tags: ['ortogonal', 'ortogonales', 'perpendiculares', 'base ortogonal', 'base ortonormal']
  }
];

// Base completa en el ORDEN DE LAS DIAPOSITIVAS (AL 1 → AL 5)
const SLIDE_ORDERED = (() => {
  const list = [...KNOWLEDGE_BASE];
  CLASS_ONLY_ITEMS.forEach((item) => {
    const idx = list.findIndex((k) => k.id === item.insertAfter);
    list.splice(idx === -1 ? list.length : idx + 1, 0, item);
  });
  return list;
})();

// ============================================================================
// 5. ORDEN DE CLASE (según el cuaderno "Álgebra Lineal")
//    Para actualizarlo con apuntes nuevos solo agrega/reordena entradas aquí.
//    classNumber = numeración que usa el profesor en clase.
// ============================================================================
const CLASS_ORDER = [
  // ---- Capítulo 1 ----
  { id: 'def-hechos-ab', classNumber: 'Hechos 1 y 2' },
  { id: 'def-notacion-sel', classNumber: 'Notación (EFT, EFA)' },
  { id: 'def-ops-renglon', classNumber: 'Operaciones elementales' },
  { id: 'def-mer', classNumber: 'Gauss-Jordan' },
  { id: 'clase-teo-1-1', classNumber: 'Teorema 1.1' },

  { id: 'def-clasificacion-sel', classNumber: 'Teorema 1.2', note: 'En tu cuaderno: Teorema 1.2 (11-SEP-26). En el cuaderno anterior aparecía solo como “Teorema 1”.' },
  { id: 'clase-teo-1-3', classNumber: 'Teorema 1.3' },
  { id: 'teo-1-1', classNumber: 'Teorema 1.4' },
  { id: 'def-matriz-traza', classNumber: 'Definición (álgebra de matrices)' },
  { id: 'clase-teo-1-5', classNumber: 'Teorema 1.5' },
  {
    id: 'teo-1-2',
    classNumber: 'Teorema 1.6',
    note: 'En clase se demostró A(BC) = (AB)C como Teorema 1.6; en otras partes del cuaderno se cita como “TH 1.5(c)”.'
  },
  { id: 'teo-1-3', classNumber: 'Matriz cero (diap. vista en clase)' },
  { id: 'teo-1-4', classNumber: 'Matriz identidad (diap. vista en clase)' },
  { id: 'teo-1-5', classNumber: 'Teorema 1.7' },
  { id: 'clase-teo-1-8', classNumber: 'Teorema 1.8' },
  { id: 'teo-1-6', classNumber: 'Teorema 1.9' },
  { id: 'teo-1-7', classNumber: 'Teorema 1.10' },
  { id: 'teo-1-8', classNumber: 'Teorema 1.11 (del hallazgo)' },
  { id: 'teo-1-9', classNumber: 'Teorema 1.12' },
  { id: 'teo-1-12', classNumber: 'Teorema 1.13' },
  { id: 'teo-1-10', classNumber: 'Teorema 1.14' },
  { id: 'teo-1-13', classNumber: 'Teorema 1.15' },
  { id: 'teo-1-14', classNumber: 'Teorema 1.16', note: 'En el cuaderno (16-OCT-26) quedó rotulado como “Teorema 1.6”, pero va entre el 1.15 y el 1.17.' },
  { id: 'teo-1-15', classNumber: 'Teorema 1.17' },
  { id: 'teo-1-16', classNumber: 'Teorema 1.18' },
  // ---- Capítulo 2 (numeración de clase; distinta a la de las diapositivas) ----
  { id: 'def-diag-triang', classNumber: 'Definición (diagonales y triangulares)' },
  { id: 'teo-1-18', classNumber: 'Teorema 2.1' },
  { id: 'teo-1-19', classNumber: 'Teorema 2.2' },
  { id: 'clase-teo-2-3', classNumber: 'Teorema 2.3' },
  { id: 'teo-1-20', classNumber: 'Teorema 2.4' },
  { id: 'clase-lu', classNumber: 'Factorización LU' },
  { id: 'def-cofactor-adjunta', classNumber: 'Definición (menor y cofactor)' },
  {
    id: 'teo-1-21',
    classNumber: 'Teorema 2.5',
    inferred: true,
    note: 'El Teorema 2.5 no está escrito en el cuaderno (la clase del 06-NOV-26 dice solo “VIDEO”). Por su posición entre la definición de cofactor y el Teorema 2.6, lo más probable es que sea este.'
  },
  { id: 'teo-1-22', classNumber: 'Teorema 2.6' },
  { id: 'teo-1-24', classNumber: 'Teorema 2.7 (Cramer)' },
  { id: 'teo-1-23', classNumber: 'Teorema 2.8' },
  { id: 'teo-1-25', classNumber: 'Teorema 2.9' },
  { id: 'teo-1-26', classNumber: 'Teorema 2.10' },
  { id: 'teo-1-27', classNumber: 'Teoremas 2.11 y 2.14' },
  { id: 'teo-1-28', classNumber: 'Teorema 2.12' },
  { id: 'teo-1-29', classNumber: 'Teorema 2.13', note: 'En el cuaderno (12-NOV-26) quedó rotulado como “Teorema 2.3”, pero va entre el 2.12 y el 2.14.' },
  { id: 'teo-1-31', classNumber: 'Teorema 2.15' },
  { id: 'teo-1-33', classNumber: 'Teorema 2.16' },
  { id: 'teo-1-32', classNumber: 'Teorema 2.17' },
  { id: 'teo-1-34', classNumber: 'Teorema 2.18' },
  { id: 'clase-campos', classNumber: 'Campos de números' },
  { id: 'ax-campo', classNumber: 'Axiomas de campo' },
  { id: 'def-espacio-vectorial', classNumber: 'Espacios vectoriales' },
  { id: 'ax-espacio-vectorial', classNumber: 'Axiomas de espacio vectorial' },
  { id: 'teo-2-1', classNumber: 'Teorema 2.19' },
  { id: 'teo-2-2', classNumber: 'Teorema 2.20' },
  { id: 'clase-teo-2-21', classNumber: 'Teorema 2.21' },
  { id: 'teo-2-3', classNumber: 'Teorema 2.22' },
  {
    id: 'teo-2-4',
    classNumber: 'Teoremas 2.23 y 2.24',
    note: 'En clase (01 y 02-DIC-26): el Teorema 2.23 dice que el espacio generado L(S) es un subespacio de V y que es el subespacio más pequeño que contiene a los vectores de S; el Teorema 2.24 dice que L(S) = L(S′) si y sólo si cada vector de S es combinación lineal de los de S′ y viceversa.'
  },
  {
    id: 'teo-2-7',
    classNumber: 'Teorema 2.25',
    note: 'En el cuaderno (04-DIC-26) quedó rotulado como “Teorema 2.35”, pero va entre el 2.24 y el 2.26.'
  },
  { id: 'teo-2-8', classNumber: 'Teorema 2.26' },
  { id: 'teo-2-6', classNumber: 'Teorema 2.27' },
  { id: 'def-base-dimension', classNumber: 'Definición (base y dimensión)' },
  { id: 'clase-bases-canonicas', classNumber: 'Bases canónicas' },
  { id: 'clase-coordenadas', classNumber: 'Definición (coordenadas)' },
  { id: 'teo-2-10', classNumber: 'Teorema 2.28' },
  {
    id: 'teo-2-17',
    classNumber: 'Teorema 2.29',
    note: 'En clase (08-DIC-26) primero se definió la matriz de cambio de base P de B₁ a B₂ (y Q de B₂ a B₁); el Teorema 2.29 dice que PQ = I. También se vio que P se obtiene reduciendo [B₂ | B₁].'
  },
  { id: 'clase-espacios-fundamentales', classNumber: 'Definición (espacios renglón, columna y nulo)' },
  {
    id: 'teo-2-26',
    classNumber: 'Teorema 2.30',
    note: 'En clase se definió el rango de A como la dimensión común del espacio renglón y el espacio columna, ρ(A), y la nulidad como la dimensión del espacio nulo, ν(A). El Teorema 2.30 es ρ(A) + ν(A) = n.'
  },
  { id: 'def-trans-lineal', classNumber: 'Definición (transformación lineal)' },
  {
    id: 'teo-3-2',
    classNumber: 'Teorema 2.31',
    note: 'En clase (09-DIC-26) primero se definieron la imagen Im(T) y el núcleo o kernel Ker(T); el Teorema 2.31 dice que Im(T) es subespacio de W y Ker(T) es subespacio de V.'
  },
  {
    id: 'teo-3-3',
    classNumber: 'Teorema 2.32',
    note: 'En clase: si dim(V) es finita, dim(Im(T)) + dim(Ker(T)) = dim(V); con rango ρ(T) = dim(Im(T)) y nulidad ν(T) = dim(Ker(T)) queda ρ(T) + ν(T) = dim(V).'
  },
  { id: 'ax-producto-interior', classNumber: 'Definición (producto interior)' },
  { id: 'teo-2-28', classNumber: 'Definición (norma y distancia)' },
  { id: 'clase-ortogonales', classNumber: 'Definición (vectores ortogonales)' },
  { id: 'teo-2-40', classNumber: 'Teorema 3.1 (Gram-Schmidt)' }
];

const CLASS_INFO = Object.fromEntries(CLASS_ORDER.map((c, i) => [c.id, { ...c, position: i }]));

const CLASS_ORDERED = (() => {
  const seen = CLASS_ORDER.map((c) => SLIDE_ORDERED.find((k) => k.id === c.id)).filter(Boolean);
  const pending = SLIDE_ORDERED.filter((k) => !CLASS_INFO[k.id]);
  return { seen, pending };
})();

const TYPE_FILTERS = [
  { id: 'ALL', label: 'Todo' },
  { id: 'Teorema', label: 'Teoremas' },
  { id: 'Definición', label: 'Definiciones' },
  { id: 'Axioma', label: 'Axiomas' }
];

const DOCUMENTS = [
  { id: 'ALL', label: 'Todos' },
  { id: 'AL 1.pdf', label: 'AL 1' },
  { id: 'AL 2.pdf', label: 'AL 2' },
  { id: 'AL 3.pdf', label: 'AL 3' },
  { id: 'AL 4.pdf', label: 'AL 4' },
  { id: 'AL 5.pdf', label: 'AL 5' },
  { id: 'Cuaderno', label: 'Vistos en clase' }
];


// ============================================================================
// 6. BÚSQUEDA (sin acentos, sin LaTeX y con números exactos: 1.3 ≠ 1.31)
// ============================================================================
const normalize = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\\(operatorname|mathcal|mathbb|vec|frac|begin|end|pmatrix|left|right)/g, ' ')
    .replace(/[{}$\\]/g, ' ')
    .toLowerCase();

// ============================================================================
// ENUNCIADOS DESGLOSADOS: separa oraciones, incisos (1)(2)… / (a)(b)… y
// listas de fórmulas para que se lean como en la libreta y las diapositivas.
// ============================================================================
const MARKER_RE = /(^|\s)\((\d+(?:-\d+)?|[a-h])\)\s+/g;

function protectMath(text) {
  const math = [];
  const safe = String(text || '').replace(/\$\$[\s\S]*?\$\$|\$[^$\n]+?\$/g, (m) => {
    math.push(m);
    return `\u0001${math.length - 1}\u0001`;
  });
  const restore = (s) => s.replace(/\u0001(\d+)\u0001/g, (_, i) => math[Number(i)]);
  return { safe, restore };
}

function parseStatement(text) {
  const { safe, restore } = protectMath(text);
  // 1) Oraciones: punto/dos puntos + espacio + mayúscula o inciso
  const sentences = safe
    .split(/(?<=\.)\s+(?=[A-ZÁÉÍÓÚÑ¿]|\((?:\d+(?:-\d+)?|[a-h])\)\s)/)
    .map((s) => s.trim())
    .filter(Boolean);

  const blocks = [];
  sentences.forEach((sentence) => {
    const markers = [...sentence.matchAll(MARKER_RE)];
    if (markers.length > 0) {
      const firstIdx = markers[0].index + markers[0][1].length;
      const intro = sentence.slice(0, firstIdx).trim();
      const items = markers.map((m, i) => {
        const start = m.index + m[0].length;
        const end = i + 1 < markers.length ? markers[i + 1].index : sentence.length;
        let body = sentence.slice(start, end).trim();
        body = body.replace(/(;|,)?\s*(y|o)?\s*$/, '').replace(/[;,.]$/, '');
        return { label: `(${m[2]})`, text: restore(body) };
      });
      const last = blocks[blocks.length - 1];
      if (!intro && last && last.kind === 'list') last.items.push(...items);
      else blocks.push({ kind: 'list', intro: restore(intro), items });
      return;
    }

    // 2) Lista de fórmulas: "Intro: $f_1$, $f_2$, ..., y $f_n$."
    const colon = sentence.indexOf(': ');
    if (colon > -1) {
      const tail = sentence.slice(colon + 2).replace(/\.$/, '');
      const pieces = tail.split(/,\s+|\s+y\s+/).map((p) => p.trim()).filter(Boolean);
      const introPart = sentence.slice(0, colon);
      const openParens = (introPart.match(/\(/g) || []).length - (introPart.match(/\)/g) || []).length;
      const formulaLike = pieces.every(
        (p) =>
          /\u0001\d+\u0001/.test(p) &&
          !/^(si|entonces)\b/i.test(p) &&
          p.replace(/\u0001\d+\u0001/g, '').trim().length <= 18
      );
      if (pieces.length >= 3 && formulaLike && openParens <= 0) {
        blocks.push({
          kind: 'list',
          intro: restore(sentence.slice(0, colon + 1)),
          items: pieces.map((p) => ({ label: '•', text: restore(p) }))
        });
        return;
      }
    }

    // 3) Casos separados por punto y coma → viñetas
    const labelSemi = sentence.match(/^([A-ZÁÉÍÓÚ][^:\u0001]{0,45}):\s+/);
    const semiParts = sentence.replace(/\.$/, '').split(/;\s+/);
    if (semiParts.length >= 3 || (labelSemi && semiParts.length >= 2)) {
      let intro = '';
      const first = semiParts[0];
      const c = first.indexOf(': ');
      if (c > -1 && (labelSemi || c < 80)) {
        intro = first.slice(0, c + 1);
        semiParts[0] = first.slice(c + 2);
      }
      blocks.push({
        kind: 'list',
        intro: restore(intro),
        items: semiParts.map((p) => ({ label: '•', text: restore(p.trim()) }))
      });
      return;
    }

    // 4) Párrafo con etiqueta inicial ("Hecho A:", "Teorema 2.13:", "Definición:", "Nota:")
    const labelMatch = sentence.match(/^([A-ZÁÉÍÓÚ][^:\u0001]{0,45}):\s+/);
    if (labelMatch) {
      blocks.push({ kind: 'p', label: labelMatch[1], text: restore(sentence.slice(labelMatch[0].length)) });
    } else {
      blocks.push({ kind: 'p', text: restore(sentence) });
    }
  });
  return blocks;
}

const StatementView = ({ text, darkMode = false, compact = false }) => {
  const blocks = useMemo(() => parseStatement(text), [text]);
  const labelColor = darkMode ? 'text-blue-300' : 'text-blue-800';
  const bullet = darkMode ? 'text-slate-400' : 'text-slate-500';
  return (
    <div className={compact ? 'space-y-1.5' : 'space-y-2.5'}>
      {blocks.map((b, i) =>
        b.kind === 'list' ? (
          <div key={i} className="space-y-1.5">
            {b.intro && <MathText text={b.intro} className="block" />}
            <ul className="space-y-1.5 pl-1">
              {b.items.map((it, j) => (
                <li key={j} className="flex gap-2.5">
                  <span className={`shrink-0 min-w-[1.6rem] font-semibold tabular-nums ${bullet}`}>{it.label}</span>
                  <MathText text={it.text} className="min-w-0" />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p key={i}>
            {b.label && <span className={`font-semibold ${labelColor}`}>{b.label}: </span>}
            {(() => {
              // Fórmula final después de ":" → se muestra centrada en su propio renglón
              const tail = b.text.match(/^(.*\S):\s*\$([^$]+)\$\.?$/s);
              if (tail && tail[1].length > 20) {
                return (
                  <>
                    <MathText text={`${tail[1]}:`} />
                    <MathText text={`$$${tail[2]}$$`} />
                  </>
                );
              }
              const k = b.text.indexOf(', entonces ');
              if (k === -1 || b.text.length < 70) return <MathText text={b.text} />;
              return (
                <>
                  <MathText text={b.text.slice(0, k + 1)} />
                  <span className="block pl-4 mt-0.5">
                    <MathText text={b.text.slice(k + 2)} />
                  </span>
                </>
              );
            })()}
          </p>
        )
      )}
    </div>
  );
};

const STOPWORDS = new Set(['teorema', 'teoremas', 'teo', 't#', 'de', 'la', 'el', 'los', 'las', 'y', 'en', 'del']);

function buildHaystack(item) {
  const info = CLASS_INFO[item.id];
  return normalize(
    [
      item.number,
      info?.classNumber,
      item.title,
      item.statement,
      item.simpleExplanation,
      item.whenToUse,
      item.sourceFile,
      ...(item.tags || [])
    ].join(' ')
  );
}

const HAYSTACKS = Object.fromEntries(SLIDE_ORDERED.map((k) => [k.id, buildHaystack(k)]));

function matchesQuery(item, query) {
  const q = normalize(query).trim();
  if (!q) return true;
  const hay = HAYSTACKS[item.id];
  const tokens = q.split(/\s+/).filter((t) => t && !STOPWORDS.has(t));
  if (tokens.length === 0) return hay.includes(q);
  return tokens.every((tok) => {
    if (/^\d+(\.\d+)?$/.test(tok)) {
      const re = new RegExp(`(^|[^\\d.])${tok.replace('.', '\\.')}(?![\\d])`);
      return re.test(hay);
    }
    return hay.includes(tok);
  });
}

// ============================================================================
// 7. PERSISTENCIA LOCAL
// ============================================================================
function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, setValue];
}

// ============================================================================
// CALCULADORA DE MATRICES (aritmética exacta con fracciones)
// ============================================================================
const bigAbs = (x) => (x < 0n ? -x : x);
const bigGcd = (a, b) => {
  a = bigAbs(a);
  b = bigAbs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1n;
};

class Frac {
  constructor(n, d = 1n) {
    if (d === 0n) throw new Error('División entre cero');
    if (d < 0n) {
      n = -n;
      d = -d;
    }
    const g = bigGcd(n, d);
    this.n = n / g;
    this.d = d / g;
  }
  static of(v) {
    return v instanceof Frac ? v : new Frac(BigInt(v), 1n);
  }
  add(o) {
    return new Frac(this.n * o.d + o.n * this.d, this.d * o.d);
  }
  sub(o) {
    return new Frac(this.n * o.d - o.n * this.d, this.d * o.d);
  }
  mul(o) {
    return new Frac(this.n * o.n, this.d * o.d);
  }
  neg() {
    return new Frac(-this.n, this.d);
  }
  isZero() {
    return this.n === 0n;
  }
  isNeg() {
    return this.n < 0n;
  }
  toString() {
    return this.d === 1n ? `${this.n}` : `${this.n}/${this.d}`;
  }
  toLatex() {
    if (this.d === 1n) return `${this.n}`;
    const sign = this.n < 0n ? '-' : '';
    return `${sign}\\frac{${bigAbs(this.n)}}{${this.d}}`;
  }
}

const ZERO = new Frac(0n);
const ONE = new Frac(1n);

// Acepta enteros, decimales y fracciones: 3, -2, 0.5, -1/3, 2.5/4
function parseFrac(raw) {
  const s = String(raw ?? '').trim().replace(',', '.');
  if (s === '' || s === '-' || s === '+') return ZERO;
  const parseDec = (t) => {
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return null;
    const neg = t.startsWith('-');
    const clean = t.replace(/^[-+]/, '');
    const [int, dec = ''] = clean.split('.');
    const n = BigInt((int || '0') + dec) * (neg ? -1n : 1n);
    return new Frac(n, 10n ** BigInt(dec.length));
  };
  if (s.includes('/')) {
    const [a, b] = s.split('/');
    const fa = parseDec(a.trim());
    const fb = parseDec(b.trim());
    if (!fa || !fb || fb.isZero()) return null;
    return fa.mul(new Frac(fb.d, fb.n));
  }
  return parseDec(s);
}

const fracMatrixToLatex = (M) =>
  `\\begin{pmatrix} ${M.map((r) => r.map((x) => x.toLatex()).join(' & ')).join(' \\\\ ')} \\end{pmatrix}`;

const paren = (f) => (f.isNeg() || f.d !== 1n ? `\\left(${f.toLatex()}\\right)` : f.toLatex());

function matAdd(A, B, sign = 1) {
  return A.map((r, i) => r.map((x, j) => (sign === 1 ? x.add(B[i][j]) : x.sub(B[i][j]))));
}

function matMul(A, B) {
  const m = A.length;
  const r = B.length;
  const n = B[0].length;
  return Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      let s = ZERO;
      for (let k = 0; k < r; k++) s = s.add(A[i][k].mul(B[k][j]));
      return s;
    })
  );
}

const minorOf = (M, i, j) => M.filter((_, r) => r !== i).map((row) => row.filter((_, c) => c !== j));

function detFrac(M) {
  const n = M.length;
  if (n === 1) return M[0][0];
  if (n === 2) return M[0][0].mul(M[1][1]).sub(M[0][1].mul(M[1][0]));
  // Eliminación gaussiana exacta (rápida para matrices grandes)
  const A = M.map((r) => [...r]);
  let det = ONE;
  for (let c = 0; c < n; c++) {
    let p = c;
    while (p < n && A[p][c].isZero()) p++;
    if (p === n) return ZERO;
    if (p !== c) {
      [A[p], A[c]] = [A[c], A[p]];
      det = det.neg();
    }
    det = det.mul(A[c][c]);
    const inv = new Frac(A[c][c].d, A[c][c].n);
    for (let r = c + 1; r < n; r++) {
      if (A[r][c].isZero()) continue;
      const f = A[r][c].mul(inv);
      A[r] = A[r].map((x, k) => x.sub(f.mul(A[c][k])));
    }
  }
  return det;
}

const makeCells = (rows, cols, prev = []) =>
  Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => prev[i]?.[j] ?? ''));

const CALC_OPS = [
  { id: 'ADD', label: 'Suma de matrices', title: 'Suma de matrices', symbol: '+', needsB: true },
  { id: 'SUB', label: 'Resta de matrices', title: 'Resta de matrices', symbol: '−', needsB: true },
  { id: 'MUL', label: 'Multiplicación', title: 'Multiplicación de matrices', symbol: '×', needsB: true },
  { id: 'SCALE', label: 'Por escalar', title: 'Multiplicación por escalar', symbol: '·', needsB: false, needsK: true },
  { id: 'DET', label: 'Determinante', title: 'Determinante', symbol: 'det', needsB: false }
];

const MAX_SIZE = 8;

// Editor de matriz con teclado:
//   Espacio → siguiente casilla; al final del renglón agrega una columna
//   Enter   → baja al siguiente renglón; en el último agrega un renglón
//   Borrar en una casilla vacía → si su columna/renglón final está vacío, lo quita
//   Flechas → moverse entre casillas
function MatrixEditor({ name, value, onChange, darkMode, textMuted, accentText }) {
  const rows = value.length;
  const cols = value[0].length;
  const pending = useRef(null);

  useEffect(() => {
    if (!pending.current) return;
    const [i, j] = pending.current;
    pending.current = null;
    const el = document.querySelector(`[data-cell="${name}-${i}-${j}"]`);
    if (el) {
      el.focus();
      el.select?.();
    }
  });

  const focusCell = (i, j) => {
    pending.current = [i, j];
    const el = document.querySelector(`[data-cell="${name}-${i}-${j}"]`);
    if (el) {
      pending.current = null;
      el.focus();
      el.select?.();
    }
  };

  const resize = (r, c, focus, base = value) => {
    const nr = Math.max(1, Math.min(MAX_SIZE, r));
    const nc = Math.max(1, Math.min(MAX_SIZE, c));
    onChange(makeCells(nr, nc, base));
    if (focus) pending.current = [Math.min(focus[0], nr - 1), Math.min(focus[1], nc - 1)];
  };

  const withCell = (i, j, v) => value.map((row, r) => row.map((x, c) => (r === i && c === j ? v : x)));

  const isEmpty = (s) => String(s).trim() === '';

  // Espacio: siguiente casilla; al final del renglón agrega una columna
  const spaceAction = (i, j, base = value) => {
    if (j < cols - 1) {
      if (base !== value) onChange(base);
      focusCell(i, j + 1);
    } else if (cols < MAX_SIZE) resize(rows, cols + 1, [i, j + 1], base);
    else if (base !== value) onChange(base);
  };

  // En celulares algunos teclados no avisan la tecla Espacio: se detecta en el texto
  const onCellChange = (i, j, raw) => {
    if (/\s/.test(raw)) spaceAction(i, j, withCell(i, j, raw.replace(/\s/g, '')));
    else onChange(withCell(i, j, raw));
  };

  const onKey = (e, i, j) => {
    if (e.key === ' ') {
      e.preventDefault();
      spaceAction(i, j);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (i < rows - 1) focusCell(i + 1, 0);
      else if (rows < MAX_SIZE) resize(rows + 1, cols, [i + 1, 0]);
    } else if (e.key === 'Backspace' && isEmpty(value[i][j])) {
      const colEmpty = j === cols - 1 && cols > 1 && value.every((r) => isEmpty(r[j]));
      const rowEmpty = i === rows - 1 && rows > 1 && value[i].every(isEmpty);
      if (colEmpty) {
        e.preventDefault();
        resize(rows, cols - 1, [i, j - 1]);
      } else if (rowEmpty) {
        e.preventDefault();
        resize(rows - 1, cols, [i - 1, cols - 1]);
      } else if (j > 0) {
        e.preventDefault();
        focusCell(i, j - 1);
      } else if (i > 0) {
        e.preventDefault();
        focusCell(i - 1, cols - 1);
      }
    } else if (e.key === 'ArrowRight' && e.target.selectionStart === String(value[i][j]).length && j < cols - 1) {
      e.preventDefault();
      focusCell(i, j + 1);
    } else if (e.key === 'ArrowLeft' && e.target.selectionStart === 0 && j > 0) {
      e.preventDefault();
      focusCell(i, j - 1);
    } else if (e.key === 'ArrowDown' && i < rows - 1) {
      e.preventDefault();
      focusCell(i + 1, j);
    } else if (e.key === 'ArrowUp' && i > 0) {
      e.preventDefault();
      focusCell(i - 1, j);
    }
  };

  const stepBtn = `w-7 h-7 rounded-lg border text-sm font-bold leading-none disabled:opacity-30 ${
    darkMode ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-blue-50'
  }`;
  const bracket = darkMode ? 'border-blue-400' : 'border-blue-700';

  return (
    <div className={`rounded-2xl border p-4 ${darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-blue-50/40 border-blue-100'}`}>
      <div className="flex items-center gap-3 overflow-x-auto py-1">
        <span className={`text-3xl font-extrabold shrink-0 ${accentText}`}>{name} =</span>
        <div className="inline-flex items-stretch gap-2">
          <div className={`w-2.5 border-l-[3px] border-t-[3px] border-b-[3px] rounded-l-lg ${bracket}`} />
          <div className="space-y-2 py-1">
            {value.map((row, i) => (
              <div key={i} className="flex gap-2">
                {row.map((cell, j) => {
                  const bad = parseFrac(cell) === null;
                  return (
                    <input
                      key={j}
                      data-cell={`${name}-${i}-${j}`}
                      inputMode="text"
                      enterKeyHint="next"
                      autoComplete="off"
                      aria-label={`${name}${i + 1}${j + 1}`}
                      placeholder="0"
                      value={cell}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => onCellChange(i, j, e.target.value)}
                      onKeyDown={(e) => onKey(e, i, j)}
                      className={`w-16 h-12 text-center rounded-xl border-2 font-mono text-base font-semibold transition-colors focus:outline-none ${
                        bad
                          ? 'border-rose-500 bg-rose-50 text-rose-700'
                          : darkMode
                          ? 'bg-slate-900 border-slate-700 text-white placeholder:text-slate-600 focus:border-blue-400'
                          : 'bg-white border-blue-100 text-slate-900 placeholder:text-slate-300 focus:border-blue-600'
                      }`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
          <div className={`w-2.5 border-r-[3px] border-t-[3px] border-b-[3px] rounded-r-lg ${bracket}`} />
        </div>
      </div>

      <div className={`mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs ${textMuted}`}>
        <span className="font-semibold">
          Tamaño {rows}×{cols}
        </span>
        <span className="inline-flex items-center gap-1">
          Renglones
          <button className={stepBtn} disabled={rows <= 1} onClick={() => resize(rows - 1, cols)} aria-label={`Quitar renglón a ${name}`}>
            −
          </button>
          <button className={stepBtn} disabled={rows >= MAX_SIZE} onClick={() => resize(rows + 1, cols)} aria-label={`Agregar renglón a ${name}`}>
            +
          </button>
        </span>
        <span className="inline-flex items-center gap-1">
          Columnas
          <button className={stepBtn} disabled={cols <= 1} onClick={() => resize(rows, cols - 1)} aria-label={`Quitar columna a ${name}`}>
            −
          </button>
          <button className={stepBtn} disabled={cols >= MAX_SIZE} onClick={() => resize(rows, cols + 1)} aria-label={`Agregar columna a ${name}`}>
            +
          </button>
        </span>
        <button onClick={() => onChange(makeCells(rows, cols).map((r) => r.map(() => '')))} className="font-semibold hover:text-rose-500">
          Limpiar
        </button>
      </div>
    </div>
  );
}

function MatrixCalculator({ darkMode, bgCard, bgSubtle, textMuted, accentText, openTheorem }) {
  const [op, setOp] = usePersistentState('algebra_calc_op', 'ADD');
  const [A, setA] = usePersistentState('algebra_calc_A', [
    ['', ''],
    ['', '']
  ]);
  const [B, setB] = usePersistentState('algebra_calc_B', [
    ['', ''],
    ['', '']
  ]);
  const [k, setK] = usePersistentState('algebra_calc_k', '2');
  const [selectedCell, setSelectedCell] = useState(null);
  const [copied, setCopied] = useState(false);

  const opInfo = CALC_OPS.find((o) => o.id === op) || CALC_OPS[0];

  useEffect(() => setSelectedCell(null), [A, B, op, k]);

  const result = useMemo(() => {
    const pa = A.map((r) => r.map(parseFrac));
    const pb = B.map((r) => r.map(parseFrac));
    if (pa.flat().some((x) => x === null)) return { error: 'Hay una entrada no válida en A (marcada en rojo).' };
    if (opInfo.needsB && pb.flat().some((x) => x === null))
      return { error: 'Hay una entrada no válida en B (marcada en rojo).' };
    const m = pa.length;
    const n = pa[0].length;
    const p = pb.length;
    const q = pb[0].length;

    if (op === 'ADD' || op === 'SUB') {
      if (m !== p || n !== q)
        return {
          error: `Para ${op === 'ADD' ? 'sumar' : 'restar'}, A y B deben ser del mismo tamaño. A es ${m}×${n} y B es ${p}×${q}.`,
          theorems: ['def-matriz-traza']
        };
      return {
        matrix: matAdd(pa, pb, op === 'ADD' ? 1 : -1),
        size: `${m}×${n}`,
        rule: `$(A ${op === 'ADD' ? '+' : '-'} B)_{ij} = a_{ij} ${op === 'ADD' ? '+' : '-'} b_{ij}$`,
        pa,
        pb,
        theorems: ['def-matriz-traza', 'teo-1-2']
      };
    }

    if (op === 'SCALE') {
      const kk = parseFrac(k);
      if (kk === null) return { error: 'El escalar k no es un número válido.' };
      return {
        matrix: pa.map((r) => r.map((x) => kk.mul(x))),
        size: `${m}×${n}`,
        rule: `$(kA)_{ij} = k\\,a_{ij}$ con $k = ${kk.toLatex()}$`,
        pa,
        k: kk,
        theorems: ['def-matriz-traza', 'teo-1-2']
      };
    }

    if (op === 'MUL') {
      if (n !== p)
        return {
          error: `Para multiplicar AB, el número de columnas de A (${n}) debe ser igual al número de renglones de B (${p}). A es ${m}×${n} y B es ${p}×${q}.`,
          theorems: ['def-matriz-traza']
        };
      return {
        matrix: matMul(pa, pb),
        size: `${m}×${q}`,
        rule: `$(AB)_{ij} = \\sum_{k=1}^{${n}} a_{ik}b_{kj}$`,
        pa,
        pb,
        theorems: ['def-matriz-traza', 'teo-1-2', ...(m === n && p === q ? ['teo-1-32'] : [])]
      };
    }

    // Determinante
    if (m !== n) return { error: `El determinante solo existe para matrices cuadradas. A es ${m}×${n}.` };
    const det = detFrac(pa);
    const steps = [];
    if (n === 1) {
      steps.push(`$\\det(A) = ${pa[0][0].toLatex()}$`);
    } else if (n === 2) {
      const [[a, b], [c, d]] = pa;
      steps.push(
        `$\\det(A) = ad - bc = ${paren(a)} \\cdot ${paren(d)} - ${paren(b)} \\cdot ${paren(c)} = ${a.mul(d).toLatex()} - ${paren(
          b.mul(c)
        )} = ${det.toLatex()}$`
      );
    } else {
      steps.push('Desarrollo por cofactores a lo largo del renglón 1: $\\det(A) = \\sum_{j=1}^{n} a_{1j}C_{1j}$, con $C_{1j} = (-1)^{1+j}M_{1j}$.');
      const terms = pa[0].map((a1j, j) => {
        const Mij = detFrac(minorOf(pa, 0, j));
        const sign = j % 2 === 0 ? ONE : ONE.neg();
        return { j: j + 1, a1j, Mij, C: sign.mul(Mij), value: a1j.mul(sign.mul(Mij)) };
      });
      terms.forEach((t) => {
        steps.push(
          `$a_{1${t.j}} = ${t.a1j.toLatex()}$, $M_{1${t.j}} = ${t.Mij.toLatex()}$, $C_{1${t.j}} = ${t.C.toLatex()}$ $\\Rightarrow$ $a_{1${t.j}}C_{1${t.j}} = ${t.value.toLatex()}$`
        );
      });
      steps.push(`$\\det(A) = ${terms.map((t) => paren(t.value)).join(' + ')} = ${det.toLatex()}$`);
    }
    const isTriangular =
      pa.every((r, i) => r.every((x, j) => j >= i || x.isZero())) ||
      pa.every((r, i) => r.every((x, j) => j <= i || x.isZero()));
    const hints = [];
    if (pa.some((r) => r.every((x) => x.isZero())) || pa[0].some((_, j) => pa.every((r) => r[j].isZero())))
      hints.push({ id: 'teo-1-21', text: 'Tiene un renglón o columna de ceros, por eso det(A) = 0.' });
    if (n > 1 && isTriangular) hints.push({ id: 'teo-1-23', text: 'Es triangular: det(A) es el producto de su diagonal.' });
    return {
      det,
      steps,
      hints,
      invertible: !det.isZero(),
      theorems: ['def-cofactor-adjunta', 'teo-1-31', ...(n > 1 && isTriangular ? ['teo-1-23'] : [])]
    };
  }, [A, B, op, k]);

  const copyLatex = async () => {
    const text = result.matrix ? fracMatrixToLatex(result.matrix) : result.det ? result.det.toLatex() : '';
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  const cellDetail = (() => {
    if (!selectedCell || !result.matrix) return null;
    const [i, j] = selectedCell;
    const { pa, pb } = result;
    if (op === 'MUL') {
      const terms = pa[i].map((a, kk) => `${paren(a)} \\cdot ${paren(pb[kk][j])}`).join(' + ');
      return `$(AB)_{${i + 1}${j + 1}} = ${terms} = ${result.matrix[i][j].toLatex()}$  (renglón ${i + 1} de A por columna ${
        j + 1
      } de B)`;
    }
    if (op === 'SCALE') {
      return `$(kA)_{${i + 1}${j + 1}} = ${paren(result.k)} \\cdot ${paren(pa[i][j])} = ${result.matrix[i][j].toLatex()}$`;
    }
    const s = op === 'ADD' ? '+' : '-';
    return `$(A ${s} B)_{${i + 1}${j + 1}} = ${paren(pa[i][j])} ${s} ${paren(pb[i][j])} = ${result.matrix[i][j].toLatex()}$`;
  })();

  const theoremChips = (ids) =>
    ids
      .map((id) => SLIDE_ORDERED.find((x) => x.id === id))
      .filter(Boolean)
      .map((t) => {
        const info = CLASS_INFO[t.id];
        return (
          <button
            key={t.id}
            onClick={() => openTheorem(t.id)}
            className={`px-3 py-1.5 rounded-xl border text-xs text-left hover:border-blue-500 ${bgSubtle}`}
          >
            <strong>{info ? info.classNumber : t.number}</strong> · <MathText text={t.title} />
          </button>
        );
      });

  const resultLabel = { ADD: 'A + B', SUB: 'A − B', MUL: 'AB', SCALE: 'kA' }[op];
  const bracket = darkMode ? 'border-slate-400' : 'border-slate-500';
  const operatorBadge = (sym) => (
    <div className="flex justify-center">
      <span
        className={`w-11 h-11 rounded-full flex items-center justify-center text-2xl font-bold ${
          darkMode ? 'bg-slate-800 text-blue-300' : 'bg-blue-50 text-blue-700'
        }`}
      >
        {sym}
      </span>
    </div>
  );

  return (
    <div className="grid lg:grid-cols-[230px_1fr] gap-5 items-start">
      {/* BARRA IZQUIERDA DE OPERACIONES */}
      <aside className={`rounded-2xl border p-3 lg:sticky lg:top-20 ${bgCard}`}>
        <p className={`px-3 pt-1 pb-2 text-[11px] font-bold uppercase tracking-wider ${textMuted}`}>Operaciones</p>
        <nav className="flex flex-col gap-1">
          {CALC_OPS.map((o) => {
            const active = op === o.id;
            return (
              <button
                key={o.id}
                onClick={() => setOp(o.id)}
                className={`text-left px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-blue-700 text-white shadow-sm'
                    : darkMode
                    ? 'text-slate-300 hover:bg-slate-800'
                    : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                {o.label}
              </button>
            );
          })}
        </nav>
        <div className={`hidden sm:block mt-3 p-3 rounded-xl text-[11px] leading-relaxed ${darkMode ? 'bg-slate-800/60 text-slate-400' : 'bg-slate-50 text-slate-500'}`}>
          <p className="font-semibold mb-1">Atajos al escribir</p>
          <p>
            <kbd className="font-mono font-bold">Espacio</kbd>: siguiente casilla o nueva columna
          </p>
          <p>
            <kbd className="font-mono font-bold">Enter</kbd>: siguiente renglón o nuevo renglón
          </p>
          <p>
            <kbd className="font-mono font-bold">Borrar</kbd> en casilla vacía: quita la última columna o renglón vacío
          </p>
        </div>
      </aside>

      {/* ÁREA DE TRABAJO */}
      <div className="space-y-5 min-w-0">
        <section className={`rounded-2xl border p-4 sm:p-6 space-y-5 ${bgCard}`}>
          <div className="text-center">
            <h2 className={`text-2xl sm:text-3xl font-extrabold uppercase tracking-tight ${accentText}`}>{opInfo.title}</h2>
            <div className={`mt-3 h-[3px] rounded-full ${darkMode ? 'bg-blue-500' : 'bg-blue-700'}`} />
            <p className={`text-xs mt-3 ${textMuted}`}>
              Escribe enteros, decimales o fracciones (<code>-3</code>, <code>0.5</code>, <code>2/3</code>). Las casillas vacías
              cuentan como 0.
            </p>
            <p className={`sm:hidden text-[11px] mt-1 ${textMuted}`}>
              Espacio: nueva columna · Enter: nuevo renglón · Borrar en casilla vacía: quitar
            </p>
          </div>

          {op === 'SCALE' && (
            <div className="flex items-center justify-center gap-3">
              <span className={`text-2xl font-extrabold ${accentText}`}>k =</span>
              <input
                aria-label="Escalar k"
                value={k}
                onFocus={(e) => e.target.select()}
                onChange={(e) => setK(e.target.value.replace(/\s/g, ''))}
                className={`w-20 h-12 text-center rounded-xl border-2 font-mono text-base font-semibold focus:outline-none ${
                  parseFrac(k) === null
                    ? 'border-rose-500'
                    : darkMode
                    ? 'bg-slate-900 border-slate-700 text-white focus:border-blue-400'
                    : 'bg-white border-blue-100 focus:border-blue-600'
                }`}
              />
            </div>
          )}

          <MatrixEditor name="A" value={A} onChange={setA} darkMode={darkMode} textMuted={textMuted} accentText={accentText} />

          {opInfo.needsB && (
            <>
              {operatorBadge(opInfo.symbol)}
              <MatrixEditor name="B" value={B} onChange={setB} darkMode={darkMode} textMuted={textMuted} accentText={accentText} />
              <div className="flex justify-center">
                <button
                  onClick={() => {
                    const a = A;
                    setA(B);
                    setB(a);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${bgSubtle} hover:border-blue-500`}
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  Intercambiar A y B
                </button>
              </div>
            </>
          )}
        </section>

        <section className={`rounded-2xl border p-4 sm:p-6 space-y-4 ${bgCard}`}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-bold uppercase tracking-wider">Resultado</h3>
            {!result.error && (
              <div className="flex flex-wrap gap-2">
                {result.matrix && (
                  <button
                    onClick={() => setA(result.matrix.map((r) => r.map((x) => x.toString())))}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold ${bgSubtle} hover:border-blue-500`}
                  >
                    Usar como A
                  </button>
                )}
                <button
                  onClick={copyLatex}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${bgSubtle} hover:border-blue-500`}
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copiado' : 'Copiar LaTeX'}
                </button>
              </div>
            )}
          </div>

          {result.error ? (
            <div
              className={`p-4 rounded-xl border text-sm flex gap-2 ${
                darkMode ? 'bg-rose-950/20 border-rose-900/40 text-rose-200' : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{result.error}</span>
            </div>
          ) : result.matrix ? (
            <div className="space-y-3">
              <p className={`text-xs ${textMuted}`}>
                Tamaño del resultado: <strong>{result.size}</strong> · <MathText text={result.rule} />
              </p>
              <div className="overflow-x-auto">
                <div className="inline-flex items-stretch gap-2 py-1">
                  <span className={`self-center text-2xl font-extrabold mr-1 ${accentText}`}>{resultLabel} =</span>
                  <div className={`w-2.5 border-l-[3px] border-t-[3px] border-b-[3px] rounded-l-lg ${bracket}`} />
                  <div className="space-y-1">
                    {result.matrix.map((row, i) => (
                      <div key={i} className="flex gap-1">
                        {row.map((x, j) => {
                          const sel = selectedCell && selectedCell[0] === i && selectedCell[1] === j;
                          return (
                            <button
                              key={j}
                              onClick={() => setSelectedCell(sel ? null : [i, j])}
                              title="Ver cómo se calculó"
                              className={`min-w-[3.5rem] h-11 px-2 rounded-xl text-base font-semibold transition-colors ${
                                sel ? 'bg-blue-700 text-white' : darkMode ? 'hover:bg-slate-800' : 'hover:bg-blue-50'
                              }`}
                            >
                              <MathText text={`$${x.toLatex()}$`} />
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                  <div className={`w-2.5 border-r-[3px] border-t-[3px] border-b-[3px] rounded-r-lg ${bracket}`} />
                </div>
              </div>
              <div className={`p-3 rounded-xl border text-sm ${bgSubtle}`}>
                {cellDetail ? (
                  <MathText text={cellDetail} />
                ) : (
                  <span className={textMuted}>Toca una entrada del resultado para ver cómo se calculó.</span>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-2xl font-bold">
                  <MathText text={`$\\det(A) = ${result.det.toLatex()}$`} />
                </span>
                <span
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                    result.invertible
                      ? darkMode
                        ? 'bg-emerald-900/40 text-emerald-300'
                        : 'bg-emerald-50 text-emerald-700'
                      : darkMode
                      ? 'bg-amber-900/40 text-amber-300'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {result.invertible ? 'det ≠ 0 → A es invertible' : 'det = 0 → A no es invertible'}
                </span>
              </div>
              <div className={`p-4 rounded-xl border text-sm space-y-2 ${bgSubtle}`}>
                <h4 className={`text-xs font-bold uppercase tracking-wider ${textMuted}`}>Desarrollo</h4>
                {result.steps.map((s, i) => (
                  <p key={i}>
                    <MathText text={s} />
                  </p>
                ))}
              </div>
              {result.hints.map((h) => (
                <p key={h.id} className={`text-xs ${accentText}`}>
                  💡 {h.text}
                </p>
              ))}
            </div>
          )}

          {result.theorems?.length > 0 && (
            <div>
              <h4 className={`text-xs font-bold uppercase tracking-wider mb-2 ${textMuted}`}>Teoremas que respaldan esta operación</h4>
              <div className="flex flex-wrap gap-2">{theoremChips(result.theorems)}</div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

// ============================================================================
// 8. COMPONENTE PRINCIPAL: BUSCADOR DE TEOREMAS
// ============================================================================
function AlgebraTheoremFinder() {
  const [activeTab, setActiveTab] = useState('theorems'); // 'theorems' | 'saved' | 'history'
  const [darkMode, setDarkMode] = usePersistentState('algebra_dark', false);
  const [orderMode, setOrderMode] = usePersistentState('algebra_order', 'slides'); // 'slides' | 'class'
  const [compact, setCompact] = usePersistentState('algebra_compact', false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDoc, setSelectedDoc] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedId, setSelectedId] = useState(null);
  const [copied, setCopied] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [personalNotes, setPersonalNotes] = usePersistentState('algebra_notes', {});

  const searchRef = useRef(null);

  const passesFilters = (item) => {
    if (selectedDoc === 'Cuaderno') {
      if (!CLASS_INFO[item.id] && item.sourceFile !== 'Cuaderno') return false;
    } else if (selectedDoc !== 'ALL' && item.sourceFile !== selectedDoc) return false;
    if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
    if (selectedType !== 'ALL' && item.type !== selectedType) return false;
    return matchesQuery(item, searchQuery);
  };

  // Secciones a mostrar según el orden elegido
  const sections = useMemo(() => {
    if (orderMode === 'class') {
      return [
        {
          key: 'seen',
          title: 'Vistos en clase',
          subtitle: 'Orden y numeración de clase',
          items: CLASS_ORDERED.seen.filter(passesFilters)
        },
        {
          key: 'pending',
          title: 'Aún no vistos en clase',
          subtitle: 'Se muestran en el orden de las diapositivas',
          items: CLASS_ORDERED.pending.filter(passesFilters)
        }
      ].filter((s) => s.items.length > 0);
    }
    const groups = [];
    SLIDE_ORDERED.filter(passesFilters).forEach((item) => {
      const key = item.sourceFile === 'Cuaderno' ? 'Cuaderno' : item.sourceFile;
      let g = groups.find((x) => x.key === key && x === groups[groups.length - 1]);
      if (!g) {
        g = {
          key: `${key}-${groups.length}`,
          title: item.sourceFile === 'Cuaderno' ? 'Del cuaderno de clase' : item.sourceFile.replace('.pdf', ''),
          subtitle: CATEGORIES.find((c) => c.id === item.category)?.label,
          items: []
        };
        groups.push(g);
      }
      g.items.push(item);
    });
    // Agrupa elementos consecutivos del mismo documento
    const merged = [];
    groups.forEach((g) => {
      const last = merged[merged.length - 1];
      if (last && last.title === g.title) last.items.push(...g.items);
      else merged.push({ ...g });
    });
    return merged;
  }, [orderMode, selectedDoc, selectedCategory, selectedType, searchQuery]);

  const flatList = useMemo(() => sections.flatMap((s) => s.items), [sections]);
  const totalShown = flatList.length;

  const modalList = flatList;
  const selectedTheorem = selectedId ? SLIDE_ORDERED.find((k) => k.id === selectedId) : null;
  const modalIndex = selectedTheorem ? modalList.findIndex((k) => k.id === selectedId) : -1;

  // Abrir / cerrar la ficha. Se agrega una entrada al historial para que el botón
  // "Atrás" del navegador o del celular también cierre la ficha.
  const openTheorem = (id) => {
    if (!selectedId) {
      try {
        window.history.pushState({ algebraModal: true }, '');
      } catch {}
    }
    setSelectedId(id);
  };

  const closeModal = () => {
    setSelectedId(null);
    try {
      if (window.history.state?.algebraModal) window.history.back();
    } catch {}
  };

  useEffect(() => {
    const onPop = () => setSelectedId(null);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Bloquea el scroll de fondo mientras la ficha está abierta
  useEffect(() => {
    if (!selectedId) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [Boolean(selectedId)]);

  // Atajos de teclado: "/" enfoca el buscador; Esc cierra; ← → navegan en la ficha
  useEffect(() => {
    const onKey = (e) => {
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if (selectedId) {
        if (e.key === 'Escape') closeModal();
        if (!typing && e.key === 'ArrowRight' && modalIndex > -1 && modalIndex < modalList.length - 1)
          setSelectedId(modalList[modalIndex + 1].id);
        if (!typing && e.key === 'ArrowLeft' && modalIndex > 0) setSelectedId(modalList[modalIndex - 1].id);
        return;
      }
      if (e.key === '/' && !typing) {
        e.preventDefault();
        setActiveTab('theorems');
        setTimeout(() => searchRef.current?.focus(), 0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId, modalIndex, modalList]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedDoc('ALL');
    setSelectedCategory('ALL');
    setSelectedType('ALL');
  };

  const hasFilters =
    searchQuery || selectedDoc !== 'ALL' || selectedCategory !== 'ALL' || selectedType !== 'ALL';

  const copyStatement = async (item) => {
    try {
      await navigator.clipboard.writeText(`${item.number}: ${item.title}\n${item.statement}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  // Estilos claro / oscuro
  const bgMain = darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const bgCard = darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const bgSubtle = darkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200';
  const textMuted = darkMode ? 'text-slate-400' : 'text-slate-500';
  const accentText = darkMode ? 'text-blue-400' : 'text-blue-700';
  const sideLabel = `px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider ${textMuted}`;
  const sideItem = (active, tone = 'blue') =>
    `flex items-center gap-2 text-left px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
      active
        ? `${tone === 'emerald' ? 'bg-emerald-600' : 'bg-blue-700'} text-white shadow-sm`
        : darkMode
        ? 'text-slate-300 hover:bg-slate-800'
        : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
    }`;

  const chip = (active) =>
    `px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
      active
        ? 'bg-blue-700 border-blue-700 text-white'
        : `${bgSubtle} ${darkMode ? 'text-slate-300' : 'text-slate-600'} hover:border-blue-500`
    }`;

  const Badges = ({ item, big = false }) => {
    const info = CLASS_INFO[item.id];
    const primaryIsClass = orderMode === 'class' && info;
    const size = big ? 'text-xs px-2.5 py-1' : 'text-[11px] px-2 py-0.5';
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {primaryIsClass ? (
          <>
            <span className={`${size} rounded-md font-bold bg-emerald-600 text-white`}>
              Clase: {info.classNumber}
            </span>
            {item.sourceFile !== 'Cuaderno' && item.number !== info.classNumber && (
              <span className={`${size} rounded-md font-semibold bg-blue-600/10 ${accentText}`}>
                Diap.: {item.number}
              </span>
            )}
          </>
        ) : (
          <>
            <span className={`${size} rounded-md font-bold bg-blue-700 text-white`}>{item.number}</span>
            {info && (
              <span
                className={`${size} rounded-md font-semibold ${
                  darkMode ? 'bg-emerald-900/40 text-emerald-300' : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                Clase: {info.classNumber}
              </span>
            )}
          </>
        )}
        <span className={`${size} rounded-md ${darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
          {item.type}
        </span>
        {(item.inferred || info?.inferred) && (
          <span
            className={`${size} rounded-md font-semibold ${
              darkMode ? 'bg-amber-900/40 text-amber-300' : 'bg-amber-50 text-amber-700'
            }`}
          >
            Deducido
          </span>
        )}
      </div>
    );
  };

  const renderTheoremCard = (item) => {
    return (
      <article
        key={item.id}
        className={`group rounded-2xl border transition-all hover:border-blue-500 hover:shadow-md ${bgCard} ${
          compact ? 'p-4' : 'p-5'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <button onClick={() => openTheorem(item.id)} className="text-left flex-1 min-w-0">
            <Badges item={item} />
            <h3 className="text-base font-bold mt-2 leading-snug">
              <MathText text={item.title} />
            </h3>
            <p className={`text-[11px] mt-0.5 ${textMuted}`}>
              {item.sourceFile} · {item.sourcePage}
            </p>
          </button>
        </div>

        {!compact && (
          <div className="mt-3 space-y-2.5 text-sm leading-relaxed">
            <div className={`p-3 rounded-xl border ${bgSubtle}`}>
              <StatementView text={item.statement} darkMode={darkMode} compact />
            </div>
            <p className={`text-[13px] ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              <span className={`font-semibold ${accentText}`}>En palabras simples: </span>
              <MathText text={item.simpleExplanation} />
            </p>
          </div>
        )}

        <div className="mt-3 flex items-center justify-between gap-3">
          <span className={`text-xs truncate ${textMuted}`}>
            <strong>Cuándo usarlo:</strong> <MathText text={item.whenToUse} />
          </span>
          <button
            onClick={() => openTheorem(item.id)}
            className={`shrink-0 inline-flex items-center gap-1 text-xs font-semibold ${accentText} hover:underline`}
          >
            Ficha completa
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </article>
    );
  };

  const renderTheoremModal = () => {
    if (!selectedTheorem) return null;
    const t = selectedTheorem;
    const info = CLASS_INFO[t.id];
    const relatedItems = SLIDE_ORDERED.filter((k) => t.relatedIds?.includes(k.id));
    const prev = modalIndex > 0 ? modalList[modalIndex - 1] : null;
    const next = modalIndex > -1 && modalIndex < modalList.length - 1 ? modalList[modalIndex + 1] : null;

    return (
      <div
        className="fixed inset-0 z-50 flex items-stretch sm:items-center justify-center sm:p-6 bg-slate-950/70 backdrop-blur-sm"
        onClick={closeModal}
      >
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
          className={`max-w-3xl w-full h-full sm:h-auto sm:max-h-[90vh] flex flex-col sm:rounded-2xl border shadow-2xl ${bgCard}`}
        >
          <div className={`flex items-start justify-between gap-3 p-4 sm:p-6 border-b ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
            <div className="min-w-0">
              <Badges item={t} big />
              <h2 className="text-xl font-bold mt-2 leading-snug">
                <MathText text={t.title} />
              </h2>
              <p className={`text-xs mt-1 ${textMuted}`}>
                Fuente: {t.sourceFile} · {t.sourcePage}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => copyStatement(t)}
                title="Copiar enunciado"
                className={`p-2 rounded-xl border ${bgSubtle} ${copied ? 'text-emerald-500' : textMuted}`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
              <button
                autoFocus
                onClick={closeModal}
                title="Cerrar (Esc)"
                aria-label="Cerrar ficha"
                className="inline-flex items-center gap-1.5 pl-2.5 pr-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-400"
              >
                <X className="w-4 h-4" />
                Cerrar
              </button>
            </div>
          </div>

          <div className="overflow-y-auto p-5 sm:p-6 space-y-4 text-sm leading-relaxed">
            {info?.note && (
              <div
                className={`p-3.5 rounded-xl border text-xs flex gap-2 ${
                  darkMode ? 'bg-amber-950/20 border-amber-900/40 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{info.note}</span>
              </div>
            )}

            <section className={`p-4 rounded-xl border ${bgSubtle}`}>
              <h4 className={`text-xs font-bold uppercase tracking-wider mb-1.5 ${textMuted}`}>Enunciado</h4>
              <StatementView text={t.statement} darkMode={darkMode} />
            </section>

            <section
              className={`p-4 rounded-xl border ${
                darkMode ? 'bg-blue-950/30 border-blue-900/50' : 'bg-blue-50/70 border-blue-100'
              }`}
            >
              <h4 className={`text-xs font-bold uppercase tracking-wider mb-1.5 ${accentText}`}>En palabras simples</h4>
              <MathText text={t.simpleExplanation} />
            </section>

            <div className="grid sm:grid-cols-2 gap-4">
              <section className={`p-4 rounded-xl border ${bgSubtle}`}>
                <h4 className="text-xs font-bold uppercase tracking-wider mb-2 text-emerald-600">Hipótesis</h4>
                <ul className="space-y-1.5 list-disc pl-4">
                  {t.hypotheses.map((h, idx) => (
                    <li key={idx}>
                      <MathText text={h} />
                    </li>
                  ))}
                </ul>
              </section>
              <section className={`p-4 rounded-xl border ${bgSubtle}`}>
                <h4 className="text-xs font-bold uppercase tracking-wider mb-2 text-indigo-500">Conclusión</h4>
                <p className="mb-2">
                  <MathText text={t.conclusion} />
                </p>
                <p className={`text-xs ${textMuted}`}>
                  <strong>¿Cuándo usarlo?</strong> <MathText text={t.whenToUse} />
                </p>
              </section>
            </div>

            <section className={`p-4 rounded-xl border ${bgSubtle}`}>
              <h4 className={`text-xs font-bold uppercase tracking-wider mb-1.5 ${textMuted}`}>Ejemplo</h4>
              <MathText text={t.example} />
            </section>

            <section
              className={`p-4 rounded-xl border ${
                darkMode ? 'bg-amber-950/20 border-amber-900/40 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              <h4 className="text-xs font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5 text-amber-600">
                <AlertTriangle className="w-3.5 h-3.5" />
                Error común
              </h4>
              <MathText text={t.commonErrors} />
            </section>

            <section className={`p-4 rounded-xl border ${bgSubtle}`}>
              <h4 className={`text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5 ${textMuted}`}>
                <StickyNote className="w-3.5 h-3.5" />
                Mis notas (se guardan en este navegador)
              </h4>
              <textarea
                rows={3}
                value={personalNotes[t.id] || ''}
                onChange={(e) => setPersonalNotes((p) => ({ ...p, [t.id]: e.target.value }))}
                placeholder="Escribe tus propios apuntes sobre este teorema..."
                className={`w-full rounded-xl border p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  darkMode ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
                }`}
              />
            </section>

            {relatedItems.length > 0 && (
              <section>
                <h4 className={`text-xs font-bold uppercase tracking-wider mb-2 ${textMuted}`}>Relacionados</h4>
                <div className="flex flex-wrap gap-2">
                  {relatedItems.map((rel) => {
                    const rInfo = CLASS_INFO[rel.id];
                    const label = orderMode === 'class' && rInfo ? rInfo.classNumber : rel.number;
                    return (
                      <button
                        key={rel.id}
                        onClick={() => setSelectedId(rel.id)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-medium text-left hover:border-blue-500 ${bgSubtle}`}
                      >
                        <strong>{label}</strong> · <MathText text={rel.title} />
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {(
            <div className={`flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-t text-xs ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <button
                disabled={!prev}
                onClick={() => prev && setSelectedId(prev.id)}
                className={`inline-flex items-center gap-1 font-semibold disabled:opacity-30 ${accentText}`}
              >
                <ChevronLeft className="w-4 h-4" /> Anterior
              </button>
              <button
                onClick={closeModal}
                className={`px-4 py-2 rounded-xl border font-semibold ${bgSubtle} hover:border-rose-500 hover:text-rose-500`}
              >
                Cerrar ficha
                {modalIndex > -1 && modalList.length > 1 && (
                  <span className={`hidden sm:inline font-normal ${textMuted}`}> · {modalIndex + 1} de {modalList.length}</span>
                )}
              </button>
              <button
                disabled={!next}
                onClick={() => next && setSelectedId(next.id)}
                className={`inline-flex items-center gap-1 font-semibold disabled:opacity-30 ${accentText}`}
              >
                Siguiente <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const tabs = [
    { id: 'theorems', label: 'Teoremas', icon: BookOpen },
    { id: 'calc', label: 'Calculadora', icon: Calculator },
  ];

  return (
    <div className={`min-h-screen ${bgMain}`}>
      {/* ENCABEZADO */}
      <header className={`sticky top-0 z-30 border-b backdrop-blur ${darkMode ? 'bg-slate-950/85 border-slate-800' : 'bg-white/85 border-slate-200'}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-800 text-white flex items-center justify-center font-bold shrink-0">
              A⁻¹
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-base sm:text-lg tracking-tight leading-none">ALGE-BRA</h1>
              <p className={`text-xs mt-0.5 truncate ${textMuted}`}>Buscador de teoremas · AL 1 – AL 5 · ESCOM-IPN</p>
            </div>
          </div>
          <nav className="flex items-center gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  title={tab.label}
                  className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    active ? 'bg-blue-700 text-white' : `${textMuted} hover:text-blue-600`
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  {tab.badge > 0 && (
                    <span className={`text-[10px] px-1.5 rounded-full ${active ? 'bg-white/20' : 'bg-blue-600/10 text-blue-600'}`}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`ml-1 p-2 rounded-xl border ${bgSubtle}`}
              title={darkMode ? 'Modo claro' : 'Modo oscuro'}
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </nav>
        </div>
      </header>

      <main className={`max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5 pb-16`}>
        {activeTab === 'theorems' && (
          <div className="grid lg:grid-cols-[230px_1fr] gap-5 items-start">
            {/* BARRA IZQUIERDA: ORDEN Y FILTROS */}
            <aside className={`rounded-2xl border p-3 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto ${bgCard}`}>
              <button
                onClick={() => setFiltersOpen(!filtersOpen)}
                className="lg:hidden w-full flex items-center justify-between px-3 py-2 text-sm font-semibold"
              >
                <span>
                  {orderMode === 'class' ? 'Orden de clase' : 'Orden de diapositivas'}
                  {hasFilters && <span className={`ml-2 text-xs ${accentText}`}>· con filtros</span>}
                </span>
                <span className={`text-xs ${accentText}`}>{filtersOpen ? 'Ocultar' : 'Orden y filtros'}</span>
              </button>

              <div className={`${filtersOpen ? 'block' : 'hidden'} lg:block space-y-4`}>
                <div>
                  <p className={sideLabel}>Orden</p>
                  <nav className="flex flex-wrap gap-1 lg:flex-col lg:flex-nowrap">
                    <button onClick={() => setOrderMode('slides')} className={sideItem(orderMode === 'slides')}>
                      <Presentation className="w-4 h-4" />
                      Diapositivas
                    </button>
                    <button onClick={() => setOrderMode('class')} className={sideItem(orderMode === 'class', 'emerald')}>
                      <NotebookPen className="w-4 h-4" />
                      Clase
                    </button>
                  </nav>
                </div>

                <div>
                  <p className={sideLabel}>Tipo</p>
                  <nav className="flex flex-wrap gap-1 lg:flex-col lg:flex-nowrap">
                    {TYPE_FILTERS.map((t) => (
                      <button key={t.id} onClick={() => setSelectedType(t.id)} className={sideItem(selectedType === t.id)}>
                        {t.label}
                      </button>
                    ))}
                  </nav>
                </div>

                <div>
                  <p className={sideLabel}>Documento</p>
                  <nav className="flex flex-wrap gap-1 lg:flex-col lg:flex-nowrap">
                    {DOCUMENTS.map((d) => (
                      <button key={d.id} onClick={() => setSelectedDoc(d.id)} className={sideItem(selectedDoc === d.id)}>
                        {d.label}
                      </button>
                    ))}
                  </nav>
                </div>

                <div>
                  <p className={sideLabel}>Tema</p>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className={`w-full rounded-xl border px-3 py-2 text-sm font-semibold ${bgSubtle}`}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={`pt-3 border-t flex flex-col gap-1 ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                  <button onClick={() => setCompact(!compact)} className={sideItem(false)}>
                    {compact ? <LayoutList className="w-4 h-4" /> : <Rows3 className="w-4 h-4" />}
                    {compact ? 'Vista detallada' : 'Vista compacta'}
                  </button>
                  {hasFilters && (
                    <button onClick={resetFilters} className={sideItem(false)}>
                      <RotateCcw className="w-4 h-4" />
                      Quitar filtros
                    </button>
                  )}
                </div>
              </div>
            </aside>

            {/* ÁREA PRINCIPAL: BUSCADOR Y FICHAS */}
            <div className="space-y-5 min-w-0">
              <div className="relative">
                <Search className={`w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 ${textMuted}`} />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setSearchQuery('');
                  }}
                  placeholder='Busca "1.31", "Cramer", "axiomas", "det(A)"...'
                  className={`w-full rounded-2xl border pl-11 pr-12 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${bgCard}`}
                />
                {searchQuery ? (
                  <button
                    onClick={() => setSearchQuery('')}
                    className={`absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md ${textMuted} hover:text-rose-500`}
                    aria-label="Borrar búsqueda"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : (
                  <kbd className={`hidden sm:block absolute right-3 top-1/2 -translate-y-1/2 text-[10px] px-1.5 py-0.5 rounded border ${bgSubtle} ${textMuted}`}>
                    /
                  </kbd>
                )}
              </div>

              <p className={`text-xs px-1 ${textMuted}`}>
                <strong>{totalShown}</strong> de {SLIDE_ORDERED.length} fichas
              </p>

              {totalShown === 0 ? (
                <div className={`rounded-2xl border p-10 text-center ${bgCard}`}>
                  <p className="font-semibold text-sm mb-1">Sin resultados</p>
                  <p className={`text-xs ${textMuted}`}>
                    Prueba con palabras más generales como “inversa”, “determinante”, “subespacio” o “base”.
                  </p>
                </div>
              ) : (
                sections.map((section) => (
                  <section key={section.key} className="space-y-3">
                    <div className="flex items-baseline justify-between gap-3 px-1 pt-1">
                      <h2 className="text-sm font-bold uppercase tracking-wider">{section.title}</h2>
                      <span className={`text-xs ${textMuted}`}>
                        {section.subtitle} · {section.items.length}
                      </span>
                    </div>
                    <div className={compact ? 'grid sm:grid-cols-2 gap-3' : 'space-y-3'}>
                      {section.items.map(renderTheoremCard)}
                    </div>
                  </section>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'calc' && (
          <MatrixCalculator
            darkMode={darkMode}
            bgCard={bgCard}
            bgSubtle={bgSubtle}
            textMuted={textMuted}
            accentText={accentText}
            openTheorem={openTheorem}
          />
        )}

      </main>

      {renderTheoremModal()}
    </div>
  );
}

export default function App() {
  return (
    <SafeErrorBoundary>
      <AlgebraTheoremFinder />
    </SafeErrorBoundary>
  );
}
