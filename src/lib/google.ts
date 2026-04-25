import { google } from "googleapis";

import { env } from "@/lib/env";

type ProgressRow = {
  tenantName: string;
  platform: string;
  postDate: string;
  status: string;
  postId: string;
  error?: string | null;
};

const getAuth = () => {
  if (!env.googleServiceAccountEmail || !env.googleServiceAccountPrivateKey) {
    return null;
  }

  return new google.auth.JWT({
    email: env.googleServiceAccountEmail,
    key: env.googleServiceAccountPrivateKey.replace(/\\n/g, "\n"),
    scopes: [
      "https://www.googleapis.com/auth/drive.file",
      "https://www.googleapis.com/auth/spreadsheets",
    ],
  });
};

export const uploadToDrive = async ({
  fileName,
  mimeType,
  bytes,
}: {
  fileName: string;
  mimeType: string;
  bytes: Buffer;
}): Promise<{ fileId: string | null; webViewLink: string | null }> => {
  const auth = getAuth();
  if (!auth || !env.googleDriveFolderId) {
    return {
      fileId: null,
      webViewLink: null,
    };
  }

  const drive = google.drive({ version: "v3", auth });
  const response = await drive.files.create({
    requestBody: {
      name: fileName,
      parents: [env.googleDriveFolderId],
    },
    media: {
      mimeType,
      body: Buffer.from(bytes),
    },
    fields: "id,webViewLink",
  });

  return {
    fileId: response.data.id ?? null,
    webViewLink: response.data.webViewLink ?? null,
  };
};

export const appendProgressToSheet = async (row: ProgressRow): Promise<void> => {
  const auth = getAuth();
  if (!auth || !env.googleSheetsId) {
    return;
  }

  const sheets = google.sheets({ version: "v4", auth });
  await sheets.spreadsheets.values.append({
    spreadsheetId: env.googleSheetsId,
    range: "progress!A:H",
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [
        [
          new Date().toISOString(),
          row.tenantName,
          row.platform,
          row.postDate,
          row.status,
          row.postId,
          row.error ?? "",
        ],
      ],
    },
  });
};
