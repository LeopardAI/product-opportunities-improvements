// Stand-ins for the shell hooks the chat panel reads, so it runs with no backend.
export const usePermissions = () => ({ hasPermission: () => true, hasApp: () => true });
const group = (conversations: { id: string; title: string; starredAt: string | null; lastMessageAt: string }[]) => ({ conversations, hasMore: false, loadMore: () => {} });
export const useConversations = () => ({
  starred: group([{ id: 'c1', title: 'Whitfield pricing questions', starredAt: '2026-12-10T10:00:00', lastMessageAt: '2026-12-16T15:00:00' }]),
  recent: group([{ id: 'c2', title: 'Policies missing an illustration', starredAt: null, lastMessageAt: '2026-12-15T11:00:00' }]),
  loading: false, setStarred: () => {}, refetch: () => {},
});
export const useRenameConversation = () => async (_id: string, title: string) => ({ title, titleVersion: 1 });
export type ConversationSummary = { id: string; title: string; starredAt: string | null; lastMessageAt: string };
