import { View } from 'react-native';

export default function Skeleton({
  height,
  width,
  rounded = 4,
  styles = {},
}) {
  const newHeight = height * 4;
  const newWidth = width * 4;

  return (
    <View
      style={{
        ...styles,
        height: newHeight,
        width: newWidth,
        borderRadius: rounded,
        backgroundColor: "#D9D9D9",
      }}
    />
  );
}