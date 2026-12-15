/**
 * Digital Brain Vault — Google Apps Script Sync Bridge
 *
 * Setup (2 minutes):
 * 1. Go to https://script.google.com and click "New project".
 * 2. Paste this entire file into Code.gs and change SYNC_TOKEN below to your own secret passphrase.
 * 3. Click "Deploy" -> "New deployment" -> Type: "Web app".
 *    - Execute as: "Me"
 *    - Who has access: "Anyone" (protected by your secret SYNC_TOKEN)
 * 4. Copy the Web App URL and paste it + your SYNC_TOKEN into the Sync settings of Digital Brain Explorer.
 */

const VAULT_FOLDER_ID = '1_c6YYIZMDRCmJ1eI0PUDPsiDvM0JGdUK';
const VAULT_INDEX_ID = '1YzkRAcmhnGaEtKhRZ4cqCc6wAerXUCJ2QHKshQEkyps';
const SYNC_TOKEN = 'CHANGE_ME_TO_A_SECRET_TOKEN';

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    if (SYNC_TOKEN && params.token !== SYNC_TOKEN) {
      return jsonResponse({ ok: false, error: 'Unauthorized: invalid sync token' });
    }

    const sinceStr = params.since || '';
    const sinceDate = sinceStr ? new Date(sinceStr) : null;
    const isFull = params.full === '1' || !sinceDate || isNaN(sinceDate.getTime());

    // 1. Read Vault_Index if full sync or modified since last sync
    let vaultIndex = null;
    if (VAULT_INDEX_ID) {
      const idxFile = DriveApp.getFileById(VAULT_INDEX_ID);
      const idxUpdated = idxFile.getLastUpdated();
      if (isFull || idxUpdated > sinceDate) {
        vaultIndex = {
          id: VAULT_INDEX_ID,
          name: idxFile.getName(),
          updatedAt: idxUpdated.toISOString(),
          text: extractGoogleDocText(VAULT_INDEX_ID),
        };
      }
    }

    // 2. Scan Vault folder for Google Docs and Markdown/text files
    const folder = DriveApp.getFolderById(VAULT_FOLDER_ID);
    const files = folder.getFiles();
    const activeIds = [];
    const docs = [];
    const serverTime = new Date().toISOString();

    while (files.hasNext()) {
      const file = files.next();
      if (file.isTrashed()) continue;

      const fileId = file.getId();
      const name = file.getName();
      const mime = file.getMimeType();
      const updated = file.getLastUpdated();

      const isGoogleDoc = mime === MimeType.GOOGLE_DOCS;
      const isTextLike = /\.(md|markdown|txt)$/i.test(name);
      if (!isGoogleDoc && !isTextLike) continue;

      activeIds.push(fileId);

      if (isFull || updated > sinceDate) {
        const text = isGoogleDoc
          ? extractGoogleDocText(fileId)
          : file.getBlob().getDataAsString('UTF-8');

        docs.push({
          driveFileId: fileId,
          name: name,
          updatedAt: updated.toISOString(),
          text: text,
        });
      }
    }

    return jsonResponse({
      ok: true,
      serverTime: serverTime,
      full: isFull,
      totalFiles: activeIds.length,
      activeIds: activeIds,
      vaultIndex: vaultIndex,
      docs: docs,
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || String(err) });
  }
}

/**
 * Extracts clean Markdown-friendly text from a Google Doc, preserving
 * list item indentation levels and numbered vs. bulleted lists.
 */
function extractGoogleDocText(docId) {
  const doc = DocumentApp.openById(docId);
  const body = doc.getBody();
  const numChildren = body.getNumChildren();
  const lines = [];

  for (let i = 0; i < numChildren; i++) {
    const child = body.getChild(i);
    const type = child.getType();

    if (type === DocumentApp.ElementType.LIST_ITEM) {
      const li = child.asListItem();
      const level = li.getNestingLevel();
      const glyph = li.getGlyphType();
      const isOrdered =
        glyph === DocumentApp.GlyphType.NUMBER ||
        glyph === DocumentApp.GlyphType.LATIN_UPPER ||
        glyph === DocumentApp.GlyphType.LATIN_LOWER ||
        glyph === DocumentApp.GlyphType.ROMAN_UPPER ||
        glyph === DocumentApp.GlyphType.ROMAN_LOWER;
      const prefix = '  '.repeat(level) + (isOrdered ? '1. ' : '- ');
      lines.push(prefix + li.getText());
    } else if (type === DocumentApp.ElementType.PARAGRAPH) {
      lines.push(child.asParagraph().getText());
    } else if (type === DocumentApp.ElementType.TABLE) {
      const table = child.asTable();
      for (let r = 0; r < table.getNumRows(); r++) {
        const row = table.getRow(r);
        const cells = [];
        for (let c = 0; c < row.getNumCells(); c++) {
          cells.push(row.getCell(c).getText().trim());
        }
        lines.push(cells.join(' | '));
      }
    }
  }

  return lines.join('\n');
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
