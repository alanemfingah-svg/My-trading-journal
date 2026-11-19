import { useEffect, useState } from "react";

import { getActiveJournal } from "../database/active-journal";
import { PressableRow, PrimaryButton, SearchField, SectionCard } from "../design-system/components";
import { SupportingText } from "../design-system/text";
import { checklistBlocksTradeSave, decisionCriteria, decisionScore, emptyDecisionDocument, type DecisionDocument, type Scale } from "../domain/psychology";
import { markTradeBias, markTradeMistake, readDecisionReview, saveDecisionReview } from "../domain/psychology-repository";

export function DecisionReviewPanel(props: { tradeId: string }) {
  const [document, setDocument] = useState<DecisionDocument>(emptyDecisionDocument());
  const [lesson, setLesson] = useState("");
  const [message, setMessage] = useState("No review is stored for this trade.");
  const [saving, setSaving] = useState(false);
  const [biases, setBiases] = useState<{ id: string; name: string }[]>([]);
  const [mistakes, setMistakes] = useState<{ id: string; name: string }[]>([]);
  const score = decisionScore(document);

  useEffect(() => {
    const connection = getActiveJournal();
    if (!connection) return;
    void readDecisionReview(connection, props.tradeId).then((stored) => {
      if (!stored) return;
      setDocument(stored.document);
      setLesson(stored.lesson);
      setMessage("The saved review is independent of Net PnL.");
    });
    void connection.all<{ id: string; name: string }>("SELECT id, name FROM bias WHERE name IS NOT NULL ORDER BY name").then(setBiases);
    void connection.all<{ id: string; name: string }>("SELECT id, name FROM mistake_catalog WHERE enabled = 1 ORDER BY name").then(setMistakes);
  }, [props.tradeId]);

  async function save() {
    const connection = getActiveJournal();
    if (!connection || saving) return;
    setSaving(true);
    try {
      await saveDecisionReview(connection, props.tradeId, document, lesson);
      setMessage(score.score === null
        ? `Review saved. ${score.included} criteria included and ${score.excluded} excluded. A total needs at least four marks.`
        : `Review saved. Score ${score.score} from ${score.included} criteria. Weight ${score.weight}. Result is not an input.`);
    } catch {
      setMessage("The review was not saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <SectionCard title="Decision review">
      <SupportingText>Before, during, and after are self-reports. A missing checklist item does not block the trade. Checklist blocks save: {String(checklistBlocksTradeSave())}.</SupportingText>
      <SearchField accessibilityLabel="Lesson" onChangeText={setLesson} placeholder="Lesson" value={lesson} />
      <SearchField
        accessibilityLabel="Before note"
        onChangeText={(note) => setDocument({ ...document, before: { ...document.before, note } })}
        placeholder="Before entry"
        value={document.before.note}
      />
      <SearchField
        accessibilityLabel="During note"
        onChangeText={(note) => setDocument({ ...document, during: { ...document.during, note } })}
        placeholder="During the trade"
        value={document.during.note}
      />
      <SearchField
        accessibilityLabel="After note"
        onChangeText={(note) => setDocument({ ...document, after: { ...document.after, note } })}
        placeholder="After exit"
        value={document.after.note}
      />
      {decisionCriteria.map((criterion) => (
        <SearchField
          key={criterion.id}
          accessibilityLabel={criterion.label}
          onChangeText={(value) => {
            const trimmed = value.trim().toLowerCase();
            const mark = trimmed === "na" || trimmed === "n/a"
              ? { score: null, notApplicable: true }
              : trimmed === ""
                ? { score: null, notApplicable: false }
                : { score: ["1", "2", "3", "4", "5"].includes(trimmed) ? Number(trimmed) as Scale : null, notApplicable: false };
            setDocument({ ...document, criteria: { ...document.criteria, [criterion.id]: mark } });
          }}
          placeholder={`${criterion.label} 1-5, blank, or na`}
          value={document.criteria[criterion.id]?.notApplicable ? "na" : document.criteria[criterion.id]?.score === null || document.criteria[criterion.id]?.score === undefined ? "" : String(document.criteria[criterion.id]?.score)}
        />
      ))}
      {biases.map((bias) => (
        <PressableRow key={bias.id} label={bias.name} detail="Mark as a hypothesis. A loss does not add this." onPress={() => {
          const connection = getActiveJournal();
          if (!connection) return;
          void markTradeBias(connection, props.tradeId, bias.id);
        }} />
      ))}
      {mistakes.map((mistake) => (
        <PressableRow key={mistake.id} label={mistake.name} detail="Mark this mistake. It does not require a loss." onPress={() => {
          const connection = getActiveJournal();
          if (!connection) return;
          void markTradeMistake(connection, props.tradeId, mistake.id);
        }} />
      ))}
      <PrimaryButton label={saving ? "Saving" : "Save review"} onPress={() => { void save(); }} />
      <SupportingText>{message}</SupportingText>
      <SupportingText>{score.score === null ? "No decision score yet." : `Decision score ${score.score}`}</SupportingText>
    </SectionCard>
  );
}
