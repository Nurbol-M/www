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

// Тестирование функции
const cart = new Array(100, 250.5, 49.5);
const emptyCart = new Array();
const singleItemCart = new Array(500);

console.log('Обычный массив:', calculateTotal(cart));           // 400
console.log('Пустой массив:', calculateTotal(emptyCart));       // 0
console.log('Один элемент:', calculateTotal(singleItemCart));   // 500
console.log('Исходный массив не изменён:', cart);              // [ 100, 250.5, 49.5 ]