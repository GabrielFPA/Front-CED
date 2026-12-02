/** URL base da API do SDU. Configure em .env.local (NEXT_PUBLIC_API_URL). */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5067").replace(/\/$/, "");

/** Regras de upload do backend (UploadUseCase.cs). */
export const UPLOAD_EXTENSOES = [".pdf", ".png", ".doc", ".docx"] as const;
export const UPLOAD_TAMANHO_MAXIMO = 50 * 1024 * 1024; // 50 MB
