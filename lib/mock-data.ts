export interface ProgramTarget {
  id: string;
  label: string;
  status: "acquired" | "in-progress" | "maintenance" | "on-hold";
  promptLevel: "independent" | "partial" | "full";
  behaviorCategory: "communication" | "social" | "adaptive" | "behavior";
  lastRun: string;
  masteryCriteria: string;
}

export interface ProgramDefinition {
  id: string;
  name: string;
  domain: "Communication" | "Social" | "Adaptive" | "Behavior";
  phase: "Acquisition" | "Generalization" | "Maintenance";
  status: "active" | "paused" | "completed";
  focusBehaviors: string[];
  intensityLevel: "low" | "moderate" | "high";
  bcbaNote: string;
  startDate: string;
  targets: ProgramTarget[];
}

export interface ClientProfile {
  id: string;
  displayId: string;
  name: string;
  age: number;
  hoursPerWeek: number;
  bcba: string;
  rbtTeam: string[];
  programs: ProgramDefinition[];
}

export interface SessionRecord {
  id: string;
  clientId: string;
  programId: string;
  date: string;
  durationMinutes: number;
  trialsRun: number;
  targetsIntroduced: number;
  targetsMastered: number;
  behaviorIncidents: number;
  behaviorType: string;
  staff: string;
  setting: "Center" | "Home" | "Community";
  notes?: string;
}

export const behaviorFilters = [
  "Task Refusal",
  "Elopement",
  "Aggression",
  "Scripting",
  "SIB"
];

export const settingFilters: SessionRecord["setting"][] = ["Center", "Home", "Community"];

export const bcbaTeam = [
  "Jordan Blake, BCBA",
  "Casey Dunn, BCBA",
  "Imani Flores, BCBA"
];

export const staffPool = [
  "RBT Avery",
  "RBT Micah",
  "RBT Sam",
  "RBT Priya",
  "RBT Shay",
  "RBT Devon"
];

const today = new Date();

function daysAgo(days: number) {
  const date = new Date(today);
  date.setDate(today.getDate() - days);
  return date.toISOString().slice(0, 10);
}

function createTargets(prefix: string): ProgramTarget[] {
  return Array.from({ length: 12 }, (_, index) => {
    const statusRoll = index % 4;
    const status = ((): ProgramTarget["status"] => {
      if (statusRoll === 0) return "acquired";
      if (statusRoll === 1) return "in-progress";
      if (statusRoll === 2) return "maintenance";
      return "on-hold";
    })();

    const promptLevel = ((): ProgramTarget["promptLevel"] => {
      if (status === "acquired") return "independent";
      if (status === "on-hold") return "full";
      return index % 2 === 0 ? "partial" : "independent";
    })();

    const behaviorCategory: ProgramTarget["behaviorCategory"] =
      index % 3 === 0
        ? "communication"
        : index % 3 === 1
        ? "social"
        : "adaptive";

    return {
      id: `${prefix}-target-${index + 1}`,
      label: `${prefix.toUpperCase()} Target ${index + 1}`,
      status,
      promptLevel,
      behaviorCategory,
      lastRun: daysAgo(index * 2 + (index % 3)),
      masteryCriteria: status === "acquired" ? "2 consecutive days \u226590%" : "3-day trend \u2265 80%"
    };
  });
}

