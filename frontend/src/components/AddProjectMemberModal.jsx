import { useEffect, useMemo, useState } from "react";
import { X, UserPlus, UserMinus } from "lucide-react";
import toast from "react-hot-toast";
import {
  addMember,
  removeMember,
  fetchProjectMembersDetail,
  fetchUsersForTeam,
} from "../services/projectMembers";
import { personId } from "../utils/projectTeam";

export default function AddProjectMemberModal({
  open,
  project,
  onClose,
  onUpdated,
}) {
  const [users, setUsers] = useState([]);
  const [createdBy, setCreatedBy] = useState(null);
  const [members, setMembers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open || !project?._id) {
      setSelectedUserId("");
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [userList, detail] = await Promise.all([
          fetchUsersForTeam(),
          fetchProjectMembersDetail(project._id),
        ]);
        if (!cancelled) {
          setUsers(Array.isArray(userList) ? userList : []);
          setCreatedBy(detail.createdBy || null);
          setMembers(Array.isArray(detail.members) ? detail.members : []);
        }
      } catch (e) {
        if (!cancelled) {
          toast.error(
            e.response?.data?.message ||
              "Could not load users or team. Try again."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, project?._id]);

  const ownerId = createdBy ? personId(createdBy) : "";

  const alreadyMemberIds = useMemo(() => {
    const set = new Set();
    if (ownerId) set.add(ownerId);
    for (const m of members) {
      const id = personId(m);
      if (id) set.add(id);
    }
    return set;
  }, [members, ownerId]);

  const selectableUsers = useMemo(
    () =>
      users.filter((u) => {
        const id = personId(u);
        return id && !alreadyMemberIds.has(id);
      }),
    [users, alreadyMemberIds]
  );

  if (!open || !project?._id) return null;

  const handleClose = () => {
    if (!submitting) onClose();
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!selectedUserId) return;
    setSubmitting(true);
    try {
      const updated = await addMember(project._id, selectedUserId);
      setMembers(updated.members || []);
      setCreatedBy(updated.createdBy || createdBy);
      setSelectedUserId("");
      toast.success("Member added");
      onUpdated?.(updated);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Could not add member. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (userId) => {
    setSubmitting(true);
    try {
      const updated = await removeMember(project._id, userId);
      setMembers(updated.members || []);
      setCreatedBy(updated.createdBy || createdBy);
      toast.success("Member removed");
      onUpdated?.(updated);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Could not remove member. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        aria-label="Close dialog"
        onClick={handleClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="team-modal-title"
        className="relative flex max-h-[min(90vh,640px)] w-full max-w-md flex-col rounded-2xl bg-white shadow-2xl ring-1 ring-gray-200"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-blue-600" aria-hidden />
            <h2
              id="team-modal-title"
              className="text-lg font-semibold text-gray-900"
            >
              Project team
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 transition disabled:opacity-50"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4 space-y-6">
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">
              {project.title || "Project"}
            </p>
            <p className="text-xs text-gray-500">
              Owner and members can open this project and its tasks.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-2">
              Current team
            </h3>
            {loading ? (
              <p className="text-sm text-gray-500">Loading…</p>
            ) : (
              <ul className="space-y-2">
                {createdBy && (
                  <li className="flex items-center justify-between gap-2 rounded-xl border border-gray-100 bg-gray-50/80 px-3 py-2.5 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 truncate">
                        {createdBy.name || "Owner"}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {createdBy.email}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                      Owner
                    </span>
                  </li>
                )}
                {members.map((m) => (
                  <li
                    key={personId(m)}
                    className="flex items-center justify-between gap-2 rounded-xl border border-gray-100 px-3 py-2.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 truncate">
                        {m.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {m.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleRemove(personId(m))}
                      className="shrink-0 inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition disabled:opacity-50"
                      title="Remove from project"
                    >
                      <UserMinus size={14} aria-hidden />
                      Remove
                    </button>
                  </li>
                ))}
                {!createdBy && members.length === 0 && (
                  <li className="text-sm text-gray-500">No team data yet.</li>
                )}
              </ul>
            )}
          </div>

          <form onSubmit={handleAdd} className="space-y-3 border-t border-gray-100 pt-4">
            <h3 className="text-sm font-semibold text-gray-900">Add member</h3>
            <label htmlFor="add-member-select" className="sr-only">
              Choose user
            </label>
            <select
              id="add-member-select"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              disabled={loading || submitting}
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50"
            >
              <option value="">
                {selectableUsers.length === 0
                  ? "No users available to add"
                  : "Select a user…"}
              </option>
              {selectableUsers.map((u) => (
                <option key={personId(u)} value={personId(u)}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={
                submitting || !selectedUserId || selectableUsers.length === 0
              }
              className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? "Saving…" : "Add member"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
