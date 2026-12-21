export const phases = ["Establish", "Challenge", "Compare"].map(
  (name, index) => {
    const folder = `0${index + 1} - ${name}`;
    return { name, folder, overview: `${folder}/${name} Overview.md` };
  },
);

export const lectures = [
  "Scalability",
  "Agent-supported development",
  "Measurement and evidence",
  "Web architecture",
  "Development friction",
  "Assumptions under pressure",
  "Agent fleets",
  "Scaling responses",
  "Engineering judgment",
  "Looking back",
].map((topic, index) => {
  const phaseIndex = Math.min(Math.floor(index / 3), phases.length - 1);
  const phase = phases[phaseIndex]!;
  const number = index + 1;
  return {
    number,
    topic,
    phase: phase.name,
    slot: number - phaseIndex * 3,
    path: `${phase.folder}/Lecture ${number} - ${topic}.md`,
  };
});
