import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';

import AddExpenseSheet from '../../expenses/AddExpenseSheet';
import Home from '../../home';
import Tips from '../../tips';

export default function VehicleScreen() {
  const [tips, setTips] = useState(false);
  const [expense, setExpense] = useState(false);

  function openChat() {
    void Haptics.selectionAsync();
    router.navigate('/mechanic');
  }

  return (
    <>
      <Home onTips={() => setTips(true)} onChat={openChat} onAddExpense={() => setExpense(true)} />
      <Tips visible={tips} onClose={() => setTips(false)} />
      <AddExpenseSheet visible={expense} onClose={() => setExpense(false)} onFindPart={() => router.navigate('/mechanic')} />
    </>
  );
}
