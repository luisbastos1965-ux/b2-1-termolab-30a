import { STATION_SERIES } from "../data";
import type { StationId, StationSeries } from "../types";

export const START_BUDGET = 1100;
export const RUNNING_COST = 40;
export const REPEAT_COST = 70;

export const GEAR = {
  termoSimples: { name: "Termómetro simples", cost: 100, note: "Dá 3 leituras diferentes.", slot: "temp" },
  termoAbrigo: { name: "Termómetro em abrigo", cost: 250, note: "Reduz a dúvida a 2 leituras.", slot: "temp" },
  pluvSimples: { name: "Pluviómetro manual", cost: 100, note: "Dá 3 leituras diferentes.", slot: "rain" },
  pluvAuto: { name: "Pluviómetro automático", cost: 250, note: "Reduz a dúvida a 2 leituras.", slot: "rain" },
  arquivo: { name: "Arquivo regional", cost: 150, note: "Mostra os valores anuais do teu local.", slot: "extra" },
  tecnico: { name: "Técnico avençado", cost: 120, note: "Cada verificação custa metade.", slot: "extra" },
} as const;
export type GearId = keyof typeof GEAR;

export interface Reading {
  temp: number;
  rain: number;
  temps: readonly number[];
  rains: readonly number[];
}

export interface Point {
  temp: number;
  rain: number;
}

export type PressTheme =
  | "tempo-clima"
  | "instrumentos"
  | "graficos"
  | "fatores"
  | "portugal";

export interface PressOption {
  label: string;
  delta: number;
  reply: string;
}

export interface PressQuestion {
  id: string;
  who: string;
  text: string;
  theme: PressTheme;
  stations?: readonly StationId[];
  options: readonly PressOption[];
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  return items
    .map((item) => [random(), item] as const)
    .sort((a, b) => a[0] - b[0])
    .map(([, item]) => item);
}

/** Junta ao valor certo leituras de outros locais (ou de avaria) suficientemente diferentes. */
function options(
  value: number,
  others: readonly number[],
  faults: readonly number[],
  count: number,
  gap: number,
  random: () => number
) {
  const picked = [value];
  for (const candidate of [...shuffle(others, random), ...faults]) {
    if (picked.length < count && picked.every((p) => Math.abs(p - candidate) >= gap)) {
      picked.push(candidate);
    }
  }
  return picked.sort((a, b) => a - b);
}

export function createReadings(
  stationId: StationId,
  gear: readonly GearId[],
  random: () => number = Math.random
): Reading[] {
  const station: StationSeries = STATION_SERIES.find((s) => s.id === stationId) ?? STATION_SERIES[0];
  const others = STATION_SERIES.filter((s) => s.id !== station.id);
  return station.series.map((m, i) => {
    const round = (v: number) => Math.round(v * 10) / 10;
    return {
      temp: m.tempC,
      rain: m.precipMm,
      temps: options(
        m.tempC,
        others.map((s) => s.series[i].tempC),
        [round(m.tempC + 8), round(m.tempC - 6)],
        gear.includes("termoAbrigo") ? 2 : 3,
        2,
        random
      ),
      rains: options(
        m.precipMm,
        others.map((s) => s.series[i].precipMm),
        [m.precipMm * 3 + 45, m.precipMm * 5 + 90],
        gear.includes("pluvAuto") ? 2 : 3,
        18,
        random
      ),
    };
  });
}

