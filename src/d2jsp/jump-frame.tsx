import type { HillChoice } from "../game/hill-choice";
import type { SaveData, Settings } from "../storage/save-data";
import type { JumpResult } from "../ui/jump-round";
import { JumpScreen, type ContestJump } from "../ui/jump-screen";

const NO_OP = () => undefined;

interface Props {
  hill: HillChoice;
  save: SaveData;
  onSettings: (change: Partial<Settings>) => void;
  onFinished: (result: JumpResult) => void;
  onExit: () => void;
  focusOnEntry: boolean;
  contest: ContestJump;
}

/** Ekran skoku gry w trybie zawodów, bez wyboru skoczni i bez powtórek: Skocznie dnia i skok z mapy. */
export function JumpFrame({ hill, save, onSettings, onFinished, onExit, focusOnEntry, contest }: Props) {
  return (
    <JumpScreen
      hill={hill}
      record={save.records[hill.id]}
      recordSave="saved"
      settings={save.settings}
      onSettings={onSettings}
      onFinished={onFinished}
      hills={[]}
      records={save.records}
      onPickHill={NO_OP}
      onExit={onExit}
      onOpenReplays={NO_OP}
      focusOnEntry={focusOnEntry}
      diagnostics={false}
      openingReplay={null}
      onKeepJump={() => "notReady"}
      recordGhost={null}
      offline={null}
      contest={contest}
    />
  );
}
