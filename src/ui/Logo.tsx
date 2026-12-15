import { Image } from 'expo-image';

export default function Logo({ dark = false, width = 126 }: { dark?: boolean; width?: number }) {
  return (
    <Image
      source={dark
        ? require('../../inspiracje/logo-autofixer-na-ciemne.svg')
        : require('../../inspiracje/logo-autofixer-na-jasne.svg')}
      accessibilityLabel="Autofixer"
      accessible
      contentFit="contain"
      style={{ width, height: width * 47 / 227 }}
    />
  );
}
