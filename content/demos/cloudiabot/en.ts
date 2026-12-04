import type { CloudiabotCopy } from "./types";

// Lazy demo chunk (EN only). Clinic, providers, dates and reference number are fictional.

export const copy: CloudiabotCopy = {
  ui: {
    title: "Chatbot appointment booking",
    caption:
      "A teaching rebuild, with no Cloudiabot code. There Vitor wrote the chatbot flow builder APIs and the messaging and healthcare integrations that booked appointments with no human agent. Here each flow node is a question, and each answer reaches the back end as a webhook event.",
    clinicName: "Igarapé Clinic",
    clinicMark: "I",
    clinicRole: "Automated assistant",
    chatLabel: "Conversation",
    repliesLabel: "Quick replies",
    typing: "Assistant is typing",
    typingStatic: "typing…",
    restart: "Restart conversation",
    flowLabel: "Flow map",
    nodes: ["Specialty", "Date", "Time", "Confirmation", "Clinic calendar"],
    webhookLabel: "Latest webhook event",
    webhookEmpty: "No events yet. Pick a reply.",
    webhookRegion: "Latest event JSON",
    bookedCard: "Appointment booked",
    announce: "{text} Options: {options}.",
    announceDone: "{text} Conversation over. Use Restart conversation to start again.",
  },
  script: {
    greeting: "Hi! I'm the Igarapé Clinic virtual assistant.",
    askSpecialty: "Which specialty are you looking for?",
    specialties: [
      { id: "cardio", label: "Cardiology", doctor: "Dr. Helena Campos" },
      { id: "derma", label: "Dermatology", doctor: "Dr. Rui Matos" },
      { id: "pedia", label: "Pediatrics", doctor: "Dr. Lia Prado" },
    ],
    askDate: "For {specialty}, {doctor} sees patients on these days:",
    dates: [
      { id: "d13", label: "Mon, Sep 13", iso: "2027-09-13" },
      { id: "d14", label: "Tue, Sep 14", iso: "2027-09-14" },
      { id: "d16", label: "Thu, Sep 16", iso: "2027-09-16" },
    ],
    askTime: "Open slots on {date}:",
    askTimeAgain: "No problem. The slots on {date} are:",
    times: {
      d13: [
        { id: "08:30", label: "8:30 AM" },
        { id: "10:00", label: "10:00 AM" },
        { id: "15:30", label: "3:30 PM" },
      ],
      d14: [
        { id: "09:00", label: "9:00 AM" },
        { id: "11:30", label: "11:30 AM" },
        { id: "16:00", label: "4:00 PM" },
      ],
      d16: [
        { id: "07:30", label: "7:30 AM" },
        { id: "13:00", label: "1:00 PM" },
        { id: "17:30", label: "5:30 PM" },
      ],
    },
    askConfirm: "Shall I book {specialty} with {doctor}, {date} at {time}?",
    confirmYes: "Confirm",
    confirmChange: "Change time",
    booked: "Done, your appointment is booked.",
    cardLabels: ["Specialty", "Provider", "When", "Reference"],
    when: "{date} at {time}",
    protocol: "AG-2041",
    reminder: "You'll get a reminder here the day before.",
  },
};
