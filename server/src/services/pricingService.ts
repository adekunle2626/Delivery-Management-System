const BASE_FEE = 1500;
const INCLUDED_FEE = 3;
const RATE_PER_KM = 200;

export const calculateDeliveryFee = (distance: number): number => {
  const extraDistance = Math.max(0, distance - INCLUDED_FEE);

  const deliveryFee = BASE_FEE + extraDistance * RATE_PER_KM;

  return Math.round(deliveryFee);
};
