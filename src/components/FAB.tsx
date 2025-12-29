import React, { useEffect } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { FAB, useTheme } from 'react-native-paper';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring,
  withSequence,
  withDelay
} from 'react-native-reanimated';

interface FloatingActionButtonProps {
  onPress: () => void;
  icon?: string;
  label?: string;
}

const AnimatedFAB = Animated.createAnimatedComponent(FAB);

const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({ 
  onPress, 
  icon = 'plus',
  label 
}) => {
  const theme = useTheme();
  const scale = useSharedValue(0);
  const rotation = useSharedValue(0);

  useEffect(() => {
    // Entrance animation with bounce
    scale.value = withDelay(
      300,
      withSpring(1, {
        damping: 10,
        stiffness: 100,
      })
    );
  }, []);

  const handlePress = () => {
    // Rotate and scale animation on press
    rotation.value = withSequence(
      withSpring(45, { damping: 10 }),
      withSpring(0, { damping: 10 })
    );
    scale.value = withSequence(
      withSpring(0.9, { damping: 10 }),
      withSpring(1, { damping: 10 })
    );
    onPress();
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { rotate: `${rotation.value}deg` }
      ],
    };
  });

  return (
    <AnimatedFAB
      icon={icon}
      label={label}
      style={[
        styles.fab,
        animatedStyle,
        {
          backgroundColor: theme.colors.primaryContainer,
        }
      ]}
      color={theme.colors.onPrimaryContainer}
      onPress={handlePress}
      mode="elevated"
    />
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
});

export default FloatingActionButton;