export const clients: ClientProfile[] = [
  {
    id: "cl-01",
    displayId: "C-1024",
    name: "Juniper Miles",
    age: 7,
    hoursPerWeek: 28,
    bcba: bcbaTeam[0],
    rbtTeam: [staffPool[0], staffPool[1], staffPool[4]],
    programs: [
      {
        id: "prog-comm-01",
        name: "Mand Training Level 2",
        domain: "Communication",
        phase: "Acquisition",
        status: "active",
        focusBehaviors: ["Task Refusal"],
        intensityLevel: "high",
        bcbaNote: "Maintain 80% independence before phase change",
        startDate: daysAgo(120),
        targets: createTargets("mand")
      },
      {
        id: "prog-social-01",
        name: "Peer Play Expansion",
        domain: "Social",
        phase: "Generalization",
        status: "active",
        focusBehaviors: ["Scripting"],
        intensityLevel: "moderate",
        bcbaNote: "Rotate peers weekly for novelty",
        startDate: daysAgo(210),
        targets: createTargets("peer")
      },
      {
        id: "prog-adaptive-01",
        name: "Morning Routine Independence",
        domain: "Adaptive",
        phase: "Maintenance",
        status: "completed",
        focusBehaviors: ["Elopement"],
        intensityLevel: "low",
        bcbaNote: "Check maintenance once weekly",
        startDate: daysAgo(310),
        targets: createTargets("independence")
      }
    ]
  },
  {
    id: "cl-02",
    displayId: "C-1077",
    name: "River Sloane",
    age: 9,
    hoursPerWeek: 32,
    bcba: bcbaTeam[1],
    rbtTeam: [staffPool[2], staffPool[3]],
    programs: [
      {
        id: "prog-comm-02",
        name: "Conversational Reciprocity",
        domain: "Communication",
        phase: "Generalization",
        status: "active",
        focusBehaviors: ["Scripting"],
        intensityLevel: "moderate",
        bcbaNote: "Focus on novel topic initiations",
        startDate: daysAgo(180),
        targets: createTargets("conversation")
      },
      {
        id: "prog-beh-01",
        name: "Coping Strategies for Transitions",
        domain: "Behavior",
        phase: "Acquisition",
        status: "active",
        focusBehaviors: ["Aggression", "Elopement"],
        intensityLevel: "high",
        bcbaNote: "Integrate sensory breaks every hour",
        startDate: daysAgo(95),
        targets: createTargets("coping")
      }
    ]
  },
  {
    id: "cl-03",
    displayId: "C-1102",
    name: "Aria Linden",
    age: 5,
    hoursPerWeek: 24,
    bcba: bcbaTeam[2],
    rbtTeam: [staffPool[0], staffPool[5]],
    programs: [
      {
        id: "prog-social-02",
        name: "Joint Attention Expansion",
        domain: "Social",
        phase: "Acquisition",
        status: "active",
        focusBehaviors: ["Task Refusal"],
        intensityLevel: "moderate",
        bcbaNote: "Embed goals in play themes",
        startDate: daysAgo(75),
        targets: createTargets("joint")
      },
      {
        id: "prog-adaptive-02",
        name: "Toileting Routine",
        domain: "Adaptive",
        phase: "Generalization",
        status: "active",
        focusBehaviors: ["Elopement"],
        intensityLevel: "high",
        bcbaNote: "Pair reinforcement with independence",
        startDate: daysAgo(200),
        targets: createTargets("toileting")
      }
    ]
  }
];

function randomFrom<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

function generateSessions(): SessionRecord[] {
  const records: SessionRecord[] = [];
  clients.forEach((client) => {
    client.programs.forEach((program) => {
      for (let dayOffset = 0; dayOffset < 120; dayOffset += Math.floor(Math.random() * 3) + 1) {
        const date = daysAgo(dayOffset + Math.floor(Math.random() * 2));
        const targetsIntroduced = Math.random() > 0.7 ? 1 : 0;
        const targetsMastered = Math.random() > 0.82 ? 1 : 0;
        const behaviorType = randomFrom([...program.focusBehaviors, randomFrom(behaviorFilters)]);
        records.push({
          id: `${program.id}-${date}`,
          clientId: client.id,
          programId: program.id,
          date,
          durationMinutes: 120 + Math.floor(Math.random() * 30),
          trialsRun: 30 + Math.floor(Math.random() * 15),
          targetsIntroduced,
          targetsMastered,
          behaviorIncidents: Math.random() > 0.65 ? Math.floor(Math.random() * 2) : 0,
          behaviorType,
          staff: randomFrom(client.rbtTeam),
          setting: randomFrom(settingFilters)
        });
      }
    });
  });

  return records.sort((a, b) => (a.date < b.date ? -1 : 1));
}

export const sessions: SessionRecord[] = generateSessions();

export function getProgramsByClient(clientId: string) {
  return clients.find((client) => client.id === clientId)?.programs ?? [];
}

export function getClientById(clientId: string) {
  return clients.find((client) => client.id === clientId);
}
