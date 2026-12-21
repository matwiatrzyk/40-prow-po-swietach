// Zaokrąglanie kwot do groszy.
export function roundMoney(amount: number): number {
  return Math.floor(amount * 100) / 100
}
