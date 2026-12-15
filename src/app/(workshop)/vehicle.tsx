import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';

import AddExpenseSheet from '../../expenses/AddExpenseSheet';
import FuelSheet from '../../expenses/FuelSheet';
import Home from '../../home';
import MileageSheet from '../../home/MileageSheet';
import Tips from '../../tips';

export default function VehicleScreen() {
  const [tips, setTips] = useState(false);
  const [expense, setExpense] = useState(false);
  const [mileage, setMileage] = useState(false);
  const [fuel, setFuel] = useState(false);

  function openChat() {
    void Haptics.selectionAsync();
    router.navigate('/mechanic');
  }

  return (
    <>
      <Home
        onTips={() => setTips(true)}
        onChat={openChat}
        onAddExpense={() => setExpense(true)}
        onMileage={() => setMileage(true)}
        onFuel={() => setFuel(true)}
      />
      <Tips visible={tips} onClose={() => setTips(false)} />
      <AddExpenseSheet visible={expense} onClose={() => setExpense(false)} onFindPart={() => router.navigate('/mechanic')} />
      <MileageSheet visible={mileage} onClose={() => setMileage(false)} />
      <FuelSheet visible={fuel} onClose={() => setFuel(false)} />
    </>
  );
}
