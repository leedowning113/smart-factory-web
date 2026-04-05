export const statusLabelMap = {
  RUNNING: "가동중",
  MAINTENANCE: "보수중",
  STOPPED: "중단",
};

export function getStatusLabel(status) {
  return statusLabelMap[status] || status;
}
