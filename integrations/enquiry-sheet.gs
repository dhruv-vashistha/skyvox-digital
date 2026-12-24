/**
 * Enquiry log and alert. Paste into a Google Sheet: Extensions → Apps Script.
 * Each website enquiry becomes a row in the sheet and an email to everyone in ALERT_EMAILS.
 * Setup steps: docs/enquiry-alerts.md
 */

// Who gets the alert. Separate addresses with commas inside the brackets.
const ALERT_EMAILS = ["you@gmail.com", "partner@gmail.com"];
const BUSINESS_NAME = "SkyVoxDigital";

const SHEET_NAME = "Enquiries";
const HEADERS = ["Lead ID", "Received", "Name", "Email", "Company", "Service", "Budget", "Message", "Status", "Notes", "Alert sent"];
const ALERT_COLUMN = HEADERS.length;

/** Run this once from the editor. It prepares the sheet and prints the secret for the website. */
function setup() {
  const sheet = getSheet_();
  sheet.setFrozenRows(1);
  const statuses = SpreadsheetApp.newDataValidation().requireValueInList(["New", "Contacted", "Won", "Lost"]).build();
  sheet.getRange(2, HEADERS.indexOf("Status") + 1, 999).setDataValidation(statuses);

  const props = PropertiesService.getScriptProperties();
  props.setProperty("SHEET_ID", SpreadsheetApp.getActiveSpreadsheet().getId());
  if (!props.getProperty("SECRET")) {
    props.setProperty("SECRET", Utilities.getUuid() + Utilities.getUuid());
  }
  console.log("LEAD_WEBHOOK_SECRET is: " + props.getProperty("SECRET"));
}

/** Receives an enquiry from the website. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const data = JSON.parse(e.postData.contents);
    const secret = PropertiesService.getScriptProperties().getProperty("SECRET");
    if (!secret || data.secret !== secret) return reply_({ ok: false, error: "Not allowed" });

    lock.waitLock(20000);
    const sheet = getSheet_();
    const lead = data.lead;
    // The website retries when it gets no answer, so a lead may arrive twice.
    let row = findRow_(sheet, lead.id);
    if (!row) {
      sheet.appendRow(
        [lead.id, new Date(), lead.name, lead.email, lead.company, lead.service, lead.budget, lead.message, "New", "", ""].map(safeCell_)
      );
      row = sheet.getLastRow();
    }
    const sent = sheet.getRange(row, ALERT_COLUMN);
    if (!sent.getValue()) {
      sendAlert_(lead);
      sent.setValue(new Date());
    }
    return reply_({ ok: true });
  } catch (err) {
    console.error(err);
    return reply_({ ok: false, error: "Could not record the enquiry" });
  } finally {
    lock.releaseLock();
  }
}

function sendAlert_(lead) {
  const lines = [
    "New enquiry for " + BUSINESS_NAME,
    "",
    "Name: " + lead.name,
    "Email: " + lead.email,
    "Company: " + (lead.company || "-"),
    "Service: " + (lead.service || "-"),
    "Budget: " + (lead.budget || "-"),
    "",
    lead.message,
    "",
    "Reply to this email to answer them directly.",
  ];
  const message = {
    to: ALERT_EMAILS.join(","),
    name: BUSINESS_NAME + " website",
    subject: "New enquiry: " + lead.name + (lead.service ? " (" + lead.service + ")" : ""),
    body: lines.join("\n"),
  };
  try {
    MailApp.sendEmail(Object.assign({ replyTo: lead.email }, message));
  } catch (err) {
    // An address Google rejects as a reply-to must not block the alert.
    MailApp.sendEmail(message);
  }
}

function getSheet_() {
  const id = PropertiesService.getScriptProperties().getProperty("SHEET_ID");
  const book = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  return sheet;
}

function findRow_(sheet, id) {
  const last = sheet.getLastRow();
  if (last < 2) return 0;
  const ids = sheet.getRange(2, 1, last - 1, 1).getValues();
  const index = ids.findIndex((r) => String(r[0]) === String(id));
  return index < 0 ? 0 : index + 2;
}

/** Stops text typed by a visitor from running as a spreadsheet formula. */
function safeCell_(value) {
  if (value === null || value === undefined) return "";
  return typeof value === "string" && /^[=+\-@\t\r]/.test(value) ? "'" + value : value;
}

function reply_(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
