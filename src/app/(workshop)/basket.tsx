import { router } from 'expo-router';

import { removeFromCart, useCart } from '../../cart';
import Basket from '../../parts';

export default function BasketScreen() {
  const items = useCart();
  return <Basket items={items} onRemove={removeFromCart} onChat={() => router.navigate('/mechanic')} />;
}
