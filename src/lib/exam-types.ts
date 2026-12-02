/**
 * Opções do select "Tipo do exame".
 * O backend aceita qualquer texto (Exam.ExamType) e guarda em maiúsculas,
 * então esta lista é só do front: edite à vontade.
 */
export const TIPOS_DE_EXAME = [
  "Hemograma completo",
  "Raio-X de tórax",
  "Ultrassonografia abdominal",
  "Tomografia computadorizada",
  "Ressonância magnética",
  "Eletrocardiograma",
] as const;
