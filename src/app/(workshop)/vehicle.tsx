import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';

import Home from '../../home';
import Tips from '../../tips';

export default function VehicleScreen() {
  const [visible, setVisible] = useState(false);

  function openChat() {
    void Haptics.selectionAsync();
    router.navigate('/mechanic');
  }

  return (
    <>
      <Home onTips={() => setVisible(true)} onChat={openChat} />
      <Tips visible={visible} onClose={() => setVisible(false)} />
    </>
  );
}
