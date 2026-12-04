import type { CloudiabotCopy } from "./types";

// Chunk lazy da demo (só PT). Clínica, profissionais, datas e protocolo são fictícios.

export const copy: CloudiabotCopy = {
  ui: {
    title: "Agendamento por chatbot",
    caption:
      "Reconstrução didática, sem código da Cloudiabot. Lá o Vitor escrevia as APIs do construtor de fluxo de chatbot e as integrações com mensageria e plataformas de saúde que marcavam consultas sem atendente. Aqui cada nó do fluxo é uma pergunta, e cada resposta chega ao back-end como um evento de webhook.",
    clinicName: "Clínica Igarapé",
    clinicMark: "I",
    clinicRole: "Assistente automática",
    chatLabel: "Conversa",
    repliesLabel: "Respostas rápidas",
    typing: "Assistente digitando",
    typingStatic: "digitando…",
    restart: "Reiniciar conversa",
    flowLabel: "Mapa do fluxo",
    nodes: ["Especialidade", "Data", "Horário", "Confirmação", "Agenda da clínica"],
    webhookLabel: "Último evento do webhook",
    webhookEmpty: "Nenhum evento ainda. Escolha uma resposta.",
    webhookRegion: "JSON do último evento",
    bookedCard: "Consulta marcada",
    announce: "{text} Opções: {options}.",
    announceDone: "{text} Conversa encerrada. Use Reiniciar conversa para começar de novo.",
  },
  script: {
    greeting: "Olá! Sou a assistente virtual da Clínica Igarapé.",
    askSpecialty: "Qual especialidade você procura?",
    specialties: [
      { id: "cardio", label: "Cardiologia", doctor: "Dra. Helena Campos" },
      { id: "derma", label: "Dermatologia", doctor: "Dr. Rui Matos" },
      { id: "pedia", label: "Pediatria", doctor: "Dra. Lia Prado" },
    ],
    askDate: "Para {specialty}, {doctor} atende nestes dias:",
    dates: [
      { id: "d13", label: "seg., 13/09", iso: "2027-09-13" },
      { id: "d14", label: "ter., 14/09", iso: "2027-09-14" },
      { id: "d16", label: "qui., 16/09", iso: "2027-09-16" },
    ],
    askTime: "Horários livres em {date}:",
    askTimeAgain: "Sem problema. Os horários de {date} são:",
    times: {
      d13: [
        { id: "08:30", label: "08:30" },
        { id: "10:00", label: "10:00" },
        { id: "15:30", label: "15:30" },
      ],
      d14: [
        { id: "09:00", label: "09:00" },
        { id: "11:30", label: "11:30" },
        { id: "16:00", label: "16:00" },
      ],
      d16: [
        { id: "07:30", label: "07:30" },
        { id: "13:00", label: "13:00" },
        { id: "17:30", label: "17:30" },
      ],
    },
    askConfirm: "Confirmo {specialty} com {doctor}, {date} às {time}?",
    confirmYes: "Confirmar",
    confirmChange: "Trocar horário",
    booked: "Pronto, sua consulta está marcada.",
    cardLabels: ["Especialidade", "Profissional", "Quando", "Protocolo"],
    when: "{date} às {time}",
    protocol: "AG-2041",
    reminder: "Você recebe um lembrete aqui na véspera.",
  },
};
