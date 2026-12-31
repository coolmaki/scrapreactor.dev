import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";

for (const vfs of ["opfs-sahpool", "opfs"] as const) {
  test(`${vfs}: edits survive close, interruption, reload and SQLite round-trip`, async ({
    page,
  }) => {
    const marker = `persisted-${vfs}-${Date.now()}`;
    const status = page.locator("#storage-status");
    await page.goto("/storage-proof");
    await expect(status).toContainText("ready");
    if (vfs === "opfs") {
      await page.getByLabel("OPFS VFS").selectOption("opfs");
      await expect(status).toContainText("opfs ready");
    }

    const note = page.getByLabel("Stored note");
    await note.fill("initial");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(status).toContainText("Saved to OPFS");
    await note.fill(marker);
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(status).toContainText("Saved to OPFS");

    await page.getByRole("button", { name: "Read from SQLite" }).click();
    await expect(status).toContainText("Read from SQLite");
    await expect(note).toHaveValue(marker);
    await page.getByRole("button", { name: "Close and reopen" }).click();
    await expect(status).toContainText("reopened after close");
    await expect(note).toHaveValue(marker);

    await page.getByRole("button", { name: "Interrupt worker and reopen" }).click();
    await expect(status).toContainText("Reopened after worker interruption");
    await expect(note).toHaveValue(marker);

    await page.reload();
    await expect(status).toContainText("ready");
    if (vfs === "opfs") {
      await page.getByLabel("OPFS VFS").selectOption("opfs");
      await expect(status).toContainText("opfs ready");
    }
    await expect(note).toHaveValue(marker);

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export SQLite" }).click();
    const download = await downloadPromise;
    const bytes = await readFile(await download.path());
    expect(bytes.subarray(0, 16).toString("ascii")).toBe("SQLite format 3\0");
    await page.getByLabel("Import exported SQLite into a separate test file").setInputFiles({
      name: download.suggestedFilename(),
      mimeType: "application/x-sqlite3",
      buffer: bytes,
    });
    await expect(status).toContainText("passed integrity_check");
    await expect(status).not.toContainText("Error:");
    await expect(page.getByLabel("Imported note")).toHaveText(marker);
    await expect(note).toHaveValue(marker);

    await page.getByLabel("Import exported SQLite into a separate test file").setInputFiles({
      name: "invalid.sqlite3",
      mimeType: "application/x-sqlite3",
      buffer: Buffer.from("not an SQLite file"),
    });
    await expect(status).toContainText("Error:");
    await page.getByRole("button", { name: "Read from SQLite" }).click();
    await expect(note).toHaveValue(marker);
  });
}

for (const vfs of ["opfs-sahpool", "opfs"] as const) {
  test(`${vfs}: second tab fails clearly instead of writing to the same database`, async ({
    page,
    context,
  }) => {
    await page.goto("/storage-proof");
    await expect(page.locator("#storage-status")).toContainText("ready");
    if (vfs === "opfs") {
      await page.getByLabel("OPFS VFS").selectOption(vfs);
      await expect(page.locator("#storage-status")).toContainText("opfs ready");
    }

    const second = await context.newPage();
    await second.goto("/storage-proof");
    await expect(second.locator("#storage-status")).toContainText(
      "Database is open in another tab",
    );
    await expect(second.getByRole("button", { name: "Save", exact: true })).toBeDisabled();

    await page.close();
    await second.reload();
    await expect(second.locator("#storage-status")).toContainText("ready");
  });
}
