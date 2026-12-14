// The timing scenario from the profit-and-cash guide, in illustrative local units.
export const cashForecast = {
  opening: 30000,
  receipts: 70000,
  payments: 80000,
  delayed: 25000,
};

export const expectedClosing = cashForecast.opening + cashForecast.receipts - cashForecast.payments;
export const delayedClosing = expectedClosing - cashForecast.delayed;
