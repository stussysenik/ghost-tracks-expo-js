/**
 * Dependency-ordered work packets with refusal cases and launch metrics,
 * ported from valoric-typescript.
 *
 * A change's tasks.md is the human-readable plan; WorkPackets are the
 * machine-checkable version. Every packet names what it depends on, what it
 * produces, the command that proves it (gate), and the metric that proves it
 * matters (launchMetric). validatePackets catches missing deps, duplicates,
 * and cycles BEFORE we build anything — cheaper than discovering them at runtime.
 *
 * Lanes separate concerns so two agents never write the same file: core
 * (backend/grading), surface (UI), services (I/O), and evidence (tests).
 */
export type PacketLane = 'core' | 'surface' | 'services' | 'evidence';
export type PacketStatus = 'ready' | 'blocked' | 'green' | 'refused';

export type WorkPacket = Readonly<{
  id: string;
  lane: PacketLane;
  objective: string;
  owner: string;
  dependsOn: readonly string[];
  inputs: readonly string[];
  outputs: readonly string[];
  refusalCases: readonly string[];
  gate: string;
  launchMetric: string;
}>;

export type PacketReport = Readonly<{
  packet: WorkPacket;
  status: PacketStatus;
  evidence: readonly string[];
  notProven: readonly string[];
}>;

export function validatePackets(packets: readonly WorkPacket[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const packet of packets) {
    if (ids.has(packet.id)) errors.push(`duplicate packet ${packet.id}`);
    ids.add(packet.id);
    if (!packet.objective || !packet.owner || !packet.gate || !packet.launchMetric) {
      errors.push(`${packet.id} is missing a required field`);
    }
    for (const dep of packet.dependsOn) {
      if (!ids.has(dep) && !packets.some((c) => c.id === dep)) {
        errors.push(`${packet.id} depends on missing packet ${dep}`);
      }
    }
  }
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const byId = new Map(packets.map((p) => [p.id, p]));
  const visit = (id: string): boolean => {
    if (visiting.has(id)) return true;
    if (visited.has(id)) return false;
    visiting.add(id);
    for (const dep of byId.get(id)?.dependsOn ?? []) {
      if (visit(dep)) return true;
    }
    visiting.delete(id);
    visited.add(id);
    return false;
  };
  if (packets.some((p) => visit(p.id))) errors.push('dependency cycle detected');
  return [...new Set(errors)];
}

export function readyPackets(packets: readonly WorkPacket[], completed: ReadonlySet<string>): string[] {
  return packets
    .filter((p) => !completed.has(p.id) && p.dependsOn.every((id) => completed.has(id)))
    .map((p) => p.id);
}

export function formatReport(report: PacketReport): string {
  const lines = [`PACKET ${report.packet.id} [${report.status}]`];
  if (report.evidence.length) lines.push(`PROVEN: ${report.evidence.join('; ')}`);
  if (report.notProven.length) lines.push(`NOT PROVEN: ${report.notProven.join('; ')}`);
  return lines.join('\n');
}
