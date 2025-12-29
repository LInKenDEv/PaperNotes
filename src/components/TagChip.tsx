import React from 'react';
import { StyleSheet } from 'react-native';
import { Chip, useTheme } from 'react-native-paper';

interface TagChipProps {
  tag: string;
  onPress?: () => void;
  onDelete?: () => void;
  selected?: boolean;
}

const TagChip: React.FC<TagChipProps> = ({ tag, onPress, onDelete, selected = false }) => {
  const theme = useTheme();

  return (
    <Chip
      mode="outlined"
      selected={selected}
      onPress={onPress}
      onClose={onDelete}
      style={[
        styles.chip,
        { 
          backgroundColor: selected ? theme.colors.primaryContainer : theme.colors.surface,
          borderColor: selected ? theme.colors.primary : theme.colors.outline,
        }
      ]}
      textStyle={{ 
        color: selected ? theme.colors.onPrimaryContainer : theme.colors.onSurface,
        fontSize: 13,
        fontWeight: selected ? '600' : '400',
      }}
      selectedColor={theme.colors.primary}
      elevation={selected ? 1 : 0}
    >
      #{tag}
    </Chip>
  );
};

const styles = StyleSheet.create({
  chip: {
    marginRight: 8,
    marginBottom: 8,
    borderRadius: 16,
    height: 32,
  },
});

export default TagChip;
