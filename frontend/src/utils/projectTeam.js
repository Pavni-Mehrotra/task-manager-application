/** Unique people on a project (owner in createdBy + members), stable order: owner first. */
export function getDistinctTeamMembers(project) {
  if (!project) return [];
  const out = [];
  const seen = new Set();

  const push = (person) => {
    if (person == null) return;
    const id =
      typeof person === "object" && person._id != null
        ? String(person._id)
        : String(person);
    if (!id || id === "undefined") return;
    if (seen.has(id)) return;
    seen.add(id);
    if (typeof person === "object" && person._id != null) {
      out.push(person);
    } else {
      out.push({ _id: id });
    }
  };

  push(project.createdBy);
  for (const m of project.members || []) push(m);
  return out;
}

export function personInitials(name) {
  if (!name || typeof name !== "string") return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return parts[0]?.slice(0, 2).toUpperCase() || "?";
}

export function personId(person) {
  if (!person) return "";
  return person._id != null ? String(person._id) : String(person);
}
