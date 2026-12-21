function calculateTotal(quantity, unitPrice) {
  if (!Number.isFinite(quantity) || !Number.isFinite(unitPrice)) {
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

// 1. Проверка граничных значений количества
const quantities = new Array(0, 4, 5, 9, 10);
const unitPrice = 100;

console.log('--- Проверка корректных значений ---');
for (const qty of quantities) {
  const result = calculateTotal(qty, unitPrice);
  console.log(`Количество: ${qty} | Цена: ${unitPrice} | Итог: ${result}`);
}

// 2. Проверка некорректных входов через try...catch
console.log('\n--- Проверка обработки ошибок ---');
const invalidInputs = [
  { qty: -1, price: 100, label: 'Отрицательное количество' },
  { qty: 5, price: -50, label: 'Отрицательная цена' },
  { qty: '5', price: 100, label: 'Строка вместо количества' },
  { qty: NaN, price: 100, label: 'NaN вместо количества' }
];

for (const test of invalidInputs) {
  try {
    calculateTotal(test.qty, test.price);
  } catch (error) {
    console.log(`${test.label} -> ${error.message}`);
  }
}