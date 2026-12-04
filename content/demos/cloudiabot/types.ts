/**
 * Dados da demo Cloudiabot (§6.4). Tudo fictício: clínica, profissionais, datas, horários,
 * sessão e protocolo. Os ids (especialidades, datas, horários) são iguais em PT e EN (conferido
 * no teste); só os rótulos mudam.
 */

export type Specialty = {
  id: string;
  label: string;
  /** Profissional fictícia que atende a especialidade. */
  doctor: string;
};

export type DateOption = {
  id: string;
  /** Rótulo curto do botão ("seg., 13/09"). */
  label: string;
  /** Data ISO usada no evento do webhook. */
  iso: string;
};

export type TimeOption = { id: string; label: string };

/** Roteiro do bot. Placeholders: {specialty} {doctor} {date} {time}. */
export type CloudiabotScript = {
  greeting: string;
  askSpecialty: string;
  specialties: readonly Specialty[];
  /** {specialty} {doctor} */
  askDate: string;
  /** Exatamente 3 datas. */
  dates: readonly DateOption[];
  /** {date} */
  askTime: string;
  /** Depois de "Trocar horário". {date} */
  askTimeAgain: string;
  /** Exatamente 3 horários por data (id da data → horários). */
  times: Readonly<Record<string, readonly TimeOption[]>>;
  /** {specialty} {doctor} {date} {time} */
  askConfirm: string;
  confirmYes: string;
  confirmChange: string;
  booked: string;
  /** Rótulos do cartão da consulta: especialidade, profissional, quando, protocolo. */
  cardLabels: readonly [string, string, string, string];
  /** {date} {time} */
  when: string;
  protocol: string;
  reminder: string;
};

/** Textos da janela. */
export type CloudiabotUi = {
  title: string;
  /** Sob a janela: o que a demo mostra. */
  caption: string;
  clinicName: string;
  /** Letra do avatar da clínica. */
  clinicMark: string;
  clinicRole: string;
  chatLabel: string;
  repliesLabel: string;
  /** Rótulo acessível dos 3 pontos animados. */
  typing: string;
  /** Texto estático no reduced-motion. */
  typingStatic: string;
  restart: string;
  flowLabel: string;
  /** Rótulos dos 5 nós do fluxo, na ordem. */
  nodes: readonly [string, string, string, string, string];
  webhookLabel: string;
  webhookEmpty: string;
  /** Rótulo da caixa do JSON (região rolável). */
  webhookRegion: string;
  /** Rótulo sr-only do cartão final. */
  bookedCard: string;
  /** Anúncio do aria-live: "{text} Opções: {options}." */
  announce: string;
  announceDone: string;
};

export type CloudiabotCopy = { ui: CloudiabotUi; script: CloudiabotScript };
