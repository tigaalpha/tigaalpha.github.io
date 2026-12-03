import { groupedChatModels, type ChatModelOption } from "@/lib/chat-models";

// The <option> list of every AI-model <select> in the BOS: the models grouped by
// vendor (Claude, Gemini, the Chinese models, the free routes ...) instead of
// one long flat list. Render it as the children of a <select>:
//
//   <select value={id} onChange={...}><ChatModelOptions /></select>
//
// `describe` swaps the text of an option (Settings adds "— connected").
export function ChatModelOptions({ describe }: { describe?: (model: ChatModelOption) => string }) {
  return (
    <>
      {groupedChatModels().map(({ group, models }) => (
        <optgroup key={group.vendor} label={group.label}>
          {models.map((m) => (
            <option key={m.id} value={m.id}>
              {describe ? describe(m) : m.label}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  );
}
