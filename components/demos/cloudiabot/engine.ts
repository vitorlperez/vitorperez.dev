import type { CloudiabotScript } from "@/content/demos/cloudiabot/types";

/**
 * Motor da conversa de agendamento (§6.4): uma máquina de estados pura, sem React.
 * Cada nó do fluxo espera uma resposta rápida; cada resposta vira um evento de webhook
 * (como o back-end de um construtor de fluxo recebe a mensagem). Tudo fictício.
 */

/** Os 5 nós do mapa do fluxo, na ordem. "booking" = consulta criada na agenda (fim). */
export const NODES = ["specialty", "date", "time", "confirm", "booking"] as const;
export type NodeId = (typeof NODES)[number];

export type CardRow = readonly [label: string, value: string];

export type Msg = {
  id: number;
  from: "bot" | "user";
  text: string;
  /** Horário escolhido: o balão faz "pop". */
  pop?: boolean;
  /** Cartão da consulta marcada (check desenhado). */
  card?: readonly CardRow[];
};

/** Evento como chega ao webhook. Sempre 6 campos = 8 linhas de JSON (altura fixa na tela). */
export type WebhookEvent = {
  event: string;
  session: string;
  node: NodeId;
} & Record<string, string>;

export type Picks = { specialty?: string; date?: string; time?: string };

export type Conv = {
  /** Nó que espera a resposta; "booking" = conversa encerrada. */
  node: NodeId;
  picks: Picks;
  messages: readonly Msg[];
  /** Último evento recebido (null antes da 1ª resposta). */
  event: WebhookEvent | null;
  /** Contador de eventos (dá o relógio fictício). */
  seq: number;
};

export type ReplyOption = { id: string; label: string };

export type ReplyResult = {
  next: Conv;
  /** Evento da mensagem da pessoa (mostrado enquanto o bot "digita"). */
  userEvent: WebhookEvent;
  /** Quantas mensagens do bot chegaram com esta resposta. */
  botCount: number;
};

export const SESSION = "s_8f2c";
const CLOCK_START = 9 * 3600 + 41 * 60; // 09:41:00
const CLOCK_STEP = 8; // segundos entre eventos

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** Relógio fictício e determinístico do evento n (09:41:08, 09:41:16…). */
export function clock(seq: number): string {
  const t = CLOCK_START + seq * CLOCK_STEP;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(t / 3600))}:${pad(Math.floor(t / 60) % 60)}:${pad(t % 60)}`;
}

export function isDone(conv: Conv): boolean {
  return conv.node === "booking";
}

export function start(s: CloudiabotScript): Conv {
  return {
    node: "specialty",
    picks: {},
    messages: [
      { id: 0, from: "bot", text: s.greeting },
      { id: 1, from: "bot", text: s.askSpecialty },
    ],
    event: null,
    seq: 0,
  };
}

/** Respostas rápidas do nó atual (vazio no fim). */
export function options(conv: Conv, s: CloudiabotScript): readonly ReplyOption[] {
  switch (conv.node) {
    case "specialty":
      return s.specialties.map(({ id, label }) => ({ id, label }));
    case "date":
      return s.dates.map(({ id, label }) => ({ id, label }));
    case "time":
      return conv.picks.date ? (s.times[conv.picks.date] ?? []) : [];
    case "confirm":
      return [
        { id: "yes", label: s.confirmYes },
        { id: "change", label: s.confirmChange },
      ];
    default:
      return [];
  }
}

/** Rótulos do que já foi escolhido (para os textos do bot e o cartão). */
function labels(picks: Picks, s: CloudiabotScript) {
  const sp = s.specialties.find((x) => x.id === picks.specialty);
  const d = s.dates.find((x) => x.id === picks.date);
  const t = picks.date ? s.times[picks.date]?.find((x) => x.id === picks.time) : undefined;
  return {
    specialty: sp?.label ?? "",
    doctor: sp?.doctor ?? "",
    date: d?.label ?? "",
    iso: d?.iso ?? "",
    time: t?.label ?? "",
    timeId: t?.id ?? "",
  };
}

/** Aplica a resposta `id` ao nó atual. Resposta que não pertence ao nó → null (nada muda). */
export function reply(conv: Conv, id: string, s: CloudiabotScript): ReplyResult | null {
  const opt = options(conv, s).find((o) => o.id === id);
  if (!opt) return null;

  const seq = conv.seq + 1;
  let n = conv.messages.length;
  const userMsg: Msg = { id: n++, from: "user", text: opt.label, ...(conv.node === "time" ? { pop: true } : {}) };
  const userEvent: WebhookEvent = {
    event: "message.received",
    session: SESSION,
    node: conv.node,
    reply_id: id,
    text: opt.label,
    at: clock(seq),
  };

  let picks: Picks = conv.picks;
  let node: NodeId;
  let event: WebhookEvent = userEvent;
  let lastSeq = seq;
  const bot: Msg[] = [];

  switch (conv.node) {
    case "specialty": {
      picks = { specialty: id };
      const l = labels(picks, s);
      bot.push({ id: n++, from: "bot", text: fill(s.askDate, l) });
      node = "date";
      break;
    }
    case "date": {
      picks = { ...picks, date: id, time: undefined };
      bot.push({ id: n++, from: "bot", text: fill(s.askTime, labels(picks, s)) });
      node = "time";
      break;
    }
    case "time": {
      picks = { ...picks, time: id };
      bot.push({ id: n++, from: "bot", text: fill(s.askConfirm, labels(picks, s)) });
      node = "confirm";
      break;
    }
    default: {
      // confirm
      if (id === "change") {
        picks = { ...picks, time: undefined };
        bot.push({ id: n++, from: "bot", text: fill(s.askTimeAgain, labels(picks, s)) });
        node = "time";
        break;
      }
      const l = labels(picks, s);
      const [a, b, c, d] = s.cardLabels;
      bot.push({
        id: n++,
        from: "bot",
        text: s.booked,
        card: [
          [a, l.specialty],
          [b, l.doctor],
          [c, fill(s.when, l)],
          [d, s.protocol],
        ],
      });
      bot.push({ id: n++, from: "bot", text: s.reminder });
      node = "booking";
      lastSeq = seq + 1;
      // A agenda da clínica confirma pelo mesmo webhook.
      event = {
        event: "appointment.created",
        session: SESSION,
        node: "booking",
        appointment_id: `apt_${s.protocol.replace(/\D/g, "")}`,
        slot: `${l.iso}T${l.timeId}`,
        at: clock(lastSeq),
      };
    }
  }

  return {
    next: { node, picks, messages: [...conv.messages, userMsg, ...bot], event, seq: lastSeq },
    userEvent,
    botCount: bot.length,
  };
}

/** JSON do evento, uma string por linha (8 linhas). */
export function eventLines(ev: WebhookEvent): string[] {
  return JSON.stringify(ev, null, 2).split("\n");
}
