import type { AllstacksCopy } from "./types";

// Answer strings in English (only in the demo chunk).

export const copy: AllstacksCopy = {
  locale: "en-US",
  teams: { platform: "Platform", payments: "Payments", mobile: "Mobile" },
  months: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  metrics: {
    cycle: { name: "average cycle time", axis: "Cycle time (days)", trend: "cycle time", unit: "{v} days" },
    throughput: { name: "throughput", axis: "Items completed", trend: "throughput", unit: "{v} items" },
    review: { name: "average PR review time", axis: "PR review (hours)", trend: "PR review time", unit: "{v} h" },
  },
  periodAll: "from August to October",
  periodAllShort: "August to October",
  periodMonth: "in {month}",
  teamsAll: "all",
  and: " and ",
  views: { rank: "team comparison", trend: "trend by sprint", by_sprint: "sprint comparison" },
  chartTitle: {
    rank: "{axis} by team, {period}",
    by_sprint: "{axis} by sprint, {period}",
    trend: "{axis}, {team} team, {period}",
  },
  sentence: {
    rank: {
      max: "Team with the highest {metric} {period}: {top}, at {topValue}. Lowest: {other}, at {otherValue}.",
      min: "Team with the lowest {metric} {period}: {top}, at {topValue}. Highest: {other}, at {otherValue}.",
    },
    by_sprint: {
      max: "Sprint with the highest {metric} {period}: {top}, at {topValue}. Lowest: {other}, at {otherValue}.",
      min: "Sprint with the lowest {metric} {period}: {top}, at {topValue}. Highest: {other}, at {otherValue}.",
    },
    trend:
      "{team} team {metric} {period}: from {first} in {firstLabel} to {last} in {lastLabel} ({delta}). Peak in {peakLabel}, at {peak}.",
  },
  table: { team: "Team", sprint: "Sprint" },
  unknown:
    "I can't answer that with this data. The demo knows cycle time, throughput and PR review time for 3 teams, from August to October. Try:",
  outOfRange: "This demo's data runs from August to October; there are no sprints in {month}. Try:",
};
