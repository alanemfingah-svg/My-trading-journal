import { File } from "expo-file-system";
import { useCallback, useEffect, useRef, useState } from "react";
import { Image, Pressable, View } from "react-native";

import { getActiveJournal } from "../database/active-journal";
import { InformationNotice, PrimaryButton, SecondaryButton, Surface } from "../design-system/components";
import { useTheme } from "../design-system/theme";
import { BodyText, SupportingText } from "../design-system/text";
import { annotationHistory, annotationTools, createMark, emptyAnnotation, zoomScale, type AnnotationTool } from "../domain/annotation";
import { evidenceStages, importEvidence, listEvidence, readAnnotation, readOriginalBytes, saveAnnotation, unlinkEvidence, updateEvidence, type EvidenceItem, type EvidenceStage } from "../domain/evidence-repository";
import { pickTradeScreenshots } from "../storage/android-picker";
import { loadAttachmentKey } from "../storage/attachment-key";
import { createPrivateAttachmentDirectory } from "../storage/expo-attachments";

function dataUri(mimeType: string, bytes: Uint8Array): string | null {
  const encode = globalThis.btoa;
  if (!encode) return null;
  let text = "";
  for (let index = 0; index < bytes.length; index += 0x8000) {
    text += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return `data:${mimeType};base64,${encode(text)}`;
}

export function EvidenceStrip(props: { tradeId: string; stage: EvidenceStage | null }) {
  const theme = useTheme();
  const [items, setItems] = useState<EvidenceItem[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [uri, setUri] = useState<string | null>(null);
  const [tool, setTool] = useState<AnnotationTool>("arrow");
  const [busy, setBusy] = useState(false);
  const [markCount, setMarkCount] = useState(0);
  const editor = useRef<ReturnType<typeof annotationHistory> | null>(null);
  function remember() {
    setMarkCount(editor.current?.current().marks.length ?? 0);
  }
  const load = useCallback(async () => {
    const connection = getActiveJournal();
    if (!connection) return;
    const rows = await listEvidence(connection, props.tradeId);
    setItems(props.stage ? rows.filter((item) => item.stage === props.stage) : rows);
  }, [props.stage, props.tradeId]);
  useEffect(() => {
    // Evidence is loaded from the private database when the trade opens.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  async function add() {
    if (busy) return;
    setBusy(true);
    try {
      const picked = await pickTradeScreenshots();
      if (picked.cancelled) {
        setMessage("No image was selected.");
        return;
      }
      const connection = getActiveJournal();
      if (!connection) return;
      const files = [];
      for (const image of picked.images) {
        const selected = new File(image.uri);
        const bytes = selected.exists ? await selected.bytes() : null;
        if (!bytes) {
          setMessage("One selected image could not be read.");
          continue;
        }
        files.push({ bytes, originalFileName: image.fileName, claimedMimeType: image.mimeType });
      }
      const key = await loadAttachmentKey();
      const results = await importEvidence({ connection, directory: createPrivateAttachmentDirectory(), tradeId: props.tradeId, files, key, stage: props.stage });
      const attached = results.filter((item) => item.state === "attached").length;
      const failed = results.filter((item) => item.state === "failed").length;
      setMessage(`${attached} attached. ${failed} failed.`);
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The image was not attached.");
    } finally {
      setBusy(false);
    }
  }

  async function open(item: EvidenceItem) {
    const connection = getActiveJournal();
    if (!connection) return;
    const key = await loadAttachmentKey();
    const original = await readOriginalBytes({ connection, directory: createPrivateAttachmentDirectory(), attachmentId: item.attachmentId, key });
    if (!original.ok) {
      setMessage(original.message);
      setUri(null);
      setOpenId(item.attachmentId);
      return;
    }
    const existing = await readAnnotation(connection, item.attachmentId);
    editor.current = annotationHistory(existing ?? emptyAnnotation(item.attachmentId, item.width ?? 1, item.height ?? 1));
    setMarkCount(editor.current.current().marks.length);
    setOpenId(item.attachmentId);
    setZoom(1);
    setUri(original.bytes.byteLength > 2_000_000 ? null : dataUri(item.mimeType, original.bytes));
    if (original.bytes.byteLength > 2_000_000) setMessage("The original is stored and its hash matches. This preview skips images larger than 2 MB so the screen does not load them all at once.");
  }

  function placeMark() {
    editor.current?.add(createMark({ id: crypto.randomUUID(), type: tool, x: 0.2, y: 0.2, x2: 0.6, y2: 0.4, color: "#8C3A32", strokeWidth: 2, opacity: 0.8, label: tool }));
    remember();
  }

  async function annotate() {
    const connection = getActiveJournal();
    if (!connection || !editor.current) return;
    await saveAnnotation(connection, editor.current.current());
    setMessage("The annotation was saved as a separate document. The original image was not replaced.");
  }

  const title = props.stage ? `${props.stage} evidence` : "All trade evidence";
  return (
    <Surface>
      <BodyText>{title}</BodyText>
      <SupportingText>{`${items.length} image${items.length === 1 ? "" : "s"}. Stage labels are an application extension, not a Notion field.`}</SupportingText>
      {message ? <InformationNotice>{message}</InformationNotice> : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.space.xs }}>
        {items.map((item) => (
          <Pressable key={item.attachmentId} accessibilityRole="button" accessibilityLabel={item.caption || item.fileName || "Trade screenshot"} onPress={() => void open(item)}>
            <SupportingText>{item.caption || item.fileName || "Screenshot"}</SupportingText>
            <SupportingText>{item.stage ?? "No stage"}</SupportingText>
          </Pressable>
        ))}
      </View>
      {items.length === 0 ? <SupportingText>No screenshot is attached here.</SupportingText> : null}
      <SecondaryButton label={busy ? "Importing" : "Add screenshots"} accessibilityLabel="Add screenshots" onPress={() => void add()} />
      {openId ? (
        <Surface>
          {uri ? (
            <Image accessibilityLabel="Trade screenshot preview" resizeMode="contain" source={{ uri }} style={{ width: "100%", height: 220, transform: [{ scale: zoom }] }} />
          ) : (
            <SupportingText>The preview is unavailable. The trade record is still intact.</SupportingText>
          )}
          <SecondaryButton label="Zoom in" accessibilityLabel="Zoom in" onPress={() => setZoom((current) => zoomScale(current, "in"))} />
          <SecondaryButton label="Zoom out" accessibilityLabel="Zoom out" onPress={() => setZoom((current) => zoomScale(current, "out"))} />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.space.xs }}>
            {annotationTools.map((name) => (
              <Pressable key={name} accessibilityRole="button" accessibilityLabel={name} onPress={() => setTool(name)}>
                <SupportingText>{name === tool ? `${name} selected` : name}</SupportingText>
              </Pressable>
            ))}
          </View>
          <SupportingText>{`${markCount} marks.`}</SupportingText>
          <SecondaryButton label="Add mark" accessibilityLabel="Add annotation mark" onPress={placeMark} />
          <SecondaryButton label="Undo" accessibilityLabel="Undo annotation" onPress={() => { editor.current?.undo(); remember(); }} />
          <SecondaryButton label="Redo" accessibilityLabel="Redo annotation" onPress={() => { editor.current?.redo(); remember(); }} />
          <PrimaryButton label="Save annotation" onPress={() => void annotate()} />
          <SecondaryButton label="Remove from this trade" accessibilityLabel="Remove screenshot from this trade" onPress={() => {
            const connection = getActiveJournal();
            if (!connection) return;
            void unlinkEvidence(connection, props.tradeId, openId).then(() => {
              setOpenId(null);
              return load();
            });
          }} />
          {props.stage === null ? evidenceStages.map((stage) => (
            <SecondaryButton key={stage} label={`Mark ${stage}`} accessibilityLabel={`Mark screenshot as ${stage}`} onPress={() => {
              const connection = getActiveJournal();
              if (!connection) return;
              void updateEvidence(connection, props.tradeId, openId, { stage }).then(load);
            }} />
          )) : null}
          <SecondaryButton label="Close preview" accessibilityLabel="Close screenshot preview" onPress={() => setOpenId(null)} />
        </Surface>
      ) : null}
    </Surface>
  );
}
