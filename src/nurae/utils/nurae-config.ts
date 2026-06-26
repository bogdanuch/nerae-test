import { NuraeConfig } from '../types/nurae.models';

const normalizeBaseUrl = (url: string): string => url.replace(/\/+$/, '');

export const readNuraeConfig = (): NuraeConfig => {
  const token = process.env.NURAE_TOKEN?.trim() ?? '';
  if (!token) {
    throw new Error(
      'Missing NURAE_TOKEN. Add it to .env before running /nurae endpoints.',
    );
  }

  const httpBaseUrl = normalizeBaseUrl(
    process.env.NURAE_HTTP_BASE_URL?.trim() ||
      'https://interview.nuraemobility.co.in',
  );

  const wsBaseUrl = normalizeBaseUrl(
    process.env.NURAE_WS_BASE_URL?.trim() ||
      'wss://interview.nuraemobility.co.in',
  );

  return {
    token,
    httpBaseUrl,
    wsBaseUrl,
  };
};
