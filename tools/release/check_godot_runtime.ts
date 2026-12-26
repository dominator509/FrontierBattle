import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { runCheckedGodot } from "./godot_command";

async function main() {
  const project = resolve("apps/godot-client/project");
  const projectArgs = ["--headless", "--path", project];
  const campaignScript = ["--script", "res://tests/CampaignOpeningTestRunner.gd"];
  // Full campaign and roster replay can exceed five minutes on reference development machines.
  const campaignCheck = { successMarker: "Godot campaign opening tests passed:", timeoutMs: 600_000 };
  const mode = process.argv[2];

  if (mode === "phase") {
    await runCheckedGodot([...projectArgs, "--script", "res://tests/PhaseScaffoldTestRunner.gd"], {
      successMarker: "Godot phase scaffold tests passed:",
    });
    await runCheckedGodot([...projectArgs, "--script", "res://tests/CampaignHitPreviewTest.gd"], {
      successMarker: "Campaign hit preview passed:",
    });
    await runCheckedGodot([...projectArgs, "--script", "res://tests/StarseedAllocationPreviewTest.gd"], {
      successMarker: "Starseed allocation preview passed:",
    });
    await runCheckedGodot([...projectArgs, "--script", "res://tests/CharacterPreviewIdentityInputTest.gd"], {
      successMarker: "Character preview identity input:",
    });
    await runCheckedGodot([...projectArgs, "--script", "res://tests/OpeningBoardArtSlotsTestRunner.gd"], {
      successMarker: "Opening board art slots:",
    });
    await runCheckedGodot([...projectArgs, "--script", "res://tests/OpeningBoardArtIntegrationTestRunner.gd"], {
      successMarker: "Opening art integration:",
    });
    await runCheckedGodot([...projectArgs, ...campaignScript], campaignCheck);
  } else if (mode === "bootstrap") {
    await runCheckedGodot([...projectArgs, "--", "--verify-packaged-runtime"], {
      successMarker: "Packaged runtime verified.",
    });
  } else if (mode === "pack") {
    const temporary = await mkdtemp(join(tmpdir(), "frontier-runtime-pack-"));
    try {
      const pack = join(temporary, "frontierbattle.pck");
      await runCheckedGodot([...projectArgs, "--export-pack", "linux_desktop_dev_unsigned", pack]);
      await runCheckedGodot(["--headless", "--main-pack", pack, "--", "--verify-packaged-runtime"], {
        cwd: temporary,
        successMarker: "Packaged runtime verified.",
      });
      await runCheckedGodot(["--headless", "--main-pack", pack, ...campaignScript], {
        ...campaignCheck,
        cwd: temporary,
      });
    } finally {
      await rm(temporary, { recursive: true, force: true });
    }
  } else {
    throw new Error("Expected Godot check mode: phase, bootstrap, or pack");
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
