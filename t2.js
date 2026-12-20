function calculateTotal(quantity, unitPrice) {
  if (typeof quantity !== 'number' || typeof unitPrice !== 'number' || Number.isNaN(quantity) || Number.isNaN(unitPrice)) {
    throw new Error('Ошибка: количество и цена должны быть корректными числами.');
  }

  if (quantity < 0 || unitPrice < 0) {
    throw new Error('Ошибка: количество и цена не могут быть отрицательными.');
  }

  let discount = 0;

  if (quantity >= 10) {
    discount = 0.15;
  } else if (quantity >= 5) {
    discount = 0.10;
  }

  const total = quantity * unitPrice * (1 - discount);
  return Number(total.toFixed(2));
}

const quantities =;
const unitPrice = 100;

for (const qty of quantities) {
  const result = calculateTotal(qty, unitPrice);
  console.log(`Количество: ${qty} шт. | Цена: ${unitPrice} | Итог: ${result}`);
}