export const PRESS_BANK: readonly PressQuestion[] = [
  // --- TEMPO VS. CLIMA (6) ---
  {
    id: "tc-1",
    theme: "tempo-clima",
    who: "Um jornalista telefona",
    text: "Choveu sem parar toda a semana. Pode escrever que o clima daqui está a ficar mais húmido?",
    options: [
      { label: "Confirmar: a semana foi excecional", delta: -25, reply: "Uma semana é estado do tempo. Foste desmentido." },
      { label: "Recusar: só séries de cerca de 30 anos descrevem o clima", delta: 5, reply: "O jornal citou-te como fonte rigorosa." },
      { label: "Dizer que talvez, se chover também para o mês que vem", delta: -15, reply: "Dois meses continuam a não ser clima." },
    ],
  },
  {
    id: "tc-2",
    theme: "tempo-clima",
    who: "A Câmara Municipal pede um parecer",
    text: "Queremos dimensionar o reservatório de água para as próximas décadas. Que dados usamos?",
    options: [
      { label: "A previsão para os próximos dias", delta: -25, reply: "A previsão não serve para planear décadas." },
      { label: "O ano passado, que é o mais recente", delta: -15, reply: "Um só ano pode ser muito seco ou muito húmido." },
      { label: "As normais de 30 anos, com atenção aos meses secos", delta: 5, reply: "O reservatório foi aprovado com o teu parecer." },
    ],
  },
  {
    id: "tc-3",
    theme: "tempo-clima",
    who: "Uma rádio local pergunta em direto",
    text: "Qual é a ciência que estuda a atmosfera em toda a sua espessura para prever o estado do tempo?",
    options: [
      { label: "Meteorologia (perspetiva prospetiva)", delta: 5, reply: "Resposta limpa e rigorosa em direto." },
      { label: "Climatologia (perspetiva prospetiva)", delta: -20, reply: "A Climatologia é retrospetiva e foca-se em séries longas." },
      { label: "Cartografia hipsométrica", delta: -25, reply: "Hipsometria refere-se ao relevo e altitudes." },
    ],
  },
  {
    id: "tc-4",
    theme: "tempo-clima",
    who: "Um agricultor liga para a estação",
    text: "Ouvi dizer que para definir um clima bastam 3 anos de registos. Confirma?",
    options: [
      { label: "Sim, se forem anos consecutivos", delta: -20, reply: "Séries curtas distorcem o padrão climático." },
      { label: "Não: no mínimo 10 anos, sendo 30 anos o ideal", delta: 5, reply: "Explicaste corretamente a norma climatológica." },
      { label: "Bastam 6 meses de inverno e 6 de verão", delta: -25, reply: "Um único ano não representa a sucessão habitual." },
    ],
  },
  {
    id: "tc-5",
    theme: "tempo-clima",
    who: "Um aluno do 10.º ano escreve-te",
    text: "Que organismo em Portugal é responsável pela previsão meteorológica e avisos?",
    options: [
      { label: "IPMA (Instituto Português do Mar e da Atmosfera)", delta: 5, reply: "Certíssimo." },
      { label: "INE (Instituto Nacional de Estatística)", delta: -20, reply: "O INE trata de estatísticas gerais, não de previsão sinótica." },
      { label: "DGEG (Direção-Geral de Energia e Geologia)", delta: -15, reply: "A DGEG trata de energia e geologia." },
    ],
  },
  {
    id: "tc-6",
    theme: "tempo-clima",
    who: "Comentário numa rede social",
    text: "«Hoje estiveram 12 °C em agosto, logo o aquecimento global acabou.» Como respondes?",
    options: [
      { label: "Concordar: o termómetro não mente", delta: -25, reply: "Confundiste um dia frio com tendência climática." },
      { label: "Explicar que um dia isolado é estado do tempo, não clima", delta: 5, reply: "Separaste bem a escala diária da escala de 30 anos." },
      { label: "Ignorar a temperatura porque o verão só depende da chuva", delta: -15, reply: "Temperatura e precipitação são ambas elementos do clima." },
    ],
  },

  // --- INSTRUMENTOS E UNIDADES (6) ---
  {
    id: "in-1",
    theme: "instrumentos",
    who: "Novo estagiário da estação",
    text: "O que mede o pluviómetro e em que unidade registamos os dados?",
    options: [
      { label: "Precipitação, em mm (ou l/m²)", delta: 5, reply: "Registo validado." },
      { label: "Pressão atmosférica, em hPa", delta: -20, reply: "Isso é função do barómetro." },
      { label: "Humidade atmosférica, em %", delta: -15, reply: "Isso é função do higrómetro." },
    ],
  },
  {
    id: "in-2",
    theme: "instrumentos",
    who: "Revisão do inventário técnico",
    text: "Precisamos de medir a velocidade do vento na torre. Que instrumento encomendas?",
    options: [
      { label: "Barómetro", delta: -20, reply: "O barómetro mede a pressão do ar." },
      { label: "Anemómetro", delta: 5, reply: "Encomenda correta." },
      { label: "Higrómetro", delta: -15, reply: "O higrómetro mede humidade atmosférica." },
    ],
  },
  {
    id: "in-3",
    theme: "instrumentos",
    who: "Um técnico novato pergunta",
    text: "A pressão atmosférica está em 1018 hPa. Que aparelho fez essa leitura?",
    options: [
      { label: "Barómetro", delta: 5, reply: "Correto: em hPa ou mb." },
      { label: "Termómetro de máxima e mínima", delta: -20, reply: "Esse mede a temperatura em °C." },
      { label: "Pluviómetro automático", delta: -20, reply: "Esse mede precipitação em mm." },
    ],
  },
  {
    id: "in-4",
    theme: "instrumentos",
    who: "Auditoria de qualidade",
    text: "Na ficha de campo falta a unidade da nebulosidade. Qual é a correta?",
    options: [
      { label: "Décimos ou oitavos de céu coberto", delta: 5, reply: "Boa leitura técnica." },
      { label: "Milímetros por metro quadrado", delta: -20, reply: "Essa unidade é da precipitação." },
      { label: "Quilómetros por hora", delta: -15, reply: "Essa unidade é da velocidade do vento." },
    ],
  },
  {
    id: "in-5",
    theme: "instrumentos",
    who: "Pedido de esclarecimento",
    text: "O higrómetro avariou. Que elemento do clima fica sem medição direta?",
    options: [
      { label: "Insolação (horas de Sol a descoberto)", delta: -15, reply: "Para a insolação usa-se o heliógrafo." },
      { label: "Humidade atmosférica", delta: 5, reply: "Exato." },
      { label: "Velocidade do vento", delta: -20, reply: "O vento é medido pelo anemómetro." },
    ],
  },
  {
    id: "in-6",
    theme: "instrumentos",
    who: "Dúvida num relatório internacional",
    text: "Um relatório americano indica 68 °F. A quantos graus Celsius corresponde?",
    options: [
      { label: "15 °C", delta: -15, reply: "(68 − 32) / 1,8 dá 20 °C." },
      { label: "20 °C", delta: 5, reply: "Conversão exata: (68 − 32) / 1,8 = 20 °C." },
      { label: "25 °C", delta: -20, reply: "Valor demasiado alto para 68 °F." },
    ],
  },

  // --- GRÁFICOS E CRITÉRIO P ≤ 2T (6) ---
  {
    id: "gr-1",
    theme: "graficos",
    who: "Revisão do gráfico termopluviométrico",
    text: "Num mês com T = 20 °C e P = 35 mm, como classificas esse mês?",
    options: [
      { label: "Mês seco, porque 35 ≤ 40 (P ≤ 2T)", delta: 5, reply: "Aplicação perfeita da regra." },
      { label: "Mês húmido, porque 35 > 20", delta: -20, reply: "Na escala P = 2T tens de comparar com o dobro da temperatura." },
      { label: "Não é possível classificar sem saber a pressão", delta: -15, reply: "O critério de mês seco usa apenas P e T." },
    ],
  },
  {
    id: "gr-2",
    theme: "graficos",
    who: "Um jornalista observa o gráfico",
    text: "Porque é que a barra de precipitação e a linha de temperatura usam escalas diferentes?",
    options: [
      { label: "Porque P é representado no dobro da escala de T (P = 2T)", delta: 5, reply: "Explicação rigorosa." },
      { label: "Apenas por estética visual", delta: -20, reply: "A proporção P = 2T é um critério climático, não estético." },
      { label: "Porque a temperatura nunca passa dos 20 °C", delta: -15, reply: "Muitas estações ultrapassam os 20 °C no verão." },
    ],
  },
  {
    id: "gr-3",
    theme: "graficos",
    who: "Avaliação anual da estação",
    text: "Como se calcula a amplitude térmica anual de um gráfico termopluviométrico?",
    options: [
      { label: "Média de todos os meses a dividir por 12", delta: -20, reply: "Isso é a temperatura média anual." },
      { label: "Diferença entre a temperatura do mês mais quente e do mais frio", delta: 5, reply: "Certo: ΔT = Tmáx − Tmín." },
      { label: "Soma da precipitação do inverno e do verão", delta: -25, reply: "Amplitude térmica refere-se apenas à temperatura." },
    ],
  },
  {
    id: "gr-4",
    theme: "graficos",
    who: "Conferência de dados",
    text: "Num gráfico de barras, o mês de julho tem T = 24 °C e P = 48 mm. É mês seco?",
    options: [
      { label: "Sim, porque P ≤ 2T (48 ≤ 48)", delta: 5, reply: "Exato: o limite inclui igualdade." },
      { label: "Não, porque só é seco quando P = 0 mm", delta: -20, reply: "Pode chover algum valor e ainda ser mês seco." },
      { label: "Não, porque 48 mm é muito acima de 24 °C", delta: -15, reply: "Compara-se sempre com 2T (48 mm)." },
    ],
  },
  {
    id: "gr-5",
    theme: "graficos",
    who: "Correção de prova de campo",
    text: "O que significa uma linha térmica quase plana ao longo dos 12 meses?",
    options: [
      { label: "Elevada amplitude térmica anual", delta: -20, reply: "Linha plana indica pouca variação térmica." },
      { label: "Reduzida amplitude térmica anual", delta: 5, reply: "Boa leitura." },
      { label: "Ausência de precipitação", delta: -15, reply: "A linha representa a temperatura, não a chuva." },
    ],
  },
  {
    id: "gr-6",
    theme: "graficos",
    who: "Interpretação de hemisfério",
    text: "Se as temperaturas mais baixas ocorrem em julho e agosto, em que hemisfério fica a estação?",
    options: [
      { label: "Hemisfério Norte", delta: -20, reply: "No Norte, julho e agosto são meses de verão." },
      { label: "Hemisfério Sul", delta: 5, reply: "Correto: estações invertidas face ao Norte." },
      { label: "Só pode estar no Equador", delta: -15, reply: "No Equador a variação anual é mínima." },
    ],
  },

  // --- FATORES EXPLICATIVOS (6) ---
  {
    id: "fa-1",
    theme: "fatores",
    who: "Pergunta numa visita técnica",
    text: "Em regra, o que acontece à temperatura à medida que a altitude aumenta?",
    options: [
      { label: "Aumenta cerca de 6,5 °C por cada 1000 m", delta: -20, reply: "A temperatura diminui com a altitude." },
      { label: "Diminui segundo o gradiente térmico vertical (≈ 6,5 °C/1000 m)", delta: 5, reply: "Rigoroso." },
      { label: "Mantém-se sempre constante", delta: -15, reply: "O ar torna-se mais rarefeito em altitude." },
    ],
  },
  {
    id: "fa-2",
    theme: "fatores",
    who: "Comparação entre litoral e interior",
    text: "Porque é que as áreas litorais têm amplitudes térmicas menores do que o interior?",
    options: [
      { label: "Pelo efeito moderador do oceano", delta: 5, reply: "O mar aquece e arrefece mais devagar que a terra." },
      { label: "Porque estão mais perto dos polos", delta: -20, reply: "A proximidade do mar não depende de estar mais a norte." },
      { label: "Porque nunca têm nebulosidade", delta: -15, reply: "O litoral costuma ter mais humidade e nebulosidade." },
    ],
  },
  {
    id: "fa-3",
    theme: "fatores",
    who: "Debate sobre relevo",
    text: "No hemisfério Norte, qual é a vertente mais quente e soalheira?",
    options: [
      { label: "Vertente virada a norte (umbria)", delta: -20, reply: "Essa recebe menos horas de Sol." },
      { label: "Vertente virada a sul (soalheira)", delta: 5, reply: "Recebe maior exposição aos raios solares." },
      { label: "Ambas recebem sempre a mesma radiação", delta: -15, reply: "A exposição modifica o ângulo e as horas de Sol." },
    ],
  },
  {
    id: "fa-4",
    theme: "fatores",
    who: "Análise de circulação atmosférica",
    text: "Um centro de altas pressões (anticiclone) está geralmente associado a que estado do tempo?",
    options: [
      { label: "Céu limpo e ausência de precipitação", delta: 5, reply: "O ar descendente aquece e impede a condensação." },
      { label: "Céu muito nublado e chuva persistente", delta: -20, reply: "Isso associa-se a baixas pressões (depressões)." },
      { label: "Trovoadas frontais diárias", delta: -20, reply: "As frentes ligam-se a depressões barométricas." },
    ],
  },
  {
    id: "fa-5",
    theme: "fatores",
    who: "Observação na encosta",
    text: "Numa montanha exposta a ventos húmidos do oceano, onde chove mais?",
    options: [
      { label: "Na vertente a barlavento (expresa aos ventos húmidos)", delta: 5, reply: "O ar sobe, arrefece e condensa." },
      { label: "Na vertente a sotavento (abrigada)", delta: -20, reply: "Ao descer a sotavento o ar aquece e seca." },
      { label: "Apenas no fundo do vale seco", delta: -15, reply: "É a subida forçada que provoca chuva orográfica." },
    ],
  },
  {
    id: "fa-6",
    theme: "fatores",
    who: "Questão de latitude",
    text: "Porque é que as temperaturas médias diminuem do Equador para os polos?",
    options: [
      { label: "Porque os raios solares incidem com menor inclinação nos polos", delta: -20, reply: "Nos polos a inclinação (obliquidade) é maior." },
      { label: "Porque o ângulo de incidência diminui e a área a aquecer aumenta", delta: 5, reply: "Explicação física precisa." },
      { label: "Porque a atmosfera desaparece junto ao Equador", delta: -25, reply: "A atmosfera envolve todo o globo." },
    ],
  },

  // --- CASOS DE PORTUGAL (6) ---
  {
    id: "pt-1",
    theme: "portugal",
    who: "Nota do arquivo nacional",
    text: "Porque é que Bragança apresenta maior amplitude térmica anual do que o Porto?",
    options: [
      { label: "Pela maior continentalidade e menor influência marítima", delta: 5, reply: "Certo: as serras também barram parte dos ventos húmidos." },
      { label: "Porque Bragança fica à beira-mar", delta: -25, reply: "Bragança situa-se no interior nordeste." },
      { label: "Porque o Porto fica a mais de 1400 m de altitude", delta: -20, reply: "O Porto está a cerca de 93 m." },
    ],
  },
  {
    id: "pt-2",
    theme: "portugal",
    who: "Relatório da Serra da Estrela",
    text: "Porque é que Penhas Douradas tem temperatura média anual tão baixa (9,1 °C)?",
    options: [
      { label: "Por estar no extremo sul", delta: -20, reply: "Fica no centro interior, não no sul." },
      { label: "Devido à elevada altitude (1481 m)", delta: 5, reply: "A altitude reduz fortemente a temperatura." },
      { label: "Por ter menos precipitação que Faro", delta: -15, reply: "Penhas Douradas tem mais de 1700 mm/ano." },
    ],
  },
  {
    id: "pt-3",
    theme: "portugal",
    who: "Boletim sazonal",
    text: "Em Portugal continental, que centro barométrico favorece o tempo quente e seco no verão?",
    options: [
      { label: "Anticiclone dos Açores", delta: 5, reply: "Desloca-se para norte e afasta as depressões frontais." },
      { label: "Baixas pressões subpolares", delta: -20, reply: "Essas predominam no inverno trazendo chuva." },
      { label: "Depressão equatorial permanente", delta: -25, reply: "Não atua sobre Portugal continental." },
    ],
  },
  {
    id: "pt-4",
    theme: "portugal",
    who: "Comparação Norte–Sul",
    text: "Comparando Porto e Faro, onde é mais longa a estação seca estival?",
    options: [
      { label: "No Porto", delta: -20, reply: "No litoral norte a estação seca é curta." },
      { label: "Em Faro", delta: 5, reply: "No sul a estação seca pode chegar a 6 meses." },
      { label: "Têm exatamente o mesmo número de meses secos", delta: -15, reply: "A estação seca aumenta de norte para sul." },
    ],
  },
  {
    id: "pt-5",
    theme: "portugal",
    who: "Leitura do mapa hipsométrico",
    text: "Que conjunto montanhoso funciona como barreira de condensação no Noroeste?",
    options: [
      { label: "Serras paralelas à costa (ex.: Peneda-Gerês, Marão)", delta: 5, reply: "Serras concordantes retêm humidade a barlavento." },
      { label: "Planície do Guadiana", delta: -20, reply: "O Alentejo é maioritariamente aplanado." },
      { label: "Arquipélago das Berlengas", delta: -25, reply: "Não constitui barreira de condensação continental." },
    ],
  },
  {
    id: "pt-6",
    theme: "portugal",
    who: "Dúvida sobre o vale do Douro",
    text: "Porque é que o vale superior do Douro é muito seco e quente no verão?",
    options: [
      { label: "Fica abrigado dos ventos húmidos do Atlântico pelas serras a oeste", delta: 5, reply: "Correto: efeito de barreira e encaixe do vale." },
      { label: "Porque é banhado diretamente por correntes frias polares", delta: -20, reply: "Não tem fachada marítima." },
      { label: "Porque nunca regista temperatura acima de 20 °C", delta: -20, reply: "É uma das áreas com verões mais quentes." },
    ],
  },
];

export function pickPressSchedule(
  pool: readonly PressQuestion[],
  stationId: StationId,
  months: readonly number[] = [2, 6, 10],
  random: () => number = Math.random
): Record<number, PressQuestion> {
  const eligible = pool.filter((q) => !q.stations || q.stations.includes(stationId));
  const source = eligible.length >= months.length ? eligible : pool;
  const shuffled = shuffle(source, random);

  return Object.fromEntries(
    months.map((monthIndex, i) => [monthIndex, shuffled[i % shuffled.length]])
  );
}
