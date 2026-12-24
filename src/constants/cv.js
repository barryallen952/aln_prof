// Both Google Drive IDs live here and nowhere else. Swapping in a new CV or a
// new folder means editing these two lines; every URL below is derived.
export const CV_FILE_ID = "1n6rPDTHAbj_LLoP0Vud2P80P23uvqp03";
export const CV_FOLDER_ID = "1FqiNm-5-j5hTZl0LVpxfUYZ6HSGyIVBf";

export const cvLinks = {
  preview: `https://drive.google.com/file/d/${CV_FILE_ID}/preview`,
  view: `https://drive.google.com/file/d/${CV_FILE_ID}/view`,
  download: `https://drive.google.com/uc?export=download&id=${CV_FILE_ID}`,
  folderEmbed: `https://drive.google.com/embeddedfolderview?id=${CV_FOLDER_ID}#grid`,
  folderView: `https://drive.google.com/drive/folders/${CV_FOLDER_ID}`,
};
