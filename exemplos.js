// Dados de exemplo usados na galeria
const A = n => `amostras/${String(n).padStart(2, '0')}.jpg`;

const EXEMPLOS = {
  feed: [
    ['f00', { foto: A(5) }],
    ['f01', { foto: A(4), simbolo: 'linha-topo' }],
    ['f02', { foto: A(2), lado: 'direita' }],
    ['f03', { foto: A(7), posFoto: '50% 40%' }],
    ['f04', { foto: A(1) }],
    ['f05', {}],
    ['f06', { foto: A(8) }],
    ['f07', {}],
    ['f08', { foto: A(3) }],
    ['f09', { foto: A(5), foto2: A(6) }],
    ['f10', { foto: A(11), posFoto: '30% 50%' }],
    ['f11', {}],
    ['f12', { foto: A(7) }],
  ],
  story: [
    ['s00', { foto: A(6) }],
    ['s01', { foto: A(1) }],
    ['s02', { foto: A(4) }],
    ['s03', { foto: A(7) }],
    ['s05', {}],
    ['s06', { foto: A(9), posFoto: '40% 50%' }],
    ['s07', { foto: A(10) }],
  ],
  modular: Object.keys(LAYOUTS).map((k, i) => ['f01', { foto: A([4, 1, 5, 3, 6, 2, 9, 10, 8][i]), simbolo: k, _rotulo: LAYOUTS[k] }]),
  cores: [
    ['f05', { fundo: 'laterita', titulo: 'Construir com\nterra é construir\ncom o lugar.' }],
    ['f05', { fundo: 'saibro', titulo: 'A parede\nque respira.' }],
    ['f05', { fundo: 'cal', titulo: 'Do primeiro\ntraço à última\nparede.' }],
    ['f05', { fundo: 'cerne', titulo: '24 projetos\nem terra crua.' }],
    ['f02', { foto: A(10), lado: 'esquerda', fundo: 'pilao' }],
    ['f06', { foto: A(3), fundo: 'pilao', titulo: 'Terra, água\ne tempo.' }],
    ['f07', { fundo: 'cal', titulo: 'Casa Terezópolis', local: 'Terezópolis de Goiás, GO', ano: '2023', area: '310 m²', tecnica: 'Taipa de pilão', fase: 'Consultoria' }],
    ['f10', { foto: A(2), fundo: 'pilao' }],
  ],
};

// Série modular (referência) e série padrão
EXEMPLOS.referencia = [
  ...Object.keys(COMPOSICOES).map((k, i) => ['m01', { composicao: k, foto: A([3, 5, 1, 2, 7, 6, 11, 4, 8, 10][i]), _rotulo: 'Modular · ' + COMPOSICOES[k].nome }]),
  ['m02', { letra: 'G', _rotulo: 'Letra gigante · G' }],
  ['m02', { letra: 'ponto', fundo: 'laterita', _rotulo: 'Letra gigante · ponto' }],
  ['m02', { letra: 'diagonal', fundo: 'pilao', _rotulo: 'Letra gigante · diagonal' }],
  ['m02', { letra: 'T', fundo: 'saibro', _rotulo: 'Letra gigante · T' }],
  ['m03', {}],
  ['m05', { foto: A(5) }],
  ['m06', { foto: A(9) }],
  ['m07', { foto: A(10), posFoto: '50% 60%' }],
  ['m08', { foto: A(1) }],
  ['m01', { composicao: 'direita', fundo: 'pilao', foto: A(8), _rotulo: 'Modular · fundo pilão' }],
  ['m01', { composicao: 'canto-inf', fundo: 'laterita', foto: A(2), _rotulo: 'Modular · fundo laterita' }],
];
EXEMPLOS.carrossel = [
  ['m04', { parte: 1, foto: A(4), _rotulo: 'Carrossel contínuo · slide 1' }],
  ['m04', { parte: 2, foto: A(4), _rotulo: 'Carrossel contínuo · slide 2' }],
];
EXEMPLOS.storyNovo = [
  ['s08', { foto: A(6) }],
  ['s08', { composicao: 'canto-sup', foto: A(3), _rotulo: 'Story · Modular canto superior' }],
  ['s09', { letra: 'G', fundo: 'pilao', _rotulo: 'Story · Letra gigante G' }],
  ['s12', {}],
];

// Variações invertidas: original e variação lado a lado
EXEMPLOS.variacoes = [
  ['f03', { foto: A(7), posFoto: '50% 40%' }], ['f03b', { foto: A(7), posFoto: '50% 40%' }],
  ['f04', { foto: A(1) }], ['f04b', { foto: A(1) }],
  ['f05', {}], ['f05b', {}],
  ['f06', { foto: A(8) }], ['f06b', { foto: A(8) }],
  ['f07', {}], ['f07b', {}],
  ['f08', { foto: A(3) }], ['f08b', { foto: A(3) }],
  ['f10', { foto: A(11), posFoto: '30% 50%' }], ['f10b', { foto: A(11), posFoto: '30% 50%' }],
  ['f11', {}], ['f11b', {}],
  ['f12', { foto: A(7) }], ['f12b', { foto: A(7) }],
  ['m05', { foto: A(5) }], ['m05b', { foto: A(5) }],
  ['m06', { foto: A(9) }], ['m06b', { foto: A(9) }],
  ['m07', { foto: A(10), posFoto: '50% 60%' }], ['m07b', { foto: A(10), posFoto: '50% 60%' }],
  ['m08', { foto: A(1) }], ['m08b', { foto: A(1) }],
];
EXEMPLOS.storyVar = [
  ['s02', { foto: A(4) }], ['s02b', { foto: A(4) }],
  ['s03', { foto: A(7) }], ['s03b', { foto: A(7) }],
  ['s06', { foto: A(9), posFoto: '40% 50%' }], ['s06b', { foto: A(9), posFoto: '40% 50%' }],
  ['s07', { foto: A(10) }], ['s07b', { foto: A(10) }],
  ['s12', {}], ['s12b', {}],
];

// Grades de fotos (sem marca) e composições de "Duas fotos"
EXEMPLOS.grade = [
  ...Object.keys(ARRANJOS_GRADE[2]).map((k, i) => ['g02', { arranjo: k, foto: A(1 + i % 10), foto2: A(3 + i % 8), _rotulo: '2 fotos · ' + ARRANJOS_GRADE[2][k].nome }]),
  ...Object.keys(ARRANJOS_GRADE[3]).map((k, i) => ['g03', { arranjo: k, foto: A(2 + i % 9), foto2: A(5), foto3: A(9), _rotulo: '3 fotos · ' + ARRANJOS_GRADE[3][k].nome }]),
  ...Object.keys(ARRANJOS_GRADE[4]).map((k, i) => ['g04', { arranjo: k, foto: A(4), foto2: A(7), foto3: A(1 + i), foto4: A(10), _rotulo: '4 fotos · ' + ARRANJOS_GRADE[4][k].nome }]),
];
EXEMPLOS.duas = Object.keys(ARRANJOS_DUAS).map((k, i) => ['f09', { arranjo: k, foto: A(5), foto2: A(6 + i % 4), _rotulo: 'Duas fotos · ' + ARRANJOS_DUAS[k].nome }]);
