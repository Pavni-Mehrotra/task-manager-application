import api from "./api";

export async function addMember(projectId, userId) {
  const { data } = await api.put(`/projects/${projectId}/add-member`, {
    userId,
  });
  return data;
}

export async function removeMember(projectId, userId) {
  const { data } = await api.put(`/projects/${projectId}/remove-member`, {
    userId,
  });
  return data;
}

export async function fetchProjectMembersDetail(projectId) {
  const { data } = await api.get(`/projects/${projectId}/members`);
  return data;
}

export async function fetchUsersForTeam() {
  const { data } = await api.get("/users");
  return data;
}
