import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { apiUrl } from "@/api/urls";
import { queryCachePolicy } from "@/lib/cache-policy";

// The Trash Talk Board on /football/26-27bowlpickresults/.
// Backend (app/api/football/bowl_pick_entries.py):
//   GET  /football/bowl-picks/trash-talk      -> { season, messages: [{ id, name, message, created_at }] }
//        newest first
//   POST /football/bowl-picks/trash-talk/post { name, message } -> 201 with the message

export const TRASH_TALK_MAX_NAME = 30;
export const TRASH_TALK_MAX_MESSAGE = 300;

export interface TrashTalkMessage {
  id: number;
  name: string;
  message: string;
  created_at: string | null;
}

export const useBowlTrashTalk = () =>
  useQuery({
    queryKey: queryKeys.football.bowlPicksTrashTalk(),
    queryFn: async (): Promise<TrashTalkMessage[]> => {
      const res = await fetch(apiUrl("football.bowlPicksTrashTalk"));
      if (!res.ok) throw new Error(`Failed to load messages: ${res.status}`);
      const data = (await res.json()) as { messages?: TrashTalkMessage[] };
      return data.messages ?? [];
    },
    ...queryCachePolicy("uncached"),
    // Others' posts show up while the page is open.
    refetchInterval: 60 * 1000,
  });

export const usePostTrashTalk = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["football", "bowl-picks-trash-talk-post"],
    mutationFn: async (body: { name: string; message: string }): Promise<TrashTalkMessage> => {
      const res = await fetch(apiUrl("football.bowlPicksTrashTalkPost"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const detail = await res.json().catch(() => null);
        const message =
          res.status === 429
            ? "Slow down: too many posts in a minute."
            : detail?.details || detail?.error || `Post failed: ${res.status}`;
        throw new Error(message);
      }
      return res.json();
    },
    onSuccess: (posted) => {
      // Put the new message on top at once, then reload the list.
      queryClient.setQueryData<TrashTalkMessage[]>(queryKeys.football.bowlPicksTrashTalk(), (old) => [
        posted,
        ...(old ?? []).filter((m) => m.id !== posted.id),
      ]);
      void queryClient.invalidateQueries({ queryKey: queryKeys.football.bowlPicksTrashTalk() });
    },
  });
};
