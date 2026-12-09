import { api } from '../services/api';

export const openResumeFile = async (resumeId: number, filename: string) => {
  const { data } = await api.downloadResume(resumeId);
  const objectUrl = URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
};
