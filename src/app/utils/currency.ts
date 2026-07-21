export const formatCOP = (amount: number): string => {
  return `$${amount.toLocaleString('es-CO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })} COP`;
};

export const formatCOPWithDecimals = (amount: number): string => {
  return `$${amount.toLocaleString('es-CO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })} COP`;
};
