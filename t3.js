function calculateTotal(prices) {
  if (!Array.isArray(prices)) {
    throw new Error('Ошибка: аргумент prices должен быть массивом.');
  }

  let total = 0;

  for (const price of prices) {
    if (!Number.isFinite(price) || price < 0) {
      throw new Error('Ошибка: все элементы массива должны быть неотрицательными числами.');
    }
    total += price;
  }

  return Number(total.toFixed(2));
}

const cart = Array.of(100, 250.5, 49.5);
const emptyCart = Array.of();
const singleItemCart = Array.of(500);

console.log('Обычный массив:', calculateTotal(cart));
console.log('Пустой массив:', calculateTotal(emptyCart));
console.log('Один элемент:', calculateTotal(singleItemCart));
console.log('Исходный массив не изменён:', cart);