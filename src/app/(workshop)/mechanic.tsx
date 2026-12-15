import Chat from '../../chat';
import { addToCart, useCart } from '../../cart';

export default function MechanicScreen() {
  const items = useCart();
  return <Chat items={items} onAdd={addToCart} />;
}
